const express = require('express');
const jwt = require('jsonwebtoken');
const config = require('../config');

function createAuthRouter() {
  const router = express.Router();

  router.post('/login', (req, res) => {
    const { username, password } = req.body ?? {};

    if (!username || !password) {
      return res.status(400).json({ error: { code: 'VALIDATION_ERROR', message: 'username and password are required' } });
    }

    if (username !== config.demoUsername || password !== config.demoPassword) {
      return res.status(401).json({ error: { code: 'INVALID_CREDENTIALS', message: 'Invalid username or password' } });
    }

    const token = jwt.sign({ username }, config.jwtSecret, { expiresIn: '24h' });
    res.json({ data: { token } });
  });

  return router;
}

module.exports = { createAuthRouter };
