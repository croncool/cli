/* Copyright 2013 - 2026 Waiterio LLC */
const agentfirstLoginCommand = require('@monorepool/agentfirst/loginCommand.js')
const { appUrl, binaryName, envKeyName, session } = require('./cliConfig.js')
const api = require('./request.js')

// `croncool login` — the shared dual-mode factory:
//
//   --browser    the historical flow: opens app.cron.cool/cli, receives the
//                tokens on a localhost callback
//   --with-key   masked prompt for an API key secret (never an argument —
//                argv lands in shell history and `ps`), verified with one
//                cheap authenticated GET before it is stored
//
// No flags on a TTY asks which method to use; headless it fails fast with
// instructions instead of hanging on a browser that will never open.
function loginCommand() {
  return agentfirstLoginCommand({
    binaryName,
    appUrl,
    envKeyName,
    session,
    verify: async () => {
      const projects = await api.get('/api/projects')

      return `Logged in with an API key — ${projects.length} project(s) visible.`
    },
  })
}

module.exports = loginCommand
