'use strict';

/**
 * src/utils/config.js
 * --------------------
 * Manages credentials stored at ~/.insighta/credentials.json
 *
 * File structure:
 * {
 *   "accessToken":  "eyJ...",
 *   "refreshToken": "abc123...",
 *   "user": { "id": "...", "username": "Tbnelly", "role": "analyst" },
 *   "savedAt": "2025-04-22T10:00:00.000Z"
 * }
 */

const fs   = require('fs');
const path = require('path');
const os   = require('os');

const CONFIG_DIR  = path.join(os.homedir(), '.insighta');
const CONFIG_FILE = path.join(CONFIG_DIR, 'credentials.json');

const saveCredentials = (data) => {
  if (!fs.existsSync(CONFIG_DIR)) {
    fs.mkdirSync(CONFIG_DIR, { recursive: true, mode: 0o700 });
  }
  const payload = { ...data, savedAt: new Date().toISOString() };
  fs.writeFileSync(CONFIG_FILE, JSON.stringify(payload, null, 2), { mode: 0o600 });
};

const loadCredentials = () => {
  if (!fs.existsSync(CONFIG_FILE)) return null;
  try {
    return JSON.parse(fs.readFileSync(CONFIG_FILE, 'utf8'));
  } catch {
    return null;
  }
};

const clearCredentials = () => {
  if (fs.existsSync(CONFIG_FILE)) fs.unlinkSync(CONFIG_FILE);
};

const isLoggedIn = () => {
  const creds = loadCredentials();
  return !!(creds && creds.accessToken);
};

const updateTokens = ({ accessToken, refreshToken }) => {
  const existing = loadCredentials() || {};
  saveCredentials({ ...existing, accessToken, refreshToken });
};

module.exports = {
  CONFIG_FILE,
  saveCredentials,
  loadCredentials,
  clearCredentials,
  isLoggedIn,
  updateTokens,
};
