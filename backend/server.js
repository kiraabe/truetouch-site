'use strict';
const config = require('./lib/config');
const db = require('./lib/db');
const { buildApp } = require('./app');
const translationWorker = require('./lib/translation/worker');

const app = buildApp();
const server = app.listen(config.port, () => {
  console.log(`✓ API listening on :${config.port} (${config.nodeEnv})`);
  console.log(`✓ File server: ${config.fileServerUrl || '(not set, relative /uploads paths will be returned)'}`);
  if (config.adminApiUrl) console.log(`✓ Contact form forwards to admin: ${config.adminApiUrl}`);
  db.checkConnection()
    .then(() => console.log('✓ Database connection successful'))
    .catch((err) => console.error('✗ Database connection failed:', err.message));
  translationWorker.start();
});

server.on('error', (err) => { console.error('Server error:', err.message); process.exit(1); });

const shutdown = (signal) => {
  console.log(`${signal} received, shutting down`);
  server.close(() => db.pool.end().finally(() => process.exit(0)));
  setTimeout(() => process.exit(1), 10000).unref();
};
process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
process.on('unhandledRejection', (reason) => console.error('Unhandled rejection:', reason));
