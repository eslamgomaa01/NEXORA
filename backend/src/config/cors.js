const config = require('./env');

const corsOptions = {
  origin: (origin, callback) => {
    // Allow requests with no origin (e.g. mobile apps, curl, server-to-server)
    if (!origin) return callback(null, true);

    if (config.isDevelopment) {
      return callback(null, true);
    }

    if (config.cors.origin.indexOf(origin) !== -1 || config.cors.origin.includes('*')) {
      callback(null, true);
    } else {
      callback(new Error('CORS policy: Not allowed by CORS configuration'));
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'Accept', 'X-Client-Version'],
  maxAge: 86400 // 24 hours
};

module.exports = corsOptions;
