/* Copyright 2013 - 2026 Waiterio LLC */
import agentfirstLoginCommand from '@monorepool/agentfirst/loginCommand.js'

import brand from './brand.js'
import { appUrl, binaryName, envKeyName, session } from './cliConfig.js'
import getApiUrl from './getApiUrl.js'
import packageJson from './package.json' with { type: 'json' }
import api from './request.js'

// `croncool login` — the shared login factory:
//
//   --browser    the historical flow: opens app.cron.cool/cli, receives the
//                tokens on a localhost callback, and can also be finished
//                from another device
//   --device     approve a one-time code on app.cron.cool/cli from a phone or
//                another computer (QR code); works without a terminal
//   --with-key   masked prompt for an API key secret (never an argument —
//                argv lands in shell history and `ps`), verified with one
//                cheap authenticated GET before it is stored
//
// No flags on a TTY asks which method to use; headless it fails fast with
// instructions instead of hanging on a browser that will never open.
function loginCommand() {
  return agentfirstLoginCommand({
    ...brand,
    binaryName,
    appUrl,
    getApiUrl,
    version: packageJson.version,
    envKeyName,
    session,
    verify: async () => {
      const projects = await api.get('/api/projects')

      return `Logged in with an API key — ${projects.length} project(s) visible.`
    },
  })
}

export default loginCommand
