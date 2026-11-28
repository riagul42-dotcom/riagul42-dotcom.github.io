const path = require('node:path');
const fs = require('node:fs');
const crypto = require('node:crypto');
const Database = require('better-sqlite3');
const catalog = require('../scripts/seed-products');

const dataDir = process.env.DATA_DIR
  ? path.resolve(process.env.DATA_DIR)
  : path.join(__dirname, '..', 'data');
fs.mkdirSync(dataDir, { recursive: true });

const db = new Database(path.join(dataDir, 'glowora.sqlite'));
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');
db.pragma('busy_timeout = 5000');

function migrateUsersTable() {
  const columns = db.prepare('PRAGMA table_info(users)').all();
  const email = columns.find(column => column.name === 'email');
  const hasVerifiedAt = columns.some(column => column.name === 'phone_verified_at');
  if (!email || (email.notnull === 0 && hasVerifiedAt)) return;

  db.pragma('foreign_keys = OFF');
  try {
    db.exec('BEGIN IMMEDIATE');
    db.exec(`
      CREATE TABLE users_new (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        email TEXT UNIQUE COLLATE NOCASE,
        phone TEXT NOT NULL UNIQUE,
        password_hash TEXT NOT NULL,
        role TEXT NOT NULL DEFAULT 'customer' CHECK(role IN ('customer', 'admin')),
        phone_verified_at TEXT,
        created_at TEXT NOT NULL
      )
    `);
    db.exec(`
      INSERT INTO users_new(id, name, email, phone, password_hash, role, phone_verified_at, created_at)
      SELECT id, name, email, phone, password_hash, role, ${hasVerifiedAt ? 'phone_verified_at' : 'NULL'}, created_at FROM users
    `);
    db.exec('DROP TABLE users');
    db.exec('ALTER TABLE users_new RENAME TO users');
    db.exec('COMMIT');
  } catch (error) {
    try { db.exec('ROLLBACK'); } catch {}
    throw error;
  } finally {
    db.pragma('foreign_keys = ON');
  }
}

