'use strict';
process.env.NODE_ENV = 'test';
const test = require('node:test');
const assert = require('node:assert/strict');
const { planMarkdown, joinMarkdown } = require('../lib/translation/libretranslate');
const { planRecord } = require('../lib/translation/worker');
const { SPECS } = require('../lib/translation/entities');

const MARKDOWN = [
  '## Preparing for work',
  '',
  'Read [our guide](https://example.com/guide) before you travel.',
  '',
  '![Map](https://example.com/a.png)',
  '',
  '- Keep copies of `passport` documents',
  '',
  '```js',
  'const x = "[not a link](https://example.com/code)";',
  '```',
].join('\n');

const translateAll = (plan) => plan.texts.map((t) => `AR(${t})`);

test('planMarkdown: identity translation reproduces the source exactly', () => {
  const plan = planMarkdown(MARKDOWN);
  assert.equal(joinMarkdown(plan, plan.texts), MARKDOWN);
});

test('planMarkdown: links, images, code and block markers are never sent for translation', () => {
  const plan = planMarkdown(MARKDOWN);
  const output = joinMarkdown(plan, translateAll(plan));
  assert.match(output, /^## AR\(Preparing for work\)/);
  assert.match(output, /\[AR\(our guide\)\]\(https:\/\/example\.com\/guide\)/);
  assert.match(output, /!\[Map\]\(https:\/\/example\.com\/a\.png\)/);
  assert.match(output, /- AR\(Keep copies of\) `passport` AR\(documents\)/);
  assert.ok(output.includes('const x = "[not a link](https://example.com/code)";'));
  assert.ok(!plan.texts.some((t) => t.includes('https://')));
});

test('planMarkdown: prose keeps its surrounding whitespace', () => {
  const plan = planMarkdown('  Indented line  ');
  assert.equal(joinMarkdown(plan, translateAll(plan)), '  AR(Indented line)  ');
});

test('planRecord: glossary hits, English text and non-Latin values', () => {
  const spec = SPECS.candidate;
  const row = {
    job_category: 'Cleaners',
    skill_level: 'Entry, Defensive Driving',
    current_location: 'አዲስ አበባ, ኢትዮጵያ',
    city: 'Addis Ababa',
    country: null,
  };
  const { out, textJobs } = planRecord(spec, row);
  assert.equal(out.job_category, 'عمال نظافة');
  assert.equal(out.current_location, 'አዲስ አበባ, ኢትዮጵያ');
  assert.equal(out.city, 'أديس أبابا');
  assert.deepEqual(out.skill_level, ['مبتدئ', null]);
  assert.deepEqual(textJobs.map((j) => j.text), ['Defensive Driving']);
  assert.equal('country' in out, false);
});
