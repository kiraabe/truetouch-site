'use strict';
const router = require('express').Router();
const db = require('../lib/db');
const config = require('../lib/config');
const { resolveFileUrl } = require('../lib/fileUrl');
const { UUID_RE, asyncHandler, clampInt } = require('../lib/http');
const { SPECS, hashSql, pick, pickList, listItems, usableTranslation } = require('../lib/translation/entities');
const { requestedLocale, loadReadyTranslations } = require('../lib/translation/read');

const spec = SPECS.blog;

// Only "published" posts whose publish date has arrived. Drafts AND archived stay private.
const PUBLISHED = `status = 'published' AND (publish_date IS NULL OR publish_date <= NOW())`;

const LIST_COLUMNS = `id, slug, title_en, title_am, excerpt_en, featured_image,
  author_name, author_avatar, author_role_en, publish_date, created_at, reading_time, tags,
  ${hashSql(spec)} AS source_hash`;

function shapeListItem(r, stored) {
  const fields = usableTranslation(stored, r.source_hash);
  return {
    id: r.id,
    slug: r.slug,
    title: pick(fields, 'title_en', r.title_en),
    title_am: r.title_am,
    excerpt: pick(fields, 'excerpt_en', r.excerpt_en),
    image_url: resolveFileUrl(r.featured_image, 'blogs'),
    author: {
      name: r.author_name,
      role: pick(fields, 'author_role_en', r.author_role_en),
      avatar_url: resolveFileUrl(r.author_avatar, 'blogs'),
    },
    published_at: r.publish_date || r.created_at,
    reading_time: pick(fields, 'reading_time', r.reading_time),
    tags: pickList(fields, 'tags', listItems('textlist', r.tags)),
    translated: Boolean(fields),
  };
}

async function list(req, res, defaultLimit) {
  const limit = clampInt(req.query.limit, defaultLimit, 1, 100);
  const offset = clampInt(req.query.offset, 0, 0, 1e6);
  const tag = typeof req.query.tag === 'string' ? req.query.tag.trim() : '';
  const tagFilter = tag ? ' AND $1 = ANY(tags)' : '';
  const filterValues = tag ? [tag] : [];
  const limitParam = `$${filterValues.length + 1}`;
  const offsetParam = `$${filterValues.length + 2}`;
  const [rows, count] = await Promise.all([
    db.query(
      `SELECT ${LIST_COLUMNS} FROM blogs WHERE ${PUBLISHED}${tagFilter}
       ORDER BY publish_date DESC NULLS LAST, created_at DESC LIMIT ${limitParam} OFFSET ${offsetParam}`,
      [...filterValues, limit, offset],
    ),
    db.query(`SELECT COUNT(*)::int AS total FROM blogs WHERE ${PUBLISHED}${tagFilter}`, filterValues),
  ]);
  const stored = await loadReadyTranslations(spec, rows.rows.map((r) => r.id), requestedLocale(req.query));
  res.json({
    data: rows.rows.map((r) => shapeListItem(r, stored.get(String(r.id)))),
    total: count.rows[0].total,
    limit,
    offset,
  });
}

router.get('/blogs/tags', asyncHandler(async (_req, res) => {
  const { rows } = await db.query(
    `SELECT DISTINCT TRIM(t.value) AS tag FROM blogs b
     CROSS JOIN LATERAL UNNEST(b.tags) AS t(value)
     WHERE b.status = 'published' AND (b.publish_date IS NULL OR b.publish_date <= NOW())
       AND TRIM(t.value) <> '' ORDER BY tag ASC`,
  );
  res.json(rows.map(({ tag }) => tag));
}));

// GET /api/blogs?limit=&offset=&tag=&lang=
router.get('/blogs', asyncHandler((req, res) => list(req, res, 10)));

// GET /api/blogs/latest?limit=3&lang=   (declared before /:idOrSlug)
router.get('/blogs/latest', asyncHandler((req, res) => list(req, res, 3)));

// GET /api/blogs/:idOrSlug?lang=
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
  const stored = await loadReadyTranslations(spec, [r.id], requestedLocale(req.query));
  const fields = usableTranslation(stored.get(String(r.id)), r.source_hash);
  const item = shapeListItem(r, stored.get(String(r.id)));
  res.json({
    ...item,
    author: { ...item.author, bio: pick(fields, 'author_bio_en', r.author_bio_en) },
    // Raw HTML/Markdown written in the admin editor: sanitize before rendering.
    content: pick(fields, 'body_en', r.body_en),
    pull_quote: r.pull_quote_en
      ? { text: pick(fields, 'pull_quote_en', r.pull_quote_en), author: r.pull_quote_author }
      : null,
    previous_post_slug: r.previous_post_slug,
    next_post_slug: r.next_post_slug,
    view_count: r.view_count,
  });
}));

module.exports = router;
