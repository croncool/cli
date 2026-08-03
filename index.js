#!/usr/bin/env node
/* Copyright 2013 - 2026 Waiterio LLC */
const program = require('commander')
const jobsCommand = require('./jobsCommand.js')
const loginCommand = require('./loginCommand.js')
const logoutCommand = require('./logoutCommand.js')
const projectsCommand = require('./projectsCommand.js')
const skillsCommand = require('./skillsCommand.js')
const packageJson = require('./package.json')

program
  .name('croncool')
  .description('croncool cli — manage projects and cron jobs')
  .version(packageJson.version)
  .addCommand(jobsCommand())
  .addCommand(loginCommand())
  .addCommand(logoutCommand())
  .addCommand(projectsCommand())
  .addCommand(skillsCommand())
  .parse(process.argv)
