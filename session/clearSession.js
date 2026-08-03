/* Copyright 2013 - 2026 Waiterio LLC */
const localStorage = require('./localStorage.js')

module.exports = function clearSession() {
  localStorage.clear()
}
