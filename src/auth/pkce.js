'use strict';

/**
 * src/auth/pkce.js
 * -----------------
 * Generates a cryptographically random session ID that the CLI
 * uses to identify its login attempt.
 *
 * We embed this in the OAuth `state` param as "<sessionId>__cli".
 * The backend reads the state, detects "__cli", and knows to store
 * tokens for polling instead of doing a browser redirect.
 *
 * This is secure because:
 *  - The sessionId is 32 random bytes — unguessable
 *  - Only the CLI that generated it knows it
 *  - The DB record auto-deletes after 10 minutes
 *  - It can only be collected once (findOneAndDelete)
 */

const crypto = require('crypto');

/**
 * Generate a random session ID for a CLI login attempt.
 * @returns {string} — 64-character hex string
 */
const generateSessionId = () => crypto.randomBytes(32).toString('hex');

module.exports = { generateSessionId };
