const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const i18n = require('../public/i18n');
const { db } = require('../src/database');

const base = `http://127.0.0.1:${process.env.PORT || 3000}`;
let cookie = '';
let adminCookie = '';
let customerCookie = '';
let testUserId;
let testOrderId;
let testProductId;
const testProductIds = [];
let testUploadImage = '';
let testSupportToken = '';
let testSupportConversationId;
let testGuestSupportToken = '';
let testGuestSupportConversationId;
let freeDeliveryThresholdBackup = null;
const phone = `019${String(Date.now()).slice(-8)}`;
const anotherPhone = `018${String(Date.now()).slice(-8)}`;
const clientIp = `203.0.113.${crypto.randomInt(1, 255)}`;

async function request(path, options = {}) {
  const headers = { 'X-Forwarded-For': clientIp, ...(options.headers || {}) };
  if (cookie && !headers.Cookie) headers.Cookie = cookie;
  if (options.body && !(options.body instanceof FormData)) headers['Content-Type'] = 'application/json';
  const response = await fetch(base + path, { ...options, headers });
  const setCookie = response.headers.get('set-cookie');
  if (setCookie) cookie = setCookie.split(';')[0];
  const data = await response.json();
  return { response, data };
}

function assertNotification(entityKey, type) {
  const notification = db.prepare('SELECT * FROM admin_notifications WHERE entity_key = ? AND type = ? ORDER BY id DESC LIMIT 1')
    .get(entityKey, type);
  assert.ok(notification, `${type} notification missing for ${entityKey}`);
  assert.ok(notification.title_key, `${type} notification title key missing for ${entityKey}`);
  assert.ok(notification.body_key, `${type} notification body key missing for ${entityKey}`);
  assert.doesNotThrow(() => JSON.parse(notification.body_params || '{}'));
  return notification;
}

