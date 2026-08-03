/* Copyright 2013 - 2026 Waiterio LLC */

// Production croncool API. Override with CRONCOOL_API_URL for staging/dev.
module.exports = function getApiUrl() {
  return process.env.CRONCOOL_API_URL || 'https://api.cron.cool'
}
