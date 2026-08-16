const mongoose = require('mongoose');
const { mongoUri, mongoOptions } = require('../config/mongo');
const logger = require('../utils/logger');

/**
 * MongoDB Client Manager
 * Manages lifecycle, connectivity, and health monitoring for Mongoose.
 */
class MongoClient {
  /**
   * Connect to MongoDB
   */
  static async connect() {
    try {
      if (mongoose.connection.readyState === 1) {
        return;
      }
      await mongoose.connect(mongoUri, mongoOptions);
      logger.info('[MongoDB]: Successfully established connection.');
    } catch (error) {
      logger.warn(`[MongoDB Notice]: Initial connection attempt failed (${error.message}). Will retry on background requests.`);
    }
  }

  /**
   * Check connection health
   * @returns {Promise<{ status: string, readyState: number, message: string }>}
   */
  static async checkHealth() {
    const states = {
      0: 'disconnected',
      1: 'connected',
      2: 'connecting',
      3: 'disconnecting'
    };

    const stateCode = mongoose.connection.readyState;
    const status = states[stateCode] || 'unknown';

    try {
      if (stateCode === 1 && mongoose.connection.db) {
        const ping = await mongoose.connection.db.admin().ping();
        return {
          status: 'connected',
          readyState: stateCode,
          message: 'MongoDB connection healthy and responsive'
        };
      }
    } catch (error) {
      return {
        status: 'degraded',
        readyState: stateCode,
        message: error.message
      };
    }

    return {
      status,
      readyState: stateCode,
      message: `MongoDB is currently ${status}`
    };
  }

  /**
   * Graceful disconnect
   */
  static async disconnect() {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
      logger.info('[MongoDB]: Disconnected successfully.');
    }
  }
}

module.exports = MongoClient;
