const adminApp = document.getElementById('admin-app');
const adminModalOverlay = document.getElementById('admin-modal-overlay');
const adminModal = document.getElementById('admin-modal');
const adminToast = document.getElementById('admin-toast');

const adminI18n = window.DailyMartI18n;
const adminViewTitles = {
  dashboard: ['admin.view.dashboard.title', 'admin.view.dashboard.subtitle'],
  products: ['admin.view.products.title', 'admin.view.products.subtitle'],
  orders: ['admin.view.orders.title', 'admin.view.orders.subtitle'],
  notifications: ['admin.view.notifications.title', 'admin.view.notifications.subtitle'],
  messages: ['admin.view.messages.title', 'admin.view.messages.subtitle'],
  customers: ['admin.view.customers.title', 'admin.view.customers.subtitle'],
  sales: ['admin.view.sales.title', 'admin.view.sales.subtitle'],
  settings: ['admin.view.settings.title', 'admin.view.settings.subtitle'],
  content: ['admin.content.title', 'admin.content.subtitle']
};
const state = {
  user: null, view: 'dashboard', products: [], orders: [], stats: null, settings: null,
  notifications: [], notificationUnread: 0, messageUnread: 0,
  conversations: [], activeConversationId: null, activeMessages: [], activeLastMessageId: 0,
  content: {}, contentGroup: 'home',
  realtimeStarted: false, realtimeTimer: null, eventSource: null, viewRequest: 0
};

const iconPaths = {
  dashboard: '<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/>',
  product: '<path d="m12 2 9 5v10l-9 5-9-5V7l9-5ZM3 7l9 5 9-5M12 12v10M7.5 4.5l9 5"/>',
  orders: '<path d="M6 2h12v20H6zM9 6h6M9 10h6M9 14h4"/>',
  customers: '<circle cx="9" cy="8" r="4"/><path d="M2 21c0-4 3-7 7-7s7 3 7 7M16 4a4 4 0 0 1 0 8M18 15c2 1 3 3 3 6"/>',
  sales: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1-2.8 2.8-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.6v.2h-4V21a1.7 1.7 0 0 0-1-1.6 1.7 1.7 0 0 0-1.9.3l-.1.1L4.2 17l.1-.1a1.7 1.7 0 0 0 .3-1.9A1.7 1.7 0 0 0 3 14H2.8v-4H3a1.7 1.7 0 0 0 1.6-1 1.7 1.7 0 0 0-.3-1.9L4.2 7 7 4.2l.1.1a1.7 1.7 0 0 0 1.9.3A1.7 1.7 0 0 0 10 3V2.8h4V3a1.7 1.7 0 0 0 1 1.6 1.7 1.7 0 0 0 1.9-.3l.1-.1L19.8 7l-.1.1a1.7 1.7 0 0 0-.3 1.9 1.7 1.7 0 0 0 1.6 1h.2v4H21a1.7 1.7 0 0 0-1.6 1Z"/>',
  store: '<path d="M3 10 5 3h14l2 7M4 10v11h16V10M9 21v-7h6v7M3 10c0 2 2 3 4 3s4-1 4-3c0 2 2 3 5 3s5-1 5-3"/>',
  logout: '<path d="M9 3H3v18h6M14 8l5 4-5 4M8 12h11"/>',
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
  money: '<rect x="2" y="5" width="20" height="14" rx="2"/><circle cx="12" cy="12" r="3"/><path d="M6 9h.01M18 15h.01"/>',
  pending: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  low: '<path d="M12 3 2 21h20L12 3Z"/><path d="M12 9v5M12 18h.01"/>',
  eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
  edit: '<path d="m14 4 6 6M4 20l4-1 12-12-4-4L4 15v5Z"/>',
  trash: '<path d="M3 6h18M8 6V3h8v3M6 6l1 15h10l1-15M10 10v7M14 10v7"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  cancel: '<path d="m6 6 12 12M18 6 6 18"/>',
  upload: '<path d="M12 16V3M7 8l5-5 5 5M4 15v6h16v-6"/>',
  download: '<path d="M12 3v13M7 11l5 5 5-5M4 20h16"/>',
  arrow: '<path d="M5 12h14M14 6l6 6-6 6"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 2v6M17 2v6M3 10h18"/>',
  phone: '<path d="M7 3H4a1 1 0 0 0-1 1c0 9.4 7.6 17 17 17a1 1 0 0 0 1-1v-3l-5-2-2 2c-3-1-6-4-7-7l2-2-2-5Z"/>',
  bell: '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/>',
  messages: '<path d="M21 15a4 4 0 0 1-4 4H8l-5 3V7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4v8Z"/><path d="M8 9h8M8 13h5"/>'
};

function adminIcon(name) {
  return `<svg class="admin-icon" aria-hidden="true"><use href="#admin-${name}"/></svg>`;
}

function adminEscape(value) {
  return String(value ?? '').replace(/[&<>'"]/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' })[character]);
}

function adminImageSrc(image) {
  return adminEscape(window.DailyMartAsset(image || '/images/product-placeholder.svg'));
}

function bn(value) {
  return adminI18n.formatNumber(value);
}

function taka(value) {
  return adminI18n.formatMoney(value);
}

function updateAdminFreeThresholdNote(root = document) {
  const note = root.querySelector?.('#admin-free-threshold-note');
  if (!note) return;
  const input = root.querySelector?.('#setting-free-threshold');
  const value = Number(input?.value ?? state.settings?.free_delivery_threshold ?? 1500);
  note.textContent = adminI18n.t('admin.settings.freeThreshold', {
    threshold: taka(Number.isFinite(value) ? value : 0)
  });
}

function adminDate(value) {
  return value ? adminI18n.formatDate(value, { day: 'numeric', month: 'short', year: 'numeric' }) : '';
}

function adminDateTime(value) {
  return value ? adminI18n.formatDateTime(value) : '';
}

function adminPayment(method) {
  return adminI18n.localePayment(method);
}

function adminPaymentHtml(method) {
  const key = `payment.${String(method || '').toLowerCase()}`;
  if (Object.hasOwn(adminI18n.defaults, key)) return `<span data-i18n="${adminEscape(key)}">${adminEscape(adminI18n.t(key))}</span>`;
  return `<span class="product-name">${adminEscape(method)}</span>`;
}

function adminStatus(status) {
  const key = `status.${String(status || '').toLowerCase()}`;
  const translationKey = Object.hasOwn(adminI18n.defaults, key) ? ` data-i18n="${adminEscape(key)}"` : '';
  return `<span class="admin-status ${adminEscape(status)}"${translationKey}>${adminEscape(adminI18n.localeOrderStatus(status))}</span>`;
}

function adminLanguageSwitch(className = '') {
  return `<label class="admin-language-switch ${className}"><span data-i18n="common.language">${adminEscape(adminI18n.t('common.language'))}</span><select data-admin-locale aria-label="${adminEscape(adminI18n.t('common.selectLanguage'))}" data-i18n-aria="common.selectLanguage"><option value="bn">${adminEscape(adminI18n.t('common.bengali'))}</option><option value="en">${adminEscape(adminI18n.t('common.english'))}</option></select></label>`;
}

function adminCategoryOptions(selected = '') {
  return ['makeup', 'skincare', 'haircare', 'fragrance', 'accessories', 'women', 'men', 'electronics']
    .map(slug => `<option value="${slug}" ${selected === slug ? 'selected' : ''}>${adminEscape(adminI18n.localeCategory(slug))}</option>`).join('');
}

function adminStatusOptions(selected = '') {
  return ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled']
    .map(status => `<option value="${status}" ${selected === status ? 'selected' : ''}>${adminEscape(adminI18n.localeOrderStatus(status))}</option>`).join('');
}

function applyAdminTranslations(root = document) {
  adminI18n.apply(root);
  root.querySelectorAll?.('[data-admin-locale]').forEach(select => {
    select.value = adminI18n.getLocale();
    const bengali = select.querySelector('option[value="bn"]');
    const english = select.querySelector('option[value="en"]');
    if (bengali) bengali.textContent = adminI18n.t('common.bengali');
    if (english) english.textContent = adminI18n.t('common.english');
  });
  root.querySelectorAll?.('[data-admin-category-options]').forEach(select => {
    const selected = select.value;
    const all = select.querySelector('option[value=""]');
    const allKey = all?.getAttribute('data-i18n');
    select.innerHTML = `${allKey ? `<option value="" data-i18n="${adminEscape(allKey)}">${adminEscape(adminI18n.t(allKey))}</option>` : ''}${adminCategoryOptions(selected)}`;
  });
  root.querySelectorAll?.('[data-admin-status-options]').forEach(select => {
    const selected = select.value;
    const all = select.querySelector('option[value=""]');
    const allKey = all?.getAttribute('data-i18n');
    select.innerHTML = `${allKey ? `<option value="" data-i18n="${adminEscape(allKey)}">${adminEscape(adminI18n.t(allKey))}</option>` : ''}${adminStatusOptions(selected)}`;
  });
  root.querySelectorAll?.('[data-admin-content-groups]').forEach(select => {
    const selected = select.value;
    select.innerHTML = `<option value="all" data-i18n="admin.content.allGroups">${adminEscape(adminI18n.t('admin.content.allGroups'))}</option>${adminContentGroups.map(group => `<option value="${adminEscape(group)}" ${selected === group ? 'selected' : ''}>${adminEscape(adminContentGroupLabel(group))}</option>`).join('')}`;
  });
  const title = document.getElementById('admin-view-title');
  const subtitle = document.querySelector('.admin-topbar p');
  if (title && adminViewTitles[state.view]) title.textContent = adminI18n.t(adminViewTitles[state.view][0]);
  if (subtitle && adminViewTitles[state.view]) subtitle.textContent = adminI18n.t(adminViewTitles[state.view][1]);
  updateAdminFreeThresholdNote(root);
  updateAdminBadges();
}

async function adminApi(url, options = {}) {
  const headers = { ...(options.headers || {}), 'X-Locale': adminI18n.getLocale() };
  if (options.body && !(options.body instanceof FormData)) headers['Content-Type'] = 'application/json';
  let response;
  try {
    response = await fetch(window.DailyMartApi(url), { ...options, headers, credentials: 'include' });
  } catch {
    throw new Error(adminI18n.t('common.connectionError'));
  }
  let data;
  try { data = await response.json(); } catch { throw new Error(adminI18n.t('common.connectionError')); }
  if (!response.ok) {
    const error = new Error(adminI18n.translate(String(data.error || adminI18n.t('common.serverError'))));
    error.status = response.status;
    throw error;
  }
  return data;
}

function adminShowToast(message, error = false) {
  clearTimeout(adminShowToast.timer);
  adminToast.className = `admin-toast show${error ? ' error' : ''}`;
  adminToast.textContent = message;
  adminShowToast.timer = setTimeout(() => adminToast.classList.remove('show'), 3500);
}

