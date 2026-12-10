/**
 * ============================================================================
 *  DonMatteo Eco System — OTA Config & Release Monitor (MV3 Service Worker)
 *  Source: https://raw.githubusercontent.com/DonMatteoVPN/DonMatteo-Flow-Bridge/main/remote-config.json
 * ============================================================================
 */
'use strict';

const OTA_CONSTANTS = Object.freeze({
  configUrl: 'https://raw.githubusercontent.com/DonMatteoVPN/DonMatteo-Flow-Bridge/main/remote-config.json',
  storageKey: 'dm_flow_ota_state_v2',
  alarmName: 'dm_flow_ota_sync_alarm',
  syncIntervalMinutes: 360,
  defaultDownloadUrl: 'https://github.com/DonMatteoVPN/DonMatteo-Flow-Bridge/releases/latest/download/DonMatteo-Flow-Bridge-Chrome.zip',
  defaultReleasePageUrl: 'https://github.com/DonMatteoVPN/DonMatteo-Flow-Bridge/releases/latest',
});

function parseSemver(versionText) {
  if (typeof versionText !== 'string') {
    return [0, 0, 0];
  }
  const cleaned = versionText.trim().replace(/^v/i, '').split('-')[0];
  const parts = cleaned.split('.').map((part) => {
    const num = parseInt(part, 10);
    return Number.isFinite(num) ? num : 0;
  });
  while (parts.length < 3) {
    parts.push(0);
  }
  return parts.slice(0, 3);
}

function compareSemver(remoteVer, localVer) {
  const a = parseSemver(remoteVer);
  const b = parseSemver(localVer);
  for (let i = 0; i < 3; i += 1) {
    if (a[i] > b[i]) return 1;
    if (a[i] < b[i]) return -1;
  }
  return 0;
}

function isValidRemoteConfig(payload) {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    return false;
  }
  if (!payload.protocol || typeof payload.protocol !== 'object') {
    return false;
  }
  if (!Array.isArray(payload.protocol.rpcRules)) {
    return false;
  }
  return true;
}

async function updateActionBadge(hasCoreUpdate) {
  try {
    if (hasCoreUpdate) {
      await chrome.action.setBadgeText({ text: 'NEW' });
      await chrome.action.setBadgeBackgroundColor({ color: '#ff6b00' });
      if (chrome.action.setBadgeTextColor) {
        await chrome.action.setBadgeTextColor({ color: '#ffffff' });
      }
    } else {
      await chrome.action.setBadgeText({ text: '' });
    }
  } catch (_) {}
}

async function readStoredState() {
  try {
    const result = await chrome.storage.local.get(OTA_CONSTANTS.storageKey);
    return result[OTA_CONSTANTS.storageKey] || null;
  } catch (_) {
    return null;
  }
}

async function syncRemoteConfig(triggerSource) {
  const localVersion = chrome.runtime.getManifest().version || '2.2.0';
  const prevState = await readStoredState();
  const checkedAt = Date.now();

  try {
    const cacheBustUrl = `${OTA_CONSTANTS.configUrl}?t=${checkedAt}`;
    const response = await fetch(cacheBustUrl, {
      method: 'GET',
      cache: 'no-store',
      headers: { Accept: 'application/json' },
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const payload = await response.json();
    if (!isValidRemoteConfig(payload)) {
      throw new Error('Invalid remote-config.json schema');
    }

    const latestCoreVersion =
      typeof payload.latestCoreVersion === 'string' && payload.latestCoreVersion.trim()
        ? payload.latestCoreVersion.trim()
        : localVersion;

    const hasCoreUpdate = compareSemver(latestCoreVersion, localVersion) > 0;
    const prevConfigVersion = prevState && prevState.config ? prevState.config.configVersion : null;
    const rulesUpdated = Boolean(
      payload.configVersion && payload.configVersion !== prevConfigVersion
    );

    const nextState = {
      status: 'ok',
      trigger: triggerSource || 'auto',
      localVersion,
      latestCoreVersion,
      hasCoreUpdate,
      rulesUpdated,
      configVersion: payload.configVersion || `${localVersion}-ota`,
      releaseNotes: typeof payload.releaseNotes === 'string' ? payload.releaseNotes : '',
      downloadUrl:
        typeof payload.downloadUrl === 'string' && payload.downloadUrl.startsWith('https://')
          ? payload.downloadUrl
          : OTA_CONSTANTS.defaultDownloadUrl,
      releasePageUrl:
        typeof payload.releasePageUrl === 'string' && payload.releasePageUrl.startsWith('https://')
          ? payload.releasePageUrl
          : OTA_CONSTANTS.defaultReleasePageUrl,
      checkedAt,
      lastError: null,
      config: payload,
    };

    await chrome.storage.local.set({ [OTA_CONSTANTS.storageKey]: nextState });
    await updateActionBadge(hasCoreUpdate);
    return nextState;
  } catch (err) {
    const fallbackState = {
      ...(prevState || {}),
      status: 'error',
      trigger: triggerSource || 'auto',
      localVersion,
      checkedAt,
      lastError: err && err.message ? err.message : 'Network error',
    };
    try {
      await chrome.storage.local.set({ [OTA_CONSTANTS.storageKey]: fallbackState });
    } catch (_) {}
    return fallbackState;
  }
}

async function schedulePeriodicSync() {
  try {
    const existing = await chrome.alarms.get(OTA_CONSTANTS.alarmName);
    if (!existing) {
      chrome.alarms.create(OTA_CONSTANTS.alarmName, {
        delayInMinutes: 2,
        periodInMinutes: OTA_CONSTANTS.syncIntervalMinutes,
      });
    }
  } catch (_) {}
}

chrome.runtime.onInstalled.addListener(() => {
  schedulePeriodicSync();
  syncRemoteConfig('install');
});

chrome.runtime.onStartup.addListener(() => {
  schedulePeriodicSync();
  syncRemoteConfig('startup');
});

chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm && alarm.name === OTA_CONSTANTS.alarmName) {
    syncRemoteConfig('alarm');
  }
});

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (!message || typeof message !== 'object') {
    return false;
  }

  if (message.type === 'DM_OTA_GET_STATE') {
    readStoredState().then((state) => {
      sendResponse({
        ok: true,
        localVersion: chrome.runtime.getManifest().version || '2.2.0',
        state,
      });
    });
    return true;
  }

  if (message.type === 'DM_OTA_CHECK_NOW') {
    syncRemoteConfig('manual').then((state) => {
      sendResponse({
        ok: state.status === 'ok',
        localVersion: chrome.runtime.getManifest().version || '2.2.0',
        state,
      });
    });
    return true;
  }

  return false;
});
