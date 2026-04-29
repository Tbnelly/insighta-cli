'use strict';

/**
 * src/utils/display.js
 * ---------------------
 * All terminal output formatting lives here.
 */

const Table = require('cli-table3');
const chalk = require('chalk');

const printProfiles = (profiles, meta) => {
  if (profiles.length === 0) {
    console.log(chalk.yellow('\n  No profiles found matching your query.\n'));
    return;
  }

  const table = new Table({
    head: [
      chalk.cyan('Name'),
      chalk.cyan('Gender'),
      chalk.cyan('Age'),
      chalk.cyan('Age Group'),
      chalk.cyan('Country'),
      chalk.cyan('Prob'),
    ],
    colWidths: [24, 10, 6, 12, 22, 7],
    style: { compact: true },
  });

  for (const p of profiles) {
    table.push([
      p.name,
      p.gender === 'male' ? chalk.blue('male') : chalk.magenta('female'),
      String(p.age),
      p.age_group,
      `${p.country_name} (${p.country_id})`,
      String(p.gender_probability),
    ]);
  }

  console.log('\n' + table.toString());

  if (meta) {
    console.log(
      chalk.gray(
        `  Page ${meta.page}/${meta.totalPages} — ` +
        `${meta.limit} of ${meta.total} total records\n`
      )
    );
  }
};

const success = (msg) => console.log(chalk.green('  ✓ ') + msg);
const fail    = (msg) => { console.error(chalk.red('  ✗ ') + msg); process.exit(1); };
const info    = (msg) => console.log(chalk.cyan('  → ') + msg);
const warn    = (msg) => console.log(chalk.yellow('  ⚠ ') + msg);

module.exports = { printProfiles, success, fail, info, warn };