function renderLogin() {
  stopAdminRealtime();
  document.title = adminI18n.t('admin.login.pageTitle');
  adminApp.innerHTML = `<section class="admin-login">
    <div class="admin-login-art"><div class="admin-login-brand"><span>D</span><div><strong data-i18n="brand.name">${adminEscape(adminI18n.t('brand.name'))}</strong><small data-i18n="brand.adminConsole">${adminEscape(adminI18n.t('brand.adminConsole'))}</small></div></div><div class="admin-login-copy"><span class="admin-kicker" data-i18n="admin.login.kicker">${adminEscape(adminI18n.t('admin.login.kicker'))}</span><h1><span data-i18n="admin.login.titleFirst">${adminEscape(adminI18n.t('admin.login.titleFirst'))}</span><br><span data-i18n="admin.login.titleSecond">${adminEscape(adminI18n.t('admin.login.titleSecond'))}</span></h1><p data-i18n="admin.login.description">${adminEscape(adminI18n.t('admin.login.description'))}</p><div class="admin-login-points"><span data-i18n="admin.login.productManagement">${adminEscape(adminI18n.t('admin.login.productManagement'))}</span><span data-i18n="admin.login.orderTracking">${adminEscape(adminI18n.t('admin.login.orderTracking'))}</span><span data-i18n="admin.login.salesReports">${adminEscape(adminI18n.t('admin.login.salesReports'))}</span></div></div></div>
    <div class="admin-login-panel">${adminLanguageSwitch('admin-login-language')}<form class="admin-login-form" data-admin-form="login"><div class="admin-brand-mobile"><span data-i18n="brand.name">${adminEscape(adminI18n.t('brand.name'))}</span><span style="color:var(--admin-rose)">.</span></div><h2 data-i18n="admin.login.title">${adminEscape(adminI18n.t('admin.login.title'))}</h2><p data-i18n="admin.login.subtitle">${adminEscape(adminI18n.t('admin.login.subtitle'))}</p><div class="admin-error" id="admin-login-error"></div><div class="admin-field"><label for="admin-identity" data-i18n="admin.login.identity">${adminEscape(adminI18n.t('admin.login.identity'))}</label><input id="admin-identity" name="identity" required autocomplete="username" placeholder="${adminEscape(adminI18n.t('auth.identityPlaceholder'))}" data-i18n-placeholder="auth.identityPlaceholder"></div><div class="admin-field"><label for="admin-password" data-i18n="admin.login.password">${adminEscape(adminI18n.t('admin.login.password'))}</label><input id="admin-password" name="password" type="password" required autocomplete="current-password" placeholder="••••••••"></div><button class="admin-btn admin-btn-primary admin-btn-block" type="submit"><span data-i18n="admin.login.enter">${adminEscape(adminI18n.t('admin.login.enter'))}</span> ${adminIcon('arrow')}</button><div class="admin-demo-note"><strong data-i18n="admin.login.securityLabel">${adminEscape(adminI18n.t('admin.login.securityLabel'))}</strong><br><span data-i18n="admin.login.securityBody">${adminEscape(adminI18n.t('admin.login.securityBody'))}</span><span data-i18n="admin.login.passwordNote">${adminEscape(adminI18n.t('admin.login.passwordNote'))}</span></div></form></div>
  </section><svg width="0" height="0" style="position:absolute">${Object.entries(iconPaths).map(([name, path]) => `<symbol id="admin-${name}" viewBox="0 0 24 24">${path}</symbol>`).join('')}</svg>`;
  applyAdminTranslations();
}

function renderShell() {
  document.title = adminI18n.t('admin.pageTitle');
  const navigation = [
    ['dashboard', 'admin.shell.dashboard'], ['products', 'admin.shell.products'],
    ['orders', 'admin.shell.orders'], ['messages', 'admin.shell.messages'],
    ['customers', 'admin.shell.customers'], ['sales', 'admin.shell.sales'],
    ['content', 'admin.content.nav'], ['settings', 'admin.shell.settings']
  ];
  adminApp.innerHTML = `<div class="admin-shell">
    <aside class="admin-sidebar" id="admin-sidebar">
      <div class="admin-sidebar-brand"><span>D</span><div><strong data-i18n="brand.name">${adminEscape(adminI18n.t('brand.name'))}</strong><small data-i18n="brand.adminConsole">${adminEscape(adminI18n.t('brand.adminConsole'))}</small></div></div>
      <div class="admin-nav-label" data-i18n="admin.shell.mainMenu">${adminEscape(adminI18n.t('admin.shell.mainMenu'))}</div>
      <nav class="admin-nav">${navigation.map(([view, label]) => `<button type="button" data-admin-view="${view}" class="${state.view === view ? 'active' : ''}">${adminIcon(view === 'content' ? 'edit' : view)}<span data-i18n="${adminEscape(label)}">${adminEscape(adminI18n.t(label))}</span>${view === 'messages' ? '<b class="admin-nav-badge" id="admin-message-badge" hidden></b>' : ''}</button>`).join('')}</nav>
      <div class="admin-sidebar-bottom"><a href="/" target="_blank">${adminIcon('store')} <span data-i18n="admin.shell.storefront">${adminEscape(adminI18n.t('admin.shell.storefront'))}</span></a><button type="button" data-admin-action="logout">${adminIcon('logout')} <span data-i18n="admin.shell.logout">${adminEscape(adminI18n.t('admin.shell.logout'))}</span></button></div>
    </aside>
    <div class="admin-mobile-overlay" id="admin-mobile-overlay" data-admin-action="close-sidebar"></div>
    <div class="admin-main">
      <header class="admin-topbar">
        <div class="admin-topbar-title"><button class="admin-icon admin-menu-toggle" type="button" data-admin-action="toggle-sidebar" aria-label="${adminEscape(adminI18n.t('admin.shell.menuAria'))}" data-i18n-aria="admin.shell.menuAria">${adminIcon('menu')}</button><div><h1 id="admin-view-title" data-i18n="${adminEscape(adminViewTitles[state.view][0])}">${adminEscape(adminI18n.t(adminViewTitles[state.view][0]))}</h1><p data-i18n="${adminEscape(adminViewTitles[state.view][1])}">${adminEscape(adminI18n.t(adminViewTitles[state.view][1]))}</p></div></div>
        <div class="admin-profile">${adminLanguageSwitch()}<button class="admin-notification-bell" type="button" data-admin-action="show-notifications" aria-label="${adminEscape(adminI18n.t('admin.shell.notificationsAria'))}" data-i18n-aria="admin.shell.notificationsAria">${adminIcon('bell')}<b id="admin-notification-badge" hidden></b></button><div class="admin-profile-avatar product-name">${adminEscape(state.user.name.charAt(0))}</div><div><strong class="product-name">${adminEscape(state.user.name)}</strong><small data-i18n="admin.shell.administrator">${adminEscape(adminI18n.t('admin.shell.administrator'))}</small></div></div>
      </header>
      <main class="admin-content" id="admin-content"></main>
    </div>
  </div><svg width="0" height="0" style="position:absolute">${Object.entries(iconPaths).map(([name, path]) => `<symbol id="admin-${name}" viewBox="0 0 24 24">${path}</symbol>`).join('')}</svg>`;
  applyAdminTranslations(adminApp);
  showView(state.view);
  startAdminRealtime();
}

async function showView(view) {
  const request = ++state.viewRequest;
  state.view = view;
  document.querySelectorAll('[data-admin-view]').forEach(button => button.classList.toggle('active', button.dataset.adminView === view));
  const title = document.getElementById('admin-view-title');
  const subtitle = document.querySelector('.admin-topbar p');
  if (title) {
    title.dataset.i18n = adminViewTitles[view][0];
    title.textContent = adminI18n.t(adminViewTitles[view][0]);
  }
  if (subtitle) {
    subtitle.dataset.i18n = adminViewTitles[view][1];
    subtitle.textContent = adminI18n.t(adminViewTitles[view][1]);
  }
  closeAdminSidebar();
  const content = document.getElementById('admin-content');
  content.innerHTML = `<div class="admin-loader" style="min-height:300px"><span></span><p data-i18n="common.loadingData">${adminEscape(adminI18n.t('common.loadingData'))}</p></div>`;
  applyAdminTranslations(content);
  try {
    if (view === 'dashboard') await renderDashboard();
    else if (view === 'products') await renderProducts();
    else if (view === 'orders') await renderOrders();
    else if (view === 'notifications') await renderNotifications();
    else if (view === 'messages') await renderMessages();
    else if (view === 'customers') await renderCustomers();
    else if (view === 'sales') await renderSales();
    else if (view === 'content') await renderContent();
    else if (view === 'settings') await renderSettings();
    if (request !== state.viewRequest) return;
  } catch (error) {
    if (request !== state.viewRequest) return;
    content.innerHTML = `<div class="admin-empty"><h3 data-i18n="admin.loadFailed">${adminEscape(adminI18n.t('admin.loadFailed'))}</h3><p>${adminEscape(error.message)}</p><button class="admin-btn admin-btn-outline" type="button" data-admin-view="${adminEscape(view)}"><span data-i18n="common.retry">${adminEscape(adminI18n.t('common.retry'))}</span></button></div>`;
  }
  applyAdminTranslations(content);
}

function statCard(labelKey, value, note, icon, color = '') {
  return `<article class="admin-stat-card"><div class="admin-stat-top"><span data-i18n="${adminEscape(labelKey)}">${adminEscape(adminI18n.t(labelKey))}</span><div class="admin-stat-icon ${color}">${adminIcon(icon)}</div></div><h3>${adminEscape(value)}</h3><p>${adminEscape(note)}</p></article>`;
}

function salesChart(daily) {
  const values = Array.from({ length: 7 }, (_, index) => {
    const date = new Date();
    date.setDate(date.getDate() - (6 - index));
    const key = date.toISOString().slice(0, 10);
    return { key, label: adminI18n.formatDate(date, { weekday: 'short' }), revenue: Number(daily.find(item => item.date === key)?.revenue || 0) };
  });
  const max = Math.max(...values.map(item => item.revenue), 1);
  return `<div class="admin-chart">${values.map(item => `<div class="admin-chart-column"><span class="admin-chart-value">${adminEscape(item.revenue ? taka(item.revenue) : '—')}</span><div class="admin-chart-bar" style="height:${Math.max(4, item.revenue / max * 150)}px" title="${adminEscape(taka(item.revenue))}"></div><span class="admin-chart-label">${adminEscape(item.label)}</span></div>`).join('')}</div>`;
}

async function renderDashboard() {
  const [stats, products] = await Promise.all([adminApi('/api/admin/stats'), adminApi('/api/admin/products')]);
  state.stats = stats.stats;
  state.products = products.products;
  const lowStock = state.products.filter(product => product.stock <= 5).slice(0, 5);
  const content = document.getElementById('admin-content');
  content.innerHTML = `<div class="admin-welcome"><small>${adminEscape(adminI18n.formatDate(new Date(), { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }))}</small><h2 class="product-name">${adminEscape(adminI18n.t('admin.dashboard.greeting', { name: state.user.name }))}</h2><p data-i18n="admin.dashboard.description">${adminEscape(adminI18n.t('admin.dashboard.description'))}</p></div><div class="admin-stat-grid">${statCard('admin.dashboard.revenue', taka(stats.stats.revenue), adminI18n.t('admin.dashboard.revenueNote'), 'money', 'green')}${statCard('admin.dashboard.orders', bn(stats.stats.orders), adminI18n.t('admin.dashboard.pendingNote', { count: bn(stats.stats.pendingOrders) }), 'orders', 'blue')}${statCard('admin.dashboard.products', bn(stats.stats.products), adminI18n.t('admin.dashboard.lowStockNote', { count: bn(stats.stats.lowStock) }), 'product', 'gold')}${statCard('admin.dashboard.customers', bn(stats.stats.customers), adminI18n.t('admin.dashboard.accountNote'), 'customers')}</div><div class="admin-dashboard-grid"><section class="admin-card"><div class="admin-card-head"><div><h3 data-i18n="admin.dashboard.weekSales">${adminEscape(adminI18n.t('admin.dashboard.weekSales'))}</h3><p data-i18n="admin.dashboard.dailyRevenue">${adminEscape(adminI18n.t('admin.dashboard.dailyRevenue'))}</p></div>${adminIcon('sales')}</div><div class="admin-card-body">${salesChart(stats.daily)}</div></section><section class="admin-card"><div class="admin-card-head"><div><h3 data-i18n="admin.dashboard.lowStockProducts">${adminEscape(adminI18n.t('admin.dashboard.lowStockProducts'))}</h3><p data-i18n="admin.dashboard.lowStockThreshold">${adminEscape(adminI18n.t('admin.dashboard.lowStockThreshold'))}</p></div><button class="admin-btn admin-btn-outline admin-btn-sm" type="button" data-admin-view="products"><span data-i18n="common.viewAll">${adminEscape(adminI18n.t('common.viewAll'))}</span></button></div><div class="admin-card-body">${lowStock.length ? `<div class="admin-low-stock">${lowStock.map(product => `<div class="admin-low-item"><img src="${adminImageSrc(product.image)}" alt=""><div><strong class="product-name">${adminEscape(adminI18n.localizedProductName(product))}</strong><small class="product-name">${adminEscape(adminI18n.localizedCategoryName(product))}</small></div><span>${adminEscape(adminI18n.t(product.stock === 1 ? 'common.countProductOne' : 'common.countProducts', { count: bn(product.stock) }))}</span></div>`).join('')}</div>` : `<div class="admin-empty" data-i18n="admin.dashboard.stockSufficient">${adminEscape(adminI18n.t('admin.dashboard.stockSufficient'))}</div>`}</div></section></div><section class="admin-card" style="margin-top:22px"><div class="admin-card-head"><div><h3 data-i18n="admin.dashboard.recentOrders">${adminEscape(adminI18n.t('admin.dashboard.recentOrders'))}</h3><p data-i18n="admin.dashboard.latestOrders">${adminEscape(adminI18n.t('admin.dashboard.latestOrders'))}</p></div><button class="admin-btn admin-btn-outline admin-btn-sm" type="button" data-admin-view="orders"><span data-i18n="admin.dashboard.allOrders">${adminEscape(adminI18n.t('admin.dashboard.allOrders'))}</span></button></div><div class="admin-table-wrap"><table class="admin-table"><thead><tr><th data-i18n="common.order">${adminEscape(adminI18n.t('common.order'))}</th><th data-i18n="common.customer">${adminEscape(adminI18n.t('common.customer'))}</th><th data-i18n="common.payment">${adminEscape(adminI18n.t('common.payment'))}</th><th data-i18n="common.total">${adminEscape(adminI18n.t('common.total'))}</th><th data-i18n="common.status">${adminEscape(adminI18n.t('common.status'))}</th></tr></thead><tbody>${stats.recentOrders.map(order => `<tr><td><strong class="product-name">${adminEscape(order.order_number)}</strong><br><small>${adminEscape(adminDate(order.created_at))}</small></td><td><span class="product-name">${adminEscape(order.customer_name)}</span><br><small class="product-name">${adminEscape(order.phone)}</small></td><td>${adminPaymentHtml(order.payment_method)}</td><td><strong>${taka(order.total)}</strong></td><td>${adminStatus(order.status)}</td></tr>`).join('')}</tbody></table></div></section>`;
  applyAdminTranslations(content);
}

