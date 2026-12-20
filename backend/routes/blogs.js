'use strict';
const router = require('express').Router();
const db = require('../lib/db');
const config = require('../lib/config');
const { resolveFileUrl } = require('../lib/fileUrl');
const { UUID_RE, asyncHandler, clampInt } = require('../lib/http');

// Only "published" posts whose publish date has arrived. Drafts AND archived stay private.
const PUBLISHED = `status = 'published' AND (publish_date IS NULL OR publish_date <= NOW())`;

const LIST_COLUMNS = `id, slug, title_en, title_am, excerpt_en, featured_image,
  author_name, author_avatar, author_role_en, publish_date, created_at, reading_time, tags`;

function shapeListItem(r) {
  return {
    id: r.id,
    slug: r.slug,
    title: r.title_en,
    title_am: r.title_am,
    excerpt: r.excerpt_en,
    image_url: resolveFileUrl(r.featured_image, 'blogs'),
    author: {
      name: r.author_name,
      role: r.author_role_en,
      avatar_url: resolveFileUrl(r.author_avatar, 'blogs'),
    },
    published_at: r.publish_date || r.created_at,
    reading_time: r.reading_time,
    tags: r.tags || [],
  };
}

async function list(req, res, defaultLimit) {
  const limit = clampInt(req.query.limit, defaultLimit, 1, 100);
  const offset = clampInt(req.query.offset, 0, 0, 1e6);
  const [rows, count] = await Promise.all([
    db.query(
      `SELECT ${LIST_COLUMNS} FROM blogs WHERE ${PUBLISHED}
       ORDER BY publish_date DESC NULLS LAST, created_at DESC LIMIT $1 OFFSET $2`,
      [limit, offset],
    ),
    db.query(`SELECT COUNT(*)::int AS total FROM blogs WHERE ${PUBLISHED}`),
  ]);
  res.json({ data: rows.rows.map(shapeListItem), total: count.rows[0].total, limit, offset });
}

// GET /api/blogs?limit=&offset=
router.get('/blogs', asyncHandler((req, res) => list(req, res, 10)));

// GET /api/blogs/latest?limit=3   (declared before /:idOrSlug)
router.get('/blogs/latest', asyncHandler((req, res) => list(req, res, 3)));

// GET /api/blogs/:idOrSlug
router.get('/blogs/:idOrSlug', asyncHandler(async (req, res) => {
  const key = req.params.idOrSlug;
  const byId = UUID_RE.test(key);
  const { rows } = await db.query(
    `SELECT ${LIST_COLUMNS}, body_en, author_bio_en, pull_quote_en, pull_quote_author,
            previous_post_slug, next_post_slug, view_count
     FROM blogs WHERE ${byId ? 'id' : 'slug'} = $1 AND ${PUBLISHED}`,
    [key],
  );
  if (!rows.length) return res.status(404).json({ error: 'Blog not found' });

  const r = rows[0];
  if (config.countBlogViews) {
    db.query('UPDATE blogs SET view_count = view_count + 1 WHERE id = $1', [r.id]).catch(() => {});
  }
  const item = shapeListItem(r);
  res.json({
    ...item,
    author: { ...item.author, bio: r.author_bio_en },
    // Raw HTML/Markdown written in the admin editor: sanitize before rendering.
    content: r.body_en,
    pull_quote: r.pull_quote_en ? { text: r.pull_quote_en, author: r.pull_quote_author } : null,
    previous_post_slug: r.previous_post_slug,
    next_post_slug: r.next_post_slug,
    view_count: r.view_count,
  });
}));

module.exports = router;
