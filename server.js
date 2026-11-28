const path = require('node:path');
const fs = require('node:fs');
const crypto = require('node:crypto');
const os = require('node:os');
const express = require('express');
const multer = require('multer');
const {
  db, initializeDatabase, hashPassword, verifyPassword, getSettings, updateSettings,
  getSiteContent, updateSiteContent
} = require('./src/database');
const DailyMartI18n = require('./public/i18n');
const { sendSms } = require('./src/sms');

function loadEnvFile() {
  const envPath = path.join(__dirname, '.env');
  if (!fs.existsSync(envPath)) return;
  for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const match = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (!match || process.env[match[1]] !== undefined) continue;
    process.env[match[1]] = match[2].replace(/^['"]|['"]$/g, '');
  }
}

loadEnvFile();
initializeDatabase(DailyMartI18n.defaults);

const app = express();
const isProduction = process.env.NODE_ENV === 'production';
const configuredOrigins = new Set(
  String(process.env.APP_ORIGINS || '').split(',').map(value => {
    try {
      const url = new URL(value.trim());
      return ['http:', 'https:'].includes(url.protocol) ? url.origin : '';
    } catch {
      return '';
    }
  }).filter(Boolean)
);
const crossOriginCookies = configuredOrigins.size > 0;
const OTP_TTL_MS = 5 * 60 * 1000;
const OTP_RESEND_MS = 60 * 1000;
const OTP_MAX_ATTEMPTS = 5;
const OTP_MAX_SENDS_PER_HOUR = 5;
const publicDir = path.join(__dirname, 'public');
const uploadsDir = process.env.UPLOADS_DIR
  ? path.resolve(process.env.UPLOADS_DIR)
  : path.join(__dirname, 'uploads');
const uploadDir = path.join(uploadsDir, 'products');
fs.mkdirSync(uploadDir, { recursive: true });

function requestLocale(req) {
  const requested = String(req.get('X-Locale') || req.body?.locale || '').toLowerCase().split('-')[0];
  return requested === 'en' ? 'en' : 'bn';
}

function contentText(key, vars = {}, locale = 'bn') {
  const content = getSiteContent();
  const language = locale === 'en' ? 'en' : 'bn';
  const value = typeof content[key]?.[language] === 'string'
    ? content[key][language]
    : DailyMartI18n.defaults[key]?.[language] ?? key;
  if (!vars || typeof vars !== 'object') return value;
  return value.replace(/\{([A-Za-z0-9_]+)\}/g, (match, name) =>
    Object.hasOwn(vars, name) ? String(vars[name] ?? '') : match
  );
}

function isAllowedOrigin(req, origin) {
  if (!origin) return true;
  try {
    const url = new URL(origin);
    if (url.origin !== origin) return false;
    return configuredOrigins.has(url.origin) || url.host === req.get('host');
  } catch {
    return false;
  }
}

app.disable('x-powered-by');
app.set('trust proxy', 1);
app.use((req, res, next) => {
  const origin = req.get('Origin');
  const originAllowed = isAllowedOrigin(req, origin);
  res.setHeader('Vary', 'Origin');
  if (origin && originAllowed) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Access-Control-Allow-Credentials', 'true');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, X-Locale, X-Support-Token');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
    res.setHeader('Access-Control-Max-Age', '600');
  }
  if (req.method === 'OPTIONS' && origin) {
    return originAllowed
      ? res.sendStatus(204)
      : res.status(403).json({ error: contentText('error.forbidden', {}, requestLocale(req)) });
  }
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  res.setHeader('Content-Security-Policy', "default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; script-src 'self'; connect-src 'self'; font-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'");
  if (isProduction && req.secure) res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  next();
});
app.use(express.json({ limit: '1mb' }));

const buckets = new Map();
function rateLimit(maxRequests, windowMs) {
  return (req, res, next) => {
    const now = Date.now();
    const key = `${req.method}:${req.path}:${req.ip}`;
    let bucket = buckets.get(key);
    if (!bucket || bucket.resetAt <= now) {
      bucket = { count: 0, resetAt: now + windowMs };
      buckets.set(key, bucket);
    }
    bucket.count += 1;
    if (bucket.count > maxRequests) {
      return res.status(429).json({ error: contentText('error.tooManyRequests', {}, requestLocale(req)) });
    }
    next();
  };
}

function sameOrigin(req, res, next) {
  const origin = req.get('origin');
  if (!origin) return next();
  if (!isAllowedOrigin(req, origin)) {
    return res.status(403).json({ error: contentText('error.forbidden', {}, requestLocale(req)) });
  }
  return next();
}

function parseCookies(req) {
  const output = {};
  for (const part of (req.headers.cookie || '').split(';')) {
    const index = part.indexOf('=');
    if (index < 0) continue;
    try {
      output[part.slice(0, index).trim()] = decodeURIComponent(part.slice(index + 1).trim());
    } catch {
      continue;
    }
  }
  return output;
}

function sessionToken(req) {
  const cookies = parseCookies(req);
  return cookies.daily_mart_session || cookies.glowora_session || '';
}

function getUser(req) {
  const token = sessionToken(req);
  if (!token) return null;
  const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
  return db.prepare(`
    SELECT u.id, u.name, u.email, u.phone, u.role, u.created_at
    FROM sessions s JOIN users u ON u.id = s.user_id
    WHERE s.token_hash = ? AND s.expires_at > ?
  `).get(tokenHash, Date.now()) || null;
}

function sessionCookieOptions(req) {
  return {
    httpOnly: true,
    sameSite: crossOriginCookies ? 'none' : 'lax',
    secure: crossOriginCookies || req.secure,
    path: '/'
  };
}

function createSession(req, res, user) {
  const token = crypto.randomBytes(32).toString('hex');
  const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
  const maxAge = 7 * 24 * 60 * 60 * 1000;
  db.prepare('INSERT INTO sessions(token_hash, user_id, expires_at, created_at) VALUES (?, ?, ?, ?)')
    .run(tokenHash, user.id, Date.now() + maxAge, new Date().toISOString());
  res.cookie('daily_mart_session', token, { ...sessionCookieOptions(req), maxAge });
}

function destroySession(req, res) {
  const token = sessionToken(req);
  if (token) {
    const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
    db.prepare('DELETE FROM sessions WHERE token_hash = ?').run(tokenHash);
  }
  res.clearCookie('daily_mart_session', sessionCookieOptions(req));
  res.clearCookie('glowora_session', sessionCookieOptions(req));
}

function requireAuth(req, res, next) {
  req.user = getUser(req);
  if (!req.user) return res.status(401).json({ error: contentText('error.loginRequired', {}, requestLocale(req)) });
  next();
}

function requireAdmin(req, res, next) {
  req.user = getUser(req);
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({ error: contentText('error.adminRequired', {}, requestLocale(req)) });
  }
  next();
}

class HttpError extends Error {
  constructor(status, contentKey, vars = {}) {
    super(contentKey);
    this.status = status;
    this.contentKey = contentKey;
    this.vars = vars;
  }
}

function cleanText(value, fieldKey, min = 1, max = 255, locale = 'bn') {
  const text = String(value || '').trim();
  if (text.length < min || text.length > max) {
    throw new HttpError(400, 'error.fieldInvalid', { field: contentText(fieldKey, {}, locale) });
  }
  return text;
}

function normalizePhone(value, locale = 'bn') {
  let digits = String(value || '').replace(/\D/g, '');
  if (digits.startsWith('880')) digits = `0${digits.slice(-10)}`;
  if (!/^01[3-9]\d{8}$/.test(digits)) throw new HttpError(400, 'error.phoneInvalid');
  return digits;
}

function validEmail(value, required = false, locale = 'bn') {
  const email = String(value || '').trim().toLowerCase();
  if (!email && !required) return '';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 160) {
    throw new HttpError(400, 'error.emailInvalid');
  }
  return email;
}