async function loadProducts() {
  const data = await adminApi('/api/admin/products');
  state.products = data.products;
}

function filteredProducts() {
  const q = (document.getElementById('admin-product-search')?.value || '').trim().toLowerCase();
  const category = document.getElementById('admin-product-category')?.value || '';
  return state.products.filter(product => (!q || `${product.name} ${product.nameBn} ${product.descriptionEn || ''}`.toLowerCase().includes(q)) && (!category || product.category === category));
}

function productTable(products) {
  if (!products.length) return `<div class="admin-empty" data-i18n="admin.products.noProducts">${adminEscape(adminI18n.t('admin.products.noProducts'))}</div>`;
  return `<div class="admin-table-wrap"><table class="admin-table"><thead><tr><th data-i18n="common.product">${adminEscape(adminI18n.t('common.product'))}</th><th data-i18n="common.category">${adminEscape(adminI18n.t('common.category'))}</th><th data-i18n="common.price">${adminEscape(adminI18n.t('common.price'))}</th><th data-i18n="common.stock">${adminEscape(adminI18n.t('common.stock'))}</th><th data-i18n="common.rating">${adminEscape(adminI18n.t('common.rating'))}</th><th data-i18n="common.action">${adminEscape(adminI18n.t('common.action'))}</th></tr></thead><tbody>${products.map(product => `<tr><td><div class="admin-table-product"><img src="${adminImageSrc(product.image)}" alt=""><div><strong class="product-name">${adminEscape(adminI18n.localizedProductName(product))}</strong><small class="product-name">${adminEscape(product.name)}</small></div></div></td><td><span class="product-name">${adminEscape(adminI18n.localizedCategoryName(product))}</span></td><td><strong>${taka(product.price)}</strong>${product.originalPrice > product.price ? `<br><del style="color:var(--admin-muted);font-size:9px">${taka(product.originalPrice)}</del>` : ''}</td><td><span class="admin-status ${product.stock <= 5 ? 'cancelled' : 'delivered'}">${adminEscape(adminI18n.t(product.stock === 1 ? 'common.countProductOne' : 'common.countProducts', { count: bn(product.stock) }))}</span></td><td>${bn(product.rating.toFixed(1))} ★</td><td><div class="admin-table-actions"><button class="admin-btn admin-btn-outline admin-btn-sm" type="button" data-admin-action="edit-product" data-id="${adminEscape(product.id)}">${adminIcon('edit')} <span data-i18n="common.edit">${adminEscape(adminI18n.t('common.edit'))}</span></button><button class="admin-btn admin-btn-danger admin-btn-sm" type="button" data-admin-action="delete-product" data-id="${adminEscape(product.id)}" aria-label="${adminEscape(adminI18n.t('common.delete'))}" data-i18n-aria="common.delete">${adminIcon('trash')}</button></div></td></tr>`).join('')}</tbody></table></div><div class="admin-pagination-note">${adminEscape(adminI18n.t('admin.products.showing', { count: bn(products.length) }))}</div>`;
}

function renderFilteredProducts() {
  const root = document.getElementById('admin-product-table');
  if (!root) return;
  root.innerHTML = productTable(filteredProducts());
  applyAdminTranslations(root);
}

async function renderProducts() {
  await loadProducts();
  const content = document.getElementById('admin-content');
  content.innerHTML = `<div class="admin-page-heading"><div><h2 data-i18n="admin.products.title">${adminEscape(adminI18n.t('admin.products.title'))}</h2><p>${adminEscape(adminI18n.t('admin.products.description', { count: bn(state.products.length) }))}</p></div><button class="admin-btn admin-btn-primary" type="button" data-admin-action="add-product">${adminIcon('plus')} <span data-i18n="admin.products.addNew">${adminEscape(adminI18n.t('admin.products.addNew'))}</span></button></div><section class="admin-card"><div class="admin-toolbar" style="padding:17px 18px 0;margin-bottom:0"><div class="admin-toolbar-left"><div class="admin-search">${adminIcon('search')}<input id="admin-product-search" type="search" placeholder="${adminEscape(adminI18n.t('admin.products.search'))}" data-i18n-placeholder="admin.products.search" aria-label="${adminEscape(adminI18n.t('header.searchAria'))}" data-i18n-aria="header.searchAria"></div><select class="admin-filter-select" id="admin-product-category" data-admin-category-options aria-label="${adminEscape(adminI18n.t('common.category'))}" data-i18n-aria="common.category"><option value="" data-i18n="category.all">${adminEscape(adminI18n.t('category.all'))}</option>${adminCategoryOptions()}</select></div><span style="color:var(--admin-muted);font-size:10px" data-i18n="admin.products.changePriceNote">${adminEscape(adminI18n.t('admin.products.changePriceNote'))}</span></div><div id="admin-product-table">${productTable(state.products)}</div></section>`;
  applyAdminTranslations(content);
}

function openProductForm(product = null) {
  const titleKey = product ? 'admin.products.edit' : 'admin.products.add';
  const submitKey = product ? 'admin.products.saveChanges' : 'admin.products.addAction';
  adminModal.className = 'admin-modal large';
  adminModal.innerHTML = `<div class="admin-modal-head"><h2 data-i18n="${titleKey}">${adminEscape(adminI18n.t(titleKey))}</h2><button class="admin-modal-close" type="button" data-admin-action="close-modal" aria-label="${adminEscape(adminI18n.t('common.close'))}" data-i18n-aria="common.close">${adminIcon('close')}</button></div>
    <form class="admin-modal-body" data-admin-form="product" data-id="${adminEscape(product?.id || '')}">
      <div class="admin-error" id="admin-form-error"></div>
      <div style="display:grid;grid-template-columns:190px 1fr;gap:22px">
        <div><label class="admin-upload-box" id="admin-upload-box" for="admin-product-image">${product ? `<img id="admin-image-preview" src="${adminImageSrc(product.image)}" alt="${adminEscape(adminI18n.t('admin.products.imageAlt'))}" data-i18n-alt="admin.products.imageAlt">` : `${adminIcon('upload')}<strong data-i18n="admin.products.uploadImage">${adminEscape(adminI18n.t('admin.products.uploadImage'))}</strong><small data-i18n="admin.products.imageOptional">${adminEscape(adminI18n.t('admin.products.imageOptional'))}</small>`}</label><input id="admin-product-image" type="file" name="imageFile" accept="image/jpeg,image/png,image/webp" hidden><small style="display:block;margin-top:8px;color:var(--admin-muted)" data-i18n="admin.products.imageHelp">${adminEscape(adminI18n.t('admin.products.imageHelp'))}</small></div>
        <div class="admin-form-grid">
          <div class="admin-field"><label for="product-name-bn" data-i18n="admin.products.banglaName">${adminEscape(adminI18n.t('admin.products.banglaName'))}</label><input id="product-name-bn" name="nameBn" required value="${adminEscape(product?.nameBn || '')}"></div>
          <div class="admin-field"><label for="product-name" data-i18n="admin.products.englishName">${adminEscape(adminI18n.t('admin.products.englishName'))}</label><input id="product-name" name="name" required value="${adminEscape(product?.name || '')}"></div>
          <div class="admin-field"><label for="product-category"><span data-i18n="common.category">${adminEscape(adminI18n.t('common.category'))}</span> *</label><select id="product-category" name="category" data-admin-category-options required>${adminCategoryOptions(product?.category || '')}</select></div>
          <div class="admin-field"><label for="product-category-bn" data-i18n="admin.products.categoryBn">${adminEscape(adminI18n.t('admin.products.categoryBn'))}</label><input id="product-category-bn" name="categoryBn" required value="${adminEscape(product?.categoryBn || '')}"></div>
          <div class="admin-field"><label for="product-price"><span data-i18n="common.price">${adminEscape(adminI18n.t('common.price'))}</span> (BDT) *</label><input id="product-price" name="price" type="number" min="0" required value="${adminEscape(product?.price ?? '')}"></div>
          <div class="admin-field"><label for="product-original" data-i18n="admin.products.offerPrice">${adminEscape(adminI18n.t('admin.products.offerPrice'))}</label><input id="product-original" name="originalPrice" type="number" min="0" required value="${adminEscape(product?.originalPrice ?? '')}"></div>
          <div class="admin-field"><label for="product-stock"><span data-i18n="common.stock">${adminEscape(adminI18n.t('common.stock'))}</span> *</label><input id="product-stock" name="stock" type="number" min="0" required value="${adminEscape(product?.stock ?? '')}"></div>
          <div class="admin-field"><label for="product-badge" data-i18n="admin.products.bengaliBadge">${adminEscape(adminI18n.t('admin.products.bengaliBadge'))}</label><input id="product-badge" name="badge" value="${adminEscape(product?.badge || '')}" placeholder="${adminEscape(adminI18n.t('admin.products.badgePlaceholder'))}" data-i18n-placeholder="admin.products.badgePlaceholder"></div>
          <div class="admin-field"><label for="product-badge-en" data-i18n="admin.products.englishBadge">${adminEscape(adminI18n.t('admin.products.englishBadge'))}</label><input id="product-badge-en" name="badgeEn" value="${adminEscape(product?.badgeEn || '')}" placeholder="${adminEscape(adminI18n.t('admin.products.badgePlaceholder'))}" data-i18n-placeholder="admin.products.badgePlaceholder"></div>
          <div class="admin-field"><label for="product-rating" data-i18n="common.rating">${adminEscape(adminI18n.t('common.rating'))}</label><input id="product-rating" name="rating" type="number" min="0" max="5" step="0.1" value="${adminEscape(product?.rating ?? 4.5)}"></div>
          <div class="admin-field"><label for="product-reviews" data-i18n="admin.products.reviewCount">${adminEscape(adminI18n.t('admin.products.reviewCount'))}</label><input id="product-reviews" name="reviews" type="number" min="0" value="${adminEscape(product?.reviews ?? 0)}"></div>
          <div class="admin-field full"><label for="product-description" data-i18n="admin.products.bengaliDescription">${adminEscape(adminI18n.t('admin.products.bengaliDescription'))}</label><textarea id="product-description" name="description" required minlength="10">${adminEscape(product?.description || '')}</textarea></div>
          <div class="admin-field full"><label for="product-description-en" data-i18n="admin.products.englishDescription">${adminEscape(adminI18n.t('admin.products.englishDescription'))}</label><textarea id="product-description-en" name="descriptionEn">${adminEscape(product?.descriptionEn || '')}</textarea><small data-i18n="admin.products.englishDescriptionHint">${adminEscape(adminI18n.t('admin.products.englishDescriptionHint'))}</small></div>
          <label class="admin-field full" style="display:flex;align-items:center;gap:8px"><input type="checkbox" name="featured" ${product?.featured ? 'checked' : ''} style="width:auto"> <span data-i18n="admin.products.featured">${adminEscape(adminI18n.t('admin.products.featured'))}</span></label>
        </div>
      </div>
      <div class="admin-save-bar"><button class="admin-btn admin-btn-outline" type="button" data-admin-action="close-modal"><span data-i18n="common.cancel">${adminEscape(adminI18n.t('common.cancel'))}</span></button><button class="admin-btn admin-btn-primary" type="submit">${adminIcon('check')} <span data-i18n="${submitKey}">${adminEscape(adminI18n.t(submitKey))}</span></button></div>
    </form>`;
  adminModalOverlay.classList.add('show');
  applyAdminTranslations(adminModal);
}

