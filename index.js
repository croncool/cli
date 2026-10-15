#!/usr/bin/env node
/* Copyright 2013 - 2026 Waiterio LLC */
import { existsSync, realpathSync } from 'node:fs'
import { pathToFileURL } from 'node:url'

import program from './program.js'

function isDirectRun() {
  return Boolean(
    process.argv[1] &&
    existsSync(process.argv[1]) &&
    import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href,
  )
}

if (isDirectRun()) program.parse(process.argv)

export default program
