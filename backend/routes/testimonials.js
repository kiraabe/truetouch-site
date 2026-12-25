'use strict';
const router = require('express').Router();
const db = require('../lib/db');
const { resolveFileUrl } = require('../lib/fileUrl');
const { asyncHandler } = require('../lib/http');
const { SPECS, hashSql, pick, usableTranslation } = require('../lib/translation/entities');
const { requestedLocale, loadReadyTranslations } = require('../lib/translation/read');

const spec = SPECS.testimonial;

// GET /api/testimonials?lang=
router.get('/testimonials', asyncHandler(async (req, res) => {
  const { rows } = await db.query(
    `SELECT id, client_name, company_name, designation, rating, testimonial_text, avatar_image,
            ${hashSql(spec)} AS source_hash
     FROM testimonials WHERE status = 'active'
     ORDER BY display_order ASC, created_at DESC`,
  );
  const stored = await loadReadyTranslations(spec, rows.map((r) => r.id), requestedLocale(req.query));
  res.json({
    data: rows.map((r) => {
      const fields = usableTranslation(stored.get(String(r.id)), r.source_hash);
      return {
        id: r.id,
        client_name: r.client_name,
        company_name: r.company_name,
        designation: pick(fields, 'designation', r.designation),
        rating: r.rating,
        text: pick(fields, 'testimonial_text', r.testimonial_text),
        avatar_url: resolveFileUrl(r.avatar_image, 'testimonials'),
        translated: Boolean(fields),
      };
    }),
    total: rows.length,
  });
}));

module.exports = router;
