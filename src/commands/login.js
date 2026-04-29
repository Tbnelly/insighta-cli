'use strict';

/**
 * src/commands/login.js
 * ----------------------
 * GitHub OAuth login using the SAME backend callback URL as the web.
 * No local server needed. No extra callback URL in GitHub settings.
 *
 * Flow:
 *  1. Generate a random sessionId
 *  2. Build GitHub URL with state="<sessionId>__cli"
 *  3. Open it in the user's browser
 *  4. Poll GET /api/v1/auth/cli-token?session=<sessionId> every 2s
 *  5. When backend returns tokens (202 → 200), save to credentials
 */

const axios  = require('axios');
const open   = require('open');
const chalk  = require('chalk');
const { generateSessionId }           = require('../auth/pkce');
const { saveCredentials, isLoggedIn, loadCredentials } = require('../utils/config');
const { success, fail, info }         = require('../utils/display');

const BASE_URL       = process.env.INSIGHTA_API_URL || 'http://localhost:5000';
const GITHUB_CLIENT_ID = process.env.GITHUB_CLIENT_ID;
const POLL_INTERVAL  = 2000;  // 2 seconds between polls
const POLL_TIMEOUT   = 5 * 60 * 1000; // give up after 5 minutes

const loginCommand = async () => {
  if (isLoggedIn()) {
    const creds = loadCredentials();
    info(`Already logged in as ${chalk.bold(creds.user?.username)}.`);
    info('Run ' + chalk.yellow('insighta logout') + ' first to switch accounts.');
    return;
  }

  if (!GITHUB_CLIENT_ID) {
    fail(
      'GITHUB_CLIENT_ID is not set.\n' +
      '  Add it to your .env file:\n' +
      '  GITHUB_CLIENT_ID=your_github_client_id'
    );
  }

  console.log(chalk.bold('\n  Insighta Labs — Login\n'));

  // Step 1: Generate sessionId — only this CLI instance knows it
  const sessionId = generateSessionId();

  // Step 2: Build GitHub URL
  // state = "<sessionId>__cli" so the backend knows this is a CLI login
  const params = new URLSearchParams({
    client_id:    GITHUB_CLIENT_ID,
    redirect_uri: `${BASE_URL}/api/v1/auth/github/callback`,
    scope:        'read:user user:email',
    state:        `${sessionId}__cli`,
  });

  const githubUrl = `https://github.com/login/oauth/authorize?${params}`;

  // Step 3: Open browser
  info('Opening GitHub in your browser...');
  info(`If the browser doesn't open, visit:\n\n  ${chalk.underline(githubUrl)}\n`);

  try {
    await open(githubUrl);
  } catch {
    // open() can fail silently on some systems — user has the URL above
  }

  info('Waiting for you to approve on GitHub...\n');

  // Step 4: Poll the backend until tokens are ready
  const tokens = await pollForTokens(sessionId);

  // Step 5: Save credentials
  saveCredentials({
    accessToken:  tokens.accessToken,
    refreshToken: tokens.refreshToken,
    user:         tokens.user,
  });

  console.log();
  success(`Logged in as ${chalk.bold(tokens.user.username)}`);
  success(`Role:         ${chalk.bold(tokens.user.role)}`);
  console.log(chalk.gray('\n  Credentials saved to ~/.insighta/credentials.json\n'));
};

/**
 * Poll GET /api/v1/auth/cli-token?session=<sessionId>
 * until the backend returns 200 with tokens.
 * Returns the token payload or throws on timeout.
 */
const pollForTokens = (sessionId) => {
  return new Promise((resolve, reject) => {
    const started = Date.now();

    const poll = async () => {
      // Timeout check
      if (Date.now() - started > POLL_TIMEOUT) {
        return reject(new Error('Login timed out after 5 minutes. Please try again.'));
      }

      try {
        const { data, status } = await axios.get(
          `${BASE_URL}/api/v1/auth/cli-token`,
          { params: { session: sessionId }, validateStatus: (s) => s < 500 }
        );

        if (status === 200 && data.status === 'success') {
          // Tokens are ready
          return resolve(data);
        }

        // 202 = still waiting — poll again after interval
        setTimeout(poll, POLL_INTERVAL);

      } catch (err) {
        reject(new Error(`Polling failed: ${err.message}`));
      }
    };

    // Start first poll immediately
    poll();
  });
};

module.exports = loginCommand;
