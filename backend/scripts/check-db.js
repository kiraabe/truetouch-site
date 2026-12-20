'use strict';
// Read-only sanity check: can we reach the DB and the file server, and does the
// admin-owned schema have the tables/columns this API selects?   npm run check-db
const config = require('../lib/config');
const db = require('../lib/db');

const EXPECTED = {
  candidates: ['candidate_id', 'name', 'profile_picture', 'resume_url', 'gender', 'age', 'date_of_birth', 'nationality', 'religion',
    'marital_status', 'job_category', 'skill_level', 'education_level', 'language_skills', 'city', 'country',
    'current_location', 'preferred_work_country', 'status', 'created_at'],
  blogs: ['id', 'slug', 'title_en', 'title_am', 'excerpt_en', 'body_en', 'featured_image', 'author_name', 'author_avatar',
    'author_role_en', 'author_bio_en', 'publish_date', 'reading_time', 'tags', 'pull_quote_en', 'pull_quote_author',
    'status', 'previous_post_slug', 'next_post_slug', 'view_count', 'created_at'],
  testimonials: ['id', 'client_name', 'company_name', 'designation', 'avatar_image', 'rating', 'testimonial_text',
    'status', 'display_order', 'created_at'],
  contact_us: ['id', 'email', 'phone', 'subject', 'message', 'status'],
  notifications: ['user_id', 'target', 'description', 'type', 'status', 'location', 'location_label', 'readed',
    'related_entity_id', 'related_entity_type'],
  users: ['user_id', 'authority', 'is_active'],
};

(async () => {
  let problems = 0;
  const ok = (m) => console.log(`  ✓ ${m}`);
  const bad = (m) => { problems += 1; console.log(`  ✗ ${m}`); };

  console.log('Database');
  try { await db.checkConnection(); ok('connected'); } catch (e) { bad(`cannot connect: ${e.message}`); await db.pool.end(); process.exit(1); }

  const { rows } = await db.query(
    `SELECT table_name, column_name FROM information_schema.columns WHERE table_schema = current_schema()`,
  );
  const have = {};
  rows.forEach((r) => { (have[r.table_name] ||= new Set()).add(r.column_name); });

  for (const [table, cols] of Object.entries(EXPECTED)) {
    if (!have[table]) { bad(`table "${table}" is missing`); continue; }
    const missing = cols.filter((c) => !have[table].has(c));
    missing.length ? bad(`${table}: missing columns ${missing.join(', ')}`) : ok(`${table}`);
  }
  if (have.contact_us && !have.contact_us.has('name') && !have.contact_us.has('username')) bad('contact_us has neither "name" nor "username"');
  if (have.contact_us && have.contact_us.has('username') && !have.contact_us.has('name')) {
    console.log('  ! contact_us uses the old "username" column (the admin expects "name"). The API adapts, but the admin may not display these rows.');
  }

  console.log('Public data (what the website will actually see)');
  const count = async (label, sql) => { try { ok(`${label}: ${(await db.query(sql)).rows[0].n}`); } catch (e) { bad(`${label}: ${e.message}`); } };
  await count('available candidates with a photo', `SELECT COUNT(*)::int AS n FROM candidates WHERE profile_picture IS NOT NULL AND TRIM(profile_picture) <> '' AND LOWER(TRIM(status)) = 'available'`);
  await count('published blog posts', `SELECT COUNT(*)::int AS n FROM blogs WHERE status = 'published'`);
  await count('active testimonials', `SELECT COUNT(*)::int AS n FROM testimonials WHERE status = 'active'`);

  console.log('File server');
  if (!config.fileServerUrl) bad('FILE_SERVER_URL is not set');
  else {
    try {
      const r = await fetch(`${config.fileServerUrl}/health`, { signal: AbortSignal.timeout(15000) });
      r.ok ? ok(`${config.fileServerUrl} reachable (/health ${r.status})`) : bad(`${config.fileServerUrl}/health answered ${r.status}`);
    } catch (e) { bad(`${config.fileServerUrl} unreachable: ${e.message}`); }
  }

  await db.pool.end();
  console.log(problems ? `\n${problems} problem(s) found.` : '\nAll checks passed.');
  process.exit(problems ? 1 : 0);
})();
