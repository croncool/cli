/* Copyright 2013 - 2026 Waiterio LLC */
const agentfirstSignupCommand = require('@monorepool/agentfirst/signupCommand.js')
const { appUrl, binaryName, session } = require('./cliConfig.js')
const getApiUrl = require('./getApiUrl.js')

// The step that used to need a person. `login` assumes the account exists;
// an agent pointed at cron.cool for the first time has no account to log
// into, and the browser flow it fell into blocked for up to five minutes
// with nobody there to complete it.
//
//   croncool signup --email founder@example.com --json
//
// stores the session in the same ~/.croncool the browser flow writes, so
// every other command works immediately afterwards.
//
// It posts straight to api.cron.cool rather than going through request.js:
// that module attaches whatever session or CRONCOOL_API_KEY it already has,
// and signup is the one call that must be made with no credential but the
// email and password being registered.
function signupCommand() {
  return agentfirstSignupCommand({
    binaryName,
    getApiUrl,
    appUrl,
    session,
  })
}

module.exports = signupCommand
