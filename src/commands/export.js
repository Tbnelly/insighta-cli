'use strict';

/**
 * src/commands/export.js
 * -----------------------
 * Export profiles to a CSV file on disk.
 *
 * Examples:
 *   insighta export
 *   insighta export --gender female --output females.csv
 *   insighta export --country NG --age-group adult
 */

const fs    = require('fs');
const path  = require('path');
const chalk = require('chalk');
const { exportProfiles }      = require('../api/profiles');
const { success, fail, info, warn } = require('../utils/display');
const { isLoggedIn }          = require('../utils/config');

const exportCommand = async (options) => {
  if (!isLoggedIn()) {
    fail('Not logged in. Run: insighta login');
  }

  const params = {};
  if (options.gender)   params.gender     = options.gender;
  if (options.country)  params.country_id = options.country;
  if (options.ageGroup) params.age_group  = options.ageGroup;
  if (options.minAge)   params.min_age    = options.minAge;
  if (options.maxAge)   params.max_age    = options.maxAge;
  if (options.sortBy)   params.sort_by    = options.sortBy;
  if (options.order)    params.order      = options.order;

  const defaultName = `insighta-export-${new Date().toISOString().slice(0, 10)}.csv`;
  const outputPath  = path.resolve(options.output || defaultName);

  info(`Exporting to ${chalk.bold(outputPath)}...`);

  try {
    const { csv, count, capped } = await exportProfiles(params);

    fs.writeFileSync(outputPath, csv, 'utf8');

    console.log();
    success(`Exported ${chalk.bold(count)} records`);
    success(`Saved to: ${chalk.underline(outputPath)}`);

    if (capped) {
      console.log();
      warn('Export capped at 10,000 rows. Use filters to narrow results.');
    }

    console.log();

  } catch (err) {
    fail(err.message);
  }
};

module.exports = exportCommand;
