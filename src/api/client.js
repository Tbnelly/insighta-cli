'use strict';

/**
 * src/api/client.js
 * ------------------
 * Pre-configured axios instance that:
 *  1. Attaches the saved access token to every request
 *  2. Auto-refreshes the token on 401 TOKEN_EXPIRED and retries
 *  3. Converts errors to clean readable messages
 */

const axios = require('axios');
const { loadCredentials, updateTokens, clearCredentials } = require('../utils/config');

const BASE_URL = process.env.INSIGHTA_API_URL || 'http://localhost:5000';

const client = axios.create({
  baseURL: BASE_URL,
  timeout: 15000,
});

// Attach token to every outgoing request
client.interceptors.request.use((config) => {
  const creds = loadCredentials();
  if (creds?.accessToken) {
    config.headers['Authorization'] = `Bearer ${creds.accessToken}`;
  }
  return config;
});

// Auto-refresh on TOKEN_EXPIRED, clean up all other errors
let isRefreshing = false;

client.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config;

    if (
      error.response?.status === 401 &&
      error.response?.data?.code === 'TOKEN_EXPIRED' &&
      !original._retried &&
      !isRefreshing
    ) {
      original._retried = true;
      isRefreshing = true;

      try {
        const creds = loadCredentials();
        if (!creds?.refreshToken) throw new Error('No refresh token');

        const { data } = await axios.post(`${BASE_URL}/api/v1/auth/refresh`, {
          refreshToken: creds.refreshToken,
        });

        updateTokens({ accessToken: data.accessToken, refreshToken: data.refreshToken });
        original.headers['Authorization'] = `Bearer ${data.accessToken}`;
        isRefreshing = false;
        return client(original);

      } catch {
        isRefreshing = false;
        clearCredentials();
        throw new Error('Your session has expired. Please run: insighta login');
      }
    }

    const message =
      error.response?.data?.message || error.message || 'An unexpected error occurred';
    throw new Error(message);
  }
);

module.exports = client;
