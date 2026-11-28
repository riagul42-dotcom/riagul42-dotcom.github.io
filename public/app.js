const main = document.getElementById('main-content');
const i18n = window.DailyMartI18n;
const translateMessage = value => i18n.translate(String(value ?? ''));
const modalOverlay = document.getElementById('modal-overlay');
const modal = document.getElementById('modal');
const cartDrawer = document.getElementById('cart-drawer');
const drawerOverlay = document.getElementById('drawer-overlay');
const toastElement = document.getElementById('toast');
let cartReturnFocus = null;

const categorySlugs = ['makeup', 'skincare', 'haircare', 'fragrance', 'accessories', 'women', 'men', 'electronics'];

function applyPageMetadata() {
  document.documentElement.lang = i18n.getLocale();
  document.title = i18n.t('home.pageTitle');
  document.querySelector('meta[name="description"]')?.setAttribute('content', i18n.t('home.metaDescription'));
}

applyPageMetadata();
applyTranslations(document);

function loadCart() {
  try {
    const legacyValue = localStorage.getItem('glowora_cart');
    const currentValue = localStorage.getItem('daily_mart_cart');
    const value = JSON.parse(currentValue ?? legacyValue ?? '[]');
    const cart = Array.isArray(value) ? value.filter(item => Number.isInteger(item.id) && item.quantity > 0 && item.product) : [];
    if (currentValue === null && legacyValue !== null) {
      localStorage.setItem('daily_mart_cart', JSON.stringify(cart));
      localStorage.removeItem('glowora_cart');
    }
    return cart;
  } catch {
    return [];
  }
}

const state = {
  config: null,
  user: null,
  home: null,
  cart: loadCart(),
  cartArea: 'inside',
  authMode: 'login',
  otpPurpose: 'registration',
  otpTimer: null,
  otpSentPhone: '',
  otpExpiresAt: 0,
  otpResendAt: 0,
  shopPage: 1,
  shopTotal: 0,
  shopLimit: 12,
  detailQuantity: 1,
  detailProduct: null,
  lastOrder: null,
  routeToken: 0
};

function banglaNumber(value) {
  return i18n.formatNumber(value);
}

function money(value) {
  return i18n.formatMoney(value);
}

function phoneDisplay(value) {
  return i18n.formatPhone(value).replace(/^([০-৯0-9]{5})([০-৯0-9]{6})$/, '$1-$2');
}

function productCount(value) {
  const count = Number(value);
  return i18n.t(count === 1 ? 'common.countProductOne' : 'common.countProducts', { count: banglaNumber(count) });
}

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>'"]/g, character => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;'
  })[character]);
}

function productImageUrl(product) {
  if (product?.image) return window.DailyMartAsset(product.image);
  return product?.category === 'electronics' ? '/images/electronics-placeholder.svg' : '/images/product-placeholder.svg';
}

function productName(product) {
  return i18n.localizedProductName(product);
}

function productDescription(product) {
  return i18n.localizedProductDescription(product);
}

function productBadge(product) {
  return i18n.localizedProductBadge(product);
}

function productCategory(product) {
  return i18n.localizedCategoryName(product);
}

function paymentName(method) {
  return i18n.localePayment(method);
}

function productUsageNote(product) {
  if (product.category === 'electronics') return i18n.t('product.usageElectronics');
  if (product.category === 'women' || product.category === 'men') return i18n.t('product.usageFashion');
  if (product.category === 'accessories') return i18n.t('product.usageAccessories');
  if (['makeup', 'skincare', 'haircare', 'fragrance'].includes(product.category)) return i18n.t('product.usageBeauty');
  return i18n.t('product.usageGeneral');
}

function productDeliveryTabContent() {
  return `<p>${escapeHtml(i18n.t('product.deliveryTabDescription', { threshold: money(freeDeliveryThreshold()) }))}</p><p>${escapeHtml(i18n.t('product.deliveryTabReturns'))}</p>`;
}

function icon(name, className = '') {
  return `<svg class="icon ${className}" aria-hidden="true"><use href="#i-${name}"/></svg>`;
}

function formatDate(value) {
  if (!value) return '';
  return i18n.formatDate(value);
}

function discountPercent(product) {
  if (!product.originalPrice || product.originalPrice <= product.price) return 0;
  return Math.round((1 - product.price / product.originalPrice) * 100);
}

function statusBadge(status) {
  return `<span class="status-badge status-${escapeHtml(status)}">${escapeHtml(i18n.localeOrderStatus(status))}</span>`;
}

async function api(url, options = {}) {
  const headers = { ...(options.headers || {}), 'X-Locale': i18n.getLocale() };
  if (options.body && !(options.body instanceof FormData)) headers['Content-Type'] = 'application/json';
  const response = await fetch(window.DailyMartApi(url), { ...options, headers, credentials: 'include' });
  let data;
  try {
    data = await response.json();
  } catch {
    throw new Error(i18n.t('common.connectionError'));
  }
  if (!response.ok) {
    const error = new Error(data.error ? translateMessage(data.error) : i18n.t('common.serverError'));
    error.status = response.status;
    throw error;
  }
  return data;
}

function showToast(message, error = false) {
  clearTimeout(showToast.timer);
  toastElement.className = `toast show${error ? ' error' : ''}`;
  toastElement.innerHTML = `${icon(error ? 'close' : 'check')}<span>${escapeHtml(translateMessage(message))}</span>`;
  showToast.timer = setTimeout(() => toastElement.classList.remove('show'), 3500);
}

function applyTranslations(root = document) {
  i18n.apply(root);
  document.querySelectorAll('[data-locale-select]').forEach(select => { select.value = i18n.getLocale(); });
}

function setLoading(message = i18n.t('common.productsLoading')) {
  main.innerHTML = `<div class="page-loader"><span class="loader-ring"></span><p>${escapeHtml(message)}</p></div>`;
  applyTranslations(main);
}

function renderError(message = i18n.t('error.pageLoad')) {
  main.innerHTML = `<section class="not-found container"><div class="empty-icon">${icon('close')}</div><h2>${escapeHtml(i18n.t('error.oops'))}</h2><p>${escapeHtml(message)}</p><a class="btn btn-primary" href="/">${escapeHtml(i18n.t('common.backHome'))}</a></section>`;
  applyTranslations(main);
}

function saveCart() {
  localStorage.setItem('daily_mart_cart', JSON.stringify(state.cart));
  updateCartCount();
}

function cartCount() {
  return state.cart.reduce((sum, item) => sum + item.quantity, 0);
}

function cartSubtotal() {
  return state.cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
}

function updateCartCount() {
  const count = banglaNumber(cartCount());
  document.getElementById('cart-count').textContent = count;
  document.getElementById('mobile-cart-count').textContent = count;
  document.getElementById('drawer-count').textContent = count;
}

function addToCart(product, quantity = 1) {
  const existing = state.cart.find(item => item.id === product.id);
  const currentQuantity = existing?.quantity || 0;
  const nextQuantity = Math.min(product.stock, currentQuantity + quantity);
  if (nextQuantity <= currentQuantity) {
    showToast(i18n.t('error.insufficientStock'), true);
    return;
  }
  if (existing) existing.quantity = nextQuantity;
  else state.cart.push({ id: product.id, quantity: nextQuantity, product });
  saveCart();
  showToast(i18n.t('cart.addedItem', { product: productName(product) }));
}

function changeCartQuantity(id, delta) {
  const item = state.cart.find(entry => entry.id === id);
  if (!item) return;
  item.quantity += delta;
  if (item.quantity <= 0) state.cart = state.cart.filter(entry => entry.id !== id);
  else item.quantity = Math.min(item.quantity, item.product.stock);
  saveCart();
  renderDrawer();
  if (location.pathname === '/cart') route();
}

function removeCartItem(id) {
  state.cart = state.cart.filter(item => item.id !== id);
  saveCart();
  renderDrawer();
  if (location.pathname === '/cart') route();
  showToast(i18n.t('cart.removedItem'));
}

function freeDeliveryThreshold() {
  const threshold = Number(state.config?.settings?.free_delivery_threshold);
  return Number.isFinite(threshold) && threshold >= 0 ? threshold : 1500;
}

function deliveryCharge(subtotal, area = state.cartArea) {
  if (!state.config) return 0;
  return area === 'inside' && subtotal >= freeDeliveryThreshold() ? 0 : Number(state.config.settings[`${area}_delivery`]);
}

function productCard(product) {
  const discount = discountPercent(product);
  const name = productName(product);
  return `<article class="product-card" data-category="${escapeHtml(product.category)}">
    <a class="product-media" href="/product/${escapeHtml(product.id)}" aria-label="${escapeHtml(name)}">
      <img src="${escapeHtml(productImageUrl(product))}" alt="${escapeHtml(name)}" loading="lazy" width="600" height="600">
      ${productBadge(product) ? `<span class="product-badge ${discount >= 20 ? 'sale' : ''}">${escapeHtml(productBadge(product))}</span>` : ''}
      ${discount ? `<span class="product-discount">${escapeHtml(i18n.t('common.discountPercent', { percent: banglaNumber(discount) }))}</span>` : ''}
    </a>
    <button class="quick-view" type="button" data-action="quick-view" data-id="${escapeHtml(product.id)}" aria-label="${escapeHtml(i18n.t('product.quickView'))}">${icon('eye')}</button>
    <div class="product-info">
      <p class="product-category">${escapeHtml(productCategory(product))}</p>
      <a class="product-name" href="/product/${escapeHtml(product.id)}">${escapeHtml(name)}</a>
      <div class="product-rating">${icon('star')} ${banglaNumber(product.rating.toFixed(1))}<span>(${escapeHtml(i18n.t('common.countReviews', { count: banglaNumber(product.reviews) }))})</span></div>
      <p class="product-delivery">${icon('truck')} ${escapeHtml(i18n.t('common.deliveryInMinutes'))}</p>
      <div class="product-bottom">
        <div class="product-price"><strong>${money(product.price)}</strong>${product.originalPrice > product.price ? `<del>${money(product.originalPrice)}</del>` : ''}</div>
        ${product.stock > 0
          ? `<button class="add-cart-icon" type="button" data-action="add-cart" data-id="${escapeHtml(product.id)}" aria-label="${escapeHtml(i18n.t('product.addToCart'))}">${icon('plus')}</button>`
          : `<span class="stock-out">${escapeHtml(i18n.t('product.outOfStock'))}</span>`}
      </div>
    </div>
  </article>`;
}

function productSection(titleKey, subtitleKey, products, link = '/shop') {
  return `<section class="section"><div class="container">
    <div class="section-head"><div><span class="eyebrow">${escapeHtml(i18n.t('home.eyebrowPicks'))}</span><h2>${escapeHtml(i18n.t(titleKey))}</h2><p>${escapeHtml(i18n.t(subtitleKey))}</p></div><a class="text-link" href="${escapeHtml(link)}">${escapeHtml(i18n.t('common.viewAll'))} ${icon('arrow')}</a></div>
    <div class="product-grid">${products.map(productCard).join('')}</div>
  </div></section>`;
}

