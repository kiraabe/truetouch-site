'use strict';
process.env.FILE_SERVER_URL = 'https://files.example.com';
process.env.IMAGE_MODE = '';
process.env.NODE_ENV = 'test';
process.env.DATABASE_URL = 'postgres://u:p@localhost:5432/x';
const test = require('node:test');
const assert = require('node:assert/strict');

// Replace the DB layer with canned rows so no real database is touched.
const calls = [];
const dbPath = require.resolve('../lib/db');
const mockDb = {
  pool: { end: async () => {} },
  checkConnection: async () => {},
  query: async (sql, params) => {
    calls.push({ sql, params });
    if (/information_schema\.columns/.test(sql)) return { rows: ['id', 'contact_id', 'name', 'email', 'phone', 'subject', 'message', 'status'].map((column_name) => ({ column_name })) };
    if (/COUNT\(\*\)/.test(sql)) return { rows: [{ total: 1 }] };
    if (/CROSS JOIN LATERAL UNNEST\(b\.tags\)/.test(sql)) return { rows: [{ tag: 'a' }] };
    if (/FROM blogs/.test(sql)) return { rows: [{
      id: '11111111-1111-1111-1111-111111111111', slug: 'hello', title_en: 'Hello', title_am: null, excerpt_en: 'Ex',
      featured_image: 'blogs/1-c.jpg', author_name: 'A', author_avatar: null, author_role_en: 'Editor',
      publish_date: new Date('2026-01-01'), created_at: new Date('2025-12-01'), reading_time: '3 min', tags: ['a'],
      body_en: '<p>Body</p>', author_bio_en: 'Bio', pull_quote_en: null, previous_post_slug: null, next_post_slug: null, view_count: 4,
    }] };
    if (/FROM testimonials/.test(sql)) return { rows: [{ id: 1, client_name: 'Sam', company_name: 'Co', designation: 'CEO', rating: 5, testimonial_text: 'Great', avatar_image: 'testimonials/x.png' }] };
    if (/SELECT DISTINCT TRIM\(skill_level\)/.test(sql)) return { rows: [{ v: '{Skilled,"Semi-skilled"}' }, { v: 'Organization,Organizatio,Time Management\\\\' }] };
    if (/FROM candidates/.test(sql)) return { rows: [{
      id: '22222222-2222-2222-2222-222222222222', full_name: 'Jane', profession: 'Chef', location: 'Dubai',
      preferred_work_country: 'UAE', profile_picture: 'p.jpg', religion: null, nationality: 'X', gender: 'F', status: 'available',
      skill_level: '{Skilled,"Semi-skilled"}', age: 30, language_skills: '["English"]', resume_url: 'cv.pdf',
    }] };
    return { rows: [] };
  },
  getClient: async () => ({ query: async () => ({ rows: [{ id: 1 }] }), release() {} }),
};
require.cache[dbPath] = { id: dbPath, filename: dbPath, loaded: true, exports: mockDb };

const { buildApp } = require('../app');
let server; let base;
test.before(async () => {
  server = buildApp().listen(0);
  await new Promise((r) => server.once('listening', r));
  base = `http://127.0.0.1:${server.address().port}`;
});
test.after(() => server.close());

