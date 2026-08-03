/* Copyright 2013 - 2026 Waiterio LLC */
const createEnsureAuth = require('@monorepool/agentfirst/ensureAuth.js')
const loginWithBrowser = require('@monorepool/agentfirst/loginWithBrowser.js')
const { appUrl, binaryName, envKeyName, session } = require('./cliConfig.js')

const resolveAuth = createEnsureAuth({ session, envKeyName, binaryName, appUrl })

// Auth gate for every data command. Precedence (stored session > stored API
// key > CRONCOOL_API_KEY) lives in the shared resolver. Headless with no
// credentials it throws immediately with instructions — it never blocks on a
// browser. On an interactive terminal the CLI keeps its historical
// auto-login: the shared resolver prints the ways in, then the browser flow
// opens so the user can finish logging in without re-running the command.
module.exports = async function ensureAuth() {
  let resolved = await resolveAuth()

  if (!resolved.mode) {
    // resolveAuth only returns an empty mode on a TTY; headless it throws.
    await loginWithBrowser({ appUrl, session })
    resolved = await resolveAuth()
  }

  return resolved
}
