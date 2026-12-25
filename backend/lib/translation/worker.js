'use strict';
const config = require('../config');
const db = require('../db');
const lt = require('./libretranslate');

const BASE_BACKOFF_SECONDS = 30;
const MAX_BACKOFF_SECONDS = 3600;

async function translatePending() {
  const { rows } = await db.query(
    `SELECT source_hash, source_text, attempts FROM arabic_translations
     WHERE status = 'pending' AND next_attempt_at <= now()
     ORDER BY next_attempt_at LIMIT $1`,
    [config.translationBatchSize],
  );
  if (!rows.length || !(await lt.isAvailable())) return 0;

  for (const row of rows) {
    try {
      const translated = await lt.translateBody(row.source_text);
      await db.query(
        `UPDATE arabic_translations
         SET translated_text = $2, status = 'ready', attempts = 0, last_error = NULL, translated_at = now()
         WHERE source_hash = $1`,
        [row.source_hash, translated],
      );
    } catch (err) {
      const attempts = row.attempts + 1;
      const delay = Math.min(BASE_BACKOFF_SECONDS * 2 ** (attempts - 1), MAX_BACKOFF_SECONDS);
      await db.query(
        `UPDATE arabic_translations
         SET attempts = $2, next_attempt_at = now() + make_interval(secs => $3), last_error = $4
         WHERE source_hash = $1`,
        [row.source_hash, attempts, delay, err.message],
      );
    }
  }
  return rows.length;
}

let timer = null;

function start() {
  if (!config.libretranslateUrl || timer) return;
  const tick = async () => {
    try {
      await translatePending();
    } catch (err) {
      console.error('[translation] pass failed:', err.message);
    }
    timer = setTimeout(tick, config.translationPollMs);
    timer.unref();
  };
  timer = setTimeout(tick, 5000);
  timer.unref();
}

module.exports = { start, translatePending };
