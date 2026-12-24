'use strict';
const router = require('express').Router();
const db = require('../lib/db');
const config = require('../lib/config');
const { resolveFileUrl } = require('../lib/fileUrl');
const { parseList } = require('../lib/parse');
const { UUID_RE, asyncHandler, clampInt } = require('../lib/http');

const PHOTO_DIR = 'candidates/profile_pictures';
const CV_DIR = 'candidates/cvs';

// Only candidates the admin marks "available" and that have a photo are public.
const PUBLIC_LIST = `profile_picture IS NOT NULL AND TRIM(profile_picture) <> '' AND LOWER(TRIM(status)) = 'available'`;

// Explicit allow-list. passport_number, phone_number, medical_status and
// password_hash are deliberately NEVER selected.
const LIST_COLUMNS = `
  candidate_id AS id, name AS full_name, job_category AS profession,
  current_location AS location, preferred_work_country, profile_picture,
  religion, nationality, gender, LOWER(TRIM(status)) AS status, skill_level,
  COALESCE(EXTRACT(YEAR FROM age(date_of_birth))::int, age) AS age`;

const DETAIL_COLUMNS = `${LIST_COLUMNS},
  marital_status, education_level, language_skills, city, country, resume_url`;

function shapeListItem(r) {
  const skills = parseList(r.skill_level);
  return {
    id: r.id,
    full_name: r.full_name,
    profession: r.profession,
    location: r.location,
    preferred_work_country: r.preferred_work_country,
    religion: r.religion,
    nationality: r.nationality,
    gender: r.gender,
    age: r.age,
    status: r.status,
    skills,
    skill_level: skills.join(', '),
    profile_picture_url: resolveFileUrl(r.profile_picture, PHOTO_DIR),
  };
}

// GET /api/candidates?limit=&offset=&q=&profession=&location=&country=&religion=&skill=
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

  res.json({ data: list.rows.map(shapeListItem), total: count.rows[0].total, limit, offset });
}));

// GET /api/candidates/filter-options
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
  res.json({ professions, locations, preferredWorkCountries, religions, skillLevels });
}));

// GET /api/candidates/:id  (UUID)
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
  res.json({
    ...shapeListItem(r),
    marital_status: r.marital_status,
    education_level: r.education_level,
    languages: parseList(r.language_skills),
    city: r.city,
    country: r.country,
    cv_url: config.exposeCandidateCv ? resolveFileUrl(r.resume_url, CV_DIR) : null,
  });
}));

module.exports = router;