async function saveProduct(form) {
  const button = form.querySelector('button[type="submit"]');
  const errorElement = document.getElementById('admin-form-error');
  const data = new FormData(form);
  const id = form.dataset.id;
  button.disabled = true;
  errorElement.classList.remove('show');
  try {
    let image = '';
    const file = data.get('imageFile');
    if (file && file.size) {
      const uploadData = new FormData();
      uploadData.append('image', file);
      const uploaded = await adminApi('/api/admin/upload', { method: 'POST', body: uploadData });
      image = uploaded.image;
    }
    const current = id ? state.products.find(product => product.id === Number(id)) : null;
    const payload = {
      nameBn: data.get('nameBn'), name: data.get('name'), category: data.get('category'),
      categoryBn: data.get('categoryBn'), price: Number(data.get('price')),
      originalPrice: Number(data.get('originalPrice')), stock: Number(data.get('stock')),
      badge: data.get('badge'), badgeEn: data.get('badgeEn'), rating: Number(data.get('rating')), reviews: Number(data.get('reviews')),
      description: data.get('description'), descriptionEn: data.get('descriptionEn'), featured: data.get('featured') === 'on',
      image: image || current?.image || ''
    };
    await adminApi(id ? `/api/admin/products/${id}` : '/api/admin/products', { method: id ? 'PUT' : 'POST', body: JSON.stringify(payload) });
    closeAdminModal();
    adminShowToast(adminI18n.t(id ? 'admin.products.updated' : 'admin.products.added'));
    await loadProducts();
    if (state.view === 'products') await renderProducts();
  } catch (error) {
    errorElement.textContent = error.message;
    errorElement.classList.add('show');
    button.disabled = false;
  }
}

async function deleteProduct(id) {
  const product = state.products.find(item => item.id === id);
  if (!product || !window.confirm(adminI18n.t('admin.products.deleteConfirm', { name: adminI18n.localizedProductName(product) }))) return;
  try {
    await adminApi(`/api/admin/products/${id}`, { method: 'DELETE' });
    adminShowToast(adminI18n.t('admin.products.deleted'));
    await loadProducts();
    await renderProducts();
  } catch (error) {
    adminShowToast(error.message, true);
  }
}

async function loadOrders() {
  const data = await adminApi('/api/admin/orders');
  state.orders = data.orders;
}

function filteredOrders() {
  const q = (document.getElementById('admin-order-search')?.value || '').trim().toLowerCase();
  const status = document.getElementById('admin-order-status')?.value || '';
  return state.orders.filter(order => (!q || `${order.order_number} ${order.customer_name} ${order.phone}`.toLowerCase().includes(q)) && (!status || order.status === status));
}

function orderTable(orders) {
  if (!orders.length) return `<div class="admin-empty" data-i18n="admin.orders.noOrders">${adminEscape(adminI18n.t('admin.orders.noOrders'))}</div>`;
  return `<div class="admin-table-wrap"><table class="admin-table"><thead><tr><th data-i18n="admin.orders.orderNumber">${adminEscape(adminI18n.t('admin.orders.orderNumber'))}</th><th data-i18n="common.customer">${adminEscape(adminI18n.t('common.customer'))}</th><th data-i18n="common.date">${adminEscape(adminI18n.t('common.date'))}</th><th data-i18n="common.payment">${adminEscape(adminI18n.t('common.payment'))}</th><th data-i18n="common.total">${adminEscape(adminI18n.t('common.total'))}</th><th data-i18n="common.status">${adminEscape(adminI18n.t('common.status'))}</th><th data-i18n="common.action">${adminEscape(adminI18n.t('common.action'))}</th></tr></thead><tbody>${orders.map(order => `<tr><td><strong class="product-name">${adminEscape(order.order_number)}</strong></td><td><span class="product-name">${adminEscape(order.customer_name)}</span><br><small class="product-name">${adminEscape(order.phone)}</small></td><td>${adminEscape(adminDate(order.created_at))}</td><td>${adminPaymentHtml(order.payment_method)}</td><td><strong>${taka(order.total)}</strong></td><td>${adminStatus(order.status)}</td><td><button class="admin-btn admin-btn-outline admin-btn-sm" type="button" data-admin-action="view-order" data-id="${adminEscape(order.id)}">${adminIcon('eye')} <span data-i18n="common.view">${adminEscape(adminI18n.t('common.view'))}</span></button></td></tr>`).join('')}</tbody></table></div><div class="admin-pagination-note">${adminEscape(adminI18n.t('admin.orders.showing', { count: bn(orders.length) }))}</div>`;
}

function renderFilteredOrders() {
  const root = document.getElementById('admin-order-table');
  if (!root) return;
  root.innerHTML = orderTable(filteredOrders());
  applyAdminTranslations(root);
}

async function renderOrders() {
  await loadOrders();
  const content = document.getElementById('admin-content');
  content.innerHTML = `<div class="admin-page-heading"><div><h2 data-i18n="admin.orders.title">${adminEscape(adminI18n.t('admin.orders.title'))}</h2><p data-i18n="admin.orders.description">${adminEscape(adminI18n.t('admin.orders.description'))}</p></div></div><section class="admin-card"><div class="admin-toolbar" style="padding:17px 18px 0;margin-bottom:0"><div class="admin-toolbar-left"><div class="admin-search">${adminIcon('search')}<input id="admin-order-search" type="search" placeholder="${adminEscape(adminI18n.t('admin.orders.search'))}" data-i18n-placeholder="admin.orders.search" aria-label="${adminEscape(adminI18n.t('admin.orders.search'))}" data-i18n-aria="admin.orders.search"></div><select class="admin-filter-select" id="admin-order-status" data-admin-status-options aria-label="${adminEscape(adminI18n.t('common.status'))}" data-i18n-aria="common.status"><option value="" data-i18n="admin.orders.allStatuses">${adminEscape(adminI18n.t('admin.orders.allStatuses'))}</option>${adminStatusOptions()}</select></div></div><div id="admin-order-table">${orderTable(state.orders)}</div></section>`;
  applyAdminTranslations(content);
}

function nextOrderActions(order) {
  const transitions = {
    pending: [['confirmed', 'admin.orders.actionConfirm', 'success'], ['cancelled', 'admin.orders.actionCancel', 'danger']],
    confirmed: [['processing', 'admin.orders.actionProcessing', 'primary'], ['cancelled', 'admin.orders.actionCancel', 'danger']],
    processing: [['shipped', 'admin.orders.actionShip', 'primary'], ['cancelled', 'admin.orders.actionCancel', 'danger']],
    shipped: [['delivered', 'admin.orders.actionDelivered', 'success'], ['cancelled', 'admin.orders.actionCancel', 'danger']],
    delivered: [], cancelled: []
  };
  return (transitions[order.status] || []).map(([status, labelKey, style]) => `<button class="admin-btn admin-btn-${style} admin-btn-sm" type="button" data-admin-action="order-status" data-id="${adminEscape(order.id)}" data-status="${adminEscape(status)}">${adminIcon(status === 'cancelled' ? 'cancel' : 'check')} <span data-i18n="${labelKey}">${adminEscape(adminI18n.t(labelKey))}</span></button>`).join('');
}

async function openOrderDetails(id) {
  const { order } = await adminApi(`/api/admin/orders/${id}`);
  adminModal.className = 'admin-modal large';
  adminModal.innerHTML = `<div class="admin-modal-head"><h2 data-i18n="admin.orders.details">${adminEscape(adminI18n.t('admin.orders.details'))}</h2><button class="admin-modal-close" type="button" data-admin-action="close-modal" aria-label="${adminEscape(adminI18n.t('common.close'))}" data-i18n-aria="common.close">${adminIcon('close')}</button></div><div class="admin-modal-body"><div class="admin-order-meta"><div><small data-i18n="admin.orders.orderNumber">${adminEscape(adminI18n.t('admin.orders.orderNumber'))}</small><strong class="product-name">${adminEscape(order.order_number)}</strong></div><div><small data-i18n="admin.orders.orderDate">${adminEscape(adminI18n.t('admin.orders.orderDate'))}</small><strong>${adminEscape(adminDate(order.created_at))}</strong></div><div><small data-i18n="order.currentStatus">${adminEscape(adminI18n.t('order.currentStatus'))}</small>${adminStatus(order.status)}</div><div><small data-i18n="common.payment">${adminEscape(adminI18n.t('common.payment'))}</small><strong>${adminPaymentHtml(order.payment_method)}</strong></div><div><small data-i18n="admin.orders.transactionId">${adminEscape(adminI18n.t('admin.orders.transactionId'))}</small><strong class="product-name">${adminEscape(order.transaction_id || '—')}</strong></div><div><small data-i18n="admin.orders.paymentNumber">${adminEscape(adminI18n.t('admin.orders.paymentNumber'))}</small><strong class="product-name">${adminEscape(order.payment_number || '—')}</strong></div></div><div class="admin-order-address"><strong class="product-name">${adminEscape(order.customer_name)} • ${adminEscape(order.phone)}</strong><span class="product-name">${adminEscape(order.address)}</span><br>${adminEscape(adminI18n.t(order.area === 'inside' ? 'cart.insideDhaka' : 'cart.outsideDhaka'))}${order.email ? ` • <span class="product-name">${adminEscape(order.email)}</span>` : ''}${order.note ? `<br><em class="product-name">${adminEscape(adminI18n.t('order.note', { note: order.note }))}</em>` : ''}</div><div class="admin-order-items">${order.items.map(item => `<div class="admin-order-item"><img src="${adminImageSrc(item.productImage)}" alt=""><div><strong class="product-name">${adminEscape(item.productName)}</strong><small>${taka(item.price)} × ${bn(item.quantity)}</small></div><span>${taka(item.price * item.quantity)}</span></div>`).join('')}</div><div class="summary-row" style="display:flex;justify-content:space-between;margin-top:15px"><span data-i18n="common.subtotal">${adminEscape(adminI18n.t('common.subtotal'))}</span><strong>${taka(order.subtotal)}</strong></div><div class="summary-row" style="display:flex;justify-content:space-between"><span data-i18n="common.delivery">${adminEscape(adminI18n.t('common.delivery'))}</span><strong>${order.delivery_charge ? taka(order.delivery_charge) : adminEscape(adminI18n.t('common.free'))}</strong></div><div class="admin-order-footer"><strong>${adminEscape(adminI18n.t('order.totalWithAmount', { amount: taka(order.total) }))}</strong><div style="display:flex;gap:8px;flex-wrap:wrap">${nextOrderActions(order)}</div></div></div>`;
  adminModal.dataset.orderId = String(id);
  adminModalOverlay.classList.add('show');
  applyAdminTranslations(adminModal);
}

