/* Copyright 2013 - 2026 Waiterio LLC */
import createEnsureAuth from '@monorepool/agentfirst/ensureAuth.js'
import loginWithBrowser from '@monorepool/agentfirst/loginWithBrowser.js'

import brand from './brand.js'
import { appUrl, binaryName, envKeyName, session } from './cliConfig.js'
import getApiUrl from './getApiUrl.js'
import packageJson from './package.json' with { type: 'json' }

const resolveAuth = createEnsureAuth({
  session,
  envKeyName,
  binaryName,
  appUrl,
  getApiUrl,
})

// Auth gate for every data command. Precedence (stored session > stored API
// key > CRONCOOL_API_KEY) lives in the shared resolver. Headless with no
// credentials it throws immediately with instructions — it never blocks on a
// browser. On an interactive terminal the CLI keeps its historical
// auto-login: the shared resolver prints the ways in, then the browser flow
// opens so the user can finish logging in without re-running the command. It
// also offers a one-time code, so a terminal on a remote desktop can be logged
// in from a phone.
export default async function ensureAuth() {
  let resolved = await resolveAuth()

  if (!resolved.mode) {
    // resolveAuth only returns an empty mode on a TTY; headless it throws.
    await loginWithBrowser({
      ...brand,
      appUrl,
      getApiUrl,
      binaryName,
      version: packageJson.version,
      session,
    })
    resolved = await resolveAuth()
  }

  return resolved
}
