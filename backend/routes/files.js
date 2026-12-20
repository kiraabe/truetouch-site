'use strict';
const { Readable } = require('stream');
const { pipeline } = require('stream/promises');
const router = require('express').Router();
const config = require('../lib/config');
const { asyncHandler } = require('../lib/http');

// Allow-listed so this can never be used as an open proxy / SSRF gadget.
const ALLOWED_TYPES = /^(image\/(jpeg|png|gif|webp|avif)|application\/pdf)(;|$)/i;

// GET /api/proxy-file?url=<file-server url>   (alias: /api/proxy-image)
// Only needed if the browser can't load the file server directly (CORP/CORS, mixed content).
router.get(['/proxy-file', '/proxy-image'], asyncHandler(async (req, res) => {
  if (!config.fileServerUrl) return res.status(503).json({ error: 'File server is not configured' });

  let target;
  try { target = new URL(String(req.query.url || '')); } catch { return res.status(400).json({ error: 'Invalid url' }); }

  const allowed = new URL(config.fileServerUrl);
  if (!['http:', 'https:'].includes(target.protocol) || target.origin !== allowed.origin || !target.pathname.startsWith('/uploads/')) {
    return res.status(403).json({ error: 'URL is not allowed' });
  }

  let upstream;
  try {
    upstream = await fetch(target, { redirect: 'error', signal: AbortSignal.timeout(15000), headers: { 'User-Agent': 'truetouch-backend' } });
  } catch (err) {
    console.warn('[files] upstream fetch failed:', err.message);
    return res.status(502).json({ error: 'Failed to fetch file' });
  }
  if (!upstream.ok) return res.status(upstream.status === 404 ? 404 : 502).json({ error: 'Failed to fetch file' });

  const type = upstream.headers.get('content-type') || '';
  if (!ALLOWED_TYPES.test(type)) return res.status(415).json({ error: 'Unsupported file type' });

  res.setHeader('Content-Type', type);
  res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
  res.setHeader('Cache-Control', 'public, max-age=86400');
  const len = upstream.headers.get('content-length');
  if (len) res.setHeader('Content-Length', len);
  const disposition = upstream.headers.get('content-disposition');
  if (disposition) res.setHeader('Content-Disposition', disposition);

  await pipeline(Readable.fromWeb(upstream.body), res);
}));

module.exports = router;