function initializeDatabase(contentDefaults = {}) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT UNIQUE COLLATE NOCASE,
      phone TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'customer' CHECK(role IN ('customer', 'admin')),
      phone_verified_at TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS sessions (
      token_hash TEXT PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      expires_at INTEGER NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS otp_codes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      phone TEXT NOT NULL,
      purpose TEXT NOT NULL CHECK(purpose IN ('registration', 'password_reset')),
      code_hash TEXT NOT NULL,
      expires_at INTEGER NOT NULL,
      attempts INTEGER NOT NULL DEFAULT 0 CHECK(attempts >= 0),
      consumed_at TEXT,
      created_at TEXT NOT NULL,
      last_sent_at INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name_bn TEXT NOT NULL,
      name TEXT NOT NULL,
      category TEXT NOT NULL,
      category_bn TEXT NOT NULL,
      price INTEGER NOT NULL CHECK(price >= 0),
      original_price INTEGER NOT NULL CHECK(original_price >= price),
      description TEXT NOT NULL,
      description_en TEXT NOT NULL DEFAULT '',
      image TEXT NOT NULL,
      badge TEXT NOT NULL DEFAULT '',
      badge_en TEXT NOT NULL DEFAULT '',
      rating REAL NOT NULL DEFAULT 4.5,
      reviews INTEGER NOT NULL DEFAULT 0,
      stock INTEGER NOT NULL DEFAULT 0 CHECK(stock >= 0),
      featured INTEGER NOT NULL DEFAULT 0,
      active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_number TEXT NOT NULL UNIQUE,
      user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
      customer_name TEXT NOT NULL,
      phone TEXT NOT NULL,
      email TEXT NOT NULL DEFAULT '',
      address TEXT NOT NULL,
      area TEXT NOT NULL CHECK(area IN ('inside', 'outside')),
      delivery_charge INTEGER NOT NULL,
      subtotal INTEGER NOT NULL,
      discount INTEGER NOT NULL DEFAULT 0,
      total INTEGER NOT NULL,
      payment_method TEXT NOT NULL CHECK(payment_method IN ('cod', 'bkash', 'nagad', 'rocket')),
      payment_number TEXT NOT NULL DEFAULT '',
      transaction_id TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled')),
      note TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS order_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
      product_id INTEGER REFERENCES products(id) ON DELETE SET NULL,
      product_name TEXT NOT NULL,
      product_image TEXT NOT NULL,
      price INTEGER NOT NULL,
      quantity INTEGER NOT NULL CHECK(quantity > 0)
    );

    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS site_content (
      key TEXT PRIMARY KEY,
      value_bn TEXT NOT NULL DEFAULT '',
      value_en TEXT NOT NULL DEFAULT '',
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS admin_notifications (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      type TEXT NOT NULL,
      title TEXT NOT NULL,
      body TEXT NOT NULL,
      title_key TEXT,
      body_key TEXT,
      body_params TEXT,
      view TEXT NOT NULL DEFAULT 'notifications',
      entity_key TEXT,
      is_read INTEGER NOT NULL DEFAULT 0 CHECK(is_read IN (0, 1)),
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS support_conversations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      public_token TEXT NOT NULL UNIQUE,
      user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
      customer_name TEXT NOT NULL,
      customer_phone TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'open' CHECK(status IN ('open', 'closed')),
      last_message_at TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS support_messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      conversation_id INTEGER NOT NULL REFERENCES support_conversations(id) ON DELETE CASCADE,
      sender_type TEXT NOT NULL CHECK(sender_type IN ('customer', 'admin')),
      sender_id INTEGER,
      body TEXT NOT NULL,
      read_by_admin INTEGER NOT NULL DEFAULT 0 CHECK(read_by_admin IN (0, 1)),
      read_by_customer INTEGER NOT NULL DEFAULT 1 CHECK(read_by_customer IN (0, 1)),
      created_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_products_category ON products(category, active);
    CREATE INDEX IF NOT EXISTS idx_products_name ON products(name, name_bn);
    CREATE INDEX IF NOT EXISTS idx_orders_phone ON orders(phone);
    CREATE INDEX IF NOT EXISTS idx_orders_user ON orders(user_id);
    CREATE INDEX IF NOT EXISTS idx_order_items_order ON order_items(order_id);
    CREATE INDEX IF NOT EXISTS idx_sessions_expiry ON sessions(expires_at);
    CREATE INDEX IF NOT EXISTS idx_otp_phone_purpose ON otp_codes(phone, purpose, created_at);
    CREATE INDEX IF NOT EXISTS idx_admin_notifications_unread ON admin_notifications(is_read, id DESC);
    CREATE INDEX IF NOT EXISTS idx_admin_notifications_created ON admin_notifications(id DESC);
    CREATE INDEX IF NOT EXISTS idx_support_conversations_user ON support_conversations(user_id);
    CREATE UNIQUE INDEX IF NOT EXISTS idx_support_conversations_user_unique ON support_conversations(user_id) WHERE user_id IS NOT NULL;
    CREATE INDEX IF NOT EXISTS idx_support_conversations_recent ON support_conversations(last_message_at DESC);
    CREATE INDEX IF NOT EXISTS idx_support_messages_conversation ON support_messages(conversation_id, id);
    CREATE INDEX IF NOT EXISTS idx_support_messages_admin_unread ON support_messages(conversation_id, read_by_admin);
    CREATE INDEX IF NOT EXISTS idx_support_messages_customer_unread ON support_messages(conversation_id, read_by_customer);
  `);

  const otpTable = db.prepare("SELECT sql FROM sqlite_master WHERE type = 'table' AND name = 'otp_codes'").get();
  if (otpTable && !otpTable.sql.includes("'password_reset'")) {
    db.transaction(() => {
      db.exec(`
        ALTER TABLE otp_codes RENAME TO otp_codes_legacy;
        CREATE TABLE otp_codes (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          phone TEXT NOT NULL,
          purpose TEXT NOT NULL CHECK(purpose IN ('registration', 'password_reset')),
          code_hash TEXT NOT NULL,
          expires_at INTEGER NOT NULL,
          attempts INTEGER NOT NULL DEFAULT 0 CHECK(attempts >= 0),
          consumed_at TEXT,
          created_at TEXT NOT NULL,
          last_sent_at INTEGER NOT NULL
        );
        INSERT INTO otp_codes(id, phone, purpose, code_hash, expires_at, attempts, consumed_at, created_at, last_sent_at)
        SELECT id, phone, purpose, code_hash, expires_at, attempts, consumed_at, created_at, last_sent_at FROM otp_codes_legacy;
        DROP TABLE otp_codes_legacy;
      `);
    })();
    db.exec('CREATE INDEX IF NOT EXISTS idx_otp_phone_purpose ON otp_codes(phone, purpose, created_at)');
  }

  migrateUsersTable();

  const notificationColumns = db.prepare('PRAGMA table_info(admin_notifications)').all();
  for (const column of ['title_key', 'body_key', 'body_params']) {
    if (!notificationColumns.some(existing => existing.name === column)) {
      db.exec(`ALTER TABLE admin_notifications ADD COLUMN ${column} TEXT`);
    }
  }

  const productColumns = db.prepare('PRAGMA table_info(products)').all();
  if (!productColumns.some(column => column.name === 'description_en')) {
    db.exec("ALTER TABLE products ADD COLUMN description_en TEXT NOT NULL DEFAULT ''");
  }
  if (!productColumns.some(column => column.name === 'badge_en')) {
    db.exec("ALTER TABLE products ADD COLUMN badge_en TEXT NOT NULL DEFAULT ''");
  }

  const defaults = {
    shop_phone: '01706277348',
    facebook_url: '',
    whatsapp_number: '01706277348',
    inside_delivery: '70',
    outside_delivery: '130',
    free_delivery_threshold: '1500',
    bkash_number: '01706277348',
    nagad_number: '01706277348',
    rocket_number: '01706277348',
    announcement: 'যেকোনো পণ্যে ৪০–৬০ মিনিটের ভিতরে ডেলিভারি',
    announcement_en: 'Delivery within 40–60 minutes on every product'
  };

  const insertSetting = db.prepare('INSERT OR IGNORE INTO settings(key, value) VALUES (?, ?)');
  for (const [key, value] of Object.entries(defaults)) insertSetting.run(key, value);
  db.prepare("UPDATE settings SET value = ? WHERE key = 'announcement' AND value = ?")
    .run(defaults.announcement, 'ঢাকার ভিতরে ৳৭০ | ৳১৫০০+ অর্ডারে ফ্রি ডেলিভারি');

  const insertContent = db.prepare(`
    INSERT OR IGNORE INTO site_content(key, value_bn, value_en, updated_at)
    VALUES (?, ?, ?, ?)
  `);
  const now = new Date().toISOString();
  for (const [key, value] of Object.entries(contentDefaults)) {
    if (!value || typeof value.bn !== 'string' || typeof value.en !== 'string') continue;
    insertContent.run(key, value.bn, value.en, now);
  }

  const legacyContentDefaults = [
    {
      key: 'product.deliveryTabDescription',
      legacyBn: 'যেকোনো পণ্য ৪০–৬০ মিনিটের ভিতরে ডেলিভারি দেওয়া হয়। ৳১৫০০+ অর্ডারে ঢাকার ভিতরে ফ্রি ডেলিভারি রয়েছে।',
      legacyEn: 'Every product is delivered within 40–60 minutes. Delivery is free inside Dhaka on orders of BDT 1,500 or more.',
      defaultBn: 'যেকোনো পণ্য ৪০–৬০ মিনিটের ভিতরে ডেলিভারি দেওয়া হয়। {threshold}+ অর্ডারে ঢাকার ভিতরে ফ্রি ডেলিভারি রয়েছে।',
      defaultEn: 'Every product is delivered within 40–60 minutes. Delivery is free inside Dhaka on orders of {threshold} or more.'
    },
    {
      key: 'policy.privacyContactBody',
      legacyBn: 'গোপনীয়তা সম্পর্কে প্রশ্নের জন্য ০১৭০৬-২৭৭৩৪৮ নম্বরে যোগাযোগ করুন।',
      legacyEn: 'For privacy questions, contact 01706-277348.',
      defaultBn: 'গোপনীয়তা সম্পর্কে প্রশ্নের জন্য {phone} নম্বরে যোগাযোগ করুন।',
      defaultEn: 'For privacy questions, contact {phone}.'
    },
    {
      key: 'policy.returnProcessBody',
      legacyBn: 'অর্ডার নম্বর, পণ্যের ছবি ও সমস্যার বিবরণসহ ০১৭০৬-২৭৭৩৪৮ নম্বরে WhatsApp-এ যোগাযোগ করুন। যাচাইয়ের পর কুরিয়ার পিকআপের নির্দেশনা দেওয়া হবে।',
      legacyEn: 'Contact us on WhatsApp at 01706-277348 with the order number, product photos and a description of the problem. Courier pickup instructions will be provided after verification.',
      defaultBn: 'অর্ডার নম্বর, পণ্যের ছবি ও সমস্যার বিবরণসহ {phone} নম্বরে WhatsApp-এ যোগাযোগ করুন। যাচাইয়ের পর কুরিয়ার পিকআপের নির্দেশনা দেওয়া হবে।',
      defaultEn: 'Contact us on WhatsApp at {phone} with the order number, product photos and a description of the problem. Courier pickup instructions will be provided after verification.'
    },
    {
      key: 'admin.settings.freeThreshold',
      legacyBn: 'ঢাকার ভিতরে ৳১৫০০+ অর্ডারে ডেলিভারি চার্জ স্বয়ংক্রিয়ভাবে ৳০ হয়।',
      legacyEn: 'Delivery is automatically free inside Dhaka for orders of BDT 1,500 or more.',
      defaultBn: 'ঢাকার ভিতরে {threshold}+ অর্ডারে ডেলিভারি চার্জ স্বয়ংক্রিয়ভাবে ৳০ হয়।',
      defaultEn: 'Delivery is automatically free inside Dhaka for orders of {threshold} or more.'
    }
  ];
  const updateBn = db.prepare('UPDATE site_content SET value_bn = ?, updated_at = ? WHERE key = ? AND value_bn = ?');
  const updateEn = db.prepare('UPDATE site_content SET value_en = ?, updated_at = ? WHERE key = ? AND value_en = ?');
  db.transaction(() => {
    for (const entry of legacyContentDefaults) {
      const seeded = contentDefaults[entry.key];
      const valueBn = typeof seeded?.bn === 'string' ? seeded.bn : entry.defaultBn;
      const valueEn = typeof seeded?.en === 'string' ? seeded.en : entry.defaultEn;
      updateBn.run(valueBn, now, entry.key, entry.legacyBn);
      updateEn.run(valueEn, now, entry.key, entry.legacyEn);
    }
  })();

  const announcementContent = db.prepare("SELECT value_bn FROM site_content WHERE key = 'announcement.text'").get();
  const announcementSetting = db.prepare("SELECT value FROM settings WHERE key = 'announcement'").get();
  if (announcementContent && announcementSetting && announcementContent.value_bn === 'যেকোনো পণ্যে ৪০–৬০ মিনিটের ভিতরে ডেলিভারি') {
    db.prepare("UPDATE site_content SET value_bn = ?, updated_at = ? WHERE key = 'announcement.text'")
      .run(announcementSetting.value, now);
  }
  db.prepare(`
    UPDATE products
    SET name = REPLACE(name, 'Glowora Signature Perfume', 'Daily Mart Signature Perfume'),
        name_bn = REPLACE(name_bn, 'গ্লোওরা সিগনেচার পারফিউম', 'ডেইলি মার্ট সিগনেচার পারফিউম'),
        description = REPLACE(description, 'গ্লোওরার সুন্দর উপহার', 'ডেইলি মার্টের সুন্দর উপহার')
    WHERE name LIKE 'Glowora Signature Perfume%' OR name_bn LIKE 'গ্লোওরা সিগনেচার পারফিউম%'
      OR description LIKE '%গ্লোওরার সুন্দর উপহার%'
  `).run();

  const catalogVersion = Number(db.prepare("SELECT value FROM settings WHERE key = 'catalog_version'").get()?.value || 1);
  const count = db.prepare('SELECT COUNT(*) AS count FROM products').get().count;
  if (count === 0 || catalogVersion < 2) {
    const insertProduct = db.prepare(`
      INSERT OR IGNORE INTO products(id, name_bn, name, category, category_bn, price, original_price,
        description, image, badge, rating, reviews, stock, featured, active, created_at)
      VALUES (@id, @nameBn, @name, @category, @categoryBn, @price, @originalPrice,
        @description, @image, @badge, @rating, @reviews, @stock, @featured, 1, @createdAt)
    `);
    const seed = db.transaction(() => {
      catalog.forEach((product, index) => {
        if (count > 0 && product.id <= 150) return;
        insertProduct.run({
          ...product,
          featured: (product.id - 1) % 11 === 0 ? 1 : 0,
          createdAt: new Date().toISOString()
        });
      });
    });
    seed();
    db.prepare(`
      INSERT INTO settings(key, value) VALUES ('catalog_version', '3')
      ON CONFLICT(key) DO UPDATE SET value = excluded.value
    `).run();
  }

  if (catalogVersion < 3) {
    const insertElectronics = db.prepare(`
      INSERT OR IGNORE INTO products(id, name_bn, name, category, category_bn, price, original_price,
        description, image, badge, rating, reviews, stock, featured, active, created_at)
      VALUES (@id, @nameBn, @name, @category, @categoryBn, @price, @originalPrice,
        @description, @image, @badge, @rating, @reviews, @stock, @featured, 1, @createdAt)
    `);
    const seedElectronics = db.transaction(() => {
      catalog.filter(product => product.category === 'electronics').forEach(product => {
        insertElectronics.run({
          ...product,
          featured: (product.id - 1) % 11 === 0 ? 1 : 0,
          createdAt: new Date().toISOString()
        });
      });
    });
    seedElectronics();
    db.prepare(`
      INSERT INTO settings(key, value) VALUES ('catalog_version', '3')
      ON CONFLICT(key) DO UPDATE SET value = excluded.value
    `).run();
  }

  const adminEmail = (process.env.ADMIN_EMAIL || 'admin@dailymart.com').toLowerCase();
  if (process.env.NODE_ENV === 'production' && !process.env.ADMIN_PASSWORD) {
    throw new Error('ADMIN_PASSWORD is required in production.');
  }
  const adminPassword = process.env.ADMIN_PASSWORD || 'DailyMart@2026';
  const legacyAdminEmail = 'admin@glowora.com';
  const legacyAdmin = !process.env.ADMIN_EMAIL
    ? db.prepare("SELECT * FROM users WHERE email = ? AND role = 'admin'").get(legacyAdminEmail)
    : null;
  if (legacyAdmin) {
    const targetAdmin = db.prepare('SELECT id FROM users WHERE email = ?').get(adminEmail);
    if (!targetAdmin) {
      db.prepare('UPDATE users SET email = ?, name = ? WHERE id = ?')
        .run(adminEmail, 'Daily Mart Admin', legacyAdmin.id);
    } else {
      db.prepare('UPDATE users SET name = ? WHERE id = ?').run('Daily Mart Admin', legacyAdmin.id);
    }
  }

  let existingAdmin = db.prepare('SELECT * FROM users WHERE email = ?').get(adminEmail);
  if (!existingAdmin) {
    const result = db.prepare(`
      INSERT INTO users(name, email, phone, password_hash, role, created_at)
      VALUES (?, ?, ?, ?, 'admin', ?)
    `).run('Daily Mart Admin', adminEmail, '01700000000', hashPassword(adminPassword), new Date().toISOString());
    existingAdmin = db.prepare('SELECT * FROM users WHERE id = ?').get(result.lastInsertRowid);
  } else {
    if (existingAdmin.name === 'Glowora Admin') {
      db.prepare('UPDATE users SET name = ? WHERE id = ?').run('Daily Mart Admin', existingAdmin.id);
    }
    if (process.env.ADMIN_PASSWORD || verifyPassword('Glowora@2026', existingAdmin.password_hash)) {
      db.prepare('UPDATE users SET password_hash = ? WHERE id = ?')
        .run(hashPassword(adminPassword), existingAdmin.id);
    }
  }

  db.prepare('DELETE FROM sessions WHERE expires_at < ?').run(Date.now());
  db.prepare('DELETE FROM otp_codes WHERE expires_at < ? OR (consumed_at IS NOT NULL AND consumed_at < ?)')
    .run(Date.now(), new Date(Date.now() - 60 * 60 * 1000).toISOString());
}

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

function verifyPassword(password, stored) {
  const [salt, key] = stored.split(':');
  if (!salt || !key) return false;
  const hash = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(key, 'hex');
  return hash.length === expected.length && crypto.timingSafeEqual(hash, expected);
}

function getSettings() {
  return Object.fromEntries(db.prepare('SELECT key, value FROM settings').all().map(row => [row.key, row.value]));
}

function getSiteContent() {
  return Object.fromEntries(db.prepare('SELECT key, value_bn, value_en FROM site_content').all().map(row => [row.key, {
    bn: row.value_bn,
    en: row.value_en
  }]));
}

function updateSiteContent(values) {
  const statement = db.prepare(`
    INSERT INTO site_content(key, value_bn, value_en, updated_at)
    VALUES (?, ?, ?, ?)
    ON CONFLICT(key) DO UPDATE SET value_bn = excluded.value_bn,
      value_en = excluded.value_en, updated_at = excluded.updated_at
  `);
  const update = db.transaction(() => {
    for (const [key, value] of Object.entries(values)) {
      if (!value || typeof value.bn !== 'string' || typeof value.en !== 'string') continue;
      statement.run(key, value.bn, value.en, new Date().toISOString());
    }
    if (values['announcement.text']) {
      db.prepare("UPDATE settings SET value = ? WHERE key = 'announcement'").run(values['announcement.text'].bn);
      db.prepare("UPDATE settings SET value = ? WHERE key = 'announcement_en'").run(values['announcement.text'].en);
    }
  });
  update();
  return getSiteContent();
}

function updateSettings(values) {
  const allowed = new Set([
    'shop_phone', 'facebook_url', 'whatsapp_number', 'inside_delivery', 'outside_delivery',
    'free_delivery_threshold', 'bkash_number', 'nagad_number', 'rocket_number', 'announcement', 'announcement_en'
  ]);
  const statement = db.prepare('UPDATE settings SET value = ? WHERE key = ?');
  const update = db.transaction(() => {
    for (const [key, value] of Object.entries(values)) {
      if (allowed.has(key)) statement.run(String(value), key);
    }
  });
  update();
  if (Object.hasOwn(values, 'announcement')) {
    db.prepare("UPDATE site_content SET value_bn = ?, updated_at = ? WHERE key = 'announcement.text'")
      .run(String(values.announcement), new Date().toISOString());
  }
  if (Object.hasOwn(values, 'announcement_en')) {
    db.prepare("UPDATE site_content SET value_en = ?, updated_at = ? WHERE key = 'announcement.text'")
      .run(String(values.announcement_en), new Date().toISOString());
  }
  return getSettings();
}

module.exports = {
  db, initializeDatabase, hashPassword, verifyPassword, getSettings, updateSettings,
  getSiteContent, updateSiteContent
};
