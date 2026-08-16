const PostgresClient = require('./postgresClient');
const MongoClient = require('./mongoClient');
const logger = require('../utils/logger');

/**
 * Unified Database Manager
 */
class DatabaseManager {
  /**
   * Initialize all database connections
   */
  static async init() {
    logger.info('[Database Manager]: Initializing database connections...');
    
    // Connect MongoDB asynchronously
    MongoClient.connect().catch((err) => {
      logger.warn(`[Database Manager]: MongoDB deferred: ${err.message}`);
    });

    // Check Postgres availability and run versioned migrations
    const pgStatus = await PostgresClient.checkHealth();
    if (pgStatus.status === 'connected') {
      logger.info('[Database Manager]: PostgreSQL connected.');
      const MigrationRunner = require('./migrationRunner');
      try {
        await MigrationRunner.run();
      } catch (migErr) {
        logger.error(`[Database Manager CRITICAL]: Migration failure: ${migErr.message}`);
        throw migErr;
      }
    } else {
      logger.warn(`[Database Manager]: PostgreSQL deferred: ${pgStatus.message}`);
    }
  }

  /**
   * Check health of all databases
   */
  static async checkAllHealth() {
    const [postgres, mongodb] = await Promise.all([
      PostgresClient.checkHealth(),
      MongoClient.checkHealth()
    ]);

    return {
      postgres,
      mongodb
    };
  }

  /**
   * Graceful shutdown of all database connections
   */
  static async shutdown() {
    logger.info('[Database Manager]: Closing database connections...');
    await Promise.allSettled([
      PostgresClient.close(),
      MongoClient.disconnect()
    ]);
  }
}

module.exports = {
  DatabaseManager,
  PostgresClient,
  MongoClient
};
