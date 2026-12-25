'use strict';
const { parseList } = require('../parse');

// Field kinds:
//   fixed    one short value; glossary first, LibreTranslate otherwise
//   list     a comma/JSON-style list stored as text; each item translated separately
//   textlist a Postgres text[] (tags); each item translated as text
//   text     free text
//   body     HTML or Markdown; markup is preserved

const CANDIDATE_PUBLIC_WHERE = `profile_picture IS NOT NULL AND TRIM(profile_picture) <> '' AND LOWER(TRIM(status)) = 'available'`;
const BLOG_PUBLISHED_WHERE = `status = 'published' AND (publish_date IS NULL OR publish_date <= NOW())`;
const TESTIMONIAL_ACTIVE_WHERE = `status = 'active'`;

const SPECS = {
  candidate: {
    table: 'candidates',
    idColumn: 'candidate_id',
    idType: 'uuid',
    translations: 'candidate_translations',
    keyColumn: 'candidate_id',
    where: CANDIDATE_PUBLIC_WHERE,
    fields: {
      job_category: 'fixed',
      skill_level: 'list',
      language_skills: 'list',
      current_location: 'fixed',
      city: 'fixed',
      country: 'fixed',
      preferred_work_country: 'fixed',
      nationality: 'fixed',
      religion: 'fixed',
      gender: 'fixed',
      marital_status: 'fixed',
      education_level: 'fixed',
    },
  },
  blog: {
    table: 'blogs',
    idColumn: 'id',
    idType: 'uuid',
    translations: 'blog_translations',
    keyColumn: 'blog_id',
    where: BLOG_PUBLISHED_WHERE,
    fields: {
      title_en: 'text',
      excerpt_en: 'text',
      body_en: 'body',
      author_role_en: 'text',
      author_bio_en: 'text',
      pull_quote_en: 'text',
      reading_time: 'text',
      tags: 'textlist',
    },
  },
  testimonial: {
    table: 'testimonials',
    idColumn: 'id',
    idType: 'integer',
    translations: 'testimonial_translations',
    keyColumn: 'testimonial_id',
    where: TESTIMONIAL_ACTIVE_WHERE,
    fields: {
      designation: 'text',
      testimonial_text: 'text',
    },
  },
};

// SQL expression for a record's source hash. Computing it in SQL lets list endpoints check staleness
// without loading blog bodies. Also used by the worker, so both sides always agree.
function hashSql(spec) {
  const parts = Object.keys(spec.fields).map((name) => `COALESCE(${name}::text, '')`);
  return `md5(concat_ws(E'\\x1f', ${parts.join(', ')}))`;
}

// Returns { fields, source_hash } for a stored Arabic row when it still matches the English source, else null.
function usableTranslation(stored, currentHash) {
  if (!stored || stored.source_hash !== currentHash) return null;
  return stored.fields;
}

// Picks translated text when available, else the English value.
function pick(fields, name, english) {
  const value = fields?.[name];
  return typeof value === 'string' && value ? value : english;
}

function pickList(fields, name, english) {
  const value = fields?.[name];
  return Array.isArray(value) && value.length === english.length ? value : english;
}

// Items a list field contributes, in the same order the read path uses.
function listItems(kind, raw) {
  const items = kind === 'list' ? parseList(raw ?? '') : (Array.isArray(raw) ? raw.map(String) : []);
  return items.map((s) => s.trim()).filter(Boolean);
}

module.exports = { SPECS, CANDIDATE_PUBLIC_WHERE, hashSql, usableTranslation, pick, pickList, listItems };
