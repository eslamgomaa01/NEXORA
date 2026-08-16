const config = require('../config/env');

const LOG_LEVELS = {
  DEBUG: 0,
  INFO: 1,
  WARN: 2,
  ERROR: 3
};

const currentLevel = config.isDevelopment ? LOG_LEVELS.DEBUG : LOG_LEVELS.INFO;

const formatTime = () => new Date().toISOString();

const logger = {
  debug: (...args) => {
    if (currentLevel <= LOG_LEVELS.DEBUG) {
      console.log(`\x1b[90m[DEBUG] [${formatTime()}]\x1b[0m`, ...args);
    }
  },

  info: (...args) => {
    if (currentLevel <= LOG_LEVELS.INFO) {
      console.log(`\x1b[36m[INFO]  [${formatTime()}]\x1b[0m`, ...args);
    }
  },

  warn: (...args) => {
    if (currentLevel <= LOG_LEVELS.WARN) {
      console.warn(`\x1b[33m[WARN]  [${formatTime()}]\x1b[0m`, ...args);
    }
  },

  error: (...args) => {
    if (currentLevel <= LOG_LEVELS.ERROR) {
      console.error(`\x1b[31m[ERROR] [${formatTime()}]\x1b[0m`, ...args);
    }
  }
};

module.exports = logger;
