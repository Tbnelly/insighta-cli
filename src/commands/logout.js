'use strict';

/**
 * src/commands/logout.js
 * -----------------------
 * Clears local credentials and revokes tokens on the backend.
 */

const chalk  = require('chalk');
const client = require('../api/client');
const { clearCredentials, isLoggedIn, loadCredentials } = require('../utils/config');
const { success, info } = require('../utils/display');

const logoutCommand = async () => {
  if (!isLoggedIn()) {
    info('You are not logged in.');
    return;
  }

  const creds = loadCredentials();

  try {
    await client.post('/api/v1/auth/logout');
  } catch {
    // Even if backend call fails, still clear local credentials
  }

  clearCredentials();

  success(`Logged out ${chalk.bold(creds.user?.username || 'user')} successfully.`);
  console.log(chalk.gray('  Credentials removed from ~/.insighta/credentials.json\n'));
};

module.exports = logoutCommand;
