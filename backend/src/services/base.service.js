const logger = require('../utils/logger');

class BaseService {
  constructor(serviceName) {
    this.serviceName = serviceName;
    this.logger = logger;
  }
}

module.exports = BaseService;
