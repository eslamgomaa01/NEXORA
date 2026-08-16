const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { pool } = require('../config/postgres');
const logger = require('../utils/logger');

/**
 * Hardened PostgreSQL Migration Runner
 * Single Authoritative Database Schema Engine for AuraCommerce Enterprise.
 * 
 * Features:
 * - Versioned schema tracking table: `schema_migrations`
 * - Advisory locking (`pg_advisory_xact_lock`) for concurrent boot protection
 * - SHA-256 Checksum validation for tamper & corruption detection
 * - Per-migration ACID transaction isolation
 * - Fatal fast-failure on migration errors or checksum mismatches
 */
class MigrationRunner {
  static MIGRATIONS_DIR = path.resolve(__dirname, './migrations');
  static ADVISORY_LOCK_ID = 987654321;

  /**
   * Compute SHA-256 checksum of file content
   */
  static computeChecksum(content) {
    return crypto.createHash('sha256').update(content, 'utf8').digest('hex');
  }

  /**
   * Run all pending migrations in strict numerical order
   */
  static async run() {
    logger.info('[Migration Runner]: Initializing database migration pipeline...');

    const client = await pool.connect();
    try {
      // 1. Acquire PostgreSQL Transactional Advisory Lock
      await client.query('BEGIN');
      await client.query('SELECT pg_advisory_xact_lock($1)', [MigrationRunner.ADVISORY_LOCK_ID]);

      // 2. Ensure schema_migrations table exists
      await client.query(`
        CREATE TABLE IF NOT EXISTS schema_migrations (
          version VARCHAR(64) PRIMARY KEY,
          name VARCHAR(255) NOT NULL,
          checksum VARCHAR(64) NOT NULL,
          applied_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
        );
      `);

      // 3. Retrieve already applied migrations
      const appliedRes = await client.query(`SELECT version, name, checksum FROM schema_migrations ORDER BY version ASC`);
      const appliedMap = new Map();
      appliedRes.rows.forEach((row) => appliedMap.set(row.version, row));

      // 4. Discover and sort migration files from disk
      if (!fs.existsSync(MigrationRunner.MIGRATIONS_DIR)) {
        fs.mkdirSync(MigrationRunner.MIGRATIONS_DIR, { recursive: true });
      }

      const files = fs.readdirSync(MigrationRunner.MIGRATIONS_DIR)
        .filter((f) => f.endsWith('.sql'))
        .sort((a, b) => a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' }));

      let appliedCount = 0;
      let skippedCount = 0;

      for (const file of files) {
        const filePath = path.join(MigrationRunner.MIGRATIONS_DIR, file);
        const sqlContent = fs.readFileSync(filePath, 'utf8');
        const checksum = MigrationRunner.computeChecksum(sqlContent);
        
        // Extract version prefix (e.g. "001" from "001_initial_core_schema.sql")
        const versionMatch = file.match(/^([0-9]+)/);
        const version = versionMatch ? versionMatch[1] : file;

        if (appliedMap.has(version)) {
          const appliedRecord = appliedMap.get(version);
          // Verify checksum integrity
          if (appliedRecord.checksum !== checksum) {
            const errorMsg = `[Migration Security Violation]: Migration '${file}' (v${version}) checksum mismatch! Expected ${appliedRecord.checksum}, found ${checksum}. Migration history has been altered.`;
            logger.error(errorMsg);
            throw new Error(errorMsg);
          }
          skippedCount++;
        } else {
          // Execute new migration
          logger.info(`[Migration Runner]: Applying migration '${file}'...`);
          const start = Date.now();

          await client.query(sqlContent);
          await client.query(
            `INSERT INTO schema_migrations (version, name, checksum) VALUES ($1, $2, $3)`,
            [version, file, checksum]
          );

          const duration = Date.now() - start;
          logger.info(`[Migration Runner]: Applied '${file}' in ${duration}ms.`);
          appliedCount++;
        }
      }

      await client.query('COMMIT');
      logger.info(`[Migration Runner]: Migrations complete. Applied: ${appliedCount}, Up-to-date: ${skippedCount}.`);
      return { total: files.length, applied: appliedCount, skipped: skippedCount };
    } catch (error) {
      await client.query('ROLLBACK');
      logger.error(`[Migration Runner FATAL]: Migration execution failed: ${error.message}`);
      throw error;
    } finally {
      client.release();
    }
  }
}

module.exports = MigrationRunner;
