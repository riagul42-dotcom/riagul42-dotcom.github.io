(() => {
  const supportI18n = window.DailyMartI18n;
  const supportTr = value => supportI18n.translate(String(value ?? ''));
  const tokenKey = 'daily_mart_support_token';
  const legacyTokenKey = 'glowora_support_token';
  let token = '';
  try {
    const currentToken = localStorage.getItem(tokenKey);
    const legacyToken = localStorage.getItem(legacyTokenKey);
    token = currentToken || legacyToken || '';
    if (legacyToken !== null) {
      if (!currentToken && token) localStorage.setItem(tokenKey, token);
      localStorage.removeItem(legacyTokenKey);
    }
  } catch {}
  if (!/^[a-f0-9]{64}$/.test(token)) {
    const bytes = new Uint8Array(32);
    crypto.getRandomValues(bytes);
    token = Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('');
    try { localStorage.setItem(tokenKey, token); } catch {}
  }

  const launcher = document.createElement('button');
  launcher.id = 'support-launcher';
  launcher.className = 'support-launcher';
  launcher.type = 'button';
  launcher.setAttribute('aria-label', 'Daily Mart সাপোর্টে মেসেজ করুন');
  launcher.setAttribute('aria-controls', 'support-panel');
  launcher.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 14v-3a8 8 0 0 1 16 0v3M4 12H2v7h5v-7H4ZM20 12h2v7h-5v-7h3ZM20 19c0 2-3 3-6 3"/></svg><span data-i18n="support.launcherText">মেসেজ</span><b id="support-unread-badge" hidden></b>';

  const panel = document.createElement('section');
  panel.id = 'support-panel';
  panel.className = 'support-panel';
  panel.setAttribute('aria-label', 'Daily Mart সাপোর্ট চ্যাট');
  panel.setAttribute('aria-hidden', 'true');
  panel.innerHTML = '<div class="support-head"><div class="support-agent"><span>D</span><div><strong data-i18n="support.teamName">Daily Mart সাপোর্ট</strong><small data-i18n="support.teamSubtitle">আমরা আপনার সাহায্যে আছি</small></div></div><button id="support-close" class="support-close" type="button" aria-label="চ্যাট বন্ধ করুন" data-i18n-aria="support.close">×</button></div><div class="support-error" id="support-error" role="alert" hidden></div><div class="support-body" id="support-body"></div><form class="support-composer" id="support-composer" data-support-form="message" hidden><textarea name="body" maxlength="2000" required placeholder="আপনার মেসেজ লিখুন..." aria-label="আপনার মেসেজ" data-i18n-placeholder="support.messagePlaceholder" data-i18n-aria="support.yourMessage"></textarea><button type="submit" aria-label="মেসেজ পাঠান" data-i18n-aria="support.sendAria"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m22 2-7 20-4-9-9-4 20-7ZM11 13 22 2"/></svg></button></form>';
  document.body.append(launcher, panel);

  const body = document.getElementById('support-body');
  const composer = document.getElementById('support-composer');
  const errorElement = document.getElementById('support-error');
  const badge = document.getElementById('support-unread-badge');
  let user = null;
  let conversation = null;
  let messages = [];
  let unread = 0;
  let opened = false;
  let sending = false;
  let pollTimer = null;
  let lastMessageId = 0;

  function saveToken() {
    try { localStorage.setItem(tokenKey, token); } catch {}
  }

  async function request(path, options = {}) {
    const headers = { ...(options.headers || {}), 'X-Support-Token': token, 'X-Locale': supportI18n.getLocale() };
    if (options.body) headers['Content-Type'] = 'application/json';
    const response = await fetch(window.DailyMartApi(path), { ...options, headers, credentials: 'include' });
    let data;
    try { data = await response.json(); } catch { throw new Error(supportI18n.t('support.connectionError')); }
    if (!response.ok) {
      const error = new Error(supportTr(data.error || supportI18n.t('support.messageFailed')));
      error.status = response.status;
      throw error;
    }
    return data;
  }

  function updateBadge() {
    badge.hidden = unread < 1;
    badge.textContent = unread > 99 ? supportI18n.t('support.overflowCount') : supportI18n.formatNumber(unread);
  }

  function showError(message = '') {
    errorElement.textContent = message;
    errorElement.hidden = !message;
  }

  function applyTranslations(root = panel) {
    supportI18n.apply(root);
    updateLanguageUI();
  }

  function updateLanguageUI() {
    launcher.setAttribute('aria-label', supportI18n.t('support.launcherAria'));
    launcher.querySelector('span').textContent = supportI18n.t('support.launcherText');
    panel.setAttribute('aria-label', supportI18n.t('support.panelAria'));
    panel.querySelector('.support-agent strong').textContent = supportI18n.t('support.teamName');
    panel.querySelector('.support-agent small').textContent = supportI18n.t('support.teamSubtitle');
    panel.querySelector('#support-close').setAttribute('aria-label', supportI18n.t('support.close'));
    composer.querySelector('textarea').placeholder = supportI18n.t('support.messagePlaceholder');
    composer.querySelector('textarea').setAttribute('aria-label', supportI18n.t('support.yourMessage'));
    composer.querySelector('button').setAttribute('aria-label', supportI18n.t('support.sendAria'));
  }

  function captureWelcomeDraft() {
    const form = body.querySelector('[data-support-form="identity"]');
    if (!form) return null;
    return {
      customerName: form.elements.customerName?.value || '',
      customerPhone: form.elements.customerPhone?.value || '',
      message: form.elements.body?.value || ''
    };
  }

  function renderWelcome(prefill = {}) {
    composer.hidden = true;
    const identityFields = user ? '' : '<label data-i18n="support.yourName">আপনার নাম<input name="customerName" required maxlength="80" autocomplete="name" placeholder="নাম লিখুন" data-i18n-placeholder="support.namePlaceholder"></label><label data-i18n="support.mobileNumber">মোবাইল নম্বর<input name="customerPhone" required inputmode="numeric" autocomplete="tel" placeholder="০১xxxxxxxxx" data-i18n-placeholder="support.phonePlaceholder"></label>';
    body.innerHTML = `<div class="support-welcome"><div class="support-welcome-icon">D</div><h3 data-i18n="support.howHelp">আমরা কীভাবে সাহায্য করতে পারি?</h3><p data-i18n="support.welcomeDescription">পণ্য, অর্ডার বা ডেলিভারি সম্পর্কে জিজ্ঞাসা করুন। অ্যাডমিনের উত্তর এখানেই পাবেন।</p><form data-support-form="identity">${identityFields}<label><span data-i18n="support.yourMessage">আপনার মেসেজ</span><textarea name="body" required maxlength="2000" placeholder="আপনার প্রশ্ন লিখুন..." data-i18n-placeholder="support.questionPlaceholder"></textarea></label><button class="support-start" type="submit" data-i18n="${user ? 'support.sendMessage' : 'support.startConversation'}">${user ? 'মেসেজ পাঠান' : 'কথোপকথন শুরু করুন'}</button><small data-i18n="${user ? 'support.loggedInNote' : 'support.guestNote'}">${user ? 'আপনার অ্যাকাউন্টের নাম ও মোবাইল নম্বর ব্যবহার হবে।' : 'লগইন করা থাকলে অ্যাকাউন্টের তথ্য ব্যবহার হবে।'}</small></form></div>`;
    const form = body.querySelector('[data-support-form="identity"]');
    if (form.elements.customerName) form.elements.customerName.value = prefill.customerName || user?.name || '';
    if (form.elements.customerPhone) form.elements.customerPhone.value = prefill.customerPhone || user?.phone || '';
    if (form.elements.body) form.elements.body.value = prefill.message || '';
    applyTranslations(body);
  }

  function messageTime(value) {
    return new Date(value).toLocaleTimeString(supportI18n.getLocale() === 'en' ? 'en-US' : 'bn-BD', { hour: 'numeric', minute: '2-digit' });
  }

  function renderMessages() {
    const container = document.getElementById('support-messages');
    if (!container) return;
    container.replaceChildren();
    if (!messages.length) {
      const empty = document.createElement('p');
      empty.className = 'support-messages-empty';
      empty.textContent = supportI18n.t('support.firstMessage');
      container.append(empty);
      return;
    }
    for (const message of messages) {
      const article = document.createElement('article');
      article.className = `support-message ${message.senderType === 'admin' ? 'admin' : 'customer'}`;
      const meta = document.createElement('small');
      meta.textContent = `${message.senderType === 'admin' ? supportI18n.t('support.adminSenderName') : supportI18n.t('support.you')} • ${messageTime(message.createdAt)}`;
      const text = document.createElement('p');
      text.textContent = message.body;
      article.append(meta, text);
      container.append(article);
    }
    container.scrollTop = container.scrollHeight;
  }

  function renderChat() {
    body.innerHTML = '<div class="support-status"><span></span><span data-i18n="support.replyStatus">অ্যাডমিনের উত্তর এখানে দেখতে পারবেন</span></div><div class="support-messages" id="support-messages" aria-live="polite"></div>';
    composer.hidden = false;
    renderMessages();
    applyTranslations(body);
  }

  async function loadConversation(markRead = false, silent = false) {
    try {
      const data = await request(`/api/support/conversation${markRead ? '?markRead=1' : ''}`);
      user = data.user;
      const hadConversation = Boolean(conversation);
      conversation = data.conversation;
      messages = data.messages || [];
      unread = data.unread || 0;
      lastMessageId = messages.at(-1)?.id || 0;
      if (conversation?.token) {
        token = conversation.token;
        saveToken();
      }
      updateBadge();
      if (conversation) {
        if (opened || !hadConversation) renderChat();
      } else if (opened || user) renderWelcome(captureWelcomeDraft() || {});
      applyTranslations(panel);
      showError('');
    } catch (error) {
      if (!silent) showError(error.status ? supportTr(error.message) : supportI18n.t('support.connectionError'));
    }
  }

  function restartPolling() {
    clearInterval(pollTimer);
    pollTimer = setInterval(() => loadConversation(opened, true), opened ? 5000 : 20000);
  }

  async function openSupport(forceOpen = false) {
    opened = forceOpen || !opened;
    panel.classList.toggle('show', opened);
    panel.setAttribute('aria-hidden', String(!opened));
    launcher.setAttribute('aria-expanded', String(opened));
    if (opened) {
      showError('');
      await loadConversation(true);
      restartPolling();
      setTimeout(() => composer.querySelector('textarea')?.focus(), 50);
    } else restartPolling();
  }

  async function sendMessage(text, identity = {}) {
    if (sending) return;
    const message = String(text || '').trim();
    if (!message) return;
    sending = true;
    const submitButton = panel.querySelector('button[type="submit"]:not([disabled])');
    if (submitButton) submitButton.disabled = true;
    showError('');
    try {
      const data = await request('/api/support/messages', {
        method: 'POST',
        body: JSON.stringify({ body: message, customerName: identity.customerName, customerPhone: identity.customerPhone })
      });
      token = data.conversation.token;
      saveToken();
      conversation = data.conversation;
      if (!messages.length || messages[0].conversationId === data.message.conversationId) messages.push(data.message);
      else messages = [data.message];
      lastMessageId = data.message.id;
      unread = 0;
      updateBadge();
      renderChat();
      composer.querySelector('textarea').value = '';
      composer.querySelector('textarea').focus();
    } catch (error) {
      showError(error.message);
      if (window.showToast) window.showToast(supportTr(error.message), true);
    } finally {
      sending = false;
      panel.querySelectorAll('button[type="submit"]').forEach(button => { button.disabled = false; });
    }
  }

  async function sendContact(details) {
    opened = true;
    panel.classList.add('show');
    panel.setAttribute('aria-hidden', 'false');
    launcher.setAttribute('aria-expanded', 'true');
    await sendMessage(details.message, { customerName: details.name, customerPhone: details.phone });
    restartPolling();
    if (conversation) composer.querySelector('textarea')?.focus();
  }

  launcher.addEventListener('click', () => openSupport());
  document.getElementById('support-close').addEventListener('click', () => openSupport(false));

  panel.addEventListener('submit', event => {
    const form = event.target.closest('[data-support-form]');
    if (!form) return;
    event.preventDefault();
    if (form.dataset.supportForm === 'identity') {
      const data = new FormData(form);
      sendMessage(data.get('body'), { customerName: data.get('customerName'), customerPhone: data.get('customerPhone') });
    } else if (form.dataset.supportForm === 'message') {
      sendMessage(new FormData(form).get('body'));
    }
  });

  composer.addEventListener('keydown', event => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      composer.requestSubmit();
    }
  });

  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && opened) openSupport(false);
  });

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && opened) loadConversation(true, true);
  });

  window.addEventListener('daily-mart:logout', () => {
    try { localStorage.removeItem(tokenKey); } catch {}
    token = '';
    user = null;
    conversation = null;
    messages = [];
    unread = 0;
    updateBadge();
    renderWelcome();
  });

  supportI18n.subscribe(() => {
    updateBadge();
    updateLanguageUI();
    const prefill = captureWelcomeDraft();
    if (conversation) renderChat();
    else renderWelcome(prefill || {});
    applyTranslations(panel);
  });

  window.DailyMartSupport = { open: () => openSupport(true), sendContact };
  renderWelcome();
  applyTranslations(panel);
  restartPolling();
  loadConversation(false, true);
})();
