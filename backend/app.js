'use strict';
const fs = require('fs');
const path = require('path');
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const config = require('./lib/config');
const db = require('./lib/db');

function buildApp() {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', config.trustProxy);

  app.use(helmet({
    // API responses (and /api/proxy-file) may be embedded by the website.
    crossOriginResourcePolicy: { policy: 'cross-origin' },
    // If this server also serves the frontend, don't impose a CSP on the template's inline scripts.
    contentSecurityPolicy: config.frontendDir ? false : undefined,
  }));

  app.use(cors({
    origin(origin, cb) {
      if (!origin || config.corsOrigins.includes('*')) return cb(null, true); // same-origin / curl
      if (config.corsOrigins.length === 0) return cb(null, !config.isProd);   // dev: open, prod: closed
      return cb(null, config.corsOrigins.includes(origin));
    },
    methods: ['GET', 'POST', 'OPTIONS'],
    maxAge: 600,
  }));

  app.use(express.json({ limit: '100kb' }));

  app.get('/health', async (req, res) => {
    try {
      await db.checkConnection();
      res.json({ status: 'ok', database: 'up', fileServer: config.fileServerUrl || null });
    } catch (err) {
      console.error('[health] database check failed:', err.message);
      res.status(503).json({ status: 'degraded', database: 'down' });
    }
  });

  app.use('/api', require('./routes'));
  app.use('/api', (req, res) => res.status(404).json({ error: 'Not found' }));

  if (config.frontendDir && fs.existsSync(config.frontendDir)) {
    app.use(express.static(config.frontendDir));
    app.get('*', (req, res) => res.sendFile(path.join(config.frontendDir, 'index.html')));
  }

  // eslint-disable-next-line no-unused-vars
  app.use((err, req, res, next) => {
    if (err.type === 'entity.parse.failed') return res.status(400).json({ error: 'Invalid JSON body' });
    if (err.type === 'entity.too.large') return res.status(413).json({ error: 'Request body too large' });
    console.error(`[error] ${req.method} ${req.originalUrl}:`, err);
    res.status(500).json({ error: 'Internal server error' }); // never leak err.message to the public
  });

  return app;
}

module.exports = { buildApp };
