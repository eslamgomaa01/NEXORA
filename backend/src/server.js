const app = require('./app');
const config = require('./config/env');
const logger = require('./utils/logger');
const { DatabaseManager } = require('./database');
const JobManager = require('./jobs');

let server;

async function startServer() {
  try {
    // 1. Initialize databases asynchronously
    await DatabaseManager.init();

    // 2. Seed Initial Catalog Data across Dual Databases
    const seedCatalog = require('./database/seedCatalog');
    await seedCatalog();

    // 3. Initialize background job manager
    JobManager.init();

    // 3. Start HTTP Server
    server = app.listen(config.port, () => {
      logger.info(`=======================================================`);
      logger.info(`  ${config.appName} running on port ${config.port}      `);
      logger.info(`  Environment: ${config.env}                           `);
      logger.info(`  Base API URL: http://localhost:${config.port}/api/v1  `);
      logger.info(`  Health Check: http://localhost:${config.port}/api/v1/health`);
      logger.info(`=======================================================`);
    });
  } catch (error) {
    logger.error('Failed to start server:', error);
    process.exit(1);
  }
}

// Graceful Shutdown Management
const gracefulShutdown = async (signal) => {
  logger.info(`Received ${signal}. Starting graceful shutdown...`);
  
  if (server) {
    server.close(async () => {
      logger.info('HTTP server closed.');
      await DatabaseManager.shutdown();
      logger.info('Process terminated gracefully.');
      process.exit(0);
    });

    // Force close if graceful termination exceeds 10s timeout
    setTimeout(() => {
      logger.error('Graceful shutdown timeout exceeded. Forcing termination.');
      process.exit(1);
    }, 10000);
  } else {
    process.exit(0);
  }
};

process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));

process.on('unhandledRejection', (reason, promise) => {
  logger.error('Unhandled Promise Rejection:', reason);
});

process.on('uncaughtException', (error) => {
  logger.error('Uncaught Exception:', error);
  process.exit(1);
});

startServer();
