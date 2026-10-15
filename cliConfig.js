/* Copyright 2013 - 2026 Waiterio LLC */
import createSessionStore from '@monorepool/agentfirst/sessionStore.js'

// The one place the croncool CLI is parameterized for the shared
// @monorepool/agentfirst factories:
//
//   binaryName  — the npm binary, used in every login hint
//   appUrl      — the dashboard origin for the browser login flow
//                 (croncool breaks the app.<product>.com pattern on purpose)
//   envKeyName  — the environment variable a headless agent can export
//                 instead of logging in; read at request time, never argv
//   session     — ~/.croncool/ via node-localstorage, the same directory and
//                 key names the CLI has always used, so existing sessions
//                 keep working
const binaryName = 'croncool'
const appUrl = 'https://app.cron.cool'
const envKeyName = 'CRONCOOL_API_KEY'
const session = createSessionStore({ productDirName: 'croncool' })

// eslint-disable-next-line @stylistic/object-curly-newline
export { appUrl, binaryName, envKeyName, session }
