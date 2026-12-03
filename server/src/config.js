const path = require('path');

module.exports = {
  port: Number(process.env.PORT) || 3000,
  dbPath: process.env.DB_PATH || path.join(__dirname, '..', 'data', 'orders.db'),
  corsOrigin: process.env.CORS_ORIGIN || '*',
  jwtSecret: process.env.JWT_SECRET || 'dev-secret-change-in-production',
  demoUsername: process.env.DEMO_USERNAME || 'admin',
  demoPassword: process.env.DEMO_PASSWORD || 'sudu2024',
};
