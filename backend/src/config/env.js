const dotenv = require('dotenv');
const path = require('path');

// Load environment variables from .env file if available
dotenv.config({ path: path.resolve(__dirname, '../../.env') });
dotenv.config(); // fallback to current dir

const config = {
  env: process.env.NODE_ENV || 'development',
  isProduction: process.env.NODE_ENV === 'production',
  isDevelopment: process.env.NODE_ENV !== 'production',
  port: parseInt(process.env.PORT, 10) || 5000,
  apiVersion: 'v1',
  appName: 'AuraCommerce Enterprise API',

  // PostgreSQL Configuration (Single Source of Truth for Transactions/Orders/Users)
  postgres: {
    host: process.env.POSTGRES_HOST || 'localhost',
    port: parseInt(process.env.POSTGRES_PORT, 10) || 5432,
    database: process.env.POSTGRES_DB || 'auracommerce_db',
    user: process.env.POSTGRES_USER || 'postgres',
    password: process.env.POSTGRES_PASSWORD || '',
    url: process.env.POSTGRES_URL || null,
    ssl: process.env.POSTGRES_SSL === 'true',
    maxPool: parseInt(process.env.POSTGRES_MAX_POOL, 10) || 20,
    idleTimeoutMillis: parseInt(process.env.POSTGRES_IDLE_TIMEOUT_MS, 10) || 30000,
    connectionTimeoutMillis: 5000
  },

  // MongoDB Configuration (Single Source of Truth for Catalog/Reviews/Logs/Notifications)
  mongo: {
    uri: process.env.MONGODB_URI || 'mongodb://localhost:27017/auracommerce_catalog',
    dbName: process.env.MONGODB_DB_NAME || 'auracommerce_catalog',
    maxPoolSize: parseInt(process.env.MONGODB_MAX_POOL_SIZE, 10) || 50,
    serverSelectionTimeoutMS: parseInt(process.env.MONGODB_SERVER_SELECTION_TIMEOUT_MS, 10) || 5000
  },

  // Security, JWT & Tokens
  jwt: {
    secret: process.env.JWT_SECRET || 'dev_secret_auracommerce_secure_fallback_key_2026',
    expiresIn: process.env.JWT_EXPIRES_IN || '15m',
    refreshExpiresInDays: parseInt(process.env.JWT_REFRESH_EXPIRES_DAYS, 10) || 7,
    verificationExpiresInHours: parseInt(process.env.EMAIL_VERIFY_EXPIRES_HOURS, 10) || 24,
    passwordResetExpiresInMinutes: parseInt(process.env.PASSWORD_RESET_EXPIRES_MINUTES, 10) || 60
  },

  // Argon2id Password Hashing Configuration
  argon2: {
    memoryCost: parseInt(process.env.ARGON2_MEMORY_COST, 10) || 65536, // 64 MB
    timeCost: parseInt(process.env.ARGON2_TIME_COST, 10) || 3,          // 3 iterations
    parallelism: parseInt(process.env.ARGON2_PARALLELISM, 10) || 4     // 4 threads
  },

  // Account Lockout Configuration
  lockout: {
    maxFailedAttempts: parseInt(process.env.LOCKOUT_MAX_ATTEMPTS, 10) || 5,
    lockDurationMinutes: parseInt(process.env.LOCKOUT_DURATION_MINUTES, 10) || 15
  },

  // Cookies
  cookie: {
    refreshCookieName: 'refreshToken',
    sameSite: process.env.COOKIE_SAME_SITE || 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/api/v1/auth'
  },

  // CORS
  cors: {
    origin: process.env.CORS_ORIGIN ? process.env.CORS_ORIGIN.split(',') : ['http://localhost:3000', 'http://127.0.0.1:3000']
  },

  // Rate Limiting
  rateLimit: {
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS, 10) || 15 * 60 * 1000, // 15 mins
    max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS, 10) || 100,
    authMax: parseInt(process.env.AUTH_RATE_LIMIT_MAX_REQUESTS, 10) || 10,
    registerMax: parseInt(process.env.REGISTER_RATE_LIMIT_MAX_REQUESTS, 10) || 5,
    resetMax: parseInt(process.env.PASSWORD_RESET_RATE_LIMIT_MAX_REQUESTS, 10) || 5
  }
};

module.exports = config;