function electronicsSection(products, count) {
  return `<section class="section electronics-section"><div class="container">
    <div class="section-head"><div><span class="eyebrow">${escapeHtml(i18n.t('home.eyebrowTech'))}</span><h2>${escapeHtml(i18n.t('nav.electronics'))}</h2><p>${escapeHtml(i18n.t('home.electronicsSubtitle'))}</p></div><a class="text-link" href="/shop?category=electronics">${escapeHtml(i18n.t('home.electronicsViewAll', { count: banglaNumber(count) }))} ${icon('arrow')}</a></div>
    <div class="electronics-holder">
      <aside class="electronics-feature">
        <svg class="electronics-wifi" viewBox="0 0 64 64" aria-hidden="true"><path d="M10 25a35 35 0 0 1 44 0M18 34a23 23 0 0 1 28 0M26 43a11 11 0 0 1 12 0"/><circle cx="32" cy="51" r="3"/></svg>
        <span class="electronics-kicker">${escapeHtml(i18n.t('home.eyebrowTechShort'))}</span>
        <strong>${banglaNumber(count)}<small>+</small></strong>
        <h3>${escapeHtml(i18n.t('home.electronicsFeatureTitle'))}</h3>
        <p>${escapeHtml(i18n.t('home.electronicsFeatureDescription'))}</p>
        <ul class="electronics-feature-list"><li>${escapeHtml(i18n.t('home.electronicsRouters'))}</li><li>${escapeHtml(i18n.t('home.electronicsCharging'))}</li><li>${escapeHtml(i18n.t('home.electronicsSmartHome'))}</li></ul>
        <a class="btn btn-tech" href="/shop?category=electronics">${escapeHtml(i18n.t('home.electronicsCollection'))} ${icon('arrow')}</a>
      </aside>
      <div class="product-grid electronics-product-grid">${products.map(productCard).join('')}</div>
    </div>
  </div></section>`;
}

function skeletonGrid(count = 4) {
  return `<div class="product-grid">${Array.from({ length: count }, () => '<div class="skeleton-card"></div>').join('')}</div>`;
}

async function renderHome() {
  setLoading(i18n.t('home.welcome'));
  const data = await api('/api/home');
  state.home = data;
  const heroProducts = data.hero || [];
  const beauty = heroProducts.find(product => product.category === 'makeup') || data.newArrivals[0];
  const fashion = heroProducts.find(product => product.category === 'women') || data.newArrivals[1];
  const electronics = heroProducts.find(product => product.category === 'electronics') || data.electronics[0];
  const totalProducts = data.categories.reduce((sum, category) => sum + category.count, 0);
  const electronicsCategory = data.categories.find(category => category.category === 'electronics');
  const testimonials = ['Nusrat', 'Tania', 'Sadia'].map(name => {
    const customerName = i18n.t(`home.testimonial${name}Name`);
    return `<article class="testimonial"><div class="testimonial-stars">★★★★★</div><p>${escapeHtml(i18n.t(`home.testimonial${name}Quote`))}</p><div class="testimonial-author"><span class="author-avatar">${escapeHtml(customerName.charAt(0))}</span><div><strong>${escapeHtml(customerName)}</strong><small>${escapeHtml(i18n.t(`home.testimonial${name}City`))}</small></div></div></article>`;
  }).join('');
  main.innerHTML = `
    <section class="hero"><div class="container hero-inner">
      <div class="hero-copy">
        <span class="eyebrow">${escapeHtml(i18n.t('home.eyebrowEveryday'))}</span>
        <h1><span class="hero-word plum">${escapeHtml(i18n.t('home.heroEveryday'))}</span> <span class="hero-word rose">${escapeHtml(i18n.t('home.heroEverything'))}</span><br><em>${escapeHtml(i18n.t('home.heroOnePlace'))}</em></h1>
        <p>${escapeHtml(i18n.t('home.heroDescription', { count: banglaNumber(totalProducts) }))} <span class="delivery-highlight">${escapeHtml(i18n.t('home.heroDelivery'))}</span></p>
        <div class="hero-buttons"><a class="btn btn-primary" href="/shop">${escapeHtml(i18n.t('home.heroViewCollection'))} ${icon('arrow')}</a><a class="btn btn-outline" href="/shop?category=electronics">${escapeHtml(i18n.t('home.heroElectronics'))}</a></div>
        <div class="hero-trust"><span>${icon('shield')} ${escapeHtml(i18n.t('home.heroOriginal'))}</span><span>${icon('truck')} ${escapeHtml(i18n.t('common.deliveryInMinutes'))}</span><span>${icon('return')} ${escapeHtml(i18n.t('home.heroEasyReturns'))}</span></div>
      </div>
      <div class="hero-visual" aria-label="${escapeHtml(i18n.t('home.heroVisualAria'))}">
        <div class="hero-arch"></div>
        <div class="hero-product one"><img src="${escapeHtml(productImageUrl(beauty))}" alt="${escapeHtml(productName(beauty))}"></div>
        <div class="hero-product two"><img src="${escapeHtml(productImageUrl(fashion))}" alt="${escapeHtml(productName(fashion))}"></div>
        <div class="hero-product three"><img src="${escapeHtml(productImageUrl(electronics))}" alt="${escapeHtml(productName(electronics))}"></div>
        <div class="hero-note top"><span class="note-icon">${icon('star')}</span><div><strong>${escapeHtml(i18n.t('home.heroRating'))}</strong><small>${escapeHtml(i18n.t('home.heroRatingNote'))}</small></div></div>
        <div class="hero-note bottom"><span class="note-icon">${icon('truck')}</span><div><strong>${escapeHtml(i18n.t('home.heroDeliveryTime'))}</strong><small>${escapeHtml(i18n.t('home.heroFastDelivery'))}</small></div></div>
      </div>
    </div></section>
    <div class="trust-strip"><div class="container trust-grid">
      <div class="trust-item">${icon('shield')}<div><strong>${escapeHtml(i18n.t('home.trustOriginal'))}</strong><small>${escapeHtml(i18n.t('home.trustVerified'))}</small></div></div>
      <div class="trust-item">${icon('truck')}<div><strong>${escapeHtml(i18n.t('common.deliveryInMinutes'))}</strong><small>${escapeHtml(i18n.t('home.trustNationwide'))}</small></div></div>
      <div class="trust-item">${icon('return')}<div><strong>${escapeHtml(i18n.t('home.heroEasyReturns'))}</strong><small>${escapeHtml(i18n.t('home.trustReturnWindow'))}</small></div></div>
      <div class="trust-item">${icon('headset')}<div><strong>${escapeHtml(i18n.t('home.trustSupport'))}</strong><small>${escapeHtml(i18n.t('home.trustAlways'))}</small></div></div>
    </div></div>
    <section class="section category-section"><div class="container">
      <div class="section-head center"><span class="eyebrow">${escapeHtml(i18n.t('home.eyebrowCategories'))}</span><h2><span class="heading-rose">${escapeHtml(i18n.t('home.categoriesTitleFirst'))}</span> <span class="heading-plum">${escapeHtml(i18n.t('home.categoriesTitleSecond'))}</span></h2><p>${escapeHtml(i18n.t('home.categoriesSubtitle'))}</p></div>
      <div class="category-grid">${data.categories.map(category => `<a class="category-card" data-category="${escapeHtml(category.category)}" href="/shop?category=${escapeHtml(category.category)}"><div class="category-image"><img src="${escapeHtml(productImageUrl(category))}" alt="${escapeHtml(i18n.localizedCategoryName(category))}" loading="lazy"></div><div class="category-content"><div><h3>${escapeHtml(i18n.localizedCategoryName(category))}</h3><small>${escapeHtml(productCount(category.count))}</small></div>${icon('chevron')}</div></a>`).join('')}</div>
    </div></section>
    ${electronicsSection(data.electronics || [], electronicsCategory?.count || 0)}
    ${productSection('home.newArrivalsTitle', 'home.newArrivalsSubtitle', data.newArrivals, '/shop?sort=newest')}
    <section class="section bg-blush"><div class="container"><div class="promo-banner">
      <div class="promo-copy"><span class="eyebrow">${escapeHtml(i18n.t('home.eyebrowOffers'))}</span><h2>${escapeHtml(i18n.t('home.promoEveryday'))}<br>${escapeHtml(i18n.t('home.promoTitle'))}</h2><p>${escapeHtml(i18n.t('home.promoDescription'))}</p><div class="coupon"><span>${escapeHtml(i18n.t('home.couponLabel'))}</span><strong>${escapeHtml(i18n.t('home.couponCode'))}</strong></div><br><a class="btn btn-light" href="/shop?sort=discount">${escapeHtml(i18n.t('home.promoViewOffers'))} ${icon('arrow')}</a></div>
      <div class="promo-art"><img src="${escapeHtml(productImageUrl(data.offers[0] || fashion))}" alt="${escapeHtml(i18n.t('home.offerImageAlt'))}"><img src="${escapeHtml(productImageUrl(data.offers[1] || electronics))}" alt="${escapeHtml(i18n.t('home.offerImageAlt'))}"><div class="promo-float">${escapeHtml(i18n.t('home.promoDiscount'))}<small>${escapeHtml(i18n.t('home.promoDiscountSuffix'))}</small></div></div>
    </div></div></section>
    ${productSection('home.popularTitle', 'home.popularSubtitle', data.popular, '/shop?sort=popular')}
    ${productSection('nav.offersDiscounts', 'home.offersSubtitle', data.offers, '/shop?sort=discount')}
    <section class="section"><div class="container">
      <div class="section-head center"><span class="eyebrow">${escapeHtml(i18n.t('home.testimonialsEyebrow'))}</span><h2>${escapeHtml(i18n.t('home.testimonialsTitle'))}</h2><p>${escapeHtml(i18n.t('home.testimonialsSubtitle'))}</p></div>
      <div class="testimonial-grid">${testimonials}</div>
    </div></section>
    <section class="newsletter"><div class="container newsletter-inner"><div><h2>${escapeHtml(i18n.t('home.newsletterTitle'))}</h2><p>${escapeHtml(i18n.t('home.newsletterSubtitle'))}</p></div><a class="btn btn-rose" href="/contact">${icon('whatsapp')} ${escapeHtml(i18n.t('home.newsletterContact'))}</a></div></section>`;
}