const adminNotificationClients = new Set();
const insertAdminNotificationStatement = db.prepare(`
  INSERT INTO admin_notifications(type, title, body, title_key, body_key, body_params, view, entity_key, is_read, created_at)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0, ?)
`);
const selectAdminNotificationStatement = db.prepare('SELECT * FROM admin_notifications WHERE id = ?');

function insertAdminNotification({
  type, title, body, titleKey = null, bodyKey = null, bodyParams = null,
  view = 'notifications', entityKey = null
}) {
  return Number(insertAdminNotificationStatement.run(
    type, title, body, titleKey, bodyKey,
    bodyParams === null || bodyParams === undefined ? null : JSON.stringify(bodyParams),
    view, entityKey, new Date().toISOString()
  ).lastInsertRowid);
}

function publishAdminNotification(id) {
  const notification = selectAdminNotificationStatement.get(id);
  if (!notification) return null;
  const payload = `event: notification\ndata: ${JSON.stringify(notification)}\n\n`;
  for (const client of adminNotificationClients) {
    try { client.write(payload); } catch { adminNotificationClients.delete(client); }
  }
  return notification;
}

function createAdminNotification(data) {
  return publishAdminNotification(insertAdminNotification(data));
}

function supportMessageText(value, locale = 'bn') {
  const text = String(value || '').replace(/\r\n?/g, '\n').trim();
  if (!text || text.length > 2000 || /[\u0000-\u0008\u000B\u000C\u000E-\u001F]/.test(text)) {
    throw new HttpError(400, 'error.messageLength');
  }
  return text;
}

function hashOtp(phone, code, purpose = 'registration') {
  return crypto.createHash('sha256').update(`daily-mart:${purpose}:${phone}:${code}`).digest('hex');
}

function publicSettings() {
  const settings = getSettings();
  return {
    shop_phone: settings.shop_phone,
    facebook_url: settings.facebook_url,
    whatsapp_number: settings.whatsapp_number,
    inside_delivery: Number(settings.inside_delivery),
    outside_delivery: Number(settings.outside_delivery),
    free_delivery_threshold: Number(settings.free_delivery_threshold),
    bkash_number: settings.bkash_number,
    nagad_number: settings.nagad_number,
    rocket_number: settings.rocket_number,
    announcement: settings.announcement,
    announcement_en: settings.announcement_en
  };
}

function productSelect(includeInactive = false) {
  return `SELECT id, name_bn AS nameBn, name, category, category_bn AS categoryBn, price,
    original_price AS originalPrice, description, description_en AS descriptionEn,
    image, badge, badge_en AS badgeEn, rating, reviews, stock,
    featured, active, created_at AS createdAt FROM products ${includeInactive ? '' : 'WHERE active = 1'}`;
}

function orderWithItems(order) {
  return {
    ...order,
    items: db.prepare(`
      SELECT oi.id, oi.product_id AS productId, oi.product_name AS productName,
        oi.product_image AS productImage, oi.price, oi.quantity
      FROM order_items oi WHERE oi.order_id = ?
    `).all(order.id)
  };
}

app.use('/images', express.static(path.join(publicDir, 'images'), { maxAge: '7d', immutable: true }));
app.use('/uploads', express.static(uploadsDir, { maxAge: '30d' }));
app.get('/Daily-Mart-Android-debug.apk', (req, res) => {
  res.setHeader('Cache-Control', 'no-cache');
  res.download(path.join(publicDir, 'Daily-Mart-Android-debug.apk'), 'Daily-Mart-Android-debug.apk');
});
app.get(['/download', '/download/'], (req, res) => {
  res.setHeader('Cache-Control', 'no-cache');
  res.sendFile(path.join(publicDir, 'download.html'));
});
app.use(express.static(publicDir, {
  setHeaders(res, filePath) {
    if (filePath.endsWith('.html')) res.setHeader('Cache-Control', 'no-cache');
  }
}));

app.get('/api/health', (req, res) => res.json({ ok: true, products: db.prepare('SELECT COUNT(*) AS count FROM products').get().count }));
app.get('/api/config', (req, res) => res.json({
  settings: publicSettings(),
  content: getSiteContent()
}));
app.get('/api/home', (req, res) => {
  const select = productSelect();
  res.json({
    settings: publicSettings(),
    categories: db.prepare(`
      SELECT category, category_bn AS categoryBn, COUNT(*) AS count,
        MIN(image) AS image FROM products WHERE active = 1 GROUP BY category, category_bn
    `).all(),
    newArrivals: db.prepare(`${select} ORDER BY id DESC LIMIT 8`).all(),
    electronics: db.prepare(`${select} AND category = 'electronics'
      ORDER BY CASE WHEN name_bn LIKE '%রাউটার%' OR name LIKE '%Router%' THEN 0 ELSE 1 END, id ASC LIMIT 8`).all(),
    hero: ['makeup', 'skincare', 'fragrance', 'women', 'men', 'electronics'].flatMap(category =>
      db.prepare(`${select} AND category = ? ORDER BY id DESC LIMIT 1`).all(category)
    ),
    popular: db.prepare(`${select} ORDER BY reviews DESC, rating DESC LIMIT 8`).all(),
    offers: db.prepare(`${select} AND original_price > price ORDER BY (original_price - price) DESC LIMIT 8`).all()
  });
});

app.get('/api/products', (req, res) => {
  const conditions = ['active = 1'];
  const params = {};
  const q = String(req.query.q || '').trim().slice(0, 100);
  if (q) {
    conditions.push('(name LIKE @q OR name_bn LIKE @q OR description LIKE @q OR description_en LIKE @q OR category_bn LIKE @q)');
    params.q = `%${q}%`;
  }
  const category = String(req.query.category || '');
  const allowedCategories = ['makeup', 'skincare', 'haircare', 'fragrance', 'accessories', 'women', 'men', 'electronics'];
  if (category) {
    if (!allowedCategories.includes(category)) throw new HttpError(400, 'error.productCategory');
    conditions.push('category = @category');
    params.category = category;
  }
  const minPrice = Math.max(0, Number(req.query.min) || 0);
  const maxPrice = Math.max(minPrice, Number(req.query.max) || 100000);
  conditions.push('price BETWEEN @min AND @max');
  params.min = minPrice;
  params.max = maxPrice;
  if (req.query.stock === '1') conditions.push('stock > 0');

  const sortMap = {
    newest: 'id DESC', popular: 'reviews DESC, rating DESC', rating: 'rating DESC, reviews DESC',
    price_asc: 'price ASC', price_desc: 'price DESC', discount: '(original_price - price) DESC'
  };
  const sort = sortMap[req.query.sort] || sortMap.newest;
  const page = Math.max(1, Math.floor(Number(req.query.page) || 1));
  const limit = Math.min(60, Math.max(1, Math.floor(Number(req.query.limit) || 12)));
  const where = conditions.join(' AND ');
  const total = db.prepare(`SELECT COUNT(*) AS count FROM products WHERE ${where}`).get(params).count;
  const products = db.prepare(`${productSelect()} AND ${where} ORDER BY ${sort} LIMIT @limit OFFSET @offset`)
    .all({ ...params, limit, offset: (page - 1) * limit });
  res.json({ products, total, page, limit, pages: Math.ceil(total / limit) });
});

app.get('/api/products/:id', (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) throw new HttpError(400, 'error.productSelection');
  const product = db.prepare(`${productSelect()} AND id = ?`).get(id);
  if (!product) throw new HttpError(404, 'error.productNotFound');
  const related = db.prepare(`${productSelect()} AND category = ? AND id != ? ORDER BY RANDOM() LIMIT 4`).all(product.category, id);
  res.json({ product, related });
});

