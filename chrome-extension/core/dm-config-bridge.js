/**
 * ============================================================================
 *  DonMatteo Eco System — Isolated-to-Main OTA Config Bridge
 *  Syncs cached chrome.storage.local OTA rules into flow.google.com MAIN world
 * ============================================================================
 */
(function initConfigBridge() {
  'use strict';

  const STORAGE_KEY = 'dm_flow_ota_state_v2';
  const PAGE_CACHE_KEY = 'dm_flow_bridge_ota_cache_v2';
  const SYNC_EVENT = 'dm-flow-bridge:ota-config';

  function publishToMainWorld(state) {
    if (!state || !state.config || typeof state.config !== 'object') {
      return;
    }

    const envelope = {
      configVersion: state.configVersion || state.config.configVersion || '',
      latestCoreVersion: state.latestCoreVersion || state.config.latestCoreVersion || '',
      hasCoreUpdate: Boolean(state.hasCoreUpdate),
      downloadUrl: state.downloadUrl || state.config.downloadUrl || '',
      checkedAt: state.checkedAt || Date.now(),
      config: state.config,
    };

    try {
      const serialized = JSON.stringify(envelope);
      try {
        window.localStorage.setItem(PAGE_CACHE_KEY, serialized);
      } catch (_) {}
      window.dispatchEvent(new CustomEvent(SYNC_EVENT, { detail: serialized }));
    } catch (_) {}
  }

  try {
    chrome.storage.local.get(STORAGE_KEY, (res) => {
      if (chrome.runtime && chrome.runtime.lastError) {
        return;
      }
      if (res && res[STORAGE_KEY]) {
        publishToMainWorld(res[STORAGE_KEY]);
      }
    });

    chrome.storage.onChanged.addListener((changes, areaName) => {
      if (areaName === 'local' && changes[STORAGE_KEY] && changes[STORAGE_KEY].newValue) {
        publishToMainWorld(changes[STORAGE_KEY].newValue);
      }
    });
  } catch (_) {}
})();
