'use strict';
const config = require('../config');
const db = require('../db');
const { SPECS, hashSql, listItems } = require('./entities');
const { lookupFixed } = require('./glossary-ar');
const lt = require('./libretranslate');

const LOCALE = 'ar';
const BASE_BACKOFF_SECONDS = 30;
const MAX_BACKOFF_SECONDS = 3600;

// LibreTranslate only reads English, so text without Latin letters (e.g. Amharic script) is kept as written.
const isEnglish = (text) => /[A-Za-z]/.test(text);

// Splits one record's translatable values into glossary hits, text jobs and body jobs.
function planRecord(spec, row) {
  const out = {};
  const textJobs = [];
  const bodyJobs = [];
  for (const [name, kind] of Object.entries(spec.fields)) {
    const raw = row[name];
    if (kind === 'list' || kind === 'textlist') {
      const items = listItems(kind, raw);
      out[name] = items.map(() => null);
      items.forEach((item, index) => {
        const hit = kind === 'list' ? lookupFixed(item) : null;
        if (hit) out[name][index] = hit;
        else if (!isEnglish(item)) out[name][index] = item;
        else textJobs.push({ target: out[name], index, text: item });
      });
    } else if (kind === 'body') {
      if (raw && raw.trim() && isEnglish(raw)) bodyJobs.push({ name, text: raw });
    } else if (raw && String(raw).trim()) {
      const hit = kind === 'fixed' ? lookupFixed(raw) : null;
      if (hit) out[name] = hit;
      else if (!isEnglish(String(raw))) out[name] = String(raw);
      else textJobs.push({ target: out, key: name, text: String(raw) });
    }
  }
  return { out, textJobs, bodyJobs };
}

// Values the glossary can't cover, for the uncovered-values report.
function uncoveredValues(spec, row) {
  const values = [];
  for (const [name, kind] of Object.entries(spec.fields)) {
    if (kind !== 'fixed' && kind !== 'list') continue;
    const items = kind === 'list' ? listItems('list', row[name]) : [row[name]].filter((v) => v && String(v).trim());
    for (const item of items) if (!lookupFixed(item)) values.push({ field: name, value: String(item).trim() });
  }
  return values;
}

async function translateRecord(spec, row) {
  const { out, textJobs, bodyJobs } = planRecord(spec, row);
  const texts = textJobs.map((j) => j.text);
  const translatedTexts = await lt.translateTexts(texts, 'text');
  textJobs.forEach((job, i) => {
    if (job.index !== undefined) job.target[job.index] = translatedTexts[i];
    else job.target[job.key] = translatedTexts[i];
  });
  for (const { name, text } of bodyJobs) out[name] = await lt.translateBody(text);
  return out;
}

async function loadStoredStatus(spec) {
  const { rows } = await db.query(
    `SELECT ${spec.keyColumn} AS id, source_hash, status, attempts, next_attempt_at
     FROM ${spec.translations} WHERE locale = $1`,
    [LOCALE],
  );
  return new Map(rows.map((r) => [String(r.id), r]));
}

async function saveReady(spec, id, fields, sourceHash) {
  await db.query(
    `INSERT INTO ${spec.translations} (${spec.keyColumn}, locale, fields, source_hash, status, attempts, next_attempt_at, last_error, translated_at)
     VALUES ($1, $2, $3, $4, 'ready', 0, now(), NULL, now())
     ON CONFLICT (${spec.keyColumn}, locale) DO UPDATE SET
       fields = EXCLUDED.fields, source_hash = EXCLUDED.source_hash, status = 'ready',
       attempts = 0, next_attempt_at = now(), last_error = NULL, translated_at = now()`,
    [id, LOCALE, JSON.stringify(fields), sourceHash],
  );
}

async function savePending(spec, id, sourceHash, attempts, message) {
  const delay = Math.min(BASE_BACKOFF_SECONDS * 2 ** (attempts - 1), MAX_BACKOFF_SECONDS);
  await db.query(
    `INSERT INTO ${spec.translations} (${spec.keyColumn}, locale, fields, source_hash, status, attempts, next_attempt_at, last_error)
     VALUES ($1, $2, '{}'::jsonb, $3, 'pending', $4, now() + make_interval(secs => $5), $6)
     ON CONFLICT (${spec.keyColumn}, locale) DO UPDATE SET
       fields = '{}'::jsonb, source_hash = EXCLUDED.source_hash, status = 'pending',
       attempts = EXCLUDED.attempts, next_attempt_at = EXCLUDED.next_attempt_at, last_error = EXCLUDED.last_error`,
    [id, LOCALE, sourceHash, attempts, delay, message.slice(0, 500)],
  );
}

async function removeStale(spec, id) {
  await db.query(`DELETE FROM ${spec.translations} WHERE ${spec.keyColumn} = $1 AND locale = $2`, [id, LOCALE]);
}

async function processEntity(name, spec, limit, stats) {
  const sourceRows = await db.query(
    `SELECT ${spec.idColumn} AS id, ${Object.keys(spec.fields).join(', ')}, ${hashSql(spec)} AS source_hash
     FROM ${spec.table} WHERE ${spec.where}`,
  );
  const stored = await loadStoredStatus(spec);
  const now = Date.now();
  let done = 0;

  for (const row of sourceRows.rows) {
    if (done >= limit) break;
    const id = String(row.id);
    const current = stored.get(id);
    if (current && current.source_hash !== row.source_hash) {
      await removeStale(spec, row.id);
      stored.delete(id);
    } else if (current && current.status === 'ready') {
      continue;
    } else if (current && new Date(current.next_attempt_at).getTime() > now) {
      continue;
    }

    done += 1;
    const attempts = (current && current.source_hash === row.source_hash ? current.attempts : 0) + 1;
    try {
      const fields = await translateRecord(spec, row);
      await saveReady(spec, row.id, fields, row.source_hash);
      stats.translated += 1;
    } catch (err) {
      await savePending(spec, row.id, row.source_hash, attempts, err.message);
      stats.failed += 1;
      console.warn(`[translation] ${name} ${id} failed (attempt ${attempts}): ${err.message}`);
    }
  }
  return done;
}

// One pass over every entity. Returns counts; never throws, so the server keeps serving English.
async function runPass({ limit = config.translationBatchSize } = {}) {
  const stats = { translated: 0, failed: 0, skippedBecauseUnavailable: false };
  if (!config.libretranslateUrl) return stats;
  if (!(await lt.isAvailable())) {
    stats.skippedBecauseUnavailable = true;
    return stats;
  }
  try {
    for (const [name, spec] of Object.entries(SPECS)) {
      await processEntity(name, spec, limit, stats);
    }
  } catch (err) {
    console.error('[translation] pass failed:', err.message);
  }
  return stats;
}

let timer = null;

function start() {
  if (!config.libretranslateUrl || timer) return;
  const tick = async () => {
    await runPass();
    timer = setTimeout(tick, config.translationPollMs);
    timer.unref();
  };
  timer = setTimeout(tick, 5000);
  timer.unref();
}

module.exports = { start, runPass, planRecord, uncoveredValues, translateRecord };
