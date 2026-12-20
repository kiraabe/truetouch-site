'use strict';
const router = require('express').Router();
const db = require('../lib/db');
const { resolveFileUrl } = require('../lib/fileUrl');
const { asyncHandler } = require('../lib/http');

// GET /api/testimonials
router.get('/testimonials', asyncHandler(async (req, res) => {
  const { rows } = await db.query(
    `SELECT id, client_name, company_name, designation, rating, testimonial_text, avatar_image
     FROM testimonials WHERE status = 'active'
     ORDER BY display_order ASC, created_at DESC`,
  );
  res.json({
    data: rows.map((r) => ({
      id: r.id,
      client_name: r.client_name,
      company_name: r.company_name,
      designation: r.designation,
      rating: r.rating,
      text: r.testimonial_text,
      avatar_url: resolveFileUrl(r.avatar_image, 'testimonials'),
    })),
    total: rows.length,
  });
}));

module.exports = router;