async function renderShop() {
  const params = new URLSearchParams(location.search);
  const category = params.get('category') || '';
  const q = params.get('q') || '';
  const title = category ? i18n.localeCategory(category) : (q ? i18n.t('shop.searchResults', { query: q }) : i18n.t('nav.allProducts'));
  state.shopPage = Math.max(1, Number(params.get('page') || 1));
  main.innerHTML = `<section class="page-hero"><div class="container"><div class="breadcrumb"><a href="/">${escapeHtml(i18n.t('common.home'))}</a>${icon('chevron')}<span>${escapeHtml(i18n.t('nav.shop'))}</span>${category || q ? `${icon('chevron')}<span>${escapeHtml(title)}</span>` : ''}</div><h1>${escapeHtml(title)}</h1><p>${escapeHtml(i18n.t('shop.subtitle'))}</p></div></section>
    <div class="container shop-layout">
      <aside class="filter-panel" id="filter-panel"><div class="filter-title"><h2>${escapeHtml(i18n.t('shop.filter'))}</h2>${icon('filter')}</div>
        <div class="filter-group"><h3>${escapeHtml(i18n.t('common.category'))}</h3>${categorySlugs.map(slug => `<label class="filter-option"><input type="radio" name="category" value="${escapeHtml(slug)}" ${category === slug ? 'checked' : ''}>${escapeHtml(i18n.localeCategory(slug))}</label>`).join('')}<label class="filter-option"><input type="radio" name="category" value="" ${!category ? 'checked' : ''}>${escapeHtml(i18n.t('category.all'))}</label></div>
        <div class="filter-group"><h3>${escapeHtml(i18n.t('shop.priceRange'))}</h3><div class="price-inputs"><input type="number" name="min" min="0" placeholder="${escapeHtml(i18n.t('shop.minimum'))}" value="${escapeHtml(params.get('min') || '')}"><span>—</span><input type="number" name="max" min="0" placeholder="${escapeHtml(i18n.t('shop.maximum'))}" value="${escapeHtml(params.get('max') || '')}"></div><button class="btn btn-outline btn-sm btn-full filter-apply" type="button" data-action="apply-filters" style="margin-top:12px">${escapeHtml(i18n.t('common.apply'))}</button></div>
        <div class="filter-group"><h3>${escapeHtml(i18n.t('nav.offers'))}</h3><label class="filter-option"><input type="checkbox" name="discount" ${params.get('sort') === 'discount' ? 'checked' : ''}>${escapeHtml(i18n.t('shop.discountedProducts'))}</label><label class="filter-option"><input type="checkbox" name="stock" ${params.get('stock') === '1' ? 'checked' : ''}>${escapeHtml(i18n.t('shop.inStockOnly'))}</label></div>
        <a class="text-link" href="/shop">${escapeHtml(i18n.t('shop.clearFilters'))} ${icon('close')}</a>
      </aside>
      <div class="shop-content"><div class="shop-toolbar"><p id="shop-count">${escapeHtml(i18n.t('shop.loading'))}</p><div><button class="btn btn-outline btn-sm mobile-filter-button" type="button" data-action="toggle-filters">${icon('filter')} ${escapeHtml(i18n.t('shop.filter'))}</button> <select class="sort-select" data-action="sort" aria-label="${escapeHtml(i18n.t('shop.sortAria'))}"><option value="newest" data-i18n="shop.sortNewest">${escapeHtml(i18n.t('shop.sortNewest'))}</option><option value="popular" data-i18n="shop.sortPopular">${escapeHtml(i18n.t('shop.sortPopular'))}</option><option value="rating" data-i18n="shop.sortRating">${escapeHtml(i18n.t('shop.sortRating'))}</option><option value="price_asc" data-i18n="shop.sortPriceAsc">${escapeHtml(i18n.t('shop.sortPriceAsc'))}</option><option value="price_desc" data-i18n="shop.sortPriceDesc">${escapeHtml(i18n.t('shop.sortPriceDesc'))}</option><option value="discount" data-i18n="shop.sortDiscount">${escapeHtml(i18n.t('shop.sortDiscount'))}</option></select></div></div><div id="shop-results">${skeletonGrid(6)}</div><div class="load-more-wrap" id="load-more-wrap"></div></div>
    </div>`;
  const sortSelect = document.querySelector('.sort-select');
  if (sortSelect) sortSelect.value = params.get('sort') || 'newest';
  await loadShop();
}

async function loadShop() {
  const params = new URLSearchParams(location.search);
  params.set('page', state.shopPage);
  params.set('limit', state.shopLimit);
  const data = await api(`/api/products?${params.toString()}`);
  state.shopTotal = data.total;
  document.getElementById('shop-count').textContent = i18n.t('shop.countFound', { count: banglaNumber(data.total) });
  document.getElementById('shop-results').innerHTML = data.products.length
    ? `<div class="product-grid shop-grid">${data.products.map(productCard).join('')}</div>`
    : `<div class="empty-state"><div class="empty-icon">${icon('search')}</div><h2>${escapeHtml(i18n.t('shop.noProductsTitle'))}</h2><p>${escapeHtml(i18n.t('shop.noProductsDescription'))}</p><a class="btn btn-primary" href="/shop">${escapeHtml(i18n.t('shop.allProducts'))}</a></div>`;
  document.getElementById('load-more-wrap').innerHTML = state.shopPage < data.pages
    ? `<button class="btn btn-outline" type="button" data-action="load-more">${escapeHtml(i18n.t('shop.loadMore', { count: banglaNumber(data.total - state.shopPage * state.shopLimit) }))}</button>`
    : '';
  applyTranslations(document.getElementById('shop-results'));
  applyTranslations(document.getElementById('load-more-wrap'));
}

async function renderProduct(id) {
  setLoading(i18n.t('product.descriptionLoading'));
  const data = await api(`/api/products/${id}`);
  const product = data.product;
  state.detailQuantity = 1;
  state.detailProduct = product;
  main.innerHTML = `<div class="container"><div class="breadcrumb"><a href="/">${escapeHtml(i18n.t('common.home'))}</a>${icon('chevron')}<a href="/shop?category=${escapeHtml(product.category)}">${escapeHtml(productCategory(product))}</a>${icon('chevron')}<span>${escapeHtml(productName(product))}</span></div>
    <section class="product-detail"><div class="product-gallery"><div class="product-main-image"><img src="${escapeHtml(productImageUrl(product))}" alt="${escapeHtml(productName(product))}" width="600" height="600"></div><p class="gallery-note">${icon('eye')} ${escapeHtml(i18n.t(product.image ? 'product.imageColorNote' : 'product.imageNotUploaded'))}</p></div>
      <div class="product-detail-info"><p class="product-category">${escapeHtml(productCategory(product))}</p><h1>${escapeHtml(productName(product))}</h1><div class="detail-rating">${icon('star')} ${banglaNumber(product.rating.toFixed(1))}<span>${escapeHtml(i18n.t('common.countReviews', { count: banglaNumber(product.reviews) }))}</span></div><div class="detail-price"><strong>${money(product.price)}</strong>${product.originalPrice > product.price ? `<del>${money(product.originalPrice)}</del><small>${escapeHtml(i18n.t('common.discountPercent', { percent: banglaNumber(discountPercent(product)) }))}</small>` : ''}</div><p class="tax-note">${escapeHtml(i18n.t('product.taxIncluded'))}</p><p class="detail-description">${escapeHtml(productDescription(product))}</p><p class="stock-line">${escapeHtml(product.stock > 0 ? i18n.t('product.inStock', { count: banglaNumber(product.stock) }) : i18n.t('product.outOfStock'))}</p>
        <div class="purchase-row"><div class="quantity-control"><button type="button" data-action="detail-minus" aria-label="${escapeHtml(i18n.t('product.decreaseQuantity'))}">${icon('minus')}</button><span id="detail-quantity">${banglaNumber(state.detailQuantity)}</span><button type="button" data-action="detail-plus" aria-label="${escapeHtml(i18n.t('product.increaseQuantity'))}">${icon('plus')}</button></div>${product.stock > 0 ? `<button class="btn btn-primary" type="button" data-action="add-cart" data-id="${escapeHtml(product.id)}" data-use-detail-quantity="true">${icon('bag')} ${escapeHtml(i18n.t('product.addToCart'))}</button><button class="btn btn-rose" type="button" data-action="buy-now" data-id="${escapeHtml(product.id)}">${escapeHtml(i18n.t('product.buyNow'))}</button>` : `<button class="btn btn-primary" disabled>${escapeHtml(i18n.t('product.outOfStock'))}</button>`}</div>
        <div class="detail-services"><div class="detail-service">${icon('truck')}<span>${escapeHtml(i18n.t('common.deliveryWithinMinutes'))}</span></div><div class="detail-service">${icon('return')}<span>${escapeHtml(i18n.t('product.easyReturns'))}</span></div><div class="detail-service">${icon('shield')}<span>${escapeHtml(i18n.t('product.originalGuarantee'))}</span></div><div class="detail-service">${icon('headset')}<span>${escapeHtml(i18n.t('product.fastSupport'))}</span></div></div>
        <div class="detail-tabs" style="margin-top:30px"><button class="active" type="button" data-action="detail-tab" data-tab="description">${escapeHtml(i18n.t('common.description'))}</button><button type="button" data-action="detail-tab" data-tab="delivery">${escapeHtml(i18n.t('product.deliveryReturns'))}</button></div><div id="detail-tab-content"><p>${escapeHtml(productDescription(product))}</p><p>${escapeHtml(productUsageNote(product))}</p></div>
      </div></section>
      ${productSection('product.relatedTitle', 'product.relatedSubtitle', data.related, `/shop?category=${product.category}`)}</div>`;
}

function renderCart() {
  if (!state.cart.length) {
    main.innerHTML = `<section class="page-hero"><div class="container"><h1>${escapeHtml(i18n.t('cart.title'))}</h1><p>${escapeHtml(i18n.t('cart.subtitle'))}</p></div></section><div class="container"><div class="empty-state" style="margin:45px 0 80px"><div class="empty-icon">${icon('bag')}</div><h2>${escapeHtml(i18n.t('cart.emptyTitle'))}</h2><p>${escapeHtml(i18n.t('cart.emptyDescription'))}</p><a class="btn btn-primary" href="/shop">${escapeHtml(i18n.t('cart.startShopping'))} ${icon('arrow')}</a></div></div>`;
    applyTranslations(main);
    return;
  }
  const subtotal = cartSubtotal();
  const delivery = deliveryCharge(subtotal);
  const threshold = freeDeliveryThreshold();
  const count = cartCount();
  const deliveryProgress = subtotal >= threshold
    ? i18n.t('cart.freeDeliveryQualified')
    : i18n.t('cart.freeDeliveryRemaining', { amount: money(threshold - subtotal) });
  main.innerHTML = `<section class="page-hero"><div class="container"><div class="breadcrumb"><a href="/">${escapeHtml(i18n.t('common.home'))}</a>${icon('chevron')}<span>${escapeHtml(i18n.t('nav.cart'))}</span></div><h1>${escapeHtml(i18n.t('cart.title'))}</h1><p>${escapeHtml(i18n.t(count === 1 ? 'cart.readyCountOne' : 'cart.readyCount', { count: banglaNumber(count) }))}</p></div></section><div class="container cart-layout">
    <div class="cart-list">${state.cart.map(item => `<article class="cart-line"><a href="/product/${escapeHtml(item.product.id)}"><img src="${escapeHtml(productImageUrl(item.product))}" alt="${escapeHtml(productName(item.product))}"></a><div><a href="/product/${escapeHtml(item.product.id)}"><h3>${escapeHtml(productName(item.product))}</h3></a><p class="unit-price">${escapeHtml(i18n.t('cart.unitPrice', { price: money(item.product.price) }))}</p><div class="cart-line-actions"><div class="quantity-control"><button type="button" data-action="cart-minus" data-id="${escapeHtml(item.id)}" aria-label="${escapeHtml(i18n.t('product.decreaseQuantity'))}">${icon('minus')}</button><span>${banglaNumber(item.quantity)}</span><button type="button" data-action="cart-plus" data-id="${escapeHtml(item.id)}" aria-label="${escapeHtml(i18n.t('product.increaseQuantity'))}">${icon('plus')}</button></div><button class="remove-link" type="button" data-action="cart-remove" data-id="${escapeHtml(item.id)}">${icon('trash')} ${escapeHtml(i18n.t('common.remove'))}</button></div></div><strong class="cart-line-total">${money(item.product.price * item.quantity)}</strong></article>`).join('')}</div>
    <aside class="summary-card"><h2>${escapeHtml(i18n.t('cart.orderSummary'))}</h2><div class="delivery-progress">${escapeHtml(deliveryProgress)}</div><div class="summary-row"><span>${escapeHtml(i18n.t('common.subtotal'))}</span><strong>${money(subtotal)}</strong></div><div class="summary-row"><label for="cart-area">${escapeHtml(i18n.t('cart.deliveryArea'))}</label><select id="cart-area" data-action="cart-area"><option value="inside" data-i18n="cart.insideDhaka" ${state.cartArea === 'inside' ? 'selected' : ''}>${escapeHtml(i18n.t('cart.insideDhaka'))}</option><option value="outside" data-i18n="cart.outsideDhaka" ${state.cartArea === 'outside' ? 'selected' : ''}>${escapeHtml(i18n.t('cart.outsideDhaka'))}</option></select></div><div class="summary-row"><span>${escapeHtml(i18n.t('cart.deliveryCharge'))}</span><strong>${delivery ? money(delivery) : escapeHtml(i18n.t('common.free'))}</strong></div><div class="summary-total"><span>${escapeHtml(i18n.t('common.total'))}</span><span>${money(subtotal + delivery)}</span></div><a class="btn btn-primary btn-full" href="/checkout">${escapeHtml(i18n.t('cart.checkout'))} ${icon('arrow')}</a><p class="summary-note">${icon('truck')} ${escapeHtml(i18n.t('common.deliveryWithinMinutes'))}</p><p class="summary-note">${icon('shield')} ${escapeHtml(i18n.t('cart.securityNote'))}</p></aside>
  </div>`;
  applyTranslations(main);
}

