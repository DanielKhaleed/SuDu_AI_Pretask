const express = require('express');
const cors = require('cors');
const config = require('./config');
const { createOrderRepository } = require('./repositories/orders.repository');
const { createOrderService } = require('./services/orders.service');
const { createOrderController } = require('./controllers/orders.controller');
const { createOrderRouter } = require('./routes/orders.routes');
const { createAuthRouter } = require('./routes/auth.routes');
const { requireAuth } = require('./middleware/auth');
const { notFoundHandler, errorHandler } = require('./middleware/errorHandler');

/**
 * Composition root. Dependencies are injected so tests can pass an
 * in-memory DB and production can swap implementations without code changes.
 */
function createApp({ db }) {
  const app = express();

  app.use(cors({ origin: config.corsOrigin }));
  app.use(express.json({ limit: '100kb' }));

  app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));
  app.use('/api/auth', createAuthRouter());

  const repo = createOrderRepository(db);
  const service = createOrderService(repo);
  const controller = createOrderController(service);
  app.use('/api/orders', requireAuth, createOrderRouter(controller));

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

module.exports = { createApp };
