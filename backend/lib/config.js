'use strict';
require('dotenv').config();
const path = require('path');

const list = (v) => (v || '').split(',').map((s) => s.trim()).filter(Boolean);
const trimSlash = (v) => (v || '').trim().replace(/\/+$/, '');

const nodeEnv = process.env.NODE_ENV || 'development';

// A Builder.io CDN value is never a real file server (legacy of the old landing).
let fileServerUrl = trimSlash(process.env.FILE_SERVER_URL || process.env.VITE_FILE_SERVER_URL);
if (/cdn\.builder\.io/i.test(fileServerUrl)) fileServerUrl = '';

const trustProxy = process.env.TRUST_PROXY;

module.exports = {
  nodeEnv,
  isProd: nodeEnv === 'production',
  port: Number(process.env.PORT) || 5001,
  databaseUrl: process.env.DATABASE_URL || '',
  fileServerUrl,
  imageMode: process.env.IMAGE_MODE || '',
  publicApiUrl: trimSlash(process.env.PUBLIC_API_URL),
  corsOrigins: list(process.env.CORS_ORIGIN),
  adminApiUrl: trimSlash(process.env.ADMIN_API_URL),
  frontendDir: process.env.SERVE_FRONTEND_DIR ? path.resolve(process.env.SERVE_FRONTEND_DIR) : null,
  exposeCandidateCv: process.env.EXPOSE_CANDIDATE_CV !== 'false',
  countBlogViews: process.env.COUNT_BLOG_VIEWS !== 'false',
  trustProxy: trustProxy === undefined ? false : /^\d+$/.test(trustProxy) ? Number(trustProxy) : trustProxy === 'true',
  libretranslateUrl: trimSlash(process.env.LIBRETRANSLATE_URL),
  translationPollMs: Number(process.env.TRANSLATION_POLL_MS) || 30000,
  translationBatchSize: Number(process.env.TRANSLATION_BATCH_SIZE) || 20,
};