function renderCheckout() {
  if (!state.cart.length) {
    navigate('/cart');
    return;
  }
  const settings = state.config.settings;
  const subtotal = cartSubtotal();
  const threshold = freeDeliveryThreshold();
  const user = state.user || {};
  const insideCharge = subtotal >= threshold ? i18n.t('checkout.deliveryFree') : money(settings.inside_delivery);
  const outsideCharge = money(settings.outside_delivery);
  const paymentOptions = ['cod', 'bkash', 'nagad', 'rocket'].map(method => `<label class="payment-choice ${escapeHtml(method)}"><input type="radio" name="paymentMethod" value="${escapeHtml(method)}" data-action="payment-choice" ${method === 'cod' ? 'checked' : ''}><strong>${escapeHtml(paymentName(method))}</strong><small>${escapeHtml(i18n.t(method === 'cod' ? 'payment.cod' : 'checkout.mobilePayment'))}</small></label>`).join('');
  main.innerHTML = `<section class="page-hero"><div class="container"><div class="breadcrumb"><a href="/">${escapeHtml(i18n.t('common.home'))}</a>${icon('chevron')}<a href="/cart">${escapeHtml(i18n.t('nav.cart'))}</a>${icon('chevron')}<span>${escapeHtml(i18n.t('checkout.breadcrumb'))}</span></div><h1>${escapeHtml(i18n.t('checkout.title'))}</h1><p>${escapeHtml(i18n.t('checkout.subtitle'))}</p></div></section><div class="container checkout-layout">
    <form id="checkout-form" class="checkout-form" data-form="checkout"><div class="form-error" id="checkout-error"></div>
      <section class="checkout-section"><h2><span class="step-number">${escapeHtml(i18n.t('checkout.stepOne'))}</span> ${escapeHtml(i18n.t('checkout.customerDetails'))}</h2><div class="form-grid"><div class="field"><label for="customerName">${escapeHtml(i18n.t('checkout.fullName'))} <span>*</span></label><input id="customerName" name="customerName" required minlength="2" maxlength="80" autocomplete="name" value="${escapeHtml(user.name || '')}" placeholder="${escapeHtml(i18n.t('checkout.namePlaceholder'))}"></div><div class="field"><label for="phone">${escapeHtml(i18n.t('checkout.mobileNumber'))} <span>*</span></label><input id="phone" name="phone" required inputmode="numeric" autocomplete="tel" maxlength="14" value="${escapeHtml(phoneDisplay(user.phone))}" placeholder="${escapeHtml(i18n.t('checkout.phonePlaceholder'))}"></div><div class="field full"><label for="email">${escapeHtml(i18n.t('checkout.emailOptional'))}</label><input id="email" name="email" type="email" autocomplete="email" value="${escapeHtml(user.email || '')}" placeholder="${escapeHtml(i18n.t('checkout.emailPlaceholder'))}"></div><div class="field full"><label for="address">${escapeHtml(i18n.t('checkout.fullAddress'))} <span>*</span></label><textarea id="address" name="address" required minlength="8" maxlength="500" autocomplete="street-address" placeholder="${escapeHtml(i18n.t('checkout.addressPlaceholder'))}"></textarea></div></div></section>
      <section class="checkout-section"><h2><span class="step-number">${escapeHtml(i18n.t('checkout.stepTwo'))}</span> ${escapeHtml(i18n.t('checkout.deliveryArea'))}</h2><div class="choice-grid"><label class="choice-card"><input type="radio" name="area" value="inside" data-action="checkout-area" ${state.cartArea === 'inside' ? 'checked' : ''}><span><strong>${escapeHtml(i18n.t('cart.insideDhaka'))}</strong><small>${escapeHtml(i18n.t('checkout.deliveryChoice', { time: i18n.t('checkout.deliveryEstimate'), charge: insideCharge }))}</small></span></label><label class="choice-card"><input type="radio" name="area" value="outside" data-action="checkout-area" ${state.cartArea === 'outside' ? 'checked' : ''}><span><strong>${escapeHtml(i18n.t('cart.outsideDhaka'))}</strong><small>${escapeHtml(i18n.t('checkout.deliveryChoice', { time: i18n.t('checkout.deliveryEstimate'), charge: outsideCharge }))}</small></span></label></div><div class="field" style="margin-top:15px"><label for="note">${escapeHtml(i18n.t('checkout.noteOptional'))}</label><input id="note" name="note" maxlength="500" placeholder="${escapeHtml(i18n.t('checkout.notePlaceholder'))}"></div></section>
      <section class="checkout-section"><h2><span class="step-number">${escapeHtml(i18n.t('checkout.stepThree'))}</span> ${escapeHtml(i18n.t('checkout.paymentMethod'))}</h2><div class="payment-grid">${paymentOptions}</div><div class="payment-instructions" id="payment-instructions"></div><div class="form-grid" id="mobile-payment-fields" style="display:none;margin-top:14px"><div class="field"><label for="paymentNumber">${escapeHtml(i18n.t('checkout.paymentFrom'))} <span>*</span></label><input id="paymentNumber" name="paymentNumber" inputmode="numeric" placeholder="${escapeHtml(i18n.t('checkout.phonePlaceholder'))}"></div><div class="field"><label for="transactionId">${escapeHtml(i18n.t('checkout.transactionId'))} <span>*</span></label><input id="transactionId" name="transactionId" maxlength="80" placeholder="${escapeHtml(i18n.t('checkout.transactionPlaceholder'))}"></div></div></section>
    </form>
    <aside class="summary-card"><h2>${escapeHtml(i18n.t('checkout.yourOrder'))}</h2><div class="checkout-items">${state.cart.map(item => `<div class="checkout-item"><img src="${escapeHtml(productImageUrl(item.product))}" alt="${escapeHtml(productName(item.product))}"><div><strong>${escapeHtml(productName(item.product))}</strong><small>${banglaNumber(item.quantity)} × ${money(item.product.price)}</small></div><span>${money(item.product.price * item.quantity)}</span></div>`).join('')}</div><div class="summary-row"><span>${escapeHtml(i18n.t('common.subtotal'))}</span><strong>${money(subtotal)}</strong></div><div class="summary-row"><span>${escapeHtml(i18n.t('common.delivery'))}</span><strong id="checkout-delivery">${deliveryCharge(subtotal) ? money(deliveryCharge(subtotal)) : escapeHtml(i18n.t('common.free'))}</strong></div><div class="summary-total"><span>${escapeHtml(i18n.t('common.total'))}</span><span id="checkout-total">${money(subtotal + deliveryCharge(subtotal))}</span></div><button class="btn btn-primary btn-full" type="submit" form="checkout-form" id="place-order-button">${icon('shield')} ${escapeHtml(i18n.t('checkout.placeOrder'))}</button><p class="summary-note">${escapeHtml(i18n.t('checkout.policyConsent'))}</p></aside>
  </div>`;
  updatePaymentInstructions();
  applyTranslations(main);
}

function updateCheckoutSummary() {
  const subtotal = cartSubtotal();
  const delivery = deliveryCharge(subtotal);
  const deliveryElement = document.getElementById('checkout-delivery');
  const totalElement = document.getElementById('checkout-total');
  if (deliveryElement) deliveryElement.textContent = delivery ? money(delivery) : i18n.t('common.free');
  if (totalElement) totalElement.textContent = money(subtotal + delivery);
}

function updatePaymentInstructions() {
  const selected = document.querySelector('input[name="paymentMethod"]:checked')?.value || 'cod';
  const instructions = document.getElementById('payment-instructions');
  const fields = document.getElementById('mobile-payment-fields');
  if (!instructions || !fields) return;
  if (selected === 'cod') {
    instructions.classList.remove('show');
    fields.style.display = 'none';
    document.getElementById('paymentNumber').required = false;
    document.getElementById('transactionId').required = false;
    return;
  }
  const number = state.config.settings[`${selected}_number`];
  instructions.innerHTML = `<strong>${escapeHtml(i18n.t('checkout.payWith', { method: paymentName(selected) }))}</strong><br>${escapeHtml(i18n.t('checkout.paymentNumberLabel'))} <strong>${escapeHtml(i18n.formatPhone(number))}</strong><br>${escapeHtml(i18n.t('checkout.paymentAfter'))}`;
  applyTranslations(instructions);
  instructions.classList.add('show');
  fields.style.display = 'grid';
  document.getElementById('paymentNumber').required = true;
  document.getElementById('transactionId').required = true;
}

