/* Copyright 2013 - 2026 Waiterio LLC */
import createRequest from '@monorepool/agentfirst/request.js'

import { binaryName, envKeyName, session } from './cliConfig.js'
import getApiUrl from './getApiUrl.js'

// The CLI stays self-contained: it does not import @croncool/client (that
// chain pulls in @monorepool/env/ports.js, which would leak the internal
// product roster into the public esbuild bundle). The shared transport is
// dual-mode:
//
//   token mode — stored browser session: `Authorization: Token base64(jwt)`
//                with a transparent refresh on 401
//   key mode   — stored or CRONCOOL_API_KEY secret: `Basic base64(secret)`
//
// A stored session wins over the environment key, so a globally exported
// CRONCOOL_API_KEY cannot silently hijack an interactive login. Errors carry
// `.status` and `.body`, and terminal 401/403s append the login hint.
export default createRequest({ getApiUrl, session, envKeyName, binaryName })
