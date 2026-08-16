const BaseController = require('./base.controller');
const healthService = require('../services/health.service');
const ApiResponse = require('../utils/apiResponse');

class HealthController extends BaseController {
  static getHealth = BaseController.catchAsync(async (req, res) => {
    const healthData = await healthService.getHealthStatus();
    return ApiResponse.success(res, healthData, 'API is healthy and operational');
  });

  static getPing = BaseController.catchAsync(async (req, res) => {
    return ApiResponse.success(res, { timestamp: new Date().toISOString() }, 'pong');
  });
}

module.exports = HealthController;