async function updateOrderStatus(id, status) {
  if (status === 'cancelled' && !window.confirm(adminI18n.t('admin.orders.cancelConfirm'))) return;
  try {
    await adminApi(`/api/admin/orders/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) });
    closeAdminModal();
    adminShowToast(adminI18n.t('admin.orders.updated'));
    await loadOrders();
    if (state.view === 'orders') await renderOrders();
    else if (state.view === 'dashboard') await renderDashboard();
  } catch (error) {
    adminShowToast(error.message, true);
  }
}

async function renderCustomers() {
  const { customers, registered } = await adminApi('/api/admin/customers');
  const content = document.getElementById('admin-content');
  content.innerHTML = `<div class="admin-page-heading"><div><h2 data-i18n="admin.customers.title">${adminEscape(adminI18n.t('admin.customers.title'))}</h2><p data-i18n="admin.customers.description">${adminEscape(adminI18n.t('admin.customers.description'))}</p></div></div><section class="admin-card"><div class="admin-card-head"><div><h3 data-i18n="admin.customers.orderingCustomers">${adminEscape(adminI18n.t('admin.customers.orderingCustomers'))}</h3><p data-i18n="admin.customers.sortedByMobile">${adminEscape(adminI18n.t('admin.customers.sortedByMobile'))}</p></div><span style="font-size:11px;color:var(--admin-muted)">${adminEscape(adminI18n.t('common.countCustomers', { count: bn(customers.length) }))}</span></div><div class="admin-table-wrap"><table class="admin-table"><thead><tr><th data-i18n="common.name">${adminEscape(adminI18n.t('common.name'))}</th><th data-i18n="common.mobile">${adminEscape(adminI18n.t('common.mobile'))}</th><th data-i18n="common.email">${adminEscape(adminI18n.t('common.email'))}</th><th data-i18n="common.order">${adminEscape(adminI18n.t('common.order'))}</th><th data-i18n="admin.customers.totalSpent">${adminEscape(adminI18n.t('admin.customers.totalSpent'))}</th><th data-i18n="admin.customers.lastOrder">${adminEscape(adminI18n.t('admin.customers.lastOrder'))}</th></tr></thead><tbody>${customers.map(customer => `<tr><td><strong class="product-name">${adminEscape(customer.name)}</strong></td><td><span class="product-name">${adminEscape(customer.phone)}</span></td><td><span class="product-name">${adminEscape(customer.email || '—')}</span></td><td>${bn(customer.orders)}</td><td><strong>${taka(customer.spent)}</strong></td><td>${adminEscape(adminDate(customer.lastOrder))}</td></tr>`).join('') || `<tr><td colspan="6" class="admin-empty" data-i18n="admin.customers.noCustomers">${adminEscape(adminI18n.t('admin.customers.noCustomers'))}</td></tr>`}</tbody></table></div></section><section class="admin-card" style="margin-top:22px"><div class="admin-card-head"><div><h3 data-i18n="admin.customers.registeredAccounts">${adminEscape(adminI18n.t('admin.customers.registeredAccounts'))}</h3><p data-i18n="admin.customers.registeredDescription">${adminEscape(adminI18n.t('admin.customers.registeredDescription'))}</p></div><span style="font-size:11px;color:var(--admin-muted)">${adminEscape(adminI18n.t('common.countCustomers', { count: bn(registered.length) }))}</span></div><div class="admin-table-wrap"><table class="admin-table"><thead><tr><th data-i18n="common.name">${adminEscape(adminI18n.t('common.name'))}</th><th data-i18n="common.email">${adminEscape(adminI18n.t('common.email'))}</th><th data-i18n="common.mobile">${adminEscape(adminI18n.t('common.mobile'))}</th><th data-i18n="admin.customers.accountCreated">${adminEscape(adminI18n.t('admin.customers.accountCreated'))}</th></tr></thead><tbody>${registered.map(customer => `<tr><td><strong class="product-name">${adminEscape(customer.name)}</strong></td><td><span class="product-name">${adminEscape(customer.email)}</span></td><td><span class="product-name">${adminEscape(customer.phone)}</span></td><td>${adminEscape(adminDate(customer.created_at))}</td></tr>`).join('') || `<tr><td colspan="4" class="admin-empty" data-i18n="admin.customers.noAccounts">${adminEscape(adminI18n.t('admin.customers.noAccounts'))}</td></tr>`}</tbody></table></div></section>`;
  applyAdminTranslations(content);
}

async function renderSales() {
  const [stats, orders] = await Promise.all([adminApi('/api/admin/stats'), adminApi('/api/admin/orders')]);
  const paymentTotal = Math.max(...stats.payments.map(item => Number(item.revenue)), 1);
  const content = document.getElementById('admin-content');
  content.innerHTML = `<div class="admin-page-heading"><div><h2 data-i18n="admin.sales.title">${adminEscape(adminI18n.t('admin.sales.title'))}</h2><p data-i18n="admin.sales.description">${adminEscape(adminI18n.t('admin.sales.description'))}</p></div><button class="admin-btn admin-btn-outline" type="button" data-admin-action="export-sales">${adminIcon('download')} <span data-i18n="admin.sales.csvExport">${adminEscape(adminI18n.t('admin.sales.csvExport'))}</span></button></div><div class="admin-stat-grid">${statCard('admin.dashboard.revenue', taka(stats.stats.revenue), adminI18n.t('admin.sales.nonCancelled'), 'money', 'green')}${statCard('admin.sales.collected', taka(stats.stats.collected), adminI18n.t('admin.sales.completedOrders'), 'check', 'blue')}${statCard('admin.dashboard.orders', bn(stats.stats.orders), adminI18n.t('admin.dashboard.pendingNote', { count: bn(stats.stats.pendingOrders) }), 'orders', 'gold')}${statCard('admin.sales.averageOrder', taka(stats.stats.orders ? Math.round(stats.stats.revenue / stats.stats.orders) : 0), adminI18n.t('admin.sales.perOrder'), 'sales')}</div><div class="admin-sales-grid"><section class="admin-card"><div class="admin-card-head"><div><h3 data-i18n="admin.sales.dailySales">${adminEscape(adminI18n.t('admin.sales.dailySales'))}</h3><p data-i18n="admin.sales.weekRevenue">${adminEscape(adminI18n.t('admin.sales.weekRevenue'))}</p></div></div><div class="admin-card-body">${salesChart(stats.daily)}</div></section><section class="admin-card"><div class="admin-card-head"><div><h3 data-i18n="admin.sales.paymentMethods">${adminEscape(adminI18n.t('admin.sales.paymentMethods'))}</h3><p data-i18n="admin.sales.paymentRevenue">${adminEscape(adminI18n.t('admin.sales.paymentRevenue'))}</p></div></div><div class="admin-card-body">${stats.payments.map(item => `<div class="admin-payment-row"><strong>${adminPaymentHtml(item.method)}</strong><div class="admin-payment-track"><div class="admin-payment-fill" style="width:${item.revenue / paymentTotal * 100}%"></div></div><span>${taka(item.revenue)}<br><small style="color:var(--admin-muted)">${adminEscape(adminI18n.t('admin.sales.paymentOrderCount', { count: bn(item.orders) }))}</small></span></div>`).join('')}</div></section></div><section class="admin-card"><div class="admin-card-head"><div><h3 data-i18n="admin.sales.recentRevenue">${adminEscape(adminI18n.t('admin.sales.recentRevenue'))}</h3><p data-i18n="admin.sales.databaseNote">${adminEscape(adminI18n.t('admin.sales.databaseNote'))}</p></div></div><div class="admin-table-wrap"><table class="admin-table"><thead><tr><th data-i18n="common.date">${adminEscape(adminI18n.t('common.date'))}</th><th data-i18n="common.order">${adminEscape(adminI18n.t('common.order'))}</th><th data-i18n="admin.sales.revenueColumn">${adminEscape(adminI18n.t('admin.sales.revenueColumn'))}</th></tr></thead><tbody>${stats.daily.map(item => `<tr><td>${adminEscape(adminDate(`${item.date}T00:00:00`))}</td><td>${bn(item.orders)}</td><td><strong>${taka(item.revenue)}</strong></td></tr>`).join('') || `<tr><td colspan="3" class="admin-empty" data-i18n="admin.sales.noSales">${adminEscape(adminI18n.t('admin.sales.noSales'))}</td></tr>`}</tbody></table></div></section>`;
  state.orders = orders.orders;
  applyAdminTranslations(content);
}

function exportSalesCsv() {
  const headerKeys = ['admin.orders.orderNumber', 'common.date', 'common.customer', 'common.mobile', 'common.payment', 'common.status', 'common.total'];
  const rows = [headerKeys.map(key => adminI18n.t(key))];
  state.orders.forEach(order => rows.push([order.order_number, order.created_at, order.customer_name, order.phone, adminPayment(order.payment_method), adminI18n.localeOrderStatus(order.status), order.total]));
  const csv = '\ufeff' + rows.map(row => row.map(value => `"${String(value).replace(/"/g, '""')}"`).join(',')).join('\r\n');
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = `daily-mart-sales-${new Date().toISOString().slice(0, 10)}.csv`;
  link.click();
  URL.revokeObjectURL(url);
  adminShowToast(adminI18n.t('admin.sales.downloaded'));
}

async function renderSettings() {
  const { settings } = await adminApi('/api/admin/settings');
  state.settings = settings;
  const content = document.getElementById('admin-content');
  content.innerHTML = `<div class="admin-page-heading"><div><h2 data-i18n="admin.settings.title">${adminEscape(adminI18n.t('admin.settings.title'))}</h2><p data-i18n="admin.settings.description">${adminEscape(adminI18n.t('admin.settings.description'))}</p></div></div><form data-admin-form="settings"><div class="admin-error" id="admin-settings-error"></div><div class="admin-settings-grid"><section class="admin-settings-section"><h3 data-i18n="admin.settings.contact">${adminEscape(adminI18n.t('admin.settings.contact'))}</h3><p data-i18n="admin.settings.customerInfo">${adminEscape(adminI18n.t('admin.settings.customerInfo'))}</p><div class="admin-form-grid"><div class="admin-field"><label for="setting-phone" data-i18n="admin.settings.shopMobile">${adminEscape(adminI18n.t('admin.settings.shopMobile'))}</label><input id="setting-phone" name="shop_phone" required value="${adminEscape(settings.shop_phone)}"></div><div class="admin-field"><label for="setting-whatsapp" data-i18n="admin.settings.whatsapp">${adminEscape(adminI18n.t('admin.settings.whatsapp'))}</label><input id="setting-whatsapp" name="whatsapp_number" required value="${adminEscape(settings.whatsapp_number)}"></div><div class="admin-field full"><label for="setting-facebook" data-i18n="admin.settings.facebookUrl">${adminEscape(adminI18n.t('admin.settings.facebookUrl'))}</label><input id="setting-facebook" name="facebook_url" type="url" value="${adminEscape(settings.facebook_url)}" placeholder="https://www.facebook.com/yourpage"><small data-i18n="admin.settings.facebookHint">${adminEscape(adminI18n.t('admin.settings.facebookHint'))}</small></div><div class="admin-field full"><label for="setting-announcement" data-i18n="admin.settings.announcement">${adminEscape(adminI18n.t('admin.settings.announcement'))}</label><input id="setting-announcement" name="announcement" required value="${adminEscape(settings.announcement)}"></div><div class="admin-field full"><label for="setting-announcement-en" data-i18n="admin.settings.englishAnnouncement">${adminEscape(adminI18n.t('admin.settings.englishAnnouncement'))}</label><input id="setting-announcement-en" name="announcement_en" value="${adminEscape(settings.announcement_en || '')}"></div></div></section><section class="admin-settings-section"><h3 data-i18n="admin.settings.deliveryCharge">${adminEscape(adminI18n.t('admin.settings.deliveryCharge'))}</h3><p data-i18n="admin.settings.deliveryDescription">${adminEscape(adminI18n.t('admin.settings.deliveryDescription'))}</p><div class="admin-form-grid"><div class="admin-field"><label for="setting-inside" data-i18n="admin.settings.insideDhaka">${adminEscape(adminI18n.t('admin.settings.insideDhaka'))}</label><input id="setting-inside" name="inside_delivery" type="number" min="0" required value="${adminEscape(settings.inside_delivery)}"></div><div class="admin-field"><label for="setting-outside" data-i18n="admin.settings.outsideDhaka">${adminEscape(adminI18n.t('admin.settings.outsideDhaka'))}</label><input id="setting-outside" name="outside_delivery" type="number" min="0" required value="${adminEscape(settings.outside_delivery)}"></div><div class="admin-field full"><label for="setting-free-threshold" data-i18n="admin.settings.freeThresholdLabel">${adminEscape(adminI18n.t('admin.settings.freeThresholdLabel'))}</label><input id="setting-free-threshold" name="free_delivery_threshold" type="number" min="0" max="10000000" required value="${adminEscape(settings.free_delivery_threshold)}"><small data-i18n="admin.settings.freeThresholdHint">${adminEscape(adminI18n.t('admin.settings.freeThresholdHint'))}</small></div></div><p id="admin-free-threshold-note" style="margin-top:15px;padding:12px;background:var(--admin-blush);border-radius:8px">${adminEscape(adminI18n.t('admin.settings.freeThreshold', { threshold: taka(settings.free_delivery_threshold) }))}</p></section><section class="admin-settings-section full"><h3 data-i18n="admin.settings.paymentNumbers">${adminEscape(adminI18n.t('admin.settings.paymentNumbers'))}</h3><p data-i18n="admin.settings.paymentNumbersDescription">${adminEscape(adminI18n.t('admin.settings.paymentNumbersDescription'))}</p><div class="admin-form-grid"><div class="admin-field"><label for="setting-bkash" data-i18n="admin.settings.bkash">${adminEscape(adminI18n.t('admin.settings.bkash'))}</label><input id="setting-bkash" name="bkash_number" required value="${adminEscape(settings.bkash_number)}"></div><div class="admin-field"><label for="setting-nagad" data-i18n="admin.settings.nagad">${adminEscape(adminI18n.t('admin.settings.nagad'))}</label><input id="setting-nagad" name="nagad_number" required value="${adminEscape(settings.nagad_number)}"></div><div class="admin-field"><label for="setting-rocket" data-i18n="admin.settings.rocket">${adminEscape(adminI18n.t('admin.settings.rocket'))}</label><input id="setting-rocket" name="rocket_number" required value="${adminEscape(settings.rocket_number)}"></div></div></section></div><div class="admin-save-bar"><button class="admin-btn admin-btn-primary" type="submit">${adminIcon('check')} <span data-i18n="admin.settings.save">${adminEscape(adminI18n.t('admin.settings.save'))}</span></button></div></form>`;
  applyAdminTranslations(content);
}

