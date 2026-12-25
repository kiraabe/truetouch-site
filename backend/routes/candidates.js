'use strict';
const router = require('express').Router();
const db = require('../lib/db');
const config = require('../lib/config');
const { resolveFileUrl } = require('../lib/fileUrl');
const { parseList } = require('../lib/parse');
const { UUID_RE, asyncHandler, clampInt } = require('../lib/http');
const { SPECS, CANDIDATE_PUBLIC_WHERE, hashSql, pick, pickList, usableTranslation } = require('../lib/translation/entities');
const { lookupFixed } = require('../lib/translation/glossary-ar');
const { requestedLocale, loadReadyTranslations } = require('../lib/translation/read');

const spec = SPECS.candidate;
const PHOTO_DIR = 'candidates/profile_pictures';
const CV_DIR = 'candidates/cvs';

// Only candidates the admin marks "available" and that have a photo are public.
const PUBLIC_LIST = CANDIDATE_PUBLIC_WHERE;

// Explicit allow-list. passport_number, phone_number, medical_status and
// password_hash are deliberately NEVER selected.
const LIST_COLUMNS = `
  candidate_id AS id, name AS full_name, job_category AS profession,
  current_location AS location, preferred_work_country, profile_picture,
  religion, nationality, gender, LOWER(TRIM(status)) AS status, skill_level,
  COALESCE(EXTRACT(YEAR FROM age(date_of_birth))::int, age) AS age,
  ${hashSql(spec)} AS source_hash`;

const DETAIL_COLUMNS = `${LIST_COLUMNS},
  marital_status, education_level, language_skills, city, country, resume_url`;

function shapeListItem(r, stored) {
  const fields = usableTranslation(stored, r.source_hash);
  const skillsEnglish = parseList(r.skill_level);
  const skills = pickList(fields, 'skill_level', skillsEnglish);
  return {
    id: r.id,
    full_name: r.full_name,
    profession: pick(fields, 'job_category', r.profession),
    location: pick(fields, 'current_location', r.location),
    preferred_work_country: pick(fields, 'preferred_work_country', r.preferred_work_country),
    religion: pick(fields, 'religion', r.religion),
    nationality: pick(fields, 'nationality', r.nationality),
    gender: pick(fields, 'gender', r.gender),
    age: r.age,
    status: r.status,
    skills,
    skill_level: skills.join(', '),
    profile_picture_url: resolveFileUrl(r.profile_picture, PHOTO_DIR),
    translated: Boolean(fields),
  };
}

// GET /api/candidates?limit=&offset=&q=&profession=&location=&country=&religion=&skill=&lang=
router.get('/candidates', asyncHandler(async (req, res) => {
  const limit = clampInt(req.query.limit, 100, 1, 500);
  const offset = clampInt(req.query.offset, 0, 0, 1e6);

  const where = [PUBLIC_LIST];
  const params = [];
  const exact = { profession: 'job_category', location: 'current_location', country: 'preferred_work_country', religion: 'religion' };
  for (const [param, col] of Object.entries(exact)) {
    const v = typeof req.query[param] === 'string' ? req.query[param].trim() : '';
    if (v) { params.push(v); where.push(`LOWER(TRIM(${col})) = LOWER($${params.length})`); }
  }
  const q = typeof req.query.q === 'string' ? req.query.q.trim().slice(0, 100) : '';
  if (q) {
    params.push(`%${q.replace(/[%_\\]/g, '\\$&')}%`);
    where.push(`(name ILIKE $${params.length} OR job_category ILIKE $${params.length})`);
  }
  const skill = typeof req.query.skill === 'string' ? req.query.skill.trim().slice(0, 100) : '';
  if (skill) {
    params.push(`%${skill.replace(/[%_\\]/g, '\\$&')}%`);
    where.push(`skill_level ILIKE $${params.length}`);
  }
  const whereSql = where.join(' AND ');

  const [list, count] = await Promise.all([
    db.query(
      `SELECT ${LIST_COLUMNS} FROM candidates WHERE ${whereSql}
       ORDER BY created_at DESC NULLS LAST, id DESC LIMIT $${params.length + 1} OFFSET $${params.length + 2}`,
      [...params, limit, offset],
    ),
    db.query(`SELECT COUNT(*)::int AS total FROM candidates WHERE ${whereSql}`, params),
  ]);

  const stored = await loadReadyTranslations(spec, list.rows.map((r) => r.id), requestedLocale(req.query));
  res.json({ data: list.rows.map((r) => shapeListItem(r, stored.get(String(r.id)))), total: count.rows[0].total, limit, offset });
}));

// GET /api/candidates/filter-options?lang=ar
// Values stay English (they are search keys). With lang=ar, `labels` maps each value that has a glossary entry.
router.get('/candidates/filter-options', asyncHandler(async (req, res) => {
  // Column names are constants (never user input), so interpolation is safe.
  const distinct = async (col, publicOnly = true) => {
    const where = publicOnly ? PUBLIC_LIST : 'TRUE';
    const { rows } = await db.query(
      `SELECT DISTINCT TRIM(${col}) AS v FROM candidates
       WHERE ${where} AND ${col} IS NOT NULL AND TRIM(${col}) <> '' ORDER BY v`,
    );
    return rows.map((r) => r.v);
  };
  const [professions, locations, preferredWorkCountries, religions, rawSkills] = await Promise.all([
    distinct('job_category', false),
    distinct('current_location'),
    distinct('preferred_work_country', false),
    distinct('religion'),
    distinct('skill_level', false),
  ]);
  const skillLevels = [...new Set(rawSkills.flatMap(parseList))]
    .filter((skill) => /^[\p{L}\p{N}][\p{L}\p{N} &/()+,-]*$/u.test(skill))
    .filter((skill, _, skills) => !skills.some((other) => other.length > skill.length && other.startsWith(skill)))
    .sort();

  const body = { professions, locations, preferredWorkCountries, religions, skillLevels };
  if (requestedLocale(req.query) === 'ar') {
    const all = [...professions, ...locations, ...preferredWorkCountries, ...religions, ...skillLevels];
    body.labels = Object.fromEntries(all.flatMap((v) => {
      const hit = lookupFixed(v);
      return hit ? [[v, hit]] : [];
    }));
  }
  res.json(body);
}));

// GET /api/candidates/:id?lang=ar  (UUID)
router.get('/candidates/:id', asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!UUID_RE.test(id)) return res.status(404).json({ error: 'Candidate not found' });

  const { rows } = await db.query(
    `SELECT ${DETAIL_COLUMNS} FROM candidates
     WHERE candidate_id = $1 AND LOWER(TRIM(status)) = 'available'`,
    [id],
  );
  if (!rows.length) return res.status(404).json({ error: 'Candidate not found' });

  const r = rows[0];
  const stored = await loadReadyTranslations(spec, [r.id], requestedLocale(req.query));
  const fields = usableTranslation(stored.get(String(r.id)), r.source_hash);
  const languagesEnglish = parseList(r.language_skills);
  res.json({
    ...shapeListItem(r, stored.get(String(r.id))),
    marital_status: pick(fields, 'marital_status', r.marital_status),
    education_level: pick(fields, 'education_level', r.education_level),
    languages: pickList(fields, 'language_skills', languagesEnglish),
    city: pick(fields, 'city', r.city),
    country: pick(fields, 'country', r.country),
    cv_url: config.exposeCandidateCv ? resolveFileUrl(r.resume_url, CV_DIR) : null,
  });
}));

module.exports = router;