function assertStaticContentKeys() {
  const files = ['public/index.html', 'public/download.html', 'public/admin.html', 'public/app.js', 'public/download.js', 'public/admin.js', 'public/chat.js'];
  for (const file of files) {
    const source = fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
    const keys = new Set();
    for (const match of source.matchAll(/data-i18n(?:-placeholder|-aria|-title|-alt)?="([^"${]+)"/g)) keys.add(match[1]);
    for (const match of source.matchAll(/\.t\(\s*['"]([a-z][\w.-]*)['"]/g)) keys.add(match[1]);
    for (const key of keys) assert.ok(Object.hasOwn(i18n.defaults, key), `${file} references unknown content key ${key}`);
  }
}

async function run() {
  assertStaticContentKeys();
  let result = await request('/api/health');
  assert.equal(result.response.status, 200);
  assert.equal(result.data.products, 770);

  const apkResponse = await fetch(base + '/Daily-Mart-Android-debug.apk');
  assert.equal(apkResponse.status, 200);
  assert.match(apkResponse.headers.get('content-type') || '', /application\/vnd\.android\.package-archive/);
  assert.match(apkResponse.headers.get('content-disposition') || '', /attachment/);
  const apk = Buffer.from(await apkResponse.arrayBuffer());
  assert.equal(apk.subarray(0, 4).toString('hex'), '504b0304');

  const downloadPageResponse = await fetch(base + '/download');
  assert.equal(downloadPageResponse.status, 200);
  assert.match(downloadPageResponse.headers.get('content-type') || '', /text\/html/);
  const downloadPage = await downloadPageResponse.text();
  assert.match(downloadPage, /Daily-Mart-Android-debug\.apk/);
  assert.match(downloadPage, /download\.js/);

  result = await request('/api/home');
  assert.equal(result.data.categories.length, 8);
  assert.equal(result.data.newArrivals.length, 8);
  assert.equal(result.data.electronics.length, 8);
  assert.ok(result.data.electronics.some(product => /Router/.test(product.name)));
  assert.equal(result.data.categories.find(category => category.category === 'electronics').count, 320);
  assert.deepEqual(new Set(result.data.hero.map(product => product.category)), new Set(['makeup', 'skincare', 'fragrance', 'women', 'men', 'electronics']));
  assert.match(result.data.settings.announcement, /৪০–৬০ মিনিট/);

  result = await request('/api/config');
  assert.equal(result.response.status, 200);
  assert.ok(result.data.content['announcement.text']?.bn);
  assert.ok(result.data.content['announcement.text']?.en);
  assert.ok(result.data.content['admin.content.title']?.bn);
  for (const key of [
    'common.english', 'checkout.breadcrumb', 'auth.smsRegistration', 'auth.smsPasswordReset',
    'admin.settings.freeThreshold', 'admin.notifications.eventNewOrder',
    'admin.notifications.eventNewOrderBody', 'support.adminSenderName', 'error.fieldInvalid'
  ]) {
    assert.ok(result.data.content[key]?.bn, `${key} Bengali content missing`);
    assert.ok(result.data.content[key]?.en, `${key} English content missing`);
  }
  assert.ok(Number.isFinite(Number(result.data.settings.free_delivery_threshold)));
  assert.ok(Number(result.data.settings.free_delivery_threshold) >= 0);
  assert.match(i18n.defaults['product.deliveryTabDescription'].bn, /\{threshold\}/);
  assert.match(i18n.defaults['policy.privacyContactBody'].bn, /\{phone\}/);
  assert.match(i18n.defaults['policy.returnProcessBody'].bn, /\{phone\}/);
  i18n.setLocale('bn');
  assert.equal(i18n.formatPhone('01706277348'), '০১৭০৬২৭৭৩৪৮');
  assert.equal(i18n.t('checkout.breadcrumb'), 'চেকআউট');
  i18n.setLocale('en');
  assert.equal(i18n.formatPhone('01706277348'), '01706277348');
  assert.equal(i18n.t('checkout.breadcrumb'), 'Checkout');
  assert.deepEqual(i18n.localizedNotification({
    title: 'Old title', body: 'Old body', title_key: 'admin.notifications.eventNewOrder',
    body_key: 'admin.notifications.eventNewOrderBody', body_params: { name: 'Riazul', orderNumber: 'DM-TEST', amount: 1500 }
  }), { title: 'New order received', body: 'Riazul • DM-TEST • BDT 1,500' });
  i18n.setLocale('bn');
  assert.equal(i18n.localizedNotification({
    body_key: 'admin.notifications.eventProductBody', body_params: { name: { bn: 'টেস্ট পণ্য', en: 'Test product' } }
  }).body, 'টেস্ট পণ্য');

  result = await request('/api/products?category=electronics&limit=60');
  assert.equal(result.data.total, 320);
  assert.equal(result.data.products.length, 60);
  assert.ok(result.data.products.every(product => product.category === 'electronics'));

  for (const category of ['women', 'men']) {
    result = await request(`/api/products?category=${category}&limit=60`);
    assert.equal(result.data.total, 150);
    assert.equal(result.data.products.length, 60);
    assert.ok(result.data.products.every(product => product.category === category));
  }

  result = await request('/api/products?limit=12');
  assert.equal(result.data.products.length, 12);
  assert.equal(result.data.total, 770);
  const product = result.data.products[0];

  result = await request('/api/products?q=' + encodeURIComponent('লিপস্টিক'));
  assert.ok(result.data.total > 0);

  result = await request('/api/admin/stats');
  assert.equal(result.response.status, 403);
  result = await request('/api/admin/stats', { headers: { 'X-Locale': 'en' } });
  assert.equal(result.data.error, 'Only admins can access this area.');
  result = await request('/api/auth/otp/send', {
    method: 'POST', headers: { 'X-Locale': 'en' }, body: JSON.stringify({ phone: '123' })
  });
  assert.equal(result.response.status, 400);
  assert.equal(result.data.error, 'Enter a valid 11-digit mobile number.');
  result = await request('/api/admin/notifications');
  assert.equal(result.response.status, 403);
  result = await request('/api/admin/support/conversations');
  assert.equal(result.response.status, 403);
  result = await request('/api/admin/content');
  assert.equal(result.response.status, 403);

  result = await request('/api/auth/login', {
    method: 'POST', body: JSON.stringify({ identity: process.env.ADMIN_EMAIL || 'admin@dailymart.com', password: process.env.ADMIN_PASSWORD || 'DailyMart@2026' })
  });
  assert.equal(result.response.status, 200);
  assert.equal(result.data.user.role, 'admin');
  adminCookie = cookie;

  result = await request('/api/admin/content');
  assert.equal(result.response.status, 200);
  const contentRoundTrip = {
    'announcement.text': result.data.content['announcement.text'],
    'home.categoriesTitleFirst': result.data.content['home.categoriesTitleFirst']
  };
  result = await request('/api/admin/content', {
    method: 'PUT', headers: { Cookie: adminCookie }, body: JSON.stringify({ content: contentRoundTrip })
  });
  assert.equal(result.response.status, 200);
  assert.deepEqual(result.data.content['announcement.text'], contentRoundTrip['announcement.text']);
  assert.deepEqual(result.data.content['home.categoriesTitleFirst'], contentRoundTrip['home.categoriesTitleFirst']);
  result = await request('/api/admin/content', {
    method: 'PUT', headers: { Cookie: adminCookie }, body: JSON.stringify({ content: { 'unknown.key': { bn: 'x', en: 'x' } } })
  });
  assert.equal(result.response.status, 400);

  result = await request('/api/auth/otp/send', {
    method: 'POST', body: JSON.stringify({ phone })
  });
  assert.equal(result.response.status, 200);
  assert.match(result.data.developmentCode, /^\d{6}$/);
  const expiredOtp = result.data.developmentCode;
  const registrationOtpRecord = db.prepare("SELECT id FROM otp_codes WHERE phone = ? AND purpose = 'registration' AND consumed_at IS NULL").get(phone);
  assert.ok(registrationOtpRecord);

  result = await request('/api/auth/otp/send', {
    method: 'POST', body: JSON.stringify({ phone })
  });
  assert.equal(result.response.status, 429);

  result = await request('/api/auth/register', {
    method: 'POST', body: JSON.stringify({ name: 'Smoke Test', phone, password: 'Test@12345', otp: expiredOtp === '000000' ? '111111' : '000000' })
  });
  assert.equal(result.response.status, 400);
  assert.equal(db.prepare('SELECT attempts FROM otp_codes WHERE id = ?').get(registrationOtpRecord.id).attempts, 1);

  result = await request('/api/auth/register', {
    method: 'POST', body: JSON.stringify({
      name: 'Smoke Test', phone, password: 'Test@12345', passwordConfirmation: 'Different@123', otp: expiredOtp
    })
  });
  assert.equal(result.response.status, 400);

  const expiryUpdate = db.prepare('UPDATE otp_codes SET expires_at = ?, last_sent_at = ? WHERE id = ? AND consumed_at IS NULL')
    .run(Date.now() - 1, Date.now() - 61000, registrationOtpRecord.id);
  assert.equal(expiryUpdate.changes, 1);
  result = await request('/api/auth/register', {
    method: 'POST', body: JSON.stringify({ name: 'Smoke Test', phone, password: 'Test@12345', otp: expiredOtp })
  });
  assert.equal(result.response.status, 400);
  assert.match(result.data.error, /মেয়াদ/);

  result = await request('/api/auth/otp/send', {
    method: 'POST', body: JSON.stringify({ phone })
  });
  assert.equal(result.response.status, 200);
  assert.match(result.data.developmentCode, /^\d{6}$/);

  result = await request('/api/auth/register', {
    method: 'POST', body: JSON.stringify({
      name: 'Smoke Test', phone, password: 'Test@12345', passwordConfirmation: 'Test@12345', otp: result.data.developmentCode
    })
  });
  assert.equal(result.response.status, 201);
  assert.equal(result.data.user.email, null);
  assert.ok(result.data.user.phoneVerifiedAt);
  testUserId = result.data.user.id;
  customerCookie = cookie;

  result = await request('/api/auth/login', {
    method: 'POST', body: JSON.stringify({ identity: phone, password: 'Test@12345' })
  });
  assert.equal(result.response.status, 200);
  assert.equal(result.data.user.id, testUserId);
  customerCookie = cookie;

  const preResetCookie = customerCookie;
  result = await request('/api/auth/password-reset/otp/send', {
    method: 'POST', body: JSON.stringify({ phone })
  });
  assert.equal(result.response.status, 200);
  assert.match(result.data.developmentCode, /^\d{6}$/);
  const resetOtp = result.data.developmentCode;
  const invalidResetOtp = resetOtp === '000000' ? '111111' : '000000';

  result = await request('/api/auth/password-reset/otp/send', {
    method: 'POST', body: JSON.stringify({ phone })
  });
  assert.equal(result.response.status, 429);

  result = await request('/api/auth/password-reset', {
    method: 'POST', body: JSON.stringify({ phone, otp: invalidResetOtp, password: 'Reset@12345', passwordConfirmation: 'Reset@12345' })
  });
  assert.equal(result.response.status, 400);
  assert.equal(db.prepare("SELECT attempts FROM otp_codes WHERE phone = ? AND purpose = 'password_reset' AND consumed_at IS NULL").get(phone).attempts, 1);

  result = await request('/api/auth/password-reset', {
    method: 'POST', body: JSON.stringify({ phone, otp: resetOtp, password: 'Reset@12345', passwordConfirmation: 'Different@123' })
  });
  assert.equal(result.response.status, 400);

  const resetOtpRecord = db.prepare("SELECT id FROM otp_codes WHERE phone = ? AND purpose = 'password_reset' AND consumed_at IS NULL").get(phone);
  db.prepare('UPDATE otp_codes SET attempts = 4 WHERE id = ?').run(resetOtpRecord.id);
  result = await request('/api/auth/password-reset', {
    method: 'POST', body: JSON.stringify({ phone, otp: invalidResetOtp, password: 'Reset@12345', passwordConfirmation: 'Reset@12345' })
  });
  assert.equal(result.response.status, 400);
  result = await request('/api/auth/password-reset', {
    method: 'POST', body: JSON.stringify({ phone, otp: invalidResetOtp, password: 'Reset@12345', passwordConfirmation: 'Reset@12345' })
  });
  assert.equal(result.response.status, 429);
  const lockedResetOtp = db.prepare('SELECT attempts, consumed_at FROM otp_codes WHERE id = ?').get(resetOtpRecord.id);
  assert.equal(lockedResetOtp.attempts, 5);
  assert.ok(lockedResetOtp.consumed_at);

  db.prepare("UPDATE otp_codes SET last_sent_at = ? WHERE phone = ? AND purpose = 'password_reset'").run(Date.now() - 61000, phone);
  result = await request('/api/auth/password-reset/otp/send', {
    method: 'POST', body: JSON.stringify({ phone })
  });
  assert.equal(result.response.status, 200);
  const expiredResetOtp = result.data.developmentCode;
  db.prepare("UPDATE otp_codes SET expires_at = ? WHERE phone = ? AND purpose = 'password_reset' AND consumed_at IS NULL")
    .run(Date.now() - 1, phone);
  result = await request('/api/auth/password-reset', {
    method: 'POST', body: JSON.stringify({ phone, otp: expiredResetOtp, password: 'Reset@12345', passwordConfirmation: 'Reset@12345' })
  });
  assert.equal(result.response.status, 400);
  assert.match(result.data.error, /মেয়াদ/);

  db.prepare("UPDATE otp_codes SET last_sent_at = ? WHERE phone = ? AND purpose = 'password_reset'").run(Date.now() - 61000, phone);
  result = await request('/api/auth/password-reset/otp/send', {
    method: 'POST', body: JSON.stringify({ phone })
  });
  assert.equal(result.response.status, 200);
  const validResetOtp = result.data.developmentCode;
  result = await request('/api/auth/password-reset', {
    method: 'POST', body: JSON.stringify({ phone, otp: validResetOtp, password: 'Reset@12345', passwordConfirmation: 'Reset@12345' })
  });
  assert.equal(result.response.status, 200);
  assert.equal(db.prepare('SELECT COUNT(*) AS count FROM sessions WHERE user_id = ?').get(testUserId).count, 0);

  result = await request('/api/auth/me', { headers: { Cookie: preResetCookie } });
  assert.equal(result.response.status, 200);
  assert.equal(result.data.user, null);
  result = await request('/api/orders', { headers: { Cookie: preResetCookie } });
  assert.equal(result.response.status, 401);
  result = await request('/api/auth/login', {
    method: 'POST', body: JSON.stringify({ identity: phone, password: 'Test@12345' })
  });
  assert.equal(result.response.status, 401);
  result = await request('/api/auth/login', {
    method: 'POST', body: JSON.stringify({ identity: phone, password: 'Reset@12345' })
  });
  assert.equal(result.response.status, 200);
  assert.equal(result.data.user.id, testUserId);
  customerCookie = cookie;

  result = await request('/api/auth/password-reset', {
    method: 'POST', body: JSON.stringify({ phone, otp: validResetOtp, password: 'Another@12345', passwordConfirmation: 'Another@12345' })
  });
  assert.equal(result.response.status, 400);

  const unknownPhone = `017${String(Date.now()).slice(-8)}`;
  result = await request('/api/auth/password-reset/otp/send', {
    method: 'POST', body: JSON.stringify({ phone: unknownPhone })
  });
  assert.equal(result.response.status, 200);
  assert.equal(Object.hasOwn(result.data, 'developmentCode'), false);
  result = await request('/api/auth/password-reset', {
    method: 'POST', body: JSON.stringify({ phone: unknownPhone, otp: '123456', password: 'Unknown@12345', passwordConfirmation: 'Unknown@12345' })
  });
  assert.equal(result.response.status, 400);

  result = await request('/api/auth/otp/send', {
    method: 'POST', body: JSON.stringify({ phone })
  });
  assert.equal(result.response.status, 409);
  result = await request('/api/auth/register', {
    method: 'POST', body: JSON.stringify({ name: 'Duplicate', phone, password: 'Test@12345', otp: '123456' })
  });
  assert.equal(result.response.status, 409);
  result = await request('/api/auth/register', {
    method: 'POST', body: JSON.stringify({ name: 'Duplicate', phone: anotherPhone, email: process.env.ADMIN_EMAIL || 'admin@dailymart.com', password: 'Test@12345', otp: '123456' })
  });
  assert.equal(result.response.status, 409);

  testSupportToken = crypto.randomBytes(32).toString('hex');
  result = await request('/api/support/messages', {
    method: 'POST',
    headers: { Cookie: customerCookie, 'X-Support-Token': testSupportToken },
    body: JSON.stringify({ body: 'পণ্যের স্টক কত দিন থাকবে?' })
  });
  assert.equal(result.response.status, 201);
  testSupportConversationId = result.data.conversation.id;
  assert.equal(result.data.message.senderType, 'customer');
  assertNotification(`conversation:${testSupportConversationId}`, 'message');

  result = await request('/api/admin/support/conversations', { headers: { Cookie: adminCookie } });
  assert.equal(result.response.status, 200);
  assert.ok(result.data.unread >= 1);
  assert.ok(result.data.conversations.some(conversation => conversation.id === testSupportConversationId));

  result = await request(`/api/admin/support/conversations/${testSupportConversationId}`, { headers: { Cookie: adminCookie } });
  assert.equal(result.response.status, 200);
  assert.equal(result.data.messages.length, 1);
  result = await request(`/api/admin/support/conversations/${testSupportConversationId}/messages`, {
    method: 'POST', headers: { Cookie: adminCookie },
    body: JSON.stringify({ body: 'স্টক সম্পর্কে সর্বশেষ তথ্য পণ্যের পেজে দেখুন।' })
  });
  assert.equal(result.response.status, 201);
  assert.equal(result.data.message.senderType, 'admin');

  result = await request('/api/support/conversation?markRead=1', {
    headers: { Cookie: customerCookie, 'X-Support-Token': testSupportToken }
  });
  assert.equal(result.response.status, 200);
  assert.equal(result.data.messages.length, 2);
  assert.equal(result.data.unread, 0);
  assert.equal(result.data.messages[1].senderType, 'admin');

  result = await request(`/api/admin/support/conversations/${testSupportConversationId}`, {
    method: 'PATCH', headers: { Cookie: adminCookie }, body: JSON.stringify({ status: 'closed' })
  });
  assert.equal(result.response.status, 200);
  assert.equal(result.data.conversation.status, 'closed');
  result = await request(`/api/admin/support/conversations/${testSupportConversationId}`, {
    method: 'PATCH', headers: { Cookie: adminCookie }, body: JSON.stringify({ status: 'open' })
  });
  assert.equal(result.data.conversation.status, 'open');

  testGuestSupportToken = crypto.randomBytes(32).toString('hex');
  result = await request('/api/support/messages', {
    method: 'POST', headers: { Cookie: '', 'X-Support-Token': testGuestSupportToken },
    body: JSON.stringify({ body: 'অতিথি গ্রাহকের মেসেজ', customerName: 'Guest Test', customerPhone: anotherPhone })
  });
  assert.equal(result.response.status, 201);
  testGuestSupportConversationId = result.data.conversation.id;
  assertNotification(`conversation:${testGuestSupportConversationId}`, 'message');

  result = await request('/api/admin/support/conversations', { headers: { Cookie: customerCookie } });
  assert.equal(result.response.status, 403);

  const streamController = new AbortController();
  const streamTimeout = setTimeout(() => streamController.abort(), 5000);
  const streamResponse = await fetch(`${base}/api/admin/notifications/stream`, {
    headers: { Cookie: adminCookie }, signal: streamController.signal
  });
  assert.equal(streamResponse.status, 200);
  assert.match(streamResponse.headers.get('content-type'), /text\/event-stream/);
  const streamReader = streamResponse.body.getReader();
  const streamChunk = await streamReader.read();
  assert.match(new TextDecoder().decode(streamChunk.value), /event: ready/);
  await streamReader.cancel();
  streamController.abort();
  clearTimeout(streamTimeout);

  result = await request('/api/admin/settings', { headers: { Cookie: adminCookie } });
  assert.equal(result.response.status, 200);
  freeDeliveryThresholdBackup = result.data.settings.free_delivery_threshold;
  result = await request('/api/admin/settings', {
    method: 'PUT', headers: { Cookie: adminCookie, 'X-Locale': 'en' },
    body: JSON.stringify({ free_delivery_threshold: 'invalid' })
  });
  assert.equal(result.response.status, 400);
  assert.equal(result.data.error, 'Enter a valid free-delivery minimum order.');
  result = await request('/api/admin/settings', {
    method: 'PUT', headers: { Cookie: adminCookie },
    body: JSON.stringify({ free_delivery_threshold: product.price })
  });
  assert.equal(result.response.status, 200);
  assert.equal(Number(result.data.settings.free_delivery_threshold), product.price);

  const stockBefore = db.prepare('SELECT stock FROM products WHERE id = ?').get(product.id).stock;
  let orderResult;
  try {
    orderResult = await request('/api/orders', {
      method: 'POST', headers: { 'X-Locale': 'en' }, body: JSON.stringify({
        items: [{ id: product.id, quantity: 1 }], customerName: 'Smoke Test', phone,
        address: 'Test address, Dhaka', area: 'inside', paymentMethod: 'cod', note: 'Automated test'
      })
    });
    assert.equal(orderResult.response.status, 201);
    testOrderId = orderResult.data.order.id;
  } finally {
    result = await request('/api/admin/settings', {
      method: 'PUT', headers: { Cookie: adminCookie },
      body: JSON.stringify({ free_delivery_threshold: freeDeliveryThresholdBackup })
    });
    assert.equal(result.response.status, 200);
    freeDeliveryThresholdBackup = null;
  }
  const testOrderNumber = orderResult.data.order.order_number;
  assert.match(testOrderNumber, /^DM[A-Z0-9]+$/);
  assert.equal(orderResult.data.order.total, product.price);
  assert.equal(orderResult.data.order.delivery_charge, 0);
  assert.equal(orderResult.data.message, 'Your order has been placed successfully.');
  assert.equal(db.prepare('SELECT stock FROM products WHERE id = ?').get(product.id).stock, stockBefore - 1);
  const orderNotification = assertNotification(`order:${testOrderId}`, 'order');
  assert.equal(JSON.parse(orderNotification.body_params).amount, product.price);
  result = await request('/api/admin/notifications', { headers: { Cookie: adminCookie } });
  assert.equal(result.response.status, 200);
  const apiOrderNotification = result.data.notifications.find(notification => notification.id === orderNotification.id);
  assert.ok(apiOrderNotification);
  assert.equal(apiOrderNotification.title_key, 'admin.notifications.eventNewOrder');
  assert.equal(apiOrderNotification.body_key, 'admin.notifications.eventNewOrderBody');
  assert.ok(Object.hasOwn(apiOrderNotification, 'body_params'));
  assert.ok(result.data.unread >= 1);

  result = await request(`/api/orders/track?orderNumber=${testOrderNumber}&phone=${phone}`);
  assert.equal(result.response.status, 200);
  assert.equal(result.data.order.status, 'pending');

  result = await request(`/api/admin/orders/${testOrderId}/status`, {
    method: 'PATCH', body: JSON.stringify({ status: 'confirmed' }), headers: { Cookie: adminCookie }
  });
  assert.equal(result.response.status, 200);
  result = await request(`/api/admin/orders/${testOrderId}/status`, {
    method: 'PATCH', body: JSON.stringify({ status: 'cancelled' }), headers: { Cookie: adminCookie }
  });
  assert.equal(result.response.status, 200);
  assert.equal(db.prepare('SELECT stock FROM products WHERE id = ?').get(product.id).stock, stockBefore);
  cookie = adminCookie;

  result = await request('/api/admin/products', {
    method: 'POST', body: JSON.stringify({
      nameBn: 'টেস্ট পণ্য', name: 'Test Product', category: 'makeup', categoryBn: 'মেকআপ',
      price: 100, originalPrice: 120, stock: 10, badge: 'নতুন', rating: 4.5, reviews: 0,
      description: 'এই পণ্যটি স্বয়ংক্রিয় পরীক্ষার জন্য তৈরি।', descriptionEn: 'This product was created for automated testing.', badgeEn: 'New', image: ''
    })
  });
  assert.equal(result.response.status, 201);
  assert.equal(result.data.product.image, '');
  assert.equal(result.data.product.descriptionEn, 'This product was created for automated testing.');
  assert.equal(result.data.product.badgeEn, 'New');
  testProductId = result.data.product.id;
  testProductIds.push(testProductId);
  assertNotification(`product:${testProductId}`, 'product');
  result = await request(`/api/admin/products/${testProductId}`, {
    method: 'PUT', body: JSON.stringify({ price: 90, originalPrice: 120, descriptionEn: 'Updated English test description.', badgeEn: 'Limited' })
  });
  assert.equal(result.response.status, 200);
  assert.equal(result.data.product.price, 90);
  assert.equal(result.data.product.descriptionEn, 'Updated English test description.');
  assert.equal(result.data.product.badgeEn, 'Limited');
  assert.equal(result.data.product.image, '');
  assertNotification(`product:${testProductId}`, 'product');
  result = await request(`/api/admin/products/${testProductId}`, {
    method: 'PUT', body: JSON.stringify({ image: '/images/products/makeup-01.svg' })
  });
  assert.equal(result.response.status, 200);
  assert.equal(result.data.product.image, '/images/products/makeup-01.svg');
  result = await request(`/api/admin/products/${testProductId}`, { method: 'DELETE' });
  assert.equal(result.response.status, 200);
  assertNotification(`product:${testProductId}`, 'product');
  testProductId = null;

  for (const [category, categoryBn, image] of [
    ['women', 'মেয়েদের পণ্য', '/images/products/glowora-women-151.svg'],
    ['men', 'ছেলেদের পণ্য', '/images/products/glowora-men-301.svg'],
    ['electronics', 'ইলেকট্রিক পণ্য', '']
  ]) {
    result = await request('/api/admin/products', {
      method: 'POST', body: JSON.stringify({
        nameBn: 'টেস্ট পণ্য', name: `Test ${category} product`, category, categoryBn,
        price: 100, originalPrice: 120, stock: 10, badge: 'নতুন', rating: 4.5, reviews: 0,
        description: 'এই পণ্যটি স্বয়ংক্রিয় পরীক্ষার জন্য তৈরি।', image
      })
    });
    assert.equal(result.response.status, 201);
    assert.equal(result.data.product.category, category);
    testProductId = result.data.product.id;
    testProductIds.push(testProductId);
    assertNotification(`product:${testProductId}`, 'product');
    result = await request(`/api/admin/products/${testProductId}`, {
      method: 'PUT', body: JSON.stringify({ price: 90, originalPrice: 120 })
    });
    assert.equal(result.response.status, 200);
    assert.equal(result.data.product.price, 90);
    assertNotification(`product:${testProductId}`, 'product');
    result = await request(`/api/admin/products/${testProductId}`, { method: 'DELETE' });
    assert.equal(result.response.status, 200);
    assertNotification(`product:${testProductId}`, 'product');
    testProductId = null;
  }

  const invalidFile = new Blob(['not an image'], { type: 'image/png' });
  const form = new FormData();
  form.append('image', invalidFile, 'fake.png');
  result = await request('/api/admin/upload', { method: 'POST', body: form });
  assert.equal(result.response.status, 400);

  const validPng = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAusB9Wl2nHAAAAAASUVORK5CYII=', 'base64');
  const validForm = new FormData();
  validForm.append('image', new Blob([validPng], { type: 'image/png' }), 'smoke-test.png');
  result = await request('/api/admin/upload', { method: 'POST', body: validForm });
  assert.equal(result.response.status, 201);
  testUploadImage = result.data.image;
  assertNotification(`upload:${testUploadImage}`, 'upload');

  result = await request(`/api/admin/notifications/${orderNotification.id}/read`, {
    method: 'POST', headers: { Cookie: adminCookie }
  });
  assert.equal(result.response.status, 200);
  result = await request('/api/admin/notifications?limit=50', { headers: { Cookie: adminCookie } });
  assert.equal(result.data.notifications.find(notification => notification.id === orderNotification.id).is_read, 1);
  for (const type of ['order', 'product', 'upload', 'message']) {
    assert.ok(result.data.notifications.some(notification => notification.type === type));
  }

  result = await request('/api/admin/stats');
  assert.equal(result.response.status, 200);
  assert.ok(result.data.stats.orders >= 1);

  console.log('Smoke tests passed: 770-product catalog, APK download, bilingual content keys and authorization, locale-aware API errors and order messaging, editable free-delivery threshold, English product fields, electronics section, optional images, OTP registration/reset, checkout/tracking/stock, admin CRUD/upload, localized notification metadata, realtime stream and customer-admin chat.');
}

run().catch(error => {
  console.error(error);
  process.exitCode = 1;
}).finally(() => {
  if (freeDeliveryThresholdBackup !== null) {
    db.prepare("UPDATE settings SET value = ? WHERE key = 'free_delivery_threshold'")
      .run(String(freeDeliveryThresholdBackup));
  }
  const cleanup = db.transaction(() => {
    if (testOrderId) {
      const testOrder = db.prepare('SELECT status FROM orders WHERE id = ?').get(testOrderId);
      if (testOrder && testOrder.status !== 'cancelled') {
        const restoreStock = db.prepare('UPDATE products SET stock = stock + ? WHERE id = ?');
        const items = db.prepare('SELECT product_id, quantity FROM order_items WHERE order_id = ?').all(testOrderId);
        for (const item of items) restoreStock.run(item.quantity, item.product_id);
      }
      db.prepare('DELETE FROM orders WHERE id = ?').run(testOrderId);
    }
    if (testProductId) db.prepare('DELETE FROM products WHERE id = ?').run(testProductId);
    for (const productId of testProductIds) {
      db.prepare('DELETE FROM products WHERE id = ?').run(productId);
      db.prepare('DELETE FROM admin_notifications WHERE entity_key = ?').run(`product:${productId}`);
    }
    if (testOrderId) db.prepare('DELETE FROM admin_notifications WHERE entity_key = ?').run(`order:${testOrderId}`);
    for (const conversationId of [testSupportConversationId, testGuestSupportConversationId]) {
      if (!conversationId) continue;
      db.prepare('DELETE FROM support_conversations WHERE id = ?').run(conversationId);
      db.prepare('DELETE FROM admin_notifications WHERE entity_key = ?').run(`conversation:${conversationId}`);
    }
    if (testUploadImage) db.prepare('DELETE FROM admin_notifications WHERE entity_key = ?').run(`upload:${testUploadImage}`);
    if (testUserId) {
      db.prepare('DELETE FROM sessions WHERE user_id = ?').run(testUserId);
      db.prepare('DELETE FROM users WHERE id = ?').run(testUserId);
    }
    db.prepare('DELETE FROM otp_codes WHERE phone IN (?, ?)').run(phone, anotherPhone);
  });
  cleanup();
  if (testUploadImage) {
    const uploadPath = path.join(__dirname, '..', 'uploads', 'products', path.basename(testUploadImage));
    if (fs.existsSync(uploadPath)) fs.unlinkSync(uploadPath);
  }
  db.close();
});
