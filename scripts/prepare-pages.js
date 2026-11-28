const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const output = path.join(root, '_site');
const apiBase = String(process.env.DAILY_MART_API_BASE || '').trim().replace(/\/+$/, '');

fs.rmSync(output, { recursive: true, force: true });
fs.cpSync(path.join(root, 'public'), output, { recursive: true });

const configPath = path.join(output, 'config.js');
const config = fs.readFileSync(configPath, 'utf8');
fs.writeFileSync(configPath, `window.DAILY_MART_API_BASE = ${JSON.stringify(apiBase)};\n${config}`);
