(function initPopup() {
  'use strict';

  const otaBadge = document.getElementById('otaBadge');
  const otaStatusLine = document.getElementById('otaStatusLine');
  const checkOtaBtn = document.getElementById('checkOtaBtn');
  const coreUpdateCard = document.getElementById('coreUpdateCard');
  const coreUpdateTitle = document.getElementById('coreUpdateTitle');
  const coreUpdateNotes = document.getElementById('coreUpdateNotes');
  const downloadUpdateBtn = document.getElementById('downloadUpdateBtn');

  function openExternalUrl(url) {
    if (!url) {
      return;
    }
    if (typeof chrome !== 'undefined' && chrome.tabs && chrome.tabs.create) {
      chrome.tabs.create({ url });
    } else {
      window.open(url, '_blank', 'noopener,noreferrer');
    }
  }

  function formatTime(ts) {
    if (!ts) {
      return '';
    }
    try {
      const dt = new Date(ts);
      const hh = String(dt.getHours()).padStart(2, '0');
      const mm = String(dt.getMinutes()).padStart(2, '0');
      return `${hh}:${mm}`;
    } catch (_) {
      return '';
    }
  }

  function applyPromoCard(prefix, data) {
    if (!data || typeof data !== 'object') {
      return;
    }
    const card = document.getElementById(`${prefix}Card`);
    const title = document.getElementById(`${prefix}Title`);
    const badge = document.getElementById(`${prefix}Badge`);
    const desc = document.getElementById(`${prefix}Desc`);
    const domain = document.getElementById(`${prefix}Domain`);

    if (card && typeof data.url === 'string' && data.url.startsWith('https://')) {
      card.href = data.url;
      card.setAttribute('data-url', data.url);
    }
    if (title && typeof data.title === 'string' && data.title) {
      title.textContent = data.title;
    }
    if (badge && typeof data.badge === 'string' && data.badge) {
      badge.textContent = data.badge;
    }
    if (desc && typeof data.description === 'string' && data.description) {
      desc.textContent = data.description;
    }
    if (domain && typeof data.domain === 'string' && data.domain) {
      domain.textContent = `${data.domain} ↗`;
    }
  }

  function renderOtaState(state, isManualResult) {
    if (!state) {
      return;
    }

    if (otaBadge && state.configVersion) {
      otaBadge.textContent = `OTA ${state.configVersion}`;
    }

    if (state.config && state.config.promo) {
      applyPromoCard('shop', state.config.promo.shop);
      applyPromoCard('eco', state.config.promo.ecosystem);
    }

    if (coreUpdateCard && coreUpdateTitle && coreUpdateNotes && downloadUpdateBtn) {
      if (state.hasCoreUpdate && state.latestCoreVersion) {
        coreUpdateTitle.textContent = `Доступна новая версия v${state.latestCoreVersion}`;
        coreUpdateNotes.textContent =
          state.releaseNotes || 'Вышло обновление ядра Flow Bridge. Скачайте свежий архив.';
        if (state.downloadUrl) {
          downloadUpdateBtn.setAttribute('data-url', state.downloadUrl);
        }
        coreUpdateCard.classList.remove('dm-hidden');
      } else {
        coreUpdateCard.classList.add('dm-hidden');
      }
    }

    if (otaStatusLine) {
      otaStatusLine.classList.remove('dm-ota-ok', 'dm-ota-err');
      const timeText = formatTime(state.checkedAt);
      if (state.status === 'error') {
        otaStatusLine.classList.add('dm-ota-err');
        otaStatusLine.textContent = `Офлайн-режим (используются кэшированные правила)`;
      } else if (isManualResult) {
        otaStatusLine.classList.add('dm-ota-ok');
        otaStatusLine.textContent = state.rulesUpdated
          ? `Правила обновлены до ${state.configVersion} (${timeText})`
          : `Установлены актуальные правила ${state.configVersion} (${timeText})`;
      } else if (timeText) {
        otaStatusLine.textContent = `Синхронизация OTA: ${timeText} · правила актуальны`;
      }
    }
  }

  document.querySelectorAll('[data-url]').forEach((node) => {
    node.addEventListener('click', (event) => {
      event.preventDefault();
      openExternalUrl(node.getAttribute('data-url'));
    });
  });

  if (typeof chrome !== 'undefined' && chrome.runtime && chrome.runtime.sendMessage) {
    chrome.runtime.sendMessage({ type: 'DM_OTA_GET_STATE' }, (resp) => {
      if (!chrome.runtime.lastError && resp && resp.state) {
        renderOtaState(resp.state, false);
      }
    });

    if (checkOtaBtn) {
      checkOtaBtn.addEventListener('click', () => {
        checkOtaBtn.disabled = true;
        checkOtaBtn.classList.add('dm-spinning');
        if (otaStatusLine) {
          otaStatusLine.classList.remove('dm-ota-ok', 'dm-ota-err');
          otaStatusLine.textContent = 'Проверка обновлений OTA...';
        }

        chrome.runtime.sendMessage({ type: 'DM_OTA_CHECK_NOW' }, (resp) => {
          checkOtaBtn.disabled = false;
          checkOtaBtn.classList.remove('dm-spinning');
          if (!chrome.runtime.lastError && resp && resp.state) {
            renderOtaState(resp.state, true);
          } else if (otaStatusLine) {
            otaStatusLine.classList.add('dm-ota-err');
            otaStatusLine.textContent = 'Не удалось связаться с GitHub';
          }
        });
      });
    }
  }
})();
