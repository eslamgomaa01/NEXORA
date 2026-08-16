const morgan = require('morgan');
const logger = require('../utils/logger');
const config = require('../config/env');

const stream = {
  write: (message) => logger.info(message.trim())
};

const format = config.isDevelopment
  ? ':method :url :status :response-time ms - :res[content-length]'
  : 'combined';

const requestLogger = morgan(format, { stream });

module.exports = requestLogger;
