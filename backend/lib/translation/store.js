'use strict';
const { createHash } = require('crypto');
const db = require('../db');
const { lookupFixed } = require('./glossary-ar');

const HAS_LATIN = /[A-Za-z]/;

const hashText = (text) => createHash('sha256').update(text).digest('hex');

const wantsArabic = (query) => String(query?.lang ?? '').trim().toLowerCase() === 'ar';

async function queueMissing(texts) {
  await db.query(
    `INSERT INTO arabic_translations (source_hash, source_text)
     SELECT * FROM UNNEST($1::text[], $2::text[])
     ON CONFLICT (source_hash) DO NOTHING`,
    [texts.map(hashText), texts],
  );
}

// Returns a function that maps an English string to Arabic when a glossary entry or saved translation exists.
// Otherwise it returns the English string unchanged and queues it for background translation.
// English requests and non-Latin text never touch the database.
async function arabicFor(query, texts) {
  if (!wantsArabic(query)) return (text) => text;

  const unique = [...new Set(texts.filter((text) => typeof text === 'string'
    && (HAS_LATIN.test(text) || lookupFixed(text))))];
  const known = new Map();
  const unknown = [];
  for (const text of unique) {
    const hit = lookupFixed(text);
    if (hit) known.set(text, hit);
    else unknown.push(text);
  }

  if (unknown.length) {
    try {
      const hashes = unknown.map(hashText);
      const { rows } = await db.query(
        `SELECT source_hash, translated_text FROM arabic_translations
         WHERE status = 'ready' AND source_hash = ANY($1::text[])`,
        [hashes],
      );
      const ready = new Map(rows.map((r) => [r.source_hash, r.translated_text]));
      const missing = [];
      unknown.forEach((text, i) => {
        if (ready.has(hashes[i])) known.set(text, ready.get(hashes[i]));
        else missing.push(text);
      });
      if (missing.length) await queueMissing(missing);
    } catch (err) {
      console.warn(`[translation] lookup failed, serving English: ${err.message}`);
    }
  }

  return (text) => known.get(text) ?? text;
}

module.exports = { arabicFor, wantsArabic };
