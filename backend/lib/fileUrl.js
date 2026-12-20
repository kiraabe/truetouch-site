'use strict';
const config = require('./config');

const BLOCKED = /cdn\.builder\.io/i;

const safeDecode = (s) => {
  try { return decodeURIComponent(s); } catch { return s; }
};
// Decode then re-encode each segment so values are never double-encoded.
const encodePath = (p) => p.split('/').map((seg) => encodeURIComponent(safeDecode(seg))).join('/');

/**
 * Turn whatever the admin stored in the DB into a browser-ready URL on the file server.
 *
 *   "170000-pic.jpg"                 + defaultFolder "candidates/profile_pictures"
 *                                    -> {FILE}/uploads/candidates/profile_pictures/170000-pic.jpg
 *   "blogs/170000-cover.jpg"         -> {FILE}/uploads/blogs/170000-cover.jpg
 *   "/uploads/testimonials/a.png"    -> {FILE}/uploads/testimonials/a.png
 *   "https://cdn.example.com/a.jpg"  -> unchanged
 *   empty / Builder.io CDN           -> null
 *
 * Mirrors the admin's own src/utils/imageUrl.ts rules.
 */
function directFileUrl(value, defaultFolder) {
  if (typeof value !== 'string') return null;
  const v = value.trim();
  if (!v) return null;

  if (/^https?:\/\//i.test(v)) return BLOCKED.test(v) ? null : v;

  const base = config.fileServerUrl;
  if (v.startsWith('/')) return `${base}${encodePath(v)}`;

  let rel;
  if (v.startsWith('uploads/')) rel = v;
  else if (v.includes('/')) rel = `uploads/${v}`;
  else rel = defaultFolder ? `uploads/${defaultFolder}/${v}` : `uploads/${v}`;

  return `${base}/${encodePath(rel)}`;
}

function proxyIfFileServer(url) {
  if (config.imageMode !== 'proxy' || !url || !config.fileServerUrl) return url;
  if (!url.startsWith(`${config.fileServerUrl}/`)) return url;
  return `${config.publicApiUrl}/api/proxy-file?url=${encodeURIComponent(url)}`;
}

function resolveFileUrl(value, defaultFolder) {
  return proxyIfFileServer(directFileUrl(value, defaultFolder));
}

module.exports = { resolveFileUrl };
