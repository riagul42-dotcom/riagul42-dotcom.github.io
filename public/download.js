document.addEventListener('DOMContentLoaded', async () => {
  const i18n = window.DailyMartI18n;
  const localeSelect = document.querySelector('[data-locale-select]');
  const urlInput = document.getElementById('download-url');
  const copyStatus = document.getElementById('copy-status');
  let statusKey = '';

  urlInput.value = new URL('/download', window.location.origin).toString();

  function applyTranslations() {
    i18n.apply(document);
    document.documentElement.lang = i18n.getLocale();
    localeSelect.value = i18n.getLocale();
    document.getElementById('download-version').textContent = i18n.t('download.version', { version: '1.7' });
    if (statusKey) copyStatus.textContent = i18n.t(statusKey);
  }

  try {
    const response = await fetch(window.DailyMartApi('/api/config'), { headers: { Accept: 'application/json' }, cache: 'no-store' });
    if (response.ok) {
      const config = await response.json();
      i18n.setContent(config.content || {});
    }
  } catch {
    statusKey = '';
  }

  localeSelect.addEventListener('change', () => i18n.setLocale(localeSelect.value));
  i18n.subscribe(applyTranslations);
  applyTranslations();

  document.getElementById('copy-link').addEventListener('click', async () => {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(urlInput.value);
      } else {
        urlInput.focus();
        urlInput.select();
        if (!document.execCommand('copy')) throw new Error('Copy failed');
      }
      statusKey = 'download.linkCopied';
    } catch {
      urlInput.focus();
      urlInput.select();
      statusKey = 'download.copyManual';
    }
    copyStatus.textContent = i18n.t(statusKey);
  });
});