const get = (p) => fetch(base + p).then(async (r) => ({ status: r.status, body: await r.json() }));
const post = (p, body) => fetch(base + p, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
  .then(async (r) => ({ status: r.status, body: await r.json() }));

test('blogs list shapes data and resolves image URLs', async () => {
  const { status, body } = await get('/api/blogs');
  assert.equal(status, 200);
  assert.equal(body.total, 1);
  assert.equal(body.data[0].image_url, 'https://files.example.com/uploads/blogs/1-c.jpg');
  assert.match(calls.find((c) => /FROM blogs/.test(c.sql) && !/COUNT/.test(c.sql)).sql, /status = 'published'/);
});

test('blog list filters by tag with parameterized SQL', async () => {
  const { status, body } = await get('/api/blogs?tag=a');
  assert.equal(status, 200);
  assert.equal(body.total, 1);
  const listQuery = calls.filter((call) => /FROM blogs/.test(call.sql) && !/COUNT/.test(call.sql)).at(-1);
  assert.match(listQuery.sql, /\$1 = ANY\(tags\)/);
  assert.deepEqual(listQuery.params, ['a', 10, 0]);
});

test('blog tags return available categories', async () => {
  const { status, body } = await get('/api/blogs/tags');
  assert.equal(status, 200);
  assert.deepEqual(body, ['a']);
});

test('blog detail by slug returns content', async () => {
  const { status, body } = await get('/api/blogs/hello');
  assert.equal(status, 200);
  assert.equal(body.content, '<p>Body</p>');
  assert.equal(body.author.bio, 'Bio');
});

test('testimonials resolve avatars', async () => {
  const { body } = await get('/api/testimonials');
  assert.equal(body.data[0].avatar_url, 'https://files.example.com/uploads/testimonials/x.png');
});

test('candidate SQL never selects private columns', async () => {
  await get('/api/candidates');
  await get('/api/candidates/22222222-2222-2222-2222-222222222222');
  const sql = calls.filter((c) => /FROM candidates/.test(c.sql)).map((c) => c.sql).join('\n');
  for (const secret of ['passport_number', 'phone_number', 'medical_status', 'password_hash', 'SELECT *']) {
    assert.ok(!sql.includes(secret), `SQL must not contain ${secret}`);
  }
});

test('candidate search filters by profession, destination and skill', async () => {
  await get('/api/candidates?profession=Chef&country=UAE&skill=Meal%20Preparation');
  const list = calls.filter((call) => /FROM candidates/.test(call.sql) && !/COUNT/.test(call.sql)).at(-1);
  assert.match(list.sql, /LOWER\(TRIM\(job_category\)\) = LOWER\(\$1\)/);
  assert.match(list.sql, /LOWER\(TRIM\(preferred_work_country\)\) = LOWER\(\$2\)/);
  assert.match(list.sql, /skill_level ILIKE \$3/);
  assert.deepEqual(list.params, ['Chef', 'UAE', '%Meal Preparation%', 100, 0]);
});

test('candidate filter options include parsed skill values', async () => {
  const { status, body } = await get('/api/candidates/filter-options');
  assert.equal(status, 200);
  assert.deepEqual(body.skillLevels, ['Organization', 'Semi-skilled', 'Skilled']);
});

test('candidate detail shapes skills, languages and cv', async () => {
  const { status, body } = await get('/api/candidates/22222222-2222-2222-2222-222222222222');
  assert.equal(status, 200);
  assert.deepEqual(body.skills, ['Skilled', 'Semi-skilled']);
  assert.deepEqual(body.languages, ['English']);
  assert.equal(body.cv_url, 'https://files.example.com/uploads/candidates/cvs/cv.pdf');
  assert.equal('passport_number' in body, false);
});

test('candidate detail rejects non-UUID ids', async () => {
  assert.equal((await get('/api/candidates/debug')).status, 404);
});

test('contact validates input and honours the honeypot', async () => {
  assert.equal((await post('/api/contact-us', { name: 'A' })).status, 400);
  assert.equal((await post('/api/contact-us', { name: 'A', email: 'bad', subject: 's', message: 'm' })).status, 400);
  const before = calls.length;
  assert.equal((await post('/api/contact-us', { website: 'spam' })).status, 201);
  assert.equal(calls.length, before); // nothing touched the DB
  assert.equal((await post('/api/contact-us', { name: 'A', email: 'a@b.co', subject: 's', message: 'm' })).status, 201);
});

test('removed endpoints stay removed; proxy refuses foreign hosts', async () => {
  assert.equal((await get('/api/contact-us')).status, 404);
  assert.equal((await get('/api/jobs/debug')).status, 404);
  assert.equal((await get('/api/proxy-image?url=' + encodeURIComponent('http://169.254.169.254/'))).status, 403);
});

test('health', async () => {
  assert.equal((await get('/health')).body.status, 'ok');
});
