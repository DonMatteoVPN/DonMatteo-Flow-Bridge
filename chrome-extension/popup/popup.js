(function initPopup() {
  'use strict';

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

  const interactiveNodes = document.querySelectorAll('[data-url]');
  interactiveNodes.forEach((node) => {
    node.addEventListener('click', (event) => {
      event.preventDefault();
      openExternalUrl(node.getAttribute('data-url'));
    });
  });
})();
