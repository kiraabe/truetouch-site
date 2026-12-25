'use strict';
// Read-only: lists public candidate values that have no glossary entry.   npm run translation-report
const db = require('../lib/db');
const { SPECS, CANDIDATE_PUBLIC_WHERE } = require('../lib/translation/entities');
const { uncoveredValues } = require('../lib/translation/worker');

(async () => {
  const spec = SPECS.candidate;
  const { rows } = await db.query(
    `SELECT ${Object.keys(spec.fields).join(', ')} FROM ${spec.table} WHERE ${CANDIDATE_PUBLIC_WHERE}`,
  );
  const counts = new Map();
  for (const row of rows) {
    for (const { field, value } of uncoveredValues(spec, row)) {
      const key = `${field}\t${value}`;
      counts.set(key, (counts.get(key) || 0) + 1);
    }
  }
  console.log(`Public candidates scanned: ${rows.length}`);
  console.log(`Uncovered values: ${counts.size}`);
  for (const [key, count] of [...counts].sort((a, b) => b[1] - a[1])) {
    const [field, value] = key.split('\t');
    console.log(`  ${field}: ${value} (${count})`);
  }
  await db.pool.end();
})().catch(async (err) => {
  console.error('translation-report failed:', err.message);
  await db.pool.end();
  process.exit(1);
});
