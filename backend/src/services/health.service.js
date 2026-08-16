const BaseService = require('./base.service');
const { DatabaseManager } = require('../database');
const config = require('../config/env');

class HealthService extends BaseService {
  constructor() {
    super('HealthService');
  }

  async getHealthStatus() {
    const uptimeSeconds = Math.floor(process.uptime());
    const memoryUsage = process.memoryUsage();
    const dbHealth = await DatabaseManager.checkAllHealth();

    const isPostgresUp = dbHealth.postgres.status === 'connected';
    const isMongoUp = dbHealth.mongodb.status === 'connected';

    return {
      status: 'healthy',
      app: {
        name: config.appName,
        environment: config.env,
        version: config.apiVersion,
        timestamp: new Date().toISOString(),
        uptime: `${Math.floor(uptimeSeconds / 3600)}h ${Math.floor((uptimeSeconds % 3600) / 60)}m ${uptimeSeconds % 60}s`,
        memoryUsageMb: {
          rss: Math.round(memoryUsage.rss / 1024 / 1024),
          heapTotal: Math.round(memoryUsage.heapTotal / 1024 / 1024),
          heapUsed: Math.round(memoryUsage.heapUsed / 1024 / 1024)
        }
      },
      databases: {
        postgresql: {
          role: 'Single Source of Truth (ACID: Users, Orders, Payments, Inventory)',
          status: dbHealth.postgres.status,
          latencyMs: dbHealth.postgres.latencyMs,
          message: dbHealth.postgres.message
        },
        mongodb: {
          role: 'Single Source of Truth (Catalog, Reviews, Activity Logs, Notifications)',
          status: dbHealth.mongodb.status,
          readyState: dbHealth.mongodb.readyState,
          message: dbHealth.mongodb.message
        }
      },
      security: {
        helmet: 'enabled',
        rateLimiting: 'active',
        sanitization: 'active',
        cors: 'configured'
      }
    };
  }
}

module.exports = new HealthService();