async function saveSettings(form) {
  const button = form.querySelector('button[type="submit"]');
  const errorElement = document.getElementById('admin-settings-error');
  const payload = Object.fromEntries(new FormData(form));
  button.disabled = true;
  errorElement.classList.remove('show');
  try {
    const { settings } = await adminApi('/api/admin/settings', { method: 'PUT', body: JSON.stringify(payload) });
    state.settings = settings;
    button.disabled = false;
    adminShowToast(adminI18n.t('admin.settings.saved'));
  } catch (error) {
    errorElement.textContent = error.message;
    errorElement.classList.add('show');
    button.disabled = false;
  }
}

const adminContentGroups = ['brand', 'common', 'announcement', 'nav', 'download', 'category', 'header', 'footer', 'home', 'product', 'shop', 'cart', 'checkout', 'order', 'account', 'auth', 'track', 'policy', 'contact', 'support', 'status', 'payment', 'admin', 'error'];

function adminContentGroupLabel(group) {
  const key = `admin.content.group.${group}`;
  return Object.hasOwn(adminI18n.defaults, key) ? adminI18n.t(key) : group;
}

function filteredContentEntries() {
  const query = (document.getElementById('admin-content-search')?.value || '').trim().toLowerCase();
  return Object.entries(state.content).filter(([key, value]) => {
    const matchesGroup = state.contentGroup === 'all' || key.startsWith(`${state.contentGroup}.`);
    const matchesQuery = !query || `${key} ${value.bn} ${value.en}`.toLowerCase().includes(query);
    return matchesGroup && matchesQuery;
  });
}

function contentRowsHtml() {
  const entries = filteredContentEntries();
  if (!entries.length) return `<div class="admin-empty" data-i18n="admin.content.noResults">${adminEscape(adminI18n.t('admin.content.noResults'))}</div>`;
  const rows = entries.map(([key, value]) => `<div class="admin-content-row" data-content-key="${adminEscape(key)}"><div class="admin-content-label"><strong>${adminEscape(adminContentGroupLabel(key.split('.')[0]))}</strong><small class="product-name">${adminEscape(key)}</small></div><textarea data-content-locale="bn" aria-label="${adminEscape(`${key} — ${adminI18n.t('admin.content.bengali')}`)}">${adminEscape(value.bn)}</textarea><textarea data-content-locale="en" aria-label="${adminEscape(`${key} — ${adminI18n.t('admin.content.english')}`)}">${adminEscape(value.en)}</textarea></div>`).join('');
  if (state.contentGroup !== 'all' || document.getElementById('admin-content-search')?.value.trim()) {
    return `<div class="admin-content-section">${rows}</div>`;
  }
  return adminContentGroups.map(group => {
    const groupEntries = entries.filter(([key]) => key.startsWith(`${group}.`));
    if (!groupEntries.length) return '';
    const groupKey = `admin.content.group.${group}`;
    return `<section class="admin-content-section"><h3 data-i18n="${groupKey}">${adminEscape(adminContentGroupLabel(group))}</h3>${groupEntries.map(([key, value]) => `<div class="admin-content-row" data-content-key="${adminEscape(key)}"><div class="admin-content-label"><small class="product-name">${adminEscape(key)}</small></div><textarea data-content-locale="bn" aria-label="${adminEscape(`${key} — ${adminI18n.t('admin.content.bengali')}`)}">${adminEscape(value.bn)}</textarea><textarea data-content-locale="en" aria-label="${adminEscape(`${key} — ${adminI18n.t('admin.content.english')}`)}">${adminEscape(value.en)}</textarea></div>`).join('')}</section>`;
  }).join('');
}

function renderFilteredContent() {
  const rows = document.getElementById('admin-content-rows');
  const count = document.getElementById('admin-content-count');
  if (!rows) return;
  rows.innerHTML = contentRowsHtml();
  count.textContent = adminI18n.t('admin.content.showing', { count: bn(filteredContentEntries().length) });
  applyAdminTranslations(rows);
}

async function renderContent() {
  const { content } = await adminApi('/api/admin/content');
  state.content = content;
  adminI18n.setContent(content);
  const root = document.getElementById('admin-content');
  root.innerHTML = `<div class="admin-page-heading"><div><h2 data-i18n="admin.content.title">${adminEscape(adminI18n.t('admin.content.title'))}</h2><p data-i18n="admin.content.subtitle">${adminEscape(adminI18n.t('admin.content.subtitle'))}</p></div></div>
    <form data-admin-form="content"><div class="admin-error" id="admin-content-error"></div><section class="admin-card"><div class="admin-content-toolbar"><div class="admin-toolbar-left"><div class="admin-search">${adminIcon('search')}<input id="admin-content-search" type="search" placeholder="${adminEscape(adminI18n.t('admin.content.search'))}" data-i18n-placeholder="admin.content.search" aria-label="${adminEscape(adminI18n.t('admin.content.search'))}" data-i18n-aria="admin.content.search"></div><select id="admin-content-group" class="admin-filter-select" data-admin-content-groups aria-label="${adminEscape(adminI18n.t('admin.content.allGroups'))}" data-i18n-aria="admin.content.allGroups"><option value="all" data-i18n="admin.content.allGroups">${adminEscape(adminI18n.t('admin.content.allGroups'))}</option>${adminContentGroups.map(group => `<option value="${adminEscape(group)}" ${state.contentGroup === group ? 'selected' : ''}>${adminEscape(adminContentGroupLabel(group))}</option>`).join('')}</select></div><small id="admin-content-count" style="color:var(--admin-muted)"></small></div><p style="color:var(--admin-muted);font-size:11px;margin-bottom:18px" data-i18n="admin.content.description">${adminEscape(adminI18n.t('admin.content.description'))}</p><div class="admin-content-grid" id="admin-content-rows"></div><div class="admin-save-bar"><button class="admin-btn admin-btn-primary" type="submit">${adminIcon('check')} <span data-i18n="admin.content.save">${adminEscape(adminI18n.t('admin.content.save'))}</span></button></div></section></form>`;
  renderFilteredContent();
  applyAdminTranslations(root);
}

async function saveContent(form) {
  const button = form.querySelector('button[type="submit"]');
  const errorElement = document.getElementById('admin-content-error');
  const content = {};
  form.querySelectorAll('[data-content-key]').forEach(row => {
    content[row.dataset.contentKey] = {
      bn: row.querySelector('[data-content-locale="bn"]').value,
      en: row.querySelector('[data-content-locale="en"]').value
    };
  });
  if (!Object.keys(content).length) return;
  button.disabled = true;
  errorElement.classList.remove('show');
  try {
    const result = await adminApi('/api/admin/content', { method: 'PUT', body: JSON.stringify({ content }) });
    state.content = result.content;
    adminI18n.setContent(result.content);
    adminShowToast(adminI18n.t('admin.content.saved'));
    const focus = captureAdminFocus();
    applyAdminTranslations(document);
    renderFilteredContent();
    restoreAdminFocus(focus);
    button.disabled = false;
  } catch (error) {
    errorElement.textContent = error.message;
    errorElement.classList.add('show');
    button.disabled = false;
  }
}

function updateAdminBadges() {
  for (const [id, count] of [['admin-notification-badge', state.notificationUnread], ['admin-message-badge', state.messageUnread]]) {
    const badge = document.getElementById(id);
    if (!badge) continue;
    badge.hidden = count < 1;
    badge.textContent = count > 99 ? adminI18n.t('support.overflowCount') : bn(count);
  }
  const summary = document.getElementById('admin-message-summary');
  if (summary) summary.textContent = adminI18n.t('admin.notifications.unreadMessages', { count: bn(state.messageUnread) });
}

async function refreshAdminBadges() {
  if (!state.user) return;
  try {
    const [notificationData, messageData] = await Promise.all([
      adminApi('/api/admin/notifications?limit=30'),
      adminApi('/api/admin/support/conversations')
    ]);
    state.notifications = notificationData.notifications;
    state.notificationUnread = notificationData.unread;
    state.messageUnread = messageData.unread;
    updateAdminBadges();
  } catch {}
}

function showBrowserNotification(notification) {
  if (!('Notification' in window) || Notification.permission !== 'granted' || !document.hidden) return;
  const localized = adminI18n.localizedNotification(notification);
  const browserNotification = new Notification(localized.title, {
    body: localized.body,
    icon: '/icons/icon-192.png',
    tag: `daily-mart-${notification.id}`
  });
  browserNotification.onclick = () => {
    window.focus();
    browserNotification.close();
    if (notification.view && notification.view !== 'notifications') showView(notification.view);
    else showView('notifications');
  };
}

function receiveAdminNotification(notification) {
  state.notifications = [notification, ...state.notifications.filter(item => item.id !== notification.id)];
  if (!notification.is_read) state.notificationUnread += 1;
  updateAdminBadges();
  showBrowserNotification(notification);
  if (state.view === 'notifications') renderNotifications().catch(() => {});
  if (state.view === 'messages' && notification.type === 'message') refreshMessageView();
}

