/* Copyright 2013 - 2026 Waiterio LLC */
const commander = require('commander')
const schemaCommand = require('@monorepool/agentfirst/schemaCommand.js')
const skillsCommand = require('@monorepool/agentfirst/skillsCommand.js')
const jobsCommand = require('./jobsCommand.js')
const loginCommand = require('./loginCommand.js')
const logoutCommand = require('./logoutCommand.js')
const projectsCommand = require('./projectsCommand.js')
const signupCommand = require('./signupCommand.js')
const packageJson = require('./package.json')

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
  .addCommand(skillsCommand({ baseDirectory: __dirname }))

// `schema` gets the program itself (pre-parse, resolved lazily at action
// time), so its JSON tree includes every command above plus schema itself.
program.addCommand(schemaCommand({ program }))

module.exports = program