app.post('/api/auth/otp/send', sameOrigin, rateLimit(6, 60 * 60 * 1000), async (req, res, next) => {
  let otpId;
  try {
    const phone = normalizePhone(req.body?.phone, requestLocale(req));
    const existing = db.prepare('SELECT id FROM users WHERE phone = ?').get(phone);
    if (existing) throw new HttpError(409, 'error.phoneExists');

    const now = Date.now();
    const hourAgo = new Date(now - 60 * 60 * 1000).toISOString();
    const sentCount = db.prepare(`
      SELECT COUNT(*) AS count FROM otp_codes WHERE phone = ? AND purpose = 'registration' AND created_at >= ?
    `).get(phone, hourAgo).count;
    if (sentCount >= OTP_MAX_SENDS_PER_HOUR) {
      throw new HttpError(429, 'error.otpHourlyLimit');
    }

    const latest = db.prepare(`
      SELECT last_sent_at FROM otp_codes WHERE phone = ? AND purpose = 'registration' ORDER BY id DESC LIMIT 1
    `).get(phone);
    if (latest && now - latest.last_sent_at < OTP_RESEND_MS) {
      const seconds = Math.ceil((OTP_RESEND_MS - (now - latest.last_sent_at)) / 1000);
      throw new HttpError(429, 'error.otpResendWait', { seconds });
    }

    const code = String(crypto.randomInt(100000, 1000000));
    const createdAt = new Date(now).toISOString();
    otpId = db.transaction(() => {
      db.prepare(`
        UPDATE otp_codes SET consumed_at = ? WHERE phone = ? AND purpose = 'registration' AND consumed_at IS NULL
      `).run(createdAt, phone);
      return Number(db.prepare(`
        INSERT INTO otp_codes(phone, purpose, code_hash, expires_at, attempts, consumed_at, created_at, last_sent_at)
        VALUES (?, 'registration', ?, ?, 0, NULL, ?, ?)
      `).run(phone, hashOtp(phone, code), now + OTP_TTL_MS, createdAt, now).lastInsertRowid);
    })();

    const delivery = await sendSms(phone, contentText('auth.smsRegistration', { code }, requestLocale(req)));
    res.json({
      ok: true,
      expiresIn: OTP_TTL_MS / 1000,
      resendAfter: OTP_RESEND_MS / 1000,
      ...(delivery.development ? { developmentCode: code } : {})
    });
  } catch (error) {
    if (otpId) db.prepare('DELETE FROM otp_codes WHERE id = ?').run(otpId);
    if (error.status && error.status >= 500) next(error);
    else if (error.status === 503) next(error);
    else if (!error.status) next(new HttpError(503, 'error.otpSendFailed'));
    else next(error);
  }
});

app.post('/api/auth/password-reset/otp/send', sameOrigin, rateLimit(6, 60 * 60 * 1000), async (req, res, next) => {
  let otpId;
  try {
    const phone = normalizePhone(req.body?.phone, requestLocale(req));
    const user = db.prepare('SELECT id FROM users WHERE phone = ?').get(phone);
    if (!user) {
      res.json({ ok: true, expiresIn: OTP_TTL_MS / 1000, resendAfter: OTP_RESEND_MS / 1000 });
      return;
    }

    const now = Date.now();
    const hourAgo = new Date(now - 60 * 60 * 1000).toISOString();
    const sentCount = db.prepare(`
      SELECT COUNT(*) AS count FROM otp_codes WHERE phone = ? AND purpose = 'password_reset' AND created_at >= ?
    `).get(phone, hourAgo).count;
    if (sentCount >= OTP_MAX_SENDS_PER_HOUR) {
      throw new HttpError(429, 'error.otpHourlyLimit');
    }

    const latest = db.prepare(`
      SELECT last_sent_at FROM otp_codes WHERE phone = ? AND purpose = 'password_reset' ORDER BY id DESC LIMIT 1
    `).get(phone);
    if (latest && now - latest.last_sent_at < OTP_RESEND_MS) {
      const seconds = Math.ceil((OTP_RESEND_MS - latest.last_sent_at) / 1000);
      throw new HttpError(429, 'error.otpResendWait', { seconds });
    }

    const code = String(crypto.randomInt(100000, 1000000));
    const createdAt = new Date(now).toISOString();
    otpId = db.transaction(() => {
      db.prepare(`
        UPDATE otp_codes SET consumed_at = ? WHERE phone = ? AND purpose = 'password_reset' AND consumed_at IS NULL
      `).run(createdAt, phone);
      return Number(db.prepare(`
        INSERT INTO otp_codes(phone, purpose, code_hash, expires_at, attempts, consumed_at, created_at, last_sent_at)
        VALUES (?, 'password_reset', ?, ?, 0, NULL, ?, ?)
      `).run(phone, hashOtp(phone, code, 'password_reset'), now + OTP_TTL_MS, createdAt, now).lastInsertRowid);
    })();

    const delivery = await sendSms(phone, contentText('auth.smsPasswordReset', { code }, requestLocale(req)));
    res.json({
      ok: true,
      expiresIn: OTP_TTL_MS / 1000,
      resendAfter: OTP_RESEND_MS / 1000,
      ...(delivery.development ? { developmentCode: code } : {})
    });
  } catch (error) {
    if (otpId) db.prepare('DELETE FROM otp_codes WHERE id = ?').run(otpId);
    if (error.status && error.status >= 500) next(error);
    else if (error.status === 503) next(error);
    else if (!error.status) next(new HttpError(503, 'error.otpSendFailed'));
    else next(error);
  }
});

app.post('/api/auth/register', sameOrigin, rateLimit(10, 60 * 60 * 1000), (req, res, next) => {
  try {
    const body = req.body || {};
    const locale = requestLocale(req);
    const name = cleanText(body.name, 'common.name', 2, 80, locale);
    const email = validEmail(body.email, false, locale);
    const phone = normalizePhone(body.phone, locale);
    const password = String(body.password || '');
    const passwordConfirmation = body.passwordConfirmation;
    const otp = String(body.otp || '').replace(/\D/g, '');
    if (password.length < 8 || password.length > 128) throw new HttpError(400, 'error.passwordLength');
    if (passwordConfirmation !== undefined && passwordConfirmation !== password) {
      throw new HttpError(400, 'error.passwordMismatch');
    }
    if (!/^\d{6}$/.test(otp)) throw new HttpError(400, 'error.otpRequired');

    const phoneDuplicate = db.prepare('SELECT id FROM users WHERE phone = ?').get(phone);
    const emailDuplicate = email ? db.prepare('SELECT id FROM users WHERE email = ?').get(email) : null;
    if (phoneDuplicate || emailDuplicate) throw new HttpError(409, 'error.accountExists');

    const otpRecord = db.prepare(`
      SELECT * FROM otp_codes WHERE phone = ? AND purpose = 'registration' AND consumed_at IS NULL ORDER BY id DESC LIMIT 1
    `).get(phone);
    const now = Date.now();
    if (!otpRecord || otpRecord.expires_at <= now) throw new HttpError(400, 'error.otpExpired');
    if (otpRecord.attempts >= OTP_MAX_ATTEMPTS) throw new HttpError(429, 'error.otpAttempts');

    const expected = Buffer.from(otpRecord.code_hash, 'hex');
    const actual = Buffer.from(hashOtp(phone, otp), 'hex');
    if (expected.length !== actual.length || !crypto.timingSafeEqual(expected, actual)) {
      const attempts = otpRecord.attempts + 1;
      db.prepare('UPDATE otp_codes SET attempts = ?, consumed_at = ? WHERE id = ?')
        .run(attempts, attempts >= OTP_MAX_ATTEMPTS ? new Date(now).toISOString() : null, otpRecord.id);
      throw new HttpError(400, 'error.otpIncorrect');
    }

    const user = db.transaction(() => {
      const current = db.prepare(`
        SELECT * FROM otp_codes WHERE id = ? AND phone = ? AND purpose = 'registration' AND consumed_at IS NULL AND expires_at > ?
      `).get(otpRecord.id, phone, now);
      if (!current) throw new HttpError(400, 'error.otpUsed');
      const duplicate = db.prepare('SELECT id FROM users WHERE phone = ? OR email = ?').get(phone, email || null);
      if (duplicate) throw new HttpError(409, 'error.accountExists');
      const verifiedAt = new Date(now).toISOString();
      db.prepare('UPDATE otp_codes SET consumed_at = ? WHERE id = ?').run(verifiedAt, otpRecord.id);
      const result = db.prepare(`
        INSERT INTO users(name, email, phone, password_hash, role, phone_verified_at, created_at)
        VALUES (?, ?, ?, ?, 'customer', ?, ?)
      `).run(name, email || null, phone, hashPassword(password), verifiedAt, verifiedAt);
      return db.prepare('SELECT id, name, email, phone, role, phone_verified_at AS phoneVerifiedAt, created_at FROM users WHERE id = ?')
        .get(result.lastInsertRowid);
    })();

    createSession(req, res, user);
    res.status(201).json({ user });
  } catch (error) {
    next(error);
  }
});