function startAdminRealtime() {
  if (state.realtimeStarted || !state.user) return;
  state.realtimeStarted = true;
  if ('EventSource' in window) {
    state.eventSource = new EventSource(window.DailyMartApi('/api/admin/notifications/stream'));
    state.eventSource.withCredentials = true;
    state.eventSource.addEventListener('notification', event => {
      try { receiveAdminNotification(JSON.parse(event.data)); } catch {}
    });
    state.eventSource.addEventListener('ready', refreshAdminBadges);
  }
  state.realtimeTimer = setInterval(async () => {
    if (!state.user) return;
    await refreshAdminBadges();
    if (state.view === 'messages') await refreshMessageView();
  }, 15000);
  refreshAdminBadges();
}

function stopAdminRealtime() {
  if (state.eventSource) state.eventSource.close();
  if (state.realtimeTimer) clearInterval(state.realtimeTimer);
  state.eventSource = null;
  state.realtimeTimer = null;
  state.realtimeStarted = false;
}

const adminNotificationTypeKeys = {
  order: 'admin.notifications.typeOrder', product: 'admin.notifications.typeProduct',
  upload: 'admin.notifications.typeUpload', message: 'admin.notifications.typeMessage'
};

async function renderNotifications() {
  const data = await adminApi('/api/admin/notifications?limit=50');
  state.notifications = data.notifications;
  state.notificationUnread = data.unread;
  updateAdminBadges();
  const permissionSupported = 'Notification' in window;
  const permission = permissionSupported ? Notification.permission : 'unsupported';
  const permissionText = !permissionSupported
    ? adminI18n.t('admin.notifications.unsupported')
    : !window.isSecureContext
      ? adminI18n.t('admin.notifications.secureContext')
      : permission === 'granted'
        ? adminI18n.t('admin.notifications.granted')
        : permission === 'denied'
          ? adminI18n.t('admin.notifications.denied')
          : adminI18n.t('admin.notifications.requestPermission');
  const content = document.getElementById('admin-content');
  content.innerHTML = `<div class="admin-page-heading"><div><h2 data-i18n="admin.notifications.title">${adminEscape(adminI18n.t('admin.notifications.title'))}</h2><p data-i18n="admin.notifications.subtitle">${adminEscape(adminI18n.t('admin.notifications.subtitle'))}</p></div><div class="admin-toolbar-right"><button class="admin-btn admin-btn-outline admin-btn-sm" type="button" data-admin-action="read-all-notifications" ${state.notificationUnread ? '' : 'disabled'}>${adminIcon('check')} <span data-i18n="admin.notifications.readAll">${adminEscape(adminI18n.t('admin.notifications.readAll'))}</span></button><button class="admin-btn admin-btn-primary admin-btn-sm" type="button" data-admin-action="enable-browser-notifications" ${permission === 'granted' ? 'disabled' : ''}>${adminIcon('bell')} <span data-i18n="admin.notifications.browserAlerts">${adminEscape(adminI18n.t('admin.notifications.browserAlerts'))}</span></button></div></div><section class="admin-card admin-notification-permission"><div>${adminIcon('bell')}</div><p>${adminEscape(permissionText)}</p></section><section class="admin-card"><div class="admin-notification-list">${state.notifications.length ? state.notifications.map(notification => `<button class="admin-notification-item${notification.is_read ? '' : ' unread'}" type="button" data-admin-action="open-notification" data-id="${adminEscape(notification.id)}" data-view="${adminEscape(notification.view)}"><span class="admin-notification-dot"></span><span class="admin-notification-copy"><small>${adminEscape(adminI18n.t(adminNotificationTypeKeys[notification.type] || 'admin.notifications.typeUpdate'))} • ${adminEscape(adminDateTime(notification.created_at))}</small><strong class="product-name">${adminEscape(adminI18n.localizedNotification(notification).title)}</strong><span class="product-name">${adminEscape(adminI18n.localizedNotification(notification).body)}</span></span>${adminIcon('arrow')}</button>`).join('') : `<div class="admin-empty"><h3 data-i18n="admin.notifications.emptyTitle">${adminEscape(adminI18n.t('admin.notifications.emptyTitle'))}</h3><p data-i18n="admin.notifications.emptyDescription">${adminEscape(adminI18n.t('admin.notifications.emptyDescription'))}</p></div>`}</div></section>`;
  applyAdminTranslations(content);
}

async function openAdminNotification(id) {
  const notification = state.notifications.find(item => item.id === id);
  if (!notification) return;
  if (!notification.is_read) {
    await adminApi(`/api/admin/notifications/${id}/read`, { method: 'POST' });
    notification.is_read = 1;
    state.notificationUnread = Math.max(0, state.notificationUnread - 1);
    updateAdminBadges();
  }
  if (notification.view && notification.view !== 'notifications') showView(notification.view);
  else await renderNotifications();
}

async function readAllAdminNotifications() {
  await adminApi('/api/admin/notifications/read-all', { method: 'POST' });
  state.notifications = state.notifications.map(notification => ({ ...notification, is_read: 1 }));
  state.notificationUnread = 0;
  updateAdminBadges();
  await renderNotifications();
}

async function enableBrowserNotifications() {
  if (!('Notification' in window)) return adminShowToast(adminI18n.t('admin.notifications.notSupported'), true);
  if (!window.isSecureContext) return adminShowToast(adminI18n.t('admin.notifications.secureRequired'), true);
  const permission = await Notification.requestPermission();
  if (permission === 'granted') {
    adminShowToast(adminI18n.t('admin.notifications.enabled'));
    await renderNotifications();
  } else adminShowToast(adminI18n.t('admin.notifications.permissionDenied'), true);
}

function adminMessageHtml(message, customerName = '') {
  const admin = message.senderType === 'admin';
  return `<article class="admin-chat-message ${admin ? 'admin' : 'customer'}"><small>${admin ? `<span data-i18n="support.you">${adminEscape(adminI18n.t('support.you'))}</span>` : `<span class="product-name">${adminEscape(customerName)}</span>`} • ${adminEscape(adminDateTime(message.createdAt))}</small><p class="product-name">${adminEscape(message.body)}</p></article>`;
}

function adminConversationListHtml() {
  if (!state.conversations.length) return `<div class="admin-empty" data-i18n="admin.messages.noMessages">${adminEscape(adminI18n.t('admin.messages.noMessages'))}</div>`;
  return state.conversations.map(conversation => `<button class="admin-conversation-item${state.activeConversationId === conversation.id ? ' active' : ''}" type="button" data-admin-action="open-conversation" data-id="${adminEscape(conversation.id)}"><span class="admin-conversation-avatar product-name">${adminEscape(conversation.customerName.charAt(0))}</span><span class="admin-conversation-copy"><span><strong class="product-name">${adminEscape(conversation.customerName)}</strong><small>${adminEscape(adminDateTime(conversation.lastMessageAt))}</small></span><span class="admin-conversation-preview">${adminEscape(conversation.lastMessage || adminI18n.t('support.startConversation'))}</span><small><span class="product-name">${adminEscape(conversation.customerPhone)}</span> • ${adminEscape(adminI18n.t(conversation.status === 'open' ? 'common.open' : 'common.closed'))}</small></span>${conversation.unreadCount ? `<b class="admin-conversation-unread">${bn(conversation.unreadCount)}</b>` : ''}</button>`).join('');
}

function emptyAdminConversationPane() {
  return `<div class="admin-chat-placeholder"><div>${adminIcon('messages')}</div><h3 data-i18n="admin.messages.select">${adminEscape(adminI18n.t('admin.messages.select'))}</h3><p data-i18n="admin.messages.selectDescription">${adminEscape(adminI18n.t('admin.messages.selectDescription'))}</p></div>`;
}

async function renderMessages() {
  const data = await adminApi('/api/admin/support/conversations');
  state.conversations = data.conversations;
  state.messageUnread = data.unread;
  if (!state.conversations.some(conversation => conversation.id === state.activeConversationId)) state.activeConversationId = null;
  updateAdminBadges();
  const content = document.getElementById('admin-content');
  content.innerHTML = `<div class="admin-page-heading"><div><h2 data-i18n="admin.messages.title">${adminEscape(adminI18n.t('admin.messages.title'))}</h2><p id="admin-message-summary">${adminEscape(adminI18n.t('admin.notifications.unreadMessages', { count: bn(data.unread) }))}</p></div></div><section class="admin-card admin-inbox"><aside class="admin-conversation-list" id="admin-conversation-list">${adminConversationListHtml()}</aside><div class="admin-chat-pane" id="admin-chat-pane">${state.activeConversationId ? `<div class="admin-loader"><span></span><p data-i18n="admin.messages.loading">${adminEscape(adminI18n.t('admin.messages.loading'))}</p></div>` : emptyAdminConversationPane()}</div></section>`;
  applyAdminTranslations(content);
  if (state.activeConversationId) await openAdminConversation(state.activeConversationId, false);
}

async function refreshAdminConversations() {
  const data = await adminApi('/api/admin/support/conversations');
  state.conversations = data.conversations;
  state.messageUnread = data.unread;
  updateAdminBadges();
  const list = document.getElementById('admin-conversation-list');
  if (list) {
    list.innerHTML = adminConversationListHtml();
    applyAdminTranslations(list);
  }
}

function renderAdminConversationPane() {
  const conversation = state.conversations.find(item => item.id === state.activeConversationId);
  const pane = document.getElementById('admin-chat-pane');
  if (!conversation || !pane) return;
  const toggleKey = conversation.status === 'open' ? 'admin.messages.closeConversation' : 'admin.messages.reopenConversation';
  pane.innerHTML = `<div class="admin-chat-head"><div><strong class="product-name">${adminEscape(conversation.customerName)}</strong><small class="product-name">${adminEscape(conversation.customerPhone)}</small></div><button class="admin-btn admin-btn-outline admin-btn-sm" type="button" data-admin-action="toggle-conversation" data-id="${adminEscape(conversation.id)}">${conversation.status === 'open' ? adminIcon('cancel') : adminIcon('messages')} <span data-i18n="${toggleKey}">${adminEscape(adminI18n.t(toggleKey))}</span></button></div><div class="admin-chat-messages" id="admin-chat-messages">${state.activeMessages.length ? state.activeMessages.map(message => adminMessageHtml(message, conversation.customerName)).join('') : `<div class="admin-empty" data-i18n="admin.messages.sendFirst">${adminEscape(adminI18n.t('admin.messages.sendFirst'))}</div>`}</div><form class="admin-chat-composer" data-admin-form="message" data-id="${adminEscape(conversation.id)}"><div class="admin-error" id="admin-message-error"></div><textarea name="body" required maxlength="2000" placeholder="${adminEscape(adminI18n.t('support.replyPlaceholder'))}" data-i18n-placeholder="support.replyPlaceholder" aria-label="${adminEscape(adminI18n.t('support.replyAria'))}" data-i18n-aria="support.replyAria"></textarea><button class="admin-btn admin-btn-primary" type="submit" aria-label="${adminEscape(adminI18n.t('support.sendAria'))}" data-i18n-aria="support.sendAria">${adminIcon('arrow')} <span data-i18n="common.send">${adminEscape(adminI18n.t('common.send'))}</span></button></form>`;
  applyAdminTranslations(pane);
  const messages = document.getElementById('admin-chat-messages');
  messages.scrollTop = messages.scrollHeight;
}

async function openAdminConversation(id, updateList = true) {
  const data = await adminApi(`/api/admin/support/conversations/${id}`);
  state.activeConversationId = id;
  state.activeMessages = data.messages;
  state.activeLastMessageId = data.messages.at(-1)?.id || 0;
  const conversation = state.conversations.find(item => item.id === id);
  if (conversation) conversation.unreadCount = 0;
  state.messageUnread = state.conversations.reduce((sum, item) => sum + item.unreadCount, 0);
  updateAdminBadges();
  if (updateList) {
    const list = document.getElementById('admin-conversation-list');
    if (list) {
      list.innerHTML = adminConversationListHtml();
      applyAdminTranslations(list);
    }
  }
  renderAdminConversationPane();
}

