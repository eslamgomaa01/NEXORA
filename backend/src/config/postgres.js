const { Pool } = require('pg');
const config = require('./env');

/**
 * PostgreSQL Connection Configuration
 * PostgreSQL is the STRICT SINGLE SOURCE OF TRUTH for:
 * - Users & Authentication Records
 * - Orders, Invoices, Line Items & Historical Price Snapshots
 * - Inventory Quantities & Transactions
 * - Addresses, Shipping Records, and Payment Transactions
 */

let poolConfig;

if (config.postgres.url) {
  poolConfig = {
    connectionString: config.postgres.url,
    ssl: config.postgres.ssl ? { rejectUnauthorized: false } : false,
    max: config.postgres.maxPool,
    idleTimeoutMillis: config.postgres.idleTimeoutMillis,
    connectionTimeoutMillis: config.postgres.connectionTimeoutMillis
  };
} else {
  poolConfig = {
    host: config.postgres.host,
    port: config.postgres.port,
    database: config.postgres.database,
    user: config.postgres.user,
    password: config.postgres.password,
    ssl: config.postgres.ssl ? { rejectUnauthorized: false } : false,
    max: config.postgres.maxPool,
    idleTimeoutMillis: config.postgres.idleTimeoutMillis,
    connectionTimeoutMillis: config.postgres.connectionTimeoutMillis
  };
}

const pool = new Pool(poolConfig);

pool.on('error', (err) => {
  console.error('[PostgreSQL Pool Error]: Unexpected client error', err.message);
});

module.exports = {
  pool,
  poolConfig
};