app.post('/api/auth/password-reset', sameOrigin, rateLimit(10, 15 * 60 * 1000), (req, res, next) => {
  try {
    const body = req.body || {};
    const phone = normalizePhone(body.phone, requestLocale(req));
    const password = String(body.password || '');
    const passwordConfirmation = body.passwordConfirmation;
    const otp = String(body.otp || '').replace(/\D/g, '');
    if (password.length < 8 || password.length > 128) throw new HttpError(400, 'error.passwordLength');
    if (passwordConfirmation !== password) throw new HttpError(400, 'error.passwordMismatch');
    if (!/^\d{6}$/.test(otp)) throw new HttpError(400, 'error.otpRequired');

    const now = Date.now();
    const user = db.prepare('SELECT * FROM users WHERE phone = ?').get(phone);
    if (!user) throw new HttpError(400, 'error.phoneOrOtpIncorrect');
    const otpRecord = db.prepare(`
      SELECT * FROM otp_codes WHERE phone = ? AND purpose = 'password_reset' ORDER BY id DESC LIMIT 1
    `).get(phone);
    if (!otpRecord) throw new HttpError(400, 'error.phoneOrOtpIncorrect');
    if (otpRecord.attempts >= OTP_MAX_ATTEMPTS) throw new HttpError(429, 'error.otpAttempts');
    if (otpRecord.expires_at <= now) throw new HttpError(400, 'error.otpExpired');
    if (otpRecord.consumed_at) throw new HttpError(400, 'error.otpUsed');

    const expected = Buffer.from(otpRecord.code_hash, 'hex');
    const actual = Buffer.from(hashOtp(phone, otp, 'password_reset'), 'hex');
    if (expected.length !== actual.length || !crypto.timingSafeEqual(expected, actual)) {
      const attempts = otpRecord.attempts + 1;
      db.prepare('UPDATE otp_codes SET attempts = ?, consumed_at = ? WHERE id = ?')
        .run(attempts, attempts >= OTP_MAX_ATTEMPTS ? new Date(now).toISOString() : null, otpRecord.id);
      throw new HttpError(400, 'error.otpIncorrect');
    }

    db.transaction(() => {
      const current = db.prepare(`
        SELECT * FROM otp_codes WHERE id = ? AND phone = ? AND purpose = 'password_reset' AND consumed_at IS NULL AND expires_at > ?
      `).get(otpRecord.id, phone, now);
      if (!current) throw new HttpError(400, 'error.otpUsed');
      const changedAt = new Date(now).toISOString();
      db.prepare('UPDATE users SET password_hash = ?, phone_verified_at = COALESCE(phone_verified_at, ?) WHERE id = ?')
        .run(hashPassword(password), changedAt, user.id);
      db.prepare(`
        UPDATE otp_codes SET consumed_at = ? WHERE phone = ? AND purpose = 'password_reset' AND consumed_at IS NULL
      `).run(changedAt, phone);
      db.prepare('DELETE FROM sessions WHERE user_id = ?').run(user.id);
    })();
    res.json({ ok: true });
  } catch (error) {
    next(error);
  }
});

app.post('/api/auth/login', sameOrigin, rateLimit(12, 15 * 60 * 1000), (req, res, next) => {
  try {
    const body = req.body || {};
    let identity = String(body.identity || '').trim().toLowerCase();
    const password = String(body.password || '');
    if (!identity || !password) throw new HttpError(400, 'error.credentialsRequired');
    if (/^[+0-9\s-]+$/.test(identity)) identity = normalizePhone(identity, requestLocale(req));
    const user = db.prepare('SELECT * FROM users WHERE email = ? OR phone = ?').get(identity, identity);
    if (!user || !verifyPassword(password, user.password_hash)) throw new HttpError(401, 'error.credentialsIncorrect');
    createSession(req, res, user);
    res.json({ user: { id: user.id, name: user.name, email: user.email, phone: user.phone, role: user.role } });
  } catch (error) {
    next(error);
  }
});

app.get('/api/auth/me', (req, res) => res.json({ user: getUser(req) }));
app.post('/api/auth/logout', sameOrigin, (req, res) => {
  destroySession(req, res);
  res.json({ ok: true });
});

