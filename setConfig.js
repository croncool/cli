/* Copyright 2013 - 2026 Waiterio LLC */

import path from 'node:path'

import fs from 'fs-extra'

export default function setConfig(config) {
  const configPath = path.resolve('.', 'croncool.json')

  let string = ''

  if (config) {
    string = JSON.stringify(config)
  }

  config = fs.writeFileSync(configPath, string)

  return config
}
