'use strict';
const db = require('../db');

// Only Arabic has translations. Anything else, including a missing parameter, returns the English data.
function requestedLocale(query) {
  return String(query?.lang ?? '').trim().toLowerCase() === 'ar' ? 'ar' : 'en';
}

// Returns Map(id -> { fields, source_hash }) for ready Arabic rows. A failure here (e.g. the tables
// not existing yet) is logged and treated as "no translations", so English responses keep working.
async function loadReadyTranslations(spec, ids, locale) {
  if (locale !== 'ar' || !ids.length) return new Map();
  try {
    const { rows } = await db.query(
      `SELECT ${spec.keyColumn} AS id, fields, source_hash
       FROM ${spec.translations}
       WHERE locale = 'ar' AND status = 'ready' AND ${spec.keyColumn} = ANY($1::${spec.idType}[])`,
      [ids],
    );
    return new Map(rows.map((r) => [String(r.id), r]));
  } catch (err) {
    console.warn(`[translation] could not read ${spec.translations}: ${err.message}`);
    return new Map();
  }
}

module.exports = { requestedLocale, loadReadyTranslations };