app.post('/api/orders', sameOrigin, rateLimit(20, 60 * 60 * 1000), (req, res, next) => {
  try {
    const body = req.body || {};
    const locale = requestLocale(req);
    const items = Array.isArray(body.items) ? body.items : [];
    if (!items.length || items.length > 50) throw new HttpError(400, 'error.cartEmpty');
    const customerName = cleanText(body.customerName, 'common.name', 2, 80, locale);
    const phone = normalizePhone(body.phone, locale);
    const email = validEmail(body.email, false, locale);
    const address = cleanText(body.address, 'common.address', 8, 500, locale);
    const area = body.area === 'outside' ? 'outside' : 'inside';
    const paymentMethod = String(body.paymentMethod || '');
    if (!['cod', 'bkash', 'nagad', 'rocket'].includes(paymentMethod)) throw new HttpError(400, 'error.paymentMethodRequired');
    const transactionId = paymentMethod === 'cod' ? '' : cleanText(body.transactionId, 'checkout.transactionId', 4, 80, locale);
    const paymentNumber = paymentMethod === 'cod' ? '' : normalizePhone(body.paymentNumber, locale);
    const note = String(body.note || '').trim().slice(0, 500);
    const settings = getSettings();
    const deliveryBase = area === 'inside' ? Number(settings.inside_delivery) : Number(settings.outside_delivery);
    const freeDeliveryThreshold = Number(settings.free_delivery_threshold);

    const orderResult = db.transaction(() => {
      let subtotal = 0;
      const verifiedItems = [];
      const seen = new Set();
      for (const item of items) {
        const productId = Number(item.id);
        const quantity = Math.floor(Number(item.quantity));
        if (!Number.isInteger(productId) || !Number.isInteger(quantity) || quantity < 1 || quantity > 20 || seen.has(productId)) {
          throw new HttpError(400, 'error.cartInvalid');
        }
        seen.add(productId);
        const product = db.prepare(`${productSelect()} AND id = ?`).get(productId);
        if (!product) throw new HttpError(400, 'error.productUnavailable');
        if (product.stock < quantity) throw new HttpError(409, 'error.stockForProduct', { product: product.nameBn });
        subtotal += product.price * quantity;
        verifiedItems.push({ product, quantity });
      }
      const deliveryCharge = area === 'inside' && subtotal >= freeDeliveryThreshold ? 0 : deliveryBase;
      const total = subtotal + deliveryCharge;
      const now = new Date().toISOString();
      const orderNumber = `DM${Date.now().toString(36).toUpperCase()}${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
      const userId = getUser(req)?.id || null;
      const result = db.prepare(`
        INSERT INTO orders(order_number, user_id, customer_name, phone, email, address, area,
          delivery_charge, subtotal, discount, total, payment_method, payment_number,
          transaction_id, status, note, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?, ?, ?, 'pending', ?, ?, ?)
      `).run(orderNumber, userId, customerName, phone, email, address, area, deliveryCharge,
        subtotal, total, paymentMethod, paymentNumber, transactionId, note, now, now);
      const orderId = result.lastInsertRowid;
      const insertItem = db.prepare(`
        INSERT INTO order_items(order_id, product_id, product_name, product_image, price, quantity)
        VALUES (?, ?, ?, ?, ?, ?)
      `);
      const reduceStock = db.prepare('UPDATE products SET stock = stock - ? WHERE id = ? AND stock >= ?');
      for (const { product, quantity } of verifiedItems) {
        insertItem.run(orderId, product.id, product.nameBn, product.image, product.price, quantity);
        const changed = reduceStock.run(quantity, product.id, quantity);
        if (!changed.changes) throw new HttpError(409, 'error.stockChanged');
      }
      const notificationId = insertAdminNotification({
        type: 'order',
        title: 'নতুন অর্ডার এসেছে',
        body: `${customerName} • ${orderNumber} • ৳${total}`,
        titleKey: 'admin.notifications.eventNewOrder',
        bodyKey: 'admin.notifications.eventNewOrderBody',
        bodyParams: { name: customerName, orderNumber, amount: total },
        view: 'orders',
        entityKey: `order:${orderId}`
      });
      const createdOrder = db.prepare('SELECT * FROM orders WHERE id = ?').get(orderId);
      return { order: createdOrder, notificationId };
    }).immediate();

    const { order, notificationId } = orderResult;
    publishAdminNotification(notificationId);
    res.status(201).json({
      order: orderWithItems(order),
      message: contentText('order.placedMessage', {}, requestLocale(req))
    });
  } catch (error) {
    next(error);
  }
});

app.get('/api/orders/track', (req, res) => {
  const orderNumber = String(req.query.orderNumber || '').trim().toUpperCase();
  const phone = normalizePhone(req.query.phone, requestLocale(req));
  const order = db.prepare('SELECT * FROM orders WHERE order_number = ? AND phone = ?').get(orderNumber, phone);
  if (!order) throw new HttpError(404, 'error.orderTrackMismatch');
  res.json({ order: orderWithItems(order) });
});

app.get('/api/orders', requireAuth, (req, res) => {
  const orders = db.prepare('SELECT * FROM orders WHERE user_id = ? ORDER BY id DESC').all(req.user.id);
  res.json({ orders: orders.map(orderWithItems) });
});

app.get('/api/orders/:orderNumber', requireAuth, (req, res) => {
  const order = db.prepare('SELECT * FROM orders WHERE order_number = ?').get(String(req.params.orderNumber).toUpperCase());
  if (!order || (order.user_id !== req.user.id && req.user.role !== 'admin')) throw new HttpError(404, 'error.orderNotFound');
  res.json({ order: orderWithItems(order) });
});

const extensionByMime = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp' };
const upload = multer({
  storage: multer.diskStorage({
    destination: uploadDir,
    filename: (req, file, callback) => callback(null, `${crypto.randomUUID()}${extensionByMime[file.mimetype] || '.bin'}`)
  }),
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
  fileFilter: (req, file, callback) => {
    if (!extensionByMime[file.mimetype]) return callback(new HttpError(400, 'error.imageType'));
    callback(null, true);
  }
});

function validImageSignature(filePath, mime) {
  const buffer = Buffer.alloc(12);
  const descriptor = fs.openSync(filePath, 'r');
  fs.readSync(descriptor, buffer, 0, 12, 0);
  fs.closeSync(descriptor);
  if (mime === 'image/jpeg') return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  if (mime === 'image/png') return buffer.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
  return buffer.subarray(0, 4).toString() === 'RIFF' && buffer.subarray(8, 12).toString() === 'WEBP';
}

app.post('/api/admin/upload', sameOrigin, requireAdmin, upload.single('image'), (req, res, next) => {
  try {
    if (!req.file) throw new HttpError(400, 'error.imageRequired');
    if (!validImageSignature(req.file.path, req.file.mimetype)) {
      fs.unlinkSync(req.file.path);
      throw new HttpError(400, 'error.imageInvalid');
    }
    const image = `/uploads/products/${req.file.filename}`;
    const imageName = String(req.file.originalname || 'পণ্যের ছবি').slice(0, 120);
    createAdminNotification({
      type: 'upload',
      title: 'নতুন ছবি আপলোড হয়েছে',
      body: imageName,
      titleKey: 'admin.notifications.eventImageUploaded',
      bodyKey: 'admin.notifications.eventImageUploadedBody',
      bodyParams: { name: imageName },
      view: 'products',
      entityKey: `upload:${image}`
    });
    res.status(201).json({ image });
  } catch (error) {
    if (req.file && fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path);
    next(error);
  }
});

function validateProduct(body, partial = false, locale = 'bn') {
  const categories = new Set([
    'makeup', 'skincare', 'haircare', 'fragrance', 'accessories', 'women', 'men', 'electronics'
  ]);
  if ((!partial || body.category !== undefined) && !categories.has(body.category)) throw new HttpError(400, 'error.productCategory');
  const fields = {};
  if (!partial || body.nameBn !== undefined) fields.name_bn = cleanText(body.nameBn, 'admin.products.banglaName', 2, 160, locale);
  if (!partial || body.name !== undefined) fields.name = cleanText(body.name, 'admin.products.englishName', 2, 160, locale);
  if (!partial || body.category !== undefined) fields.category = body.category;
  if (!partial || body.categoryBn !== undefined) fields.category_bn = cleanText(body.categoryBn, 'admin.products.categoryBn', 2, 80, locale);
  if (!partial || body.description !== undefined) fields.description = cleanText(body.description, 'admin.products.bengaliDescription', 10, 1200, locale);
  if (!partial || body.descriptionEn !== undefined) fields.description_en = String(body.descriptionEn || '').trim().slice(0, 1200);
  if (!partial || body.image !== undefined) {
    const image = String(body.image || '').trim();
    if (image && !/^\/(images\/products|uploads\/products)\/[a-zA-Z0-9._-]+$/.test(image)) {
      throw new HttpError(400, 'error.imagePathInvalid');
    }
    fields.image = image;
  }
  for (const [key, fieldKey] of [['price', 'common.price'], ['originalPrice', 'admin.products.offerPrice'], ['stock', 'common.stock']]) {
    if (!partial || body[key] !== undefined) {
      const value = Number(body[key]);
      if (!Number.isInteger(value) || value < 0 || value > 10000000) {
        throw new HttpError(400, 'error.fieldInvalid', { field: contentText(fieldKey, {}, locale) });
      }
      fields[key === 'originalPrice' ? 'original_price' : key] = value;
    }
  }
  if (!partial || body.badge !== undefined) fields.badge = String(body.badge || '').trim().slice(0, 40);
  if (!partial || body.badgeEn !== undefined) fields.badge_en = String(body.badgeEn || '').trim().slice(0, 40);
  if (!partial || body.rating !== undefined) fields.rating = Math.min(5, Math.max(0, Number(body.rating) || 0));
  if (!partial || body.reviews !== undefined) fields.reviews = Math.max(0, Math.floor(Number(body.reviews) || 0));
  if (!partial || body.featured !== undefined) fields.featured = body.featured ? 1 : 0;
  return fields;
}

app.get('/api/admin/notifications', requireAdmin, (req, res) => {
  const limit = Math.min(50, Math.max(1, Math.floor(Number(req.query.limit) || 30)));
  const notifications = db.prepare('SELECT * FROM admin_notifications ORDER BY id DESC LIMIT ?').all(limit);
  const unread = db.prepare('SELECT COUNT(*) AS count FROM admin_notifications WHERE is_read = 0').get().count;
  res.json({ notifications, unread });
});

app.post('/api/admin/notifications/read-all', sameOrigin, requireAdmin, (req, res) => {
  db.prepare('UPDATE admin_notifications SET is_read = 1 WHERE is_read = 0').run();
  res.json({ ok: true });
});

app.post('/api/admin/notifications/:id/read', sameOrigin, requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) throw new HttpError(400, 'error.notificationInvalid');
  db.prepare('UPDATE admin_notifications SET is_read = 1 WHERE id = ?').run(id);
  res.json({ ok: true });
});

app.get('/api/admin/notifications/stream', requireAdmin, (req, res) => {
  res.writeHead(200, {
    'Content-Type': 'text/event-stream; charset=utf-8',
    'Cache-Control': 'no-cache, no-transform',
    Connection: 'keep-alive',
    'X-Accel-Buffering': 'no'
  });
  res.write('event: ready\ndata: {}\n\n');
  adminNotificationClients.add(res);
  const heartbeat = setInterval(() => {
    try { res.write(': keep-alive\n\n'); } catch { adminNotificationClients.delete(res); }
  }, 25000);
  heartbeat.unref();
  res.on('close', () => {
    clearInterval(heartbeat);
    adminNotificationClients.delete(res);
  });
});

app.get('/api/admin/stats', requireAdmin, (req, res) => {
  const stats = db.prepare(`
    SELECT
      (SELECT COUNT(*) FROM products WHERE active = 1) AS products,
      (SELECT COUNT(*) FROM orders) AS orders,
      (SELECT COUNT(*) FROM orders WHERE status = 'pending') AS pendingOrders,
      (SELECT COUNT(*) FROM users WHERE role = 'customer') AS customers,
      (SELECT COALESCE(SUM(total), 0) FROM orders WHERE status != 'cancelled') AS revenue,
      (SELECT COALESCE(SUM(total), 0) FROM orders WHERE status = 'delivered') AS collected,
      (SELECT COUNT(*) FROM products WHERE active = 1 AND stock <= 5) AS lowStock
  `).get();
  const daily = db.prepare(`
    SELECT DATE(created_at) AS date, COUNT(*) AS orders,
      COALESCE(SUM(CASE WHEN status != 'cancelled' THEN total ELSE 0 END), 0) AS revenue
    FROM orders WHERE created_at >= DATE('now', '-6 days') GROUP BY DATE(created_at) ORDER BY date
  `).all();
  const payments = db.prepare(`
    SELECT payment_method AS method, COUNT(*) AS orders,
      COALESCE(SUM(CASE WHEN status != 'cancelled' THEN total ELSE 0 END), 0) AS revenue
    FROM orders GROUP BY payment_method
  `).all();
  res.json({ stats, daily, payments, recentOrders: db.prepare('SELECT * FROM orders ORDER BY id DESC LIMIT 6').all() });
});

app.get('/api/admin/products', requireAdmin, (req, res) => {
  const q = String(req.query.q || '').trim().slice(0, 100);
  const products = q
    ? db.prepare(`${productSelect(true)} WHERE name LIKE ? OR name_bn LIKE ? ORDER BY id DESC`).all(`%${q}%`, `%${q}%`)
    : db.prepare(`${productSelect(true)} ORDER BY id DESC`).all();
  res.json({ products });
});

app.post('/api/admin/products', sameOrigin, requireAdmin, (req, res) => {
  const body = req.body || {};
  const fields = validateProduct(body, false, requestLocale(req));
  if (fields.original_price < fields.price) throw new HttpError(400, 'error.offerPrice');
  const columns = Object.keys(fields);
  const created = db.transaction(() => {
    const result = db.prepare(`INSERT INTO products(${columns.join(', ')}, active, created_at) VALUES (${columns.map(() => '?').join(', ')}, 1, ?)`)
      .run(...Object.values(fields), new Date().toISOString());
    const productId = Number(result.lastInsertRowid);
    const notificationId = insertAdminNotification({
      type: 'product',
      title: 'নতুন পণ্য যোগ হয়েছে',
      body: fields.name_bn,
      titleKey: 'admin.notifications.eventProductAdded',
      bodyKey: 'admin.notifications.eventProductBody',
      bodyParams: { name: { bn: fields.name_bn, en: fields.name } },
      view: 'products',
      entityKey: `product:${productId}`
    });
    return { productId, notificationId };
  })();
  publishAdminNotification(created.notificationId);
  res.status(201).json({ product: db.prepare(`${productSelect(true)} WHERE id = ?`).get(created.productId) });
});

app.put('/api/admin/products/:id', sameOrigin, requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  const current = db.prepare('SELECT * FROM products WHERE id = ?').get(id);
  if (!Number.isInteger(id) || !current) throw new HttpError(404, 'error.productNotFound');
  const fields = validateProduct({ ...(req.body || {}), id }, true, requestLocale(req));
  const price = fields.price ?? current.price;
  const originalPrice = fields.original_price ?? current.original_price;
  if (originalPrice < price) throw new HttpError(400, 'error.offerPrice');
  if (!Object.keys(fields).length) throw new HttpError(400, 'error.changesRequired');
  const notificationId = db.transaction(() => {
    db.prepare(`UPDATE products SET ${Object.keys(fields).map(key => `${key} = ?`).join(', ')} WHERE id = ?`)
      .run(...Object.values(fields), id);
    const productName = fields.name_bn || current.name_bn;
    return insertAdminNotification({
      type: 'product',
      title: 'পণ্য আপডেট হয়েছে',
      body: productName,
      titleKey: 'admin.notifications.eventProductUpdated',
      bodyKey: 'admin.notifications.eventProductBody',
      bodyParams: { name: { bn: productName, en: fields.name || current.name } },
      view: 'products',
      entityKey: `product:${id}`
    });
  })();
  publishAdminNotification(notificationId);
  res.json({ product: db.prepare(`${productSelect(true)} WHERE id = ?`).get(id) });
});

app.delete('/api/admin/products/:id', sameOrigin, requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  const product = db.prepare('SELECT id, name_bn, name, image FROM products WHERE id = ?').get(id);
  if (!product) throw new HttpError(404, 'error.productNotFound');
  const notificationId = db.transaction(() => {
    db.prepare('DELETE FROM products WHERE id = ?').run(id);
    return insertAdminNotification({
      type: 'product',
      title: 'পণ্য ডিলিট হয়েছে',
      body: product.name_bn,
      titleKey: 'admin.notifications.eventProductDeleted',
      bodyKey: 'admin.notifications.eventProductBody',
      bodyParams: { name: { bn: product.name_bn, en: product.name } },
      view: 'products',
      entityKey: `product:${id}`
    });
  })();
  if (product.image.startsWith('/uploads/products/')) {
    const imagePath = path.join(uploadDir, path.basename(product.image));
    if (fs.existsSync(imagePath)) fs.unlinkSync(imagePath);
  }
  publishAdminNotification(notificationId);
  res.json({ ok: true });
});

app.get('/api/admin/orders', requireAdmin, (req, res) => {
  const q = String(req.query.q || '').trim().slice(0, 100);
  const status = String(req.query.status || '');
  const conditions = [];
  const params = {};
  if (q) {
    conditions.push('(order_number LIKE @q OR customer_name LIKE @q OR phone LIKE @q)');
    params.q = `%${q}%`;
  }
  if (status && status !== 'all') {
    conditions.push('status = @status');
    params.status = status;
  }
  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  res.json({ orders: db.prepare(`SELECT * FROM orders ${where} ORDER BY id DESC`).all(params) });
});

app.get('/api/admin/orders/:id', requireAdmin, (req, res) => {
  const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(Number(req.params.id));
  if (!order) throw new HttpError(404, 'error.orderNotFound');
  res.json({ order: orderWithItems(order) });
});

const orderTransitions = {
  pending: ['confirmed', 'cancelled'], confirmed: ['processing', 'cancelled'],
  processing: ['shipped', 'cancelled'], shipped: ['delivered', 'cancelled'],
  delivered: [], cancelled: []
};

app.patch('/api/admin/orders/:id/status', sameOrigin, requireAdmin, (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const status = String((req.body || {}).status || '');
    const updated = db.transaction(() => {
      const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(id);
      if (!order) throw new HttpError(404, 'error.orderNotFound');
      if (!orderTransitions[order.status]?.includes(status)) throw new HttpError(400, 'error.statusTransition');
      if (status === 'cancelled') {
        const restore = db.prepare('UPDATE products SET stock = stock + ? WHERE id = ?');
        for (const item of db.prepare('SELECT product_id, quantity FROM order_items WHERE order_id = ?').all(id)) {
          if (item.product_id) restore.run(item.quantity, item.product_id);
        }
      }
      db.prepare('UPDATE orders SET status = ?, updated_at = ? WHERE id = ?').run(status, new Date().toISOString(), id);
      return db.prepare('SELECT * FROM orders WHERE id = ?').get(id);
    }).immediate();
    res.json({ order: updated });
  } catch (error) {
    next(error);
  }
});

app.get('/api/admin/customers', requireAdmin, (req, res) => {
  const customers = db.prepare(`
    SELECT customer_name AS name, phone, MAX(NULLIF(email, '')) AS email,
      COUNT(*) AS orders, SUM(CASE WHEN status != 'cancelled' THEN total ELSE 0 END) AS spent,
      MAX(created_at) AS lastOrder
    FROM orders GROUP BY phone ORDER BY lastOrder DESC
  `).all();
  const registered = db.prepare(`
    SELECT id, name, email, phone, created_at FROM users WHERE role = 'customer' ORDER BY id DESC
  `).all();
  res.json({ customers, registered });
});

app.get('/api/admin/settings', requireAdmin, (req, res) => res.json({ settings: getSettings() }));
app.put('/api/admin/settings', sameOrigin, requireAdmin, (req, res) => {
  const values = { ...(req.body || {}) };
  for (const key of ['inside_delivery', 'outside_delivery']) {
    if (values[key] === undefined) continue;
    const value = Number(values[key]);
    if (!Number.isInteger(value) || value < 0 || value > 5000) throw new HttpError(400, 'error.deliveryChargeInvalid');
    values[key] = value;
  }
  if (values.free_delivery_threshold !== undefined) {
    const threshold = Number(values.free_delivery_threshold);
    if (String(values.free_delivery_threshold).trim() === '' || !Number.isInteger(threshold) || threshold < 0 || threshold > 10000000) {
      throw new HttpError(400, 'error.freeDeliveryThresholdInvalid');
    }
    values.free_delivery_threshold = threshold;
  }
  for (const key of ['shop_phone', 'whatsapp_number', 'bkash_number', 'nagad_number']) {
    if (values[key] !== undefined) values[key] = normalizePhone(values[key], requestLocale(req));
  }
  if (values.rocket_number !== undefined) {
    const digits = String(values.rocket_number).replace(/\D/g, '');
    if (!/^\d{11,12}$/.test(digits)) throw new HttpError(400, 'error.rocketNumber');
    values.rocket_number = digits;
  }
  if (values.facebook_url && !/^https:\/\/(www\.)?facebook\.com\//.test(values.facebook_url)) {
    throw new HttpError(400, 'error.facebookUrl');
  }
  if (values.announcement !== undefined) {
    values.announcement = cleanText(values.announcement, 'admin.settings.announcement', 3, 180, requestLocale(req));
  }
  if (values.announcement_en !== undefined) values.announcement_en = String(values.announcement_en || '').trim().slice(0, 180);
  res.json({ settings: updateSettings(values) });
});

app.get('/api/admin/content', requireAdmin, (req, res) => res.json({ content: getSiteContent() }));
app.put('/api/admin/content', sameOrigin, requireAdmin, (req, res) => {
  const incoming = req.body?.content;
  if (!incoming || typeof incoming !== 'object' || Array.isArray(incoming)) {
    throw new HttpError(400, 'error.contentRequired');
  }
  const values = {};
  for (const [key, value] of Object.entries(incoming)) {
    if (!Object.hasOwn(DailyMartI18n.defaults, key)) throw new HttpError(400, 'error.contentKeyUnknown');
    if (!value || typeof value !== 'object' || Array.isArray(value)) throw new HttpError(400, 'error.contentValueInvalid');
    const bn = String(value.bn || '').trim();
    const en = String(value.en || '').trim();
    if (bn.length > 12000 || en.length > 12000 || /[\u0000-\u0008\u000B\u000C\u000E-\u001F]/.test(bn + en)) {
      throw new HttpError(400, 'error.contentTextInvalid');
    }
    values[key] = { bn, en };
  }
  if (!Object.keys(values).length) throw new HttpError(400, 'error.contentChangeRequired');
  res.json({ content: updateSiteContent(values) });
});

function supportConversationData(conversation, includeToken = false) {
  if (!conversation) return null;
  return {
    id: conversation.id,
    customerName: conversation.customer_name,
    customerPhone: conversation.customer_phone,
    status: conversation.status,
    lastMessageAt: conversation.last_message_at,
    createdAt: conversation.created_at,
    ...(includeToken ? { token: conversation.public_token } : {})
  };
}

function supportMessages(conversationId) {
  return db.prepare(`
    SELECT id, conversation_id AS conversationId, sender_type AS senderType,
      sender_id AS senderId, body, read_by_admin AS readByAdmin,
      read_by_customer AS readByCustomer, created_at AS createdAt
    FROM support_messages WHERE conversation_id = ? ORDER BY id DESC LIMIT 200
  `).all(conversationId).reverse();
}

function supportUnread(conversationId, senderType, readColumn) {
  return db.prepare(`
    SELECT COUNT(*) AS count FROM support_messages
    WHERE conversation_id = ? AND sender_type = ? AND ${readColumn} = 0
  `).get(conversationId, senderType).count;
}

function validSupportToken(value) {
  return /^[a-f0-9]{64}$/.test(String(value || ''));
}

app.get('/api/admin/support/conversations', requireAdmin, (req, res) => {
  const conversations = db.prepare(`
    SELECT c.*,
      (SELECT body FROM support_messages m WHERE m.conversation_id = c.id ORDER BY m.id DESC LIMIT 1) AS last_message,
      (SELECT COUNT(*) FROM support_messages m WHERE m.conversation_id = c.id
        AND m.sender_type = 'customer' AND m.read_by_admin = 0) AS unread_count
    FROM support_conversations c ORDER BY c.last_message_at DESC, c.id DESC
  `).all();
  const unread = conversations.reduce((sum, conversation) => sum + conversation.unread_count, 0);
  res.json({
    conversations: conversations.map(conversation => ({
      ...supportConversationData(conversation),
      lastMessage: conversation.last_message || '',
      unreadCount: conversation.unread_count
    })),
    unread
  });
});

app.get('/api/admin/support/conversations/:id', requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) throw new HttpError(400, 'error.conversationInvalid');
  const conversation = db.transaction(() => {
    const current = db.prepare('SELECT * FROM support_conversations WHERE id = ?').get(id);
    if (!current) throw new HttpError(404, 'error.conversationNotFound');
    db.prepare("UPDATE support_messages SET read_by_admin = 1 WHERE conversation_id = ? AND sender_type = 'customer' AND read_by_admin = 0").run(id);
    return current;
  })();
  res.json({ conversation: supportConversationData(conversation), messages: supportMessages(id) });
});

app.post('/api/admin/support/conversations/:id/messages', sameOrigin, requireAdmin, rateLimit(60, 10 * 60 * 1000), (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) throw new HttpError(400, 'error.conversationInvalid');
    const body = supportMessageText((req.body || {}).body, requestLocale(req));
    const result = db.transaction(() => {
      const conversation = db.prepare('SELECT * FROM support_conversations WHERE id = ?').get(id);
      if (!conversation) throw new HttpError(404, 'error.conversationNotFound');
      const now = new Date().toISOString();
      const inserted = db.prepare(`
        INSERT INTO support_messages(conversation_id, sender_type, sender_id, body,
          read_by_admin, read_by_customer, created_at)
        VALUES (?, 'admin', ?, ?, 1, 0, ?)
      `).run(id, req.user.id, body, now);
      db.prepare("UPDATE support_conversations SET status = 'open', last_message_at = ? WHERE id = ?").run(now, id);
      return Number(inserted.lastInsertRowid);
    })();
    res.status(201).json({ message: db.prepare(`
      SELECT id, conversation_id AS conversationId, sender_type AS senderType,
        sender_id AS senderId, body, read_by_admin AS readByAdmin,
        read_by_customer AS readByCustomer, created_at AS createdAt
      FROM support_messages WHERE id = ?
    `).get(result) });
  } catch (error) {
    next(error);
  }
});

app.patch('/api/admin/support/conversations/:id', sameOrigin, requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  const status = String((req.body || {}).status || '');
  if (!Number.isInteger(id) || !['open', 'closed'].includes(status)) throw new HttpError(400, 'error.conversationStatus');
  const result = db.prepare('UPDATE support_conversations SET status = ? WHERE id = ?').run(status, id);
  if (!result.changes) throw new HttpError(404, 'error.conversationNotFound');
  res.json({ conversation: supportConversationData(db.prepare('SELECT * FROM support_conversations WHERE id = ?').get(id)) });
});

app.get('/api/support/conversation', (req, res) => {
  const user = getUser(req);
  const token = String(req.get('X-Support-Token') || '');
  const conversation = user
    ? db.prepare('SELECT * FROM support_conversations WHERE user_id = ?').get(user.id)
    : validSupportToken(token)
      ? db.prepare('SELECT * FROM support_conversations WHERE public_token = ?').get(token)
      : null;
  if (conversation && req.query.markRead === '1') {
    db.prepare("UPDATE support_messages SET read_by_customer = 1 WHERE conversation_id = ? AND sender_type = 'admin' AND read_by_customer = 0").run(conversation.id);
  }
  res.json({
    user,
    conversation: supportConversationData(conversation, true),
    messages: conversation ? supportMessages(conversation.id) : [],
    unread: conversation ? supportUnread(conversation.id, 'admin', 'read_by_customer') : 0
  });
});

app.post('/api/support/messages', sameOrigin, rateLimit(20, 15 * 60 * 1000), (req, res, next) => {
  try {
    const user = getUser(req);
    const suppliedToken = String(req.get('X-Support-Token') || '');
    if (!user && !validSupportToken(suppliedToken)) throw new HttpError(400, 'error.supportIdentity');
    const body = supportMessageText((req.body || {}).body, requestLocale(req));
    const locale = requestLocale(req);
    const customerName = user?.name || cleanText((req.body || {}).customerName, 'common.name', 2, 80, locale);
    const customerPhone = user?.phone || normalizePhone((req.body || {}).customerPhone || (req.body || {}).phone, locale);
    const result = db.transaction(() => {
      const existing = user
        ? db.prepare('SELECT * FROM support_conversations WHERE user_id = ?').get(user.id)
        : db.prepare('SELECT * FROM support_conversations WHERE public_token = ?').get(suppliedToken);
      let conversation = existing;
      const now = new Date().toISOString();
      if (!conversation) {
        const publicToken = user ? crypto.randomBytes(32).toString('hex') : suppliedToken;
        const inserted = db.prepare(`
          INSERT INTO support_conversations(public_token, user_id, customer_name, customer_phone,
            status, last_message_at, created_at)
          VALUES (?, ?, ?, ?, 'open', ?, ?)
        `).run(publicToken, user?.id || null, customerName, customerPhone, now, now);
        conversation = db.prepare('SELECT * FROM support_conversations WHERE id = ?').get(inserted.lastInsertRowid);
      }
      const message = db.prepare(`
        INSERT INTO support_messages(conversation_id, sender_type, sender_id, body,
          read_by_admin, read_by_customer, created_at)
        VALUES (?, 'customer', ?, ?, 0, 1, ?)
      `).run(conversation.id, user?.id || null, body, now);
      db.prepare("UPDATE support_conversations SET status = 'open', last_message_at = ? WHERE id = ?").run(now, conversation.id);
      const messagePreview = body.slice(0, 120);
      const notificationId = insertAdminNotification({
        type: 'message',
        title: 'নতুন কাস্টমার মেসেজ',
        body: `${customerName}: ${messagePreview}`,
        titleKey: 'admin.notifications.eventCustomerMessage',
        bodyKey: 'admin.notifications.eventCustomerMessageBody',
        bodyParams: { name: customerName, message: messagePreview },
        view: 'messages',
        entityKey: `conversation:${conversation.id}`
      });
      return {
        messageId: Number(message.lastInsertRowid),
        conversationId: conversation.id,
        token: conversation.public_token,
        notificationId
      };
    }).immediate();
    publishAdminNotification(result.notificationId);
    res.status(201).json({
      conversation: supportConversationData(db.prepare('SELECT * FROM support_conversations WHERE id = ?').get(result.conversationId), true),
      message: db.prepare(`
        SELECT id, conversation_id AS conversationId, sender_type AS senderType,
          sender_id AS senderId, body, read_by_admin AS readByAdmin,
          read_by_customer AS readByCustomer, created_at AS createdAt
        FROM support_messages WHERE id = ?
      `).get(result.messageId)
    });
  } catch (error) {
    next(error);
  }
});

app.get(['/admin', '/admin/'], (req, res) => res.redirect('/admin.html'));
app.use('/api', (req, res) => res.status(404).json({ error: contentText('error.apiNotFound', {}, requestLocale(req)) }));

app.use((req, res, next) => {
  if (req.method !== 'GET' || req.path.startsWith('/api/') || req.path.startsWith('/uploads/') || req.path.startsWith('/images/')) return next();
  if (!req.accepts('html')) return next();
  res.sendFile(path.join(publicDir, 'index.html'));
});

app.use((error, req, res, next) => {
  const locale = requestLocale(req);
  if (error instanceof multer.MulterError) {
    const key = error.code === 'LIMIT_FILE_SIZE' ? 'error.fileTooLarge' : 'error.uploadFailed';
    return res.status(400).json({ error: contentText(key, {}, locale) });
  }
  const status = error.status || 500;
  if (status >= 500) console.error(error);
  const message = error.contentKey
    ? contentText(error.contentKey, error.vars, locale)
    : status >= 500
      ? contentText('error.server', {}, locale)
      : error.message;
  res.status(status).json({ error: message });
});

const port = Number(process.env.PORT || 3000);
function localServerUrls() {
  const urls = [`http://localhost:${port}`];
  for (const addresses of Object.values(os.networkInterfaces())) {
    for (const address of addresses || []) {
      if (address.family === 'IPv4' && !address.internal) urls.push(`http://${address.address}:${port}`);
    }
  }
  return [...new Set(urls)];
}

if (require.main === module) {
  app.listen(port, '0.0.0.0', () => {
    console.log(`Daily Mart is running:\n${localServerUrls().join('\n')}`);
  });
}

module.exports = app;
