const { pool } = require('../config/postgres');
const logger = require('../utils/logger');

/**
 * PostgreSQL Client Abstraction
 * Handles parameterized queries, ACID transactions, and health probes.
 * Pure Single Source of Truth (SSoT) — Zero in-memory/embedded fallback.
 */
class PostgresClient {
  static isPgConnected = null;

  /**
   * Execute parameterized query
   * @param {string} text - SQL statement with $1, $2 placeholders
   * @param {Array} params - Array of parameter values
   */
  static async query(text, params = []) {
    const start = Date.now();

    try {
      const res = await pool.query(text, params);
      const duration = Date.now() - start;
      logger.debug(`[PostgreSQL Query] (${duration}ms): ${text}`);
      PostgresClient.isPgConnected = true;
      return res;
    } catch (error) {
      PostgresClient.isPgConnected = false;
      logger.error(`[PostgreSQL Query Failed]: ${error.message} | SQL: ${text}`);
      throw error;
    }
  }

  /**
   * Execute callback within an ACID Transaction
   * @param {Function} callback - async (client) => { ... }
   */
  static async withTransaction(callback) {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      const result = await callback(client);
      await client.query('COMMIT');
      return result;
    } catch (error) {
      await client.query('ROLLBACK');
      logger.error(`[PostgreSQL Transaction Rollback]: ${error.message}`);
      throw error;
    } finally {
      client.release();
    }
  }

  /**
   * Health Check probe
   * @returns {Promise<{ status: string, latencyMs: number|null, message: string }>}
   */
  static async checkHealth() {
    const start = Date.now();
    try {
      const timeoutPromise = new Promise((_, reject) =>
        setTimeout(() => reject(new Error('PostgreSQL health check timeout')), 1000)
      );
      await Promise.race([pool.query('SELECT 1 AS health'), timeoutPromise]);
      PostgresClient.isPgConnected = true;
      return {
        status: 'connected',
        latencyMs: Date.now() - start,
        message: 'PostgreSQL connection healthy'
      };
    } catch (error) {
      PostgresClient.isPgConnected = false;
      return {
        status: 'disconnected',
        latencyMs: null,
        message: error.message || 'PostgreSQL database unreachable'
      };
    }
  }

  /**
   * Close connection pool
   */
  static async close() {
    try {
      await pool.end();
    } catch (e) {}
    logger.info('[PostgreSQL]: Connection pool closed.');
  }
}

module.exports = PostgresClient;
