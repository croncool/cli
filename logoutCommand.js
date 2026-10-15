/* Copyright 2013 - 2026 Waiterio LLC */
import agentfirstLogoutCommand from '@monorepool/agentfirst/logoutCommand.js'

import { binaryName, envKeyName, session } from './cliConfig.js'

// Clears ~/.croncool/ — the browser session and any stored API key secret. A
// CRONCOOL_API_KEY exported in the shell stays in effect and the shared
// factory says so instead of silently staying authenticated.
function logoutCommand() {
  return agentfirstLogoutCommand({ binaryName, envKeyName, session })
}

export default logoutCommand
