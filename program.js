/* Copyright 2013 - 2026 Waiterio LLC */

import { fileURLToPath } from 'node:url'

import schemaCommand from '@monorepool/agentfirst/schemaCommand.js'
import skillsCommand from '@monorepool/agentfirst/skillsCommand.js'
import * as commander from 'commander'

import jobsCommand from './jobsCommand.js'
import loginCommand from './loginCommand.js'
import logoutCommand from './logoutCommand.js'
import packageJson from './package.json' with { type: 'json' }
import projectsCommand from './projectsCommand.js'
import signupCommand from './signupCommand.js'

const cliDirectory = fileURLToPath(new URL('.', import.meta.url))

// The assembled program, exported before parsing so both index.js (which
// parses it) and croncool/skills/__tests__/cliSkillDrift.test.js (which walks
// it) see the CLI exactly as it runs.
const program = new commander.Command()

program
  .name('croncool')
  .description('croncool cli — manage projects and cron jobs')
  .version(packageJson.version)
  .addCommand(jobsCommand())
  .addCommand(loginCommand())
  .addCommand(logoutCommand())
  .addCommand(projectsCommand())
  .addCommand(signupCommand())
  // baseDirectory must be this package's own directory: in dev it resolves
  // <cli>/skills (or the canonical ../skills/public/skills fallback), and
  // after esbuild inlines the factory it resolves dist/../skills — the
  // directory the npm tarball ships.
  .addCommand(skillsCommand({ baseDirectory: cliDirectory }))

// `schema` gets the program itself (pre-parse, resolved lazily at action
// time), so its JSON tree includes every command above plus schema itself.
program.addCommand(schemaCommand({ program }))

export default program
