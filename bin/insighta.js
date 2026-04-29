#!/usr/bin/env node
'use strict';

/**
 * bin/insighta.js
 * ----------------
 * Main entry point for the Insighta CLI.
 *
 * Commands:
 *   insighta login
 *   insighta logout
 *   insighta whoami
 *   insighta profiles [options]
 *   insighta export [options]
 */

require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });

const { Command } = require('commander');
const chalk       = require('chalk');
const program     = new Command();

program
  .name('insighta')
  .description('Insighta Labs — Profile Query Engine CLI')
  .version('1.0.0');

// ── login ────────────────────────────────────────────────────────────────────
program
  .command('login')
  .description('Log in via GitHub OAuth (opens your browser)')
  .action(require('../src/commands/login'));

// ── logout ───────────────────────────────────────────────────────────────────
program
  .command('logout')
  .description('Log out and revoke your session')
  .action(require('../src/commands/logout'));

// ── whoami ───────────────────────────────────────────────────────────────────
program
  .command('whoami')
  .description('Show the currently logged-in user')
  .action(() => {
    const { loadCredentials, isLoggedIn } = require('../src/utils/config');
    if (!isLoggedIn()) {
      console.log(chalk.yellow('\n  Not logged in. Run: insighta login\n'));
      return;
    }
    const { user, savedAt } = loadCredentials();
    console.log();
    console.log(`  ${chalk.bold('Username:')}  ${user.username}`);
    console.log(`  ${chalk.bold('Role:')}      ${user.role}`);
    console.log(`  ${chalk.bold('Logged in:')} ${new Date(savedAt).toLocaleString()}`);
    console.log();
  });

// ── profiles ─────────────────────────────────────────────────────────────────
program
  .command('profiles')
  .description('Query and list profiles')
  .option('-g, --gender <gender>',     'Filter by gender (male/female)')
  .option('-c, --country <code>',      'Filter by country code (e.g. NG, ZA, KE)')
  .option('-a, --age-group <group>',   'Filter by age group (child/teenager/adult/senior)')
  .option('--min-age <number>',        'Minimum age')
  .option('--max-age <number>',        'Maximum age')
  .option('-s, --sort-by <field>',     'Sort field (age, gender_probability, created_at)')
  .option('-o, --order <dir>',         'Sort direction (asc/desc)')
  .option('-p, --page <number>',       'Page number', '1')
  .option('-l, --limit <number>',      'Results per page (max 50)', '10')
  .option('--search <query>',          'Natural language search query')
  .action(require('../src/commands/profiles'));

// ── export ───────────────────────────────────────────────────────────────────
program
  .command('export')
  .description('Export profiles to a CSV file')
  .option('-g, --gender <gender>',     'Filter by gender')
  .option('-c, --country <code>',      'Filter by country code')
  .option('-a, --age-group <group>',   'Filter by age group')
  .option('--min-age <number>',        'Minimum age')
  .option('--max-age <number>',        'Maximum age')
  .option('-s, --sort-by <field>',     'Sort field')
  .option('-o, --order <dir>',         'Sort direction (asc/desc)')
  .option('--output <filepath>',       'Output file path (default: insighta-export-YYYY-MM-DD.csv)')
  .action(require('../src/commands/export'));

// ── parse ────────────────────────────────────────────────────────────────────
program.parse(process.argv);

if (!process.argv.slice(2).length) {
  program.outputHelp();
}