async function handleCheckout(form) {
  const button = document.getElementById('place-order-button');
  const errorElement = document.getElementById('checkout-error');
  const data = new FormData(form);
  const payload = {
    items: state.cart.map(item => ({ id: item.id, quantity: item.quantity })),
    customerName: data.get('customerName'),
    phone: data.get('phone'),
    email: data.get('email'),
    address: data.get('address'),
    area: data.get('area'),
    note: data.get('note'),
    paymentMethod: data.get('paymentMethod'),
    paymentNumber: data.get('paymentNumber'),
    transactionId: data.get('transactionId')
  };
  button.disabled = true;
  button.textContent = i18n.t('checkout.submitting');
  errorElement.classList.remove('show');
  try {
    const result = await api('/api/orders', { method: 'POST', body: JSON.stringify(payload) });
    state.lastOrder = result.order;
    state.cart = [];
    saveCart();
    renderDrawer();
    navigate(`/order-success/${result.order.order_number}`);
  } catch (error) {
    errorElement.textContent = translateMessage(error.message);
    errorElement.classList.add('show');
    button.disabled = false;
    button.innerHTML = `${icon('shield')} ${escapeHtml(i18n.t('checkout.placeOrder'))}`;
    errorElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
}

function renderOrderSuccess(orderNumber) {
  const order = state.lastOrder?.order_number === orderNumber ? state.lastOrder : null;
  const customerName = order?.customer_name || i18n.t('order.customerFallback');
  main.innerHTML = `<div class="container"><section class="success-wrap"><div class="success-icon">${icon('check')}</div><h1>${escapeHtml(i18n.t('order.successThanks', { name: customerName }))}</h1><p>${escapeHtml(i18n.t('order.successDescription'))}</p>${order ? `<div class="order-number-box"><small>${escapeHtml(i18n.t('order.orderNumber'))}</small><strong>${escapeHtml(order.order_number)}</strong></div><div class="summary-row"><span>${escapeHtml(i18n.t('order.paymentMethod'))}</span><strong>${escapeHtml(paymentName(order.payment_method))}</strong></div><div class="summary-row"><span>${escapeHtml(i18n.t('order.orderTotal'))}</span><strong>${money(order.total)}</strong></div><div class="summary-row"><span>${escapeHtml(i18n.t('order.currentStatus'))}</span>${statusBadge(order.status)}</div>` : `<p>${escapeHtml(i18n.t('order.trackHint'))}</p>`}<div class="success-actions"><a class="btn btn-primary" href="/track">${escapeHtml(i18n.t('order.trackOrder'))}</a><a class="btn btn-outline" href="/shop">${escapeHtml(i18n.t('order.continueShopping'))}</a></div></section></div>`;
  applyTranslations(main);
}

async function renderAccount() {
  if (!state.user) {
    clearAuthOtp();
    main.innerHTML = `<div class="container"><section class="auth-layout"><div class="auth-art"><img src="/images/products/glowora-women-151.svg" alt="${escapeHtml(i18n.t('account.fashionAlt'))}"><h2>${escapeHtml(i18n.t('account.welcomePrefix'))}<br>${escapeHtml(i18n.t('account.welcome'))}</h2><p>${escapeHtml(i18n.t('account.artDescription'))}</p></div><div class="auth-panel"><div class="auth-tabs"><button type="button" data-action="auth-tab" data-mode="login" class="${state.authMode === 'login' ? 'active' : ''}">${escapeHtml(i18n.t('account.login'))}</button><button type="button" data-action="auth-tab" data-mode="register" class="${state.authMode === 'register' ? 'active' : ''}">${escapeHtml(i18n.t('account.register'))}</button></div><div id="auth-content">${state.authMode === 'login' ? loginForm() : state.authMode === 'forgot' ? forgotPasswordForm() : registerForm()}</div></div></section></div>`;
    applyTranslations(main);
    return;
  }
  setLoading(i18n.t('account.loadingOrders'));
  const { orders } = await api('/api/orders');
  main.innerHTML = `<section class="page-hero"><div class="container"><h1>${escapeHtml(i18n.t('account.title'))}</h1><p>${escapeHtml(i18n.t('account.subtitle'))}</p></div></section><div class="container" style="padding:35px 0 75px"><div class="account-header"><div><h2>${escapeHtml(i18n.t('account.welcomeName', { name: state.user.name }))}</h2><p>${escapeHtml(i18n.t('account.atDailyMart'))}</p></div><button class="btn btn-outline btn-sm" type="button" data-action="logout">${icon('logout')} ${escapeHtml(i18n.t('account.logout'))}</button></div><div class="account-grid"><aside class="profile-card"><div class="profile-avatar">${escapeHtml(state.user.name.charAt(0))}</div><h2>${escapeHtml(state.user.name)}</h2><p>${escapeHtml(i18n.t('account.customer'))}</p><div class="profile-details"><div><span>${escapeHtml(i18n.t('common.email'))}</span><br>${escapeHtml(state.user.email || i18n.t('common.notProvided'))}</div><div><span>${escapeHtml(i18n.t('common.mobile'))}</span><br>${escapeHtml(phoneDisplay(state.user.phone))}</div></div><a class="btn btn-outline btn-full btn-sm" href="/track">${escapeHtml(i18n.t('order.trackOrder'))}</a></aside><section class="order-history"><h2>${escapeHtml(i18n.t('account.myOrders'))}</h2>${orders.length ? orders.map(order => `<article class="history-card"><div class="history-head"><div><strong>${escapeHtml(order.order_number)}</strong><small>${escapeHtml(formatDate(order.created_at))}</small></div>${statusBadge(order.status)}</div><div class="history-body"><div class="history-thumbs">${order.items.slice(0, 3).map(item => `<img src="${escapeHtml(window.DailyMartAsset(item.productImage || '/images/product-placeholder.svg'))}" alt="${escapeHtml(item.productName)}">`).join('')}</div><p>${escapeHtml(i18n.t('account.itemsPayment', { count: banglaNumber(order.items.reduce((sum, item) => sum + item.quantity, 0)), payment: paymentName(order.payment_method) }))}</p><strong>${money(order.total)}</strong></div></article>`).join('') : `<div class="empty-state"><div class="empty-icon">${icon('box')}</div><h2>${escapeHtml(i18n.t('account.noOrdersTitle'))}</h2><p>${escapeHtml(i18n.t('account.noOrdersDescription'))}</p><a class="btn btn-primary" href="/shop">${escapeHtml(i18n.t('account.shop'))}</a></div>`}</section></div></div>`;
  applyTranslations(main);
}

function loginForm() {
  return `<h1>${escapeHtml(i18n.t('auth.welcomeBack'))}</h1><p>${escapeHtml(i18n.t('auth.loginSubtitle'))}</p><form class="auth-form" data-form="login"><div class="form-error" id="auth-error"></div><div class="field"><label for="login-identity">${escapeHtml(i18n.t('auth.identity'))}</label><input id="login-identity" name="identity" required autocomplete="username" placeholder="${escapeHtml(i18n.t('auth.identityPlaceholder'))}"></div><div class="field"><label for="login-password">${escapeHtml(i18n.t('auth.password'))}</label><input id="login-password" name="password" type="password" required autocomplete="current-password" placeholder="${escapeHtml(i18n.t('auth.passwordPlaceholder'))}"></div><div class="auth-forgot"><button type="button" data-action="forgot-password">${escapeHtml(i18n.t('auth.forgotPassword'))}</button></div><button class="btn btn-primary btn-full" type="submit">${escapeHtml(i18n.t('auth.loginAction'))} ${icon('arrow')}</button></form><p class="auth-switch">${escapeHtml(i18n.t('auth.noAccount'))} <button type="button" data-action="auth-tab" data-mode="register">${escapeHtml(i18n.t('auth.createAccount'))}</button></p>`;
}

function forgotPasswordForm() {
  return `<h1>${escapeHtml(i18n.t('auth.resetTitle'))}</h1><p>${escapeHtml(i18n.t('auth.resetSubtitle'))}</p><form class="auth-form" data-form="forgot"><div class="form-error" id="auth-error"></div><div class="otp-field"><div class="field"><label for="reset-phone">${escapeHtml(i18n.t('auth.mobileNumber'))}</label><div class="otp-phone-row"><input id="reset-phone" name="phone" required inputmode="numeric" maxlength="14" autocomplete="tel" placeholder="${escapeHtml(i18n.t('checkout.phonePlaceholder'))}"><button class="btn btn-outline btn-sm" id="send-otp-button" type="button" data-action="send-otp" data-purpose="password_reset">${escapeHtml(i18n.t('auth.sendOtp'))}</button></div></div><p class="otp-status" id="otp-status" role="status" aria-live="polite">${escapeHtml(i18n.t('auth.registeredPhonePrompt'))}</p></div><div class="field"><label for="reset-otp">${escapeHtml(i18n.t('auth.sixDigitOtp'))}</label><input id="reset-otp" name="otp" required inputmode="numeric" minlength="6" maxlength="6" pattern="[0-9০-৯]{6}" autocomplete="one-time-code" placeholder="${escapeHtml(i18n.t('auth.otpPlaceholder'))}"><small>${escapeHtml(i18n.t('auth.otpExpiry'))}</small></div><div class="field"><label for="reset-password">${escapeHtml(i18n.t('auth.newPassword'))}</label><input id="reset-password" name="password" type="password" required minlength="8" maxlength="128" autocomplete="new-password" placeholder="${escapeHtml(i18n.t('auth.passwordHint'))}"></div><div class="field"><label for="reset-password-confirmation">${escapeHtml(i18n.t('auth.confirmNewPassword'))}</label><input id="reset-password-confirmation" name="passwordConfirmation" type="password" required minlength="8" maxlength="128" autocomplete="new-password" placeholder="${escapeHtml(i18n.t('auth.samePassword'))}"></div><button class="btn btn-primary btn-full" type="submit">${escapeHtml(i18n.t('auth.changePassword'))} ${icon('arrow')}</button></form><p class="auth-switch"><button type="button" data-action="auth-tab" data-mode="login">${escapeHtml(i18n.t('auth.backToLogin'))}</button></p>`;
}

function registerForm() {
  return `<h1>${escapeHtml(i18n.t('auth.registerTitle'))}</h1><p>${escapeHtml(i18n.t('auth.registerSubtitle'))}</p><form class="auth-form" data-form="register"><div class="form-error" id="auth-error"></div><div class="field"><label for="register-name">${escapeHtml(i18n.t('auth.fullName'))}</label><input id="register-name" name="name" required minlength="2" autocomplete="name"></div><div class="otp-field"><div class="field"><label for="register-phone">${escapeHtml(i18n.t('auth.mobileNumber'))}</label><div class="otp-phone-row"><input id="register-phone" name="phone" required inputmode="numeric" maxlength="14" autocomplete="tel" placeholder="${escapeHtml(i18n.t('checkout.phonePlaceholder'))}"><button class="btn btn-outline btn-sm" id="send-otp-button" type="button" data-action="send-otp">${escapeHtml(i18n.t('auth.sendOtp'))}</button></div></div><p class="otp-status" id="otp-status" role="status" aria-live="polite">${escapeHtml(i18n.t('auth.enterCodePrompt'))}</p></div><div class="field"><label for="register-otp">${escapeHtml(i18n.t('auth.sixDigitOtp'))}</label><input id="register-otp" name="otp" required inputmode="numeric" minlength="6" maxlength="6" pattern="[0-9০-৯]{6}" autocomplete="one-time-code" placeholder="${escapeHtml(i18n.t('auth.otpPlaceholder'))}"><small>${escapeHtml(i18n.t('auth.otpExpiry'))}</small></div><div class="field"><label for="register-email">${escapeHtml(i18n.t('common.email'))} <span class="optional-label">${escapeHtml(i18n.t('common.optionalShort'))}</span></label><input id="register-email" name="email" type="email" autocomplete="email" placeholder="${escapeHtml(i18n.t('auth.emailPlaceholder'))}"></div><div class="field"><label for="register-password">${escapeHtml(i18n.t('auth.password'))}</label><input id="register-password" name="password" type="password" required minlength="8" maxlength="128" autocomplete="new-password" placeholder="${escapeHtml(i18n.t('auth.passwordHint'))}"><small>${escapeHtml(i18n.t('auth.strongPassword'))}</small></div><div class="field"><label for="register-password-confirmation">${escapeHtml(i18n.t('auth.confirmPassword'))}</label><input id="register-password-confirmation" name="passwordConfirmation" type="password" required minlength="8" maxlength="128" autocomplete="new-password" placeholder="${escapeHtml(i18n.t('auth.samePassword'))}"></div><button class="btn btn-primary btn-full" type="submit">${escapeHtml(i18n.t('auth.createAccountAction'))} ${icon('arrow')}</button></form><p class="auth-switch">${escapeHtml(i18n.t('auth.alreadyAccount'))} <button type="button" data-action="auth-tab" data-mode="login">${escapeHtml(i18n.t('auth.loginAction'))}</button></p>`;
}

function clearAuthOtp() {
  if (state.otpTimer) clearInterval(state.otpTimer);
  state.otpTimer = null;
  state.otpPurpose = 'registration';
  state.otpSentPhone = '';
  state.otpExpiresAt = 0;
  state.otpResendAt = 0;
}

async function sendAuthOtp(button) {
  const form = button.closest('form');
  const purpose = button.dataset.purpose === 'password_reset' ? 'password_reset' : 'registration';
  const phoneInput = form.querySelector('[name="phone"]');
  const otpInput = form.querySelector('[name="otp"]');
  const status = document.getElementById('otp-status');
  if (!phoneInput.reportValidity()) return;

  const phone = phoneInput.value.trim();
  button.disabled = true;
  button.textContent = i18n.t('auth.sending');
  status.classList.remove('error', 'development');
  applyTranslations(form);

  try {
    const endpoint = purpose === 'password_reset' ? '/api/auth/password-reset/otp/send' : '/api/auth/otp/send';
    const result = await api(endpoint, { method: 'POST', body: JSON.stringify({ phone }) });
    if (!form.isConnected) return;
    if (phoneInput.value.trim() !== phone) {
      button.disabled = false;
      button.textContent = i18n.t('auth.sendOtp');
      status.textContent = i18n.t('auth.phoneChanged');
      return;
    }
    clearAuthOtp();
    state.otpPurpose = purpose;
    state.otpSentPhone = phone;
    state.otpExpiresAt = Date.now() + result.expiresIn * 1000;
    state.otpResendAt = Date.now() + result.resendAfter * 1000;
    otpInput.value = result.developmentCode || '';
    delete otpInput.dataset.expired;
    status.classList.toggle('development', Boolean(result.developmentCode));
    status.textContent = result.developmentCode
      ? i18n.t('auth.testModeOtp', { code: String(result.developmentCode) })
      : i18n.t(purpose === 'password_reset' ? 'auth.resetOtpSent' : 'auth.registrationOtpSent');
    otpInput.focus();

    state.otpTimer = setInterval(() => {
      const now = Date.now();
      const resendSeconds = Math.max(0, Math.ceil((state.otpResendAt - now) / 1000));
      const expirySeconds = Math.max(0, Math.ceil((state.otpExpiresAt - now) / 1000));
      button.disabled = resendSeconds > 0;
      const remainingTime = `${banglaNumber(Math.floor(resendSeconds / 60))}:${banglaNumber(String(resendSeconds % 60).padStart(2, '0'))}`;
      button.textContent = resendSeconds > 0 ? i18n.t('auth.resendIn', { time: remainingTime }) : i18n.t('auth.resendOtp');
      if (expirySeconds === 0 && !otpInput.dataset.expired) {
        otpInput.dataset.expired = 'true';
        otpInput.value = '';
        status.textContent = i18n.t('auth.otpExpired');
        status.classList.remove('development');
        status.classList.add('error');
        applyTranslations(form);
        clearInterval(state.otpTimer);
        state.otpTimer = null;
      }
    }, 1000);
  } catch (error) {
    clearAuthOtp();
    button.disabled = false;
    button.textContent = i18n.t('auth.sendOtp');
    status.textContent = translateMessage(error.message);
    status.classList.remove('development');
    status.classList.add('error');
    applyTranslations(form);
  }
}

async function handleAuth(form) {
  const mode = form.dataset.form;
  const payload = Object.fromEntries(new FormData(form));
  const button = form.querySelector('button[type="submit"]');
  const errorElement = document.getElementById('auth-error');
  if (mode !== 'login' && payload.password !== payload.passwordConfirmation) {
    errorElement.textContent = i18n.t('auth.passwordsMismatch');
    errorElement.classList.add('show');
    return;
  }
  button.disabled = true;
  errorElement.classList.remove('show');
  try {
    const endpoint = mode === 'forgot' ? '/api/auth/password-reset' : `/api/auth/${mode}`;
    const result = await api(endpoint, { method: 'POST', body: JSON.stringify(payload) });
    if (mode === 'forgot') {
      clearAuthOtp();
      state.authMode = 'login';
      showToast(i18n.t('auth.passwordChangedToast'));
      route();
      return;
    }
    if (mode === 'register') clearAuthOtp();
    state.user = result.user;
    updateUserUI();
    showToast(i18n.t(mode === 'login' ? 'auth.loginSuccess' : 'auth.accountCreated'));
    route();
  } catch (error) {
    errorElement.textContent = translateMessage(error.message);
    errorElement.classList.add('show');
    button.disabled = false;
  }
}

function renderTrack() {
  main.innerHTML = `<div class="container"><div class="breadcrumb" style="margin-top:25px"><a href="/">${escapeHtml(i18n.t('common.home'))}</a>${icon('chevron')}<span>${escapeHtml(i18n.t('nav.orderTracking'))}</span></div><section class="track-layout"><div class="track-card"><span class="eyebrow">${escapeHtml(i18n.t('track.eyebrow'))}</span><h1>${escapeHtml(i18n.t('track.title'))}</h1><p>${escapeHtml(i18n.t('track.subtitle'))}</p><form class="track-form" data-form="track"><div class="field"><label for="track-number">${escapeHtml(i18n.t('track.orderNumber'))}</label><input id="track-number" name="orderNumber" required placeholder="${escapeHtml(i18n.t('track.orderNumberPlaceholder'))}"></div><div class="field"><label for="track-phone">${escapeHtml(i18n.t('track.mobileNumber'))}</label><input id="track-phone" name="phone" required inputmode="numeric" value="${escapeHtml(phoneDisplay(state.user?.phone))}" placeholder="${escapeHtml(i18n.t('checkout.phonePlaceholder'))}"></div><button class="btn btn-primary" type="submit">${escapeHtml(i18n.t('track.action'))} ${icon('arrow')}</button></form><div class="form-error" id="track-error" style="margin-top:18px"></div><div id="track-result"></div></div></section></div>`;
  applyTranslations(main);
}

function renderTracking(order) {
  const steps = ['pending', 'confirmed', 'processing', 'shipped', 'delivered'];
  const labels = ['track.placed', 'status.confirmed', 'status.processing', 'track.courier', 'track.delivered'];
  const currentIndex = steps.indexOf(order.status);
  const timeline = order.status === 'cancelled'
    ? `<div class="tracking-cancelled">${escapeHtml(i18n.t('track.cancelledMessage'))}</div>`
    : `<div class="status-timeline">${steps.map((step, index) => `<div class="timeline-step ${index < currentIndex ? 'done' : index === currentIndex ? 'active' : ''}"><div class="timeline-dot">${index < currentIndex ? icon('check') : banglaNumber(index + 1)}</div><small>${escapeHtml(i18n.t(labels[index]))}</small></div>`).join('')}</div>`;
  document.getElementById('track-result').innerHTML = `<div class="tracking-result"><div class="tracking-top"><div><h2>${escapeHtml(order.order_number)}</h2><p>${escapeHtml(i18n.t('order.date', { date: formatDate(order.created_at) }))}</p></div>${statusBadge(order.status)}</div>${timeline}<div class="tracking-items">${order.items.map(item => `<div class="tracking-item"><img src="${escapeHtml(window.DailyMartAsset(item.productImage || '/images/product-placeholder.svg'))}" alt="${escapeHtml(item.productName)}"><span>${escapeHtml(item.productName)} × ${banglaNumber(item.quantity)}</span><strong>${money(item.price * item.quantity)}</strong></div>`).join('')}</div><div class="summary-row" style="margin-top:16px"><span>${escapeHtml(i18n.t('cart.deliveryCharge'))}</span><strong>${order.delivery_charge ? money(order.delivery_charge) : escapeHtml(i18n.t('common.free'))}</strong></div><div class="summary-total"><span>${escapeHtml(i18n.t('common.total'))}</span><span>${money(order.total)}</span></div></div>`;
  applyTranslations(document.getElementById('track-result'));
}

async function handleTrack(form) {
  const data = new FormData(form);
  const errorElement = document.getElementById('track-error');
  errorElement.classList.remove('show');
  try {
    const result = await api(`/api/orders/track?orderNumber=${encodeURIComponent(data.get('orderNumber'))}&phone=${encodeURIComponent(data.get('phone'))}`);
    renderTracking(result.order);
  } catch (error) {
    document.getElementById('track-result').innerHTML = '';
    errorElement.textContent = translateMessage(error.message);
    errorElement.classList.add('show');
  }
}

function renderPolicy(type) {
  const privacy = type === 'privacy';
  const titleKey = privacy ? 'policy.privacyTitle' : 'policy.returnsTitle';
  const phone = phoneDisplay(state.config?.settings?.shop_phone || '');
  main.innerHTML = `<div class="container"><div class="breadcrumb" style="margin-top:25px"><a href="/">${escapeHtml(i18n.t('common.home'))}</a>${icon('chevron')}<span data-i18n="${titleKey}">${escapeHtml(i18n.t(titleKey))}</span></div><article class="policy-layout"><div class="policy-card"><span class="eyebrow" data-i18n="policy.eyebrow">${escapeHtml(i18n.t('policy.eyebrow'))}</span><h1 data-i18n="${titleKey}">${escapeHtml(i18n.t(titleKey))}</h1><p class="policy-updated">${escapeHtml(i18n.t('policy.updated'))}</p>${privacy ? `<h2>${escapeHtml(i18n.t('policy.privacyCollectTitle'))}</h2><p>${escapeHtml(i18n.t('policy.privacyCollectBody'))}</p><h2>${escapeHtml(i18n.t('policy.privacyUseTitle'))}</h2><p>${escapeHtml(i18n.t('policy.privacyUseBody'))}</p><h2>${escapeHtml(i18n.t('policy.privacySecurityTitle'))}</h2><p>${escapeHtml(i18n.t('policy.privacySecurityBody'))}</p><h2>${escapeHtml(i18n.t('policy.privacyStorageTitle'))}</h2><p>${escapeHtml(i18n.t('policy.privacyStorageBody'))}</p><h2>${escapeHtml(i18n.t('policy.privacyContactTitle'))}</h2><p>${escapeHtml(i18n.t('policy.privacyContactBody', { phone }))}</p>` : `<h2>${escapeHtml(i18n.t('policy.returnWindowTitle'))}</h2><p>${escapeHtml(i18n.t('policy.returnWindowBody'))}</p><h2>${escapeHtml(i18n.t('policy.nonReturnableTitle'))}</h2><ul><li>${escapeHtml(i18n.t('policy.nonReturnableUsed'))}</li><li>${escapeHtml(i18n.t('policy.nonReturnableExpired'))}</li><li>${escapeHtml(i18n.t('policy.nonReturnableHygiene'))}</li><li>${escapeHtml(i18n.t('policy.nonReturnableSale'))}</li></ul><h2>${escapeHtml(i18n.t('policy.returnProcessTitle'))}</h2><p>${escapeHtml(i18n.t('policy.returnProcessBody', { phone }))}</p><h2>${escapeHtml(i18n.t('policy.refundTitle'))}</h2><p>${escapeHtml(i18n.t('policy.refundBody'))}</p><h2>${escapeHtml(i18n.t('policy.damagedTitle'))}</h2><p>${escapeHtml(i18n.t('policy.damagedBody'))}</p>`}</div></article></div>`;
  applyTranslations(main);
}

function renderContact() {
  const settings = state.config.settings;
  const message = i18n.t('contact.whatsappGreeting');
  const whatsappUrl = `https://wa.me/880${settings.whatsapp_number.slice(1)}?text=${encodeURIComponent(message)}`;
  const phoneUrl = `tel:+880${settings.shop_phone.slice(1)}`;
  main.innerHTML = `<section class="page-hero"><div class="container"><div class="breadcrumb"><a href="/">${escapeHtml(i18n.t('common.home'))}</a>${icon('chevron')}<span>${escapeHtml(i18n.t('nav.contact'))}</span></div><h1 data-i18n="contact.title">${escapeHtml(i18n.t('contact.title'))}</h1><p>${escapeHtml(i18n.t('contact.subtitle'))}</p></div></section><div class="container contact-layout"><section class="contact-info"><span class="eyebrow" data-i18n="contact.eyebrow">${escapeHtml(i18n.t('contact.eyebrow'))}</span><h1>${escapeHtml(i18n.t('contact.talkTitle'))}<br>${escapeHtml(i18n.t('contact.talkTitleSecond'))}</h1><p>${escapeHtml(i18n.t('contact.teamDescription'))}</p><div class="contact-method"><span class="contact-icon">${icon('phone')}</span><div><strong>${escapeHtml(i18n.t('contact.call'))}</strong><a href="${escapeHtml(phoneUrl)}">${escapeHtml(phoneDisplay(settings.shop_phone))}</a></div></div><div class="contact-method"><span class="contact-icon">${icon('whatsapp')}</span><div><strong>${escapeHtml(i18n.t('contact.whatsapp'))}</strong><a href="${escapeHtml(whatsappUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(i18n.t('contact.directMessage'))}</a></div></div><div class="contact-method"><span class="contact-icon">${icon('headset')}</span><div><strong>${escapeHtml(i18n.t('contact.websiteChat'))}</strong><button class="text-link" type="button" data-action="open-support">${escapeHtml(i18n.t('contact.talkToSupport'))}</button></div></div><div class="contact-method"><span class="contact-icon">${icon('pin')}</span><div><strong>${escapeHtml(i18n.t('contact.address'))}</strong><p>${escapeHtml(i18n.t('contact.location'))}</p></div></div>${settings.facebook_url ? `<div class="contact-method"><span class="contact-icon">${icon('facebook')}</span><div><strong data-i18n="contact.facebookPage">${escapeHtml(i18n.t('contact.facebookPage'))}</strong><a href="${escapeHtml(settings.facebook_url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(i18n.t('contact.visitPage'))}</a></div></div>` : ''}<p style="margin-top:30px;font-size:11px">${escapeHtml(i18n.t('footer.hours'))}</p></section><section class="contact-form-card"><h2>${escapeHtml(i18n.t('contact.sendMessageTitle'))}</h2><p>${escapeHtml(i18n.t('contact.sendMessageSubtitle'))}</p><form class="contact-form" data-form="contact"><div class="form-grid"><div class="field"><label for="contact-name">${escapeHtml(i18n.t('contact.yourName'))}</label><input id="contact-name" name="name" required></div><div class="field"><label for="contact-phone">${escapeHtml(i18n.t('checkout.mobileNumber'))}</label><input id="contact-phone" name="phone" required inputmode="numeric"></div></div><div class="field"><label for="contact-message">${escapeHtml(i18n.t('contact.yourMessage'))}</label><textarea id="contact-message" name="message" required placeholder="${escapeHtml(i18n.t('contact.messagePlaceholder'))}"></textarea></div><button class="btn btn-primary" type="submit">${icon('headset')} ${escapeHtml(i18n.t('contact.sendMessage'))}</button></form></section></div>`;
  applyTranslations(main);
}

function renderNotFound() {
  main.innerHTML = `<section class="not-found container"><span class="eyebrow">${escapeHtml(i18n.t('error.notFoundCode'))}</span><h1>${escapeHtml(i18n.t('error.notFoundCode'))}</h1><h2>${escapeHtml(i18n.t('error.pageNotFound'))}</h2><p>${escapeHtml(i18n.t('error.pageNotFoundDescription'))}</p><a class="btn btn-primary" href="/">${escapeHtml(i18n.t('common.backHome'))}</a></section>`;
  applyTranslations(main);
}

async function route() {
  const token = ++state.routeToken;
  closeMobileMenu();
  window.scrollTo({ top: 0, behavior: 'instant' });
  try {
    const path = location.pathname;
    if (path === '/' || path === '/index.html') await renderHome();
    else if (path === '/shop') await renderShop();
    else if (path.startsWith('/product/')) await renderProduct(Number(path.split('/')[2]));
    else if (path === '/cart') renderCart();
    else if (path === '/checkout') renderCheckout();
    else if (path.startsWith('/order-success/')) renderOrderSuccess(decodeURIComponent(path.split('/')[2]));
    else if (path === '/account') await renderAccount();
    else if (path === '/track') renderTrack();
    else if (path.startsWith('/policy/')) renderPolicy(path.split('/')[2]);
    else if (path === '/contact') renderContact();
    else renderNotFound();
    if (token !== state.routeToken) return;
    updateUserUI();
    applyTranslations(document);
  } catch (error) {
    if (token === state.routeToken) renderError(error.message);
  }
}

function navigate(url, replace = false) {
  const target = new URL(url, location.origin);
  if (target.origin !== location.origin) return;
  history[replace ? 'replaceState' : 'pushState']({}, '', target.pathname + target.search);
  route();
}

function openCart() {
  cartReturnFocus = document.activeElement;
  renderDrawer();
  cartDrawer.classList.add('show');
  drawerOverlay.classList.add('show');
  cartDrawer.setAttribute('aria-hidden', 'false');
  document.body.classList.add('locked');
  cartDrawer.querySelector('.drawer-header button')?.focus();
}

function closeCart() {
  const focusInsideDrawer = cartDrawer.contains(document.activeElement);
  cartDrawer.classList.remove('show');
  drawerOverlay.classList.remove('show');
  if (focusInsideDrawer) cartReturnFocus?.focus();
  cartReturnFocus = null;
  cartDrawer.setAttribute('aria-hidden', 'true');
  if (!modalOverlay.classList.contains('show')) document.body.classList.remove('locked');
}

function renderDrawer() {
  const body = document.getElementById('drawer-body');
  const footer = document.getElementById('drawer-footer');
  if (!state.cart.length) {
    body.innerHTML = `<div class="drawer-empty"><div class="empty-icon">${icon('bag')}</div><h3>${escapeHtml(i18n.t('cart.drawerEmptyTitle'))}</h3><p>${escapeHtml(i18n.t('cart.drawerEmptyDescription'))}</p><a class="btn btn-primary btn-sm" href="/shop">${escapeHtml(i18n.t('cart.shopNow'))}</a></div>`;
    footer.innerHTML = '';
    applyTranslations(cartDrawer);
    return;
  }
  const subtotal = cartSubtotal();
  body.innerHTML = state.cart.map(item => `<article class="drawer-item"><img src="${escapeHtml(productImageUrl(item.product))}" alt="${escapeHtml(productName(item.product))}"><div><a href="/product/${escapeHtml(item.product.id)}"><h3>${escapeHtml(productName(item.product))}</h3></a><p>${money(item.product.price)}</p><div class="quantity-control"><button type="button" data-action="cart-minus" data-id="${escapeHtml(item.id)}" aria-label="${escapeHtml(i18n.t('cart.decrease'))}">${icon('minus')}</button><span>${banglaNumber(item.quantity)}</span><button type="button" data-action="cart-plus" data-id="${escapeHtml(item.id)}" aria-label="${escapeHtml(i18n.t('cart.increase'))}">${icon('plus')}</button></div></div><button class="remove-link" type="button" data-action="cart-remove" data-id="${escapeHtml(item.id)}" aria-label="${escapeHtml(i18n.t('cart.removeAria'))}">${icon('trash')}</button></article>`).join('');
  footer.innerHTML = `<div class="summary-row"><span>${escapeHtml(i18n.t('common.subtotal'))}</span><strong>${money(subtotal)}</strong></div><div class="summary-row"><span>${escapeHtml(i18n.t('common.delivery'))}</span><span>${escapeHtml(i18n.t('common.atCheckout'))}</span></div><a class="btn btn-primary btn-full" href="/checkout">${escapeHtml(i18n.t('cart.checkout'))} ${icon('arrow')}</a><a class="text-link" href="/cart" style="display:flex;justify-content:center;margin-top:13px">${escapeHtml(i18n.t('cart.viewFull'))}</a>`;
  applyTranslations(cartDrawer);
}

function closeModal() {
  modalOverlay.classList.remove('show');
  modal.innerHTML = '';
  if (!cartDrawer.classList.contains('show')) document.body.classList.remove('locked');
}

async function cachedProduct(id) {
  const products = state.home ? [...state.home.newArrivals, ...state.home.popular, ...state.home.offers, ...(state.home.electronics || [])] : [];
  return products.find(product => product.id === id) || state.cart.find(item => item.id === id)?.product || (await api(`/api/products/${id}`)).product;
}

async function openQuickView(id) {
  const product = await cachedProduct(id);
  modal.innerHTML = `<button class="icon-button modal-close" type="button" data-action="close-modal" aria-label="${escapeHtml(i18n.t('common.close'))}">${icon('close')}</button><div class="quick-product"><div class="quick-product-image"><img src="${escapeHtml(productImageUrl(product))}" alt="${escapeHtml(productName(product))}"></div><div class="quick-product-info"><p class="product-category">${escapeHtml(productCategory(product))}</p><h2 id="modal-title">${escapeHtml(productName(product))}</h2><div class="product-rating">${icon('star')} ${banglaNumber(product.rating.toFixed(1))}<span>(${escapeHtml(i18n.t('common.countReviews', { count: banglaNumber(product.reviews) }))})</span></div><div class="detail-price"><strong>${money(product.price)}</strong>${product.originalPrice > product.price ? `<del>${money(product.originalPrice)}</del>` : ''}</div><p>${escapeHtml(productDescription(product))}</p><div class="purchase-row">${product.stock > 0 ? `<button class="btn btn-primary" type="button" data-action="add-cart" data-id="${escapeHtml(product.id)}">${icon('bag')} ${escapeHtml(i18n.t('product.addToCart'))}</button>` : `<button class="btn btn-primary" disabled>${escapeHtml(i18n.t('product.outOfStock'))}</button>`}</div><a class="text-link" href="/product/${escapeHtml(product.id)}">${escapeHtml(i18n.t('product.fullDetails'))} ${icon('arrow')}</a></div></div>`;
  modalOverlay.classList.add('show');
  document.body.classList.add('locked');
  applyTranslations(modal);
}

function toggleMobileMenu() {
  const menu = document.getElementById('mobile-menu');
  const open = menu.classList.toggle('show');
  menu.setAttribute('aria-hidden', String(!open));
}

function closeMobileMenu() {
  const menu = document.getElementById('mobile-menu');
  menu?.classList.remove('show');
  menu?.setAttribute('aria-hidden', 'true');
}

function updateUserUI() {
  document.getElementById('account-label').textContent = state.user ? state.user.name.split(' ')[0] : i18n.t('nav.account');
}

function applyConfig() {
  const settings = state.config.settings;
  const announcement = state.config.content?.['announcement.text'];
  document.getElementById('announcement-text').textContent = announcement?.[i18n.getLocale()] || i18n.t('announcement.text');
  const footerPhone = document.getElementById('footer-phone');
  if (footerPhone) {
    footerPhone.href = `tel:+880${settings.shop_phone.slice(1)}`;
    footerPhone.querySelector('span').textContent = phoneDisplay(settings.shop_phone);
  }
  document.getElementById('footer-copyright').textContent = i18n.t('footer.copyright', {
    year: banglaNumber(new Date().getFullYear())
  });
  const message = i18n.t('contact.whatsappGreeting');
  const whatsappUrl = `https://wa.me/880${settings.whatsapp_number.slice(1)}?text=${encodeURIComponent(message)}`;
  document.getElementById('social-links').innerHTML = `<a href="${escapeHtml(whatsappUrl)}" target="_blank" rel="noopener noreferrer" aria-label="${escapeHtml(i18n.t('contact.whatsapp'))}">${icon('whatsapp')}</a>${settings.facebook_url ? `<a href="${escapeHtml(settings.facebook_url)}" target="_blank" rel="noopener noreferrer" aria-label="${escapeHtml(i18n.t('contact.facebookPage'))}">${icon('facebook')}</a>` : ''}`;
  applyPageMetadata();
  applyTranslations(document);
}

async function handleShopFilters() {
  const params = new URLSearchParams();
  const category = document.querySelector('input[name="category"]:checked')?.value;
  const min = document.querySelector('input[name="min"]')?.value;
  const max = document.querySelector('input[name="max"]')?.value;
  const discount = document.querySelector('input[name="discount"]')?.checked;
  const stock = document.querySelector('input[name="stock"]')?.checked;
  const q = new URLSearchParams(location.search).get('q');
  if (category) params.set('category', category);
  if (q) params.set('q', q);
  if (min) params.set('min', min);
  if (max) params.set('max', max);
  if (discount) params.set('sort', 'discount');
  if (stock) params.set('stock', '1');
  navigate(`/shop${params.size ? `?${params}` : ''}`);
}

document.addEventListener('click', event => {
  const link = event.target.closest('a[href]');
  if (link && !link.hasAttribute('target') && !link.hasAttribute('download') && new URL(link.href).origin === location.origin) {
    event.preventDefault();
    navigate(link.href);
    return;
  }
  const target = event.target.closest('[data-action]');
  if (!target) return;
  const action = target.dataset.action;
  const id = Number(target.dataset.id);
  if (action === 'toggle-menu') toggleMobileMenu();
  else if (action === 'open-support') window.DailyMartSupport?.open();
  else if (action === 'open-cart') openCart();
  else if (action === 'close-cart') closeCart();
  else if (action === 'close-modal') closeModal();
  else if (action === 'add-cart') {
    const product = state.cart.find(item => item.id === id)?.product || null;
    if (product) addToCart(product, target.dataset.useDetailQuantity ? state.detailQuantity : 1);
    else cachedProduct(id).then(addToCart);
  } else if (action === 'quick-view') openQuickView(id);
  else if (action === 'cart-plus') changeCartQuantity(id, 1);
  else if (action === 'cart-minus') changeCartQuantity(id, -1);
  else if (action === 'cart-remove') removeCartItem(id);
  else if (action === 'detail-plus') {
    state.detailQuantity = Math.min(state.detailQuantity + 1, 99);
    document.getElementById('detail-quantity').textContent = banglaNumber(state.detailQuantity);
  } else if (action === 'detail-minus') {
    state.detailQuantity = Math.max(1, state.detailQuantity - 1);
    document.getElementById('detail-quantity').textContent = banglaNumber(state.detailQuantity);
  } else if (action === 'buy-now') {
    cachedProduct(id).then(product => {
      addToCart(product, state.detailQuantity);
      closeCart();
      navigate('/checkout');
    });
  } else if (action === 'load-more') {
    state.shopPage += 1;
    const params = new URLSearchParams(location.search);
    params.set('page', state.shopPage);
    history.replaceState({}, '', `/shop?${params}`);
    loadShop().then(() => document.getElementById('shop-results').scrollIntoView({ behavior: 'smooth', block: 'start' }));
  } else if (action === 'toggle-filters') document.getElementById('filter-panel').classList.toggle('show');
  else if (action === 'apply-filters') handleShopFilters();
  else if (action === 'auth-tab') {
    clearAuthOtp();
    state.authMode = target.dataset.mode;
    document.getElementById('auth-content').innerHTML = state.authMode === 'login' ? loginForm() : state.authMode === 'forgot' ? forgotPasswordForm() : registerForm();
    applyTranslations(document.getElementById('auth-content'));
    document.querySelectorAll('[data-action="auth-tab"]').forEach(button => button.classList.toggle('active', button.dataset.mode === state.authMode));
  } else if (action === 'forgot-password') {
    clearAuthOtp();
    state.authMode = 'forgot';
    document.getElementById('auth-content').innerHTML = forgotPasswordForm();
    applyTranslations(document.getElementById('auth-content'));
    document.querySelectorAll('[data-action="auth-tab"]').forEach(button => button.classList.remove('active'));
    document.getElementById('reset-phone').focus();
  } else if (action === 'send-otp') {
    sendAuthOtp(target);
  } else if (action === 'logout') {
    api('/api/auth/logout', { method: 'POST' }).then(() => {
      state.user = null;
      window.dispatchEvent(new Event('daily-mart:logout'));
      updateUserUI();
      showToast(i18n.t('account.loggedOut'));
      navigate('/');
    });
  } else if (action === 'detail-tab') {
    document.querySelectorAll('[data-action="detail-tab"]').forEach(button => button.classList.toggle('active', button === target));
    document.getElementById('detail-tab-content').innerHTML = target.dataset.tab === 'delivery'
      ? productDeliveryTabContent()
      : `<p>${escapeHtml(productDescription(state.detailProduct || {}))}</p><p>${escapeHtml(productUsageNote(state.detailProduct || {}))}</p>`;
    applyTranslations(document.getElementById('detail-tab-content'));
  }
});

document.addEventListener('change', event => {
  const localeSelect = event.target.closest('[data-locale-select]');
  if (localeSelect) {
    i18n.setLocale(localeSelect.value);
    return;
  }
  const target = event.target.closest('[data-action]');
  if (!target) return;
  if (target.dataset.action === 'sort') {
    const params = new URLSearchParams(location.search);
    params.set('sort', target.value);
    params.delete('page');
    navigate(`/shop?${params}`);
  } else if (target.dataset.action === 'cart-area') {
    state.cartArea = target.value;
    route();
  } else if (target.dataset.action === 'checkout-area') {
    state.cartArea = target.value;
    updateCheckoutSummary();
  } else if (target.dataset.action === 'payment-choice') {
    updatePaymentInstructions();
  }
});

document.addEventListener('input', event => {
  if (!['register-phone', 'reset-phone'].includes(event.target.id) || !state.otpSentPhone) return;
  if (event.target.value.trim() === state.otpSentPhone) return;
  clearAuthOtp();
  const form = event.target.closest('form');
  form.querySelector('[name="otp"]').value = '';
  const button = document.getElementById('send-otp-button');
  const status = document.getElementById('otp-status');
  button.disabled = false;
  button.textContent = i18n.t('auth.sendOtp');
  status.textContent = i18n.t('auth.phoneChanged');
  status.classList.remove('error');
});

document.addEventListener('submit', async event => {
  const form = event.target.closest('[data-form]');
  if (!form) return;
  event.preventDefault();
  const type = form.dataset.form;
  if (type === 'search') {
    const query = new FormData(form).get('q')?.trim();
    navigate(query ? `/shop?q=${encodeURIComponent(query)}` : '/shop');
  } else if (type === 'login' || type === 'register' || type === 'forgot') {
    await handleAuth(form);
  } else if (type === 'checkout') {
    await handleCheckout(form);
  } else if (type === 'track') {
    await handleTrack(form);
  } else if (type === 'contact') {
    const data = new FormData(form);
    if (!window.DailyMartSupport) return showToast(i18n.t('contact.chatUnavailable'), true);
    window.DailyMartSupport.sendContact({
      name: String(data.get('name') || '').trim(),
      phone: String(data.get('phone') || '').trim(),
      message: String(data.get('message') || '').trim()
    }).catch(error => showToast(error.message, true));
  }
});

document.addEventListener('keydown', event => {
  if (event.key === 'Escape') {
    closeModal();
    closeCart();
    closeMobileMenu();
  }
});

window.addEventListener('popstate', route);

i18n.subscribe(() => {
  updateCartCount();
  renderDrawer();
  if (state.config) applyConfig();
  else {
    applyPageMetadata();
    applyTranslations(document);
  }
  if (state.config) route();
});

if ('serviceWorker' in navigator && window.isSecureContext) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {});
  });
}

async function initialize() {
  updateCartCount();
  renderDrawer();
  try {
    const [config, session] = await Promise.all([api('/api/config'), api('/api/auth/me')]);
    state.config = config;
    i18n.setContent(config.content || {});
    state.user = session.user;
    applyConfig();
    updateUserUI();
    await route();
  } catch (error) {
    renderError(error.message);
  }
}

initialize();
