(() => {
  const apiBase = String(window.DAILY_MART_API_BASE || '').replace(/\/+$/, '');
  window.DailyMartConfig = { apiBase };
  window.DailyMartApi = path => new URL(path, apiBase || window.location.origin).toString();
  window.DailyMartAsset = value => {
    const path = String(value || '');
    if (/^https?:\/\//i.test(path)) return path;
    if (path.startsWith('/uploads/') || path.startsWith('uploads/')) {
      return window.DailyMartApi(path.startsWith('/') ? path : `/${path}`);
    }
    return path;
  };
})();
