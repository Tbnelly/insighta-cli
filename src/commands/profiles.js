'use strict';

/**
 * src/commands/profiles.js
 * -------------------------
 * Query profiles with filters, sorting, pagination, and NL search.
 *
 * Examples:
 *   insighta profiles
 *   insighta profiles --gender female
 *   insighta profiles --country ZA --age-group adult
 *   insighta profiles --sort-by age --order desc --page 2
 *   insighta profiles --search "show me senior males from Nigeria"
 */

const chalk = require('chalk');
const { getProfiles, searchProfiles } = require('../api/profiles');
const { printProfiles, fail, info }   = require('../utils/display');
const { isLoggedIn }                  = require('../utils/config');

const profilesCommand = async (options) => {
  if (!isLoggedIn()) {
    fail('Not logged in. Run: insighta login');
  }

  // Natural language search mode
  if (options.search) {
    info(`Searching: "${chalk.italic(options.search)}"\n`);
    try {
      const result = await searchProfiles(options.search, {
        page:  options.page  || 1,
        limit: options.limit || 10,
      });
      printProfiles(result.data, result.meta);
    } catch (err) {
      fail(err.message);
    }
    return;
  }

  // Build filter params — only include flags that were actually set
  const params = {};
  if (options.gender)   params.gender     = options.gender;
  if (options.country)  params.country_id = options.country;
  if (options.ageGroup) params.age_group  = options.ageGroup;
  if (options.minAge)   params.min_age    = options.minAge;
  if (options.maxAge)   params.max_age    = options.maxAge;
  if (options.sortBy)   params.sort_by    = options.sortBy;
  if (options.order)    params.order      = options.order;
  if (options.page)     params.page       = options.page;
  if (options.limit)    params.limit      = options.limit;

  try {
    const result = await getProfiles(params);
    printProfiles(result.data, result.meta);
  } catch (err) {
    fail(err.message);
  }
};

module.exports = profilesCommand;