async function refreshActiveAdminConversation() {
  if (!state.activeConversationId || state.view !== 'messages') return;
  const data = await adminApi(`/api/admin/support/conversations/${state.activeConversationId}`);
  const lastId = data.messages.at(-1)?.id || 0;
  if (lastId === state.activeLastMessageId) return;
  state.activeMessages = data.messages;
  state.activeLastMessageId = lastId;
  const messages = document.getElementById('admin-chat-messages');
  const conversation = state.conversations.find(item => item.id === state.activeConversationId);
  if (messages && conversation) {
    messages.innerHTML = state.activeMessages.map(message => adminMessageHtml(message, conversation.customerName)).join('');
    applyAdminTranslations(messages);
    messages.scrollTop = messages.scrollHeight;
  }
}

async function refreshMessageView() {
  try {
    await refreshAdminConversations();
    await refreshActiveAdminConversation();
  } catch {}
}

async function sendAdminReply(form) {
  const id = Number(form.dataset.id);
  const textarea = form.querySelector('textarea');
  const button = form.querySelector('button[type="submit"]');
  const errorElement = document.getElementById('admin-message-error');
  const body = textarea.value.trim();
  if (!body) return;
  button.disabled = true;
  errorElement.classList.remove('show');
  try {
    const { message } = await adminApi(`/api/admin/support/conversations/${id}/messages`, {
      method: 'POST', body: JSON.stringify({ body })
    });
    state.activeMessages.push(message);
    state.activeLastMessageId = message.id;
    textarea.value = '';
    const conversation = state.conversations.find(item => item.id === id);
    if (conversation) {
      conversation.lastMessage = message.body;
      conversation.lastMessageAt = message.createdAt;
      conversation.status = 'open';
    }
    renderAdminConversationPane();
    await refreshAdminConversations();
    document.querySelector('.admin-chat-composer textarea')?.focus();
  } catch (error) {
    errorElement.textContent = error.message;
    errorElement.classList.add('show');
    button.disabled = false;
  }
}

async function toggleAdminConversation(id) {
  const conversation = state.conversations.find(item => item.id === id);
  if (!conversation) return;
  try {
    await adminApi(`/api/admin/support/conversations/${id}`, {
      method: 'PATCH', body: JSON.stringify({ status: conversation.status === 'open' ? 'closed' : 'open' })
    });
    await refreshAdminConversations();
    await openAdminConversation(id, false);
  } catch (error) {
    adminShowToast(error.message, true);
  }
}

function closeAdminModal() {
  adminModalOverlay.classList.remove('show');
  adminModal.innerHTML = '';
  delete adminModal.dataset.orderId;
}

function closeAdminSidebar() {
  document.getElementById('admin-sidebar')?.classList.remove('show');
  document.getElementById('admin-mobile-overlay')?.classList.remove('show');
}

async function handleAdminLogin(form) {
  const button = form.querySelector('button[type="submit"]');
  const errorElement = document.getElementById('admin-login-error');
  button.disabled = true;
  errorElement.classList.remove('show');
  try {
    const { user } = await adminApi('/api/auth/login', { method: 'POST', body: JSON.stringify(Object.fromEntries(new FormData(form))) });
    if (user.role !== 'admin') {
      await adminApi('/api/auth/logout', { method: 'POST' });
      throw new Error(adminI18n.t('error.adminPermission'));
    }
    state.user = user;
    renderShell();
  } catch (error) {
    errorElement.textContent = error.message;
    errorElement.classList.add('show');
    button.disabled = false;
  }
}

document.addEventListener('click', event => {
  const viewButton = event.target.closest('[data-admin-view]');
  if (viewButton) {
    showView(viewButton.dataset.adminView);
    return;
  }
  const target = event.target.closest('[data-admin-action]');
  if (!target) return;
  const action = target.dataset.adminAction;
  const id = Number(target.dataset.id);
  if (action === 'toggle-sidebar') {
    document.getElementById('admin-sidebar').classList.add('show');
    document.getElementById('admin-mobile-overlay').classList.add('show');
  } else if (action === 'close-sidebar') closeAdminSidebar();
  else if (action === 'close-modal') closeAdminModal();
  else if (action === 'add-product') openProductForm();
  else if (action === 'edit-product') openProductForm(state.products.find(product => product.id === id));
  else if (action === 'delete-product') deleteProduct(id);
  else if (action === 'view-order') openOrderDetails(id).catch(error => adminShowToast(error.message, true));
  else if (action === 'order-status') updateOrderStatus(id, target.dataset.status);
  else if (action === 'show-notifications') showView('notifications');
  else if (action === 'open-notification') openAdminNotification(id).catch(error => adminShowToast(error.message, true));
  else if (action === 'read-all-notifications') readAllAdminNotifications().catch(error => adminShowToast(error.message, true));
  else if (action === 'enable-browser-notifications') enableBrowserNotifications();
  else if (action === 'open-conversation') openAdminConversation(id).catch(error => adminShowToast(error.message, true));
  else if (action === 'toggle-conversation') toggleAdminConversation(id);
  else if (action === 'export-sales') exportSalesCsv();
  else if (action === 'logout') adminApi('/api/auth/logout', { method: 'POST' }).then(() => { state.user = null; stopAdminRealtime(); renderLogin(); });
});

document.addEventListener('input', event => {
  if (event.target.id === 'admin-product-search') renderFilteredProducts();
  if (event.target.id === 'admin-order-search') renderFilteredOrders();
  if (event.target.id === 'admin-content-search') renderFilteredContent();
  if (event.target.id === 'setting-free-threshold') updateAdminFreeThresholdNote();
});

document.addEventListener('change', event => {
  if (event.target.matches('[data-admin-locale]')) {
    adminI18n.setLocale(event.target.value);
    return;
  }
  if (event.target.id === 'admin-product-category') renderFilteredProducts();
  if (event.target.id === 'admin-order-status') renderFilteredOrders();
  if (event.target.id === 'admin-content-group') {
    state.contentGroup = event.target.value;
    renderFilteredContent();
  }
  if (event.target.id === 'admin-product-image' && event.target.files?.[0]) {
    const box = document.getElementById('admin-upload-box');
    box.innerHTML = `<img id="admin-image-preview" src="${adminEscape(URL.createObjectURL(event.target.files[0]))}" alt="${adminEscape(adminI18n.t('admin.products.newImageAlt'))}" data-i18n-alt="admin.products.newImageAlt">`;
    applyAdminTranslations(box);
  }
});

document.addEventListener('submit', async event => {
  const form = event.target.closest('[data-admin-form]');
  if (!form) return;
  event.preventDefault();
  if (form.dataset.adminForm === 'login') await handleAdminLogin(form);
  else if (form.dataset.adminForm === 'product') await saveProduct(form);
  else if (form.dataset.adminForm === 'message') await sendAdminReply(form);
  else if (form.dataset.adminForm === 'settings') await saveSettings(form);
  else if (form.dataset.adminForm === 'content') await saveContent(form);
});

document.addEventListener('keydown', event => {
  if (event.key === 'Escape') {
    closeAdminModal();
    closeAdminSidebar();
  }
});

function captureAdminFocus() {
  const element = document.activeElement;
  if (!element?.matches?.('input, textarea, select')) return null;
  const row = element.closest?.('[data-content-key]');
  return {
    id: element.id || '',
    name: element.name || '',
    scope: element.closest?.('#admin-modal') ? 'modal' : 'content',
    localeSwitch: element.hasAttribute('data-admin-locale'),
    contentKey: row?.dataset.contentKey || '',
    contentLocale: element.dataset.contentLocale || '',
    selectionStart: typeof element.selectionStart === 'number' ? element.selectionStart : null,
    selectionEnd: typeof element.selectionEnd === 'number' ? element.selectionEnd : null
  };
}

function restoreAdminFocus(focus) {
  if (!focus) return;
  let element = null;
  if (focus.localeSwitch) element = document.querySelector('[data-admin-locale]');
  else if (focus.contentKey) {
    const row = document.querySelector(`[data-content-key="${CSS.escape(focus.contentKey)}"]`);
    element = row?.querySelector(`[data-content-locale="${CSS.escape(focus.contentLocale)}"]`);
  } else if (focus.id) element = document.getElementById(focus.id);
  else if (focus.name) element = document.querySelector(`#${focus.scope === 'modal' ? 'admin-modal' : 'admin-content'} [name="${CSS.escape(focus.name)}"]`);
  if (!element?.isConnected) return;
  element.focus({ preventScroll: true });
  if (focus.selectionStart !== null && focus.selectionEnd !== null && typeof element.setSelectionRange === 'function') {
    try { element.setSelectionRange(focus.selectionStart, focus.selectionEnd); } catch {}
  }
}

function captureAdminDraft() {
  const form = document.querySelector('#admin-content [data-admin-form]');
  const draft = {
    type: form?.dataset.adminForm || state.view,
    values: form ? Object.fromEntries(new FormData(form)) : {},
    productSearch: document.getElementById('admin-product-search')?.value || '',
    productCategory: document.getElementById('admin-product-category')?.value || '',
    orderSearch: document.getElementById('admin-order-search')?.value || '',
    orderStatus: document.getElementById('admin-order-status')?.value || ''
  };
  if (form?.dataset.adminForm === 'content') {
    draft.group = document.getElementById('admin-content-group')?.value || state.contentGroup;
    draft.query = document.getElementById('admin-content-search')?.value || '';
    draft.values = Object.fromEntries(Array.from(form.querySelectorAll('[data-content-key]')).map(row => [row.dataset.contentKey, {
      bn: row.querySelector('[data-content-locale="bn"]').value,
      en: row.querySelector('[data-content-locale="en"]').value
    }]));
  }
  return draft;
}

function restoreAdminDraft(draft) {
  if (!draft) return;
  const productSearch = document.getElementById('admin-product-search');
  const productCategory = document.getElementById('admin-product-category');
  const orderSearch = document.getElementById('admin-order-search');
  const orderStatus = document.getElementById('admin-order-status');
  if (productSearch) productSearch.value = draft.productSearch;
  if (productCategory) productCategory.value = draft.productCategory;
  if (orderSearch) orderSearch.value = draft.orderSearch;
  if (orderStatus) orderStatus.value = draft.orderStatus;
  if (productSearch || productCategory) renderFilteredProducts();
  if (orderSearch || orderStatus) renderFilteredOrders();
  if (draft.type === 'content') {
    state.contentGroup = draft.group;
    const search = document.getElementById('admin-content-search');
    const group = document.getElementById('admin-content-group');
    if (search) search.value = draft.query;
    if (group) group.value = draft.group;
    renderFilteredContent();
    Object.entries(draft.values).forEach(([key, value]) => {
      const row = document.querySelector(`[data-content-key="${CSS.escape(key)}"]`);
      if (!row) return;
      row.querySelector('[data-content-locale="bn"]').value = value.bn;
      row.querySelector('[data-content-locale="en"]').value = value.en;
    });
    return;
  }
  const form = document.querySelector(`#admin-content [data-admin-form="${draft.type}"]`);
  if (!form) return;
  Object.entries(draft.values).forEach(([name, value]) => {
    const field = form.elements.namedItem(name);
    if (!field) return;
    if (field.type === 'checkbox') field.checked = value === 'on';
    else field.value = value;
  });
  updateAdminFreeThresholdNote(form);
}

let adminLocaleRequest = 0;
adminI18n.subscribe(async () => {
  const request = ++adminLocaleRequest;
  const draft = captureAdminDraft();
  const focus = captureAdminFocus();
  const orderId = adminModal.dataset.orderId;
  applyAdminTranslations(document);
  document.title = state.user ? adminI18n.t('admin.pageTitle') : adminI18n.t('admin.login.pageTitle');
  if (!state.user) {
    restoreAdminFocus(focus);
    return;
  }
  await showView(state.view);
  if (request !== adminLocaleRequest) return;
  restoreAdminDraft(draft);
  restoreAdminFocus(focus);
  if (orderId) await openOrderDetails(Number(orderId)).catch(() => {});
});

async function initializeAdmin() {
  try {
    const config = await adminApi('/api/config');
    adminI18n.setContent(config.content || {});
  } catch {}
  applyAdminTranslations(document);
  try {
    const { user } = await adminApi('/api/auth/me');
    if (user?.role === 'admin') {
      state.user = user;
      renderShell();
    } else renderLogin();
  } catch {
    renderLogin();
  }
}

initializeAdmin();
