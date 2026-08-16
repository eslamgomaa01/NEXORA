const mongoose = require('mongoose');
const config = require('./env');

/**
 * MongoDB Configuration
 * MongoDB is the STRICT SINGLE SOURCE OF TRUTH for:
 * - Product Catalog, Attributes, Rich Descriptions & Media Assets
 * - Dynamic Category taxonomies
 * - Brands
 */

// Disable command buffering so queries fail fast when disconnected
mongoose.set('bufferCommands', false);

const mongoOptions = {
  maxPoolSize: config.mongo.maxPoolSize,
  serverSelectionTimeoutMS: config.mongo.serverSelectionTimeoutMS,
  autoIndex: config.isDevelopment
};

// Event handlers
mongoose.connection.on('connected', () => {
  console.log('[MongoDB]: Connected successfully to catalog database.');
});

mongoose.connection.on('error', (err) => {
  console.error('[MongoDB Error]: Connection failed:', err.message);
});

mongoose.connection.on('disconnected', () => {
  console.warn('[MongoDB]: Disconnected from database.');
});

module.exports = {
  mongoose,
  mongoOptions,
  mongoUri: config.mongo.uri
};
