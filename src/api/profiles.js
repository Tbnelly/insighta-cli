'use strict';

/**
 * src/api/profiles.js
 * --------------------
 * Thin wrappers around backend profile endpoints.
 */

const client = require('./client');

const getProfiles = async (params = {}) => {
  const { data } = await client.get('/api/v1/profiles', { params });
  return data;
};

const searchProfiles = async (q, params = {}) => {
  const { data } = await client.get('/api/v1/profiles/search', {
    params: { q, ...params },
  });
  return data;
};

const exportProfiles = async (params = {}) => {
  const response = await client.get('/api/v1/export/profiles', {
    params,
    responseType: 'text',
  });
  return {
    csv:    response.data,
    count:  response.headers['x-export-count'],
    capped: response.headers['x-export-capped'] === 'true',
  };
};

module.exports = { getProfiles, searchProfiles, exportProfiles };
