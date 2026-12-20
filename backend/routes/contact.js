'use strict';
const router = require('express').Router();
const rateLimit = require('express-rate-limit');
const db = require('../lib/db');
const config = require('../lib/config');
const { asyncHandler } = require('../lib/http');

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const str = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

const limiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, error: 'Too many messages. Please try again later.' },
});

function validate(body = {}) {
  const payload = {
    name: str(body.name || body.username, 255),
    email: str(body.email, 255),
    phone: str(body.phone, 20) || 'N/A', // admin requires a phone value
    subject: str(body.subject, 255),
    message: str(body.message, 5000),
  };
  const errors = [];
  if (!payload.name) errors.push('name is required');
  if (!EMAIL_RE.test(payload.email)) errors.push('a valid email is required');
  if (!payload.subject) errors.push('subject is required');
  if (!payload.message) errors.push('message is required');
  return { payload, errors };
}

// Preferred path: let the admin API create it, so admin notifications AND its live (SSE)
// event fire. Returns true on success, false to fall back to a direct insert.
async function forwardToAdmin(payload) {
  if (!config.adminApiUrl) return false;
  try {
    const res = await fetch(`${config.adminApiUrl}/contact-us`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...payload, username: payload.name }),
      signal: AbortSignal.timeout(10000),
    });
    if (res.ok) return true;
    console.warn(`[contact] admin API answered ${res.status}, falling back to direct insert`);
  } catch (err) {
    console.warn('[contact] admin API unreachable, falling back to direct insert:', err.message);
  }
  return false;
}

// The admin schema names the column `name`; the old landing created `username`.
// Detect which one this database has instead of assuming.
let contactColumns = null;
async function getContactColumns() {
  if (contactColumns) return contactColumns;
  const { rows } = await db.query(
    `SELECT column_name FROM information_schema.columns
     WHERE table_schema = current_schema() AND table_name = 'contact_us'`,
  );
  if (!rows.length) throw new Error('contact_us table does not exist');
  contactColumns = new Set(rows.map((r) => r.column_name));
  return contactColumns;
}

// Same effect as the admin's POST /api/contact-us (row + one notification per active
// admin) except the live SSE push, which only the admin process can send.
async function insertDirect(payload) {
  const cols = await getContactColumns();
  const names = [cols.has('name') ? 'name' : 'username', 'email', 'phone', 'subject', 'message'];
  const values = [payload.name, payload.email, payload.phone, payload.subject, payload.message];
  if (cols.has('status')) { names.push('status'); values.push('new'); }

  const client = await db.getClient();
  try {
    await client.query('BEGIN');
    const ins = await client.query(
      `INSERT INTO contact_us (${names.join(', ')})
       VALUES (${names.map((_, i) => `$${i + 1}`).join(', ')}) RETURNING *`,
      values,
    );
    const row = ins.rows[0];

    try {
      await client.query('SAVEPOINT notify');
      await client.query(
        `INSERT INTO notifications (user_id, target, description, type, status, location, location_label, readed, related_entity_id, related_entity_type)
         SELECT user_id, $1, $2, $3, $4, $5, $6, $7, $8, $9 FROM users
         WHERE LOWER(TRIM(authority::text)) LIKE '%admin%' AND is_active = true`,
        ['admin', `New contact message received from ${payload.name}`, 1, 'Pending',
          '/contact-us', 'Contact Messages', false, row.contact_id || row.id, 'contact_message'],
      );
      await client.query('RELEASE SAVEPOINT notify');
    } catch (err) {
      // The message itself must never be lost because a notification failed.
      await client.query('ROLLBACK TO SAVEPOINT notify');
      console.warn('[contact] notification insert skipped:', err.message);
    }
    await client.query('COMMIT');
  } catch (err) {
    await client.query('ROLLBACK').catch(() => {});
    throw err;
  } finally {
    client.release();
  }
}

// POST /api/contact-us  { name|username, email, phone?, subject, message }
router.post('/contact-us', limiter, asyncHandler(async (req, res) => {
  // Honeypot: a hidden field named "website" that real visitors never fill in.
  if (req.body && req.body.website) {
    return res.status(201).json({ success: true, message: 'Your message has been received.' });
  }

  const { payload, errors } = validate(req.body);
  if (errors.length) return res.status(400).json({ success: false, error: 'Validation failed', details: errors });

  if (!(await forwardToAdmin(payload))) await insertDirect(payload);
  res.status(201).json({ success: true, message: 'Your message has been received. We will contact you soon.' });
}));

module.exports = router;
