'use strict';
const { Pool } = require('pg');
const config = require('./config');

if (!config.databaseUrl) {
  console.error('[db] DATABASE_URL is not set');
}

const isLocal = /@(localhost|127\.0\.0\.1|\[::1\])[:/]/.test(config.databaseUrl);
const useSsl = process.env.DB_SSL ? process.env.DB_SSL !== 'false' : !isLocal;

const pool = new Pool({
  connectionString: config.databaseUrl,
  // Managed hosts (Render, Supabase, Neon) usually present certs Node can't verify
  // by default, so verification is opt-in via DB_SSL_REJECT_UNAUTHORIZED=true.
  ssl: useSsl ? { rejectUnauthorized: process.env.DB_SSL_REJECT_UNAUTHORIZED === 'true' } : false,
  max: Number(process.env.DB_POOL_MAX) || 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 10000,
  statement_timeout: 15000,
});

pool.on('error', (err) => console.error('[db] idle client error:', err.message));

module.exports = {
  pool,
  query: (text, params) => pool.query(text, params),
  getClient: () => pool.connect(),
  checkConnection: () => pool.query('SELECT 1'),
};
