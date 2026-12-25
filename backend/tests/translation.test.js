'use strict';
process.env.NODE_ENV = 'test';
const test = require('node:test');
const assert = require('node:assert/strict');
const { planMarkdown, joinMarkdown } = require('../lib/translation/libretranslate');
const { arabicFor } = require('../lib/translation/store');
const { agreeAr, nationalityAr } = require('../lib/translation/glossary-ar');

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

test('arabicFor: English requests return the input unchanged', async () => {
  const ar = await arabicFor({ lang: 'en' }, ['Male']);
  assert.equal(ar('Male'), 'Male');
});

test('arabicFor: glossary hits and non-Latin text resolve without the database', async () => {
  const ar = await arabicFor({ lang: 'ar' }, ['Cleaners', 'Addis Ababa', 'አዲስ አበባ, ኢትዮጵያ', null]);
  assert.equal(ar('Cleaners'), 'عمال نظافة');
  assert.equal(ar('Addis Ababa'), 'أديس أبابا');
  assert.equal(ar('አዲስ አበባ, ኢትዮጵያ'), 'أديس أبابا، إثيوبيا');
  assert.equal(ar(null), null);
});

test('gender agreement: female candidates get feminine Arabic, others masculine', async () => {
  const ar = await arabicFor({ lang: 'ar' }, ['Drivers', 'Married', 'Ethiopia', 'Ethiopian', 'ethiopian', 'Philippines', 'philipense']);
  assert.equal(agreeAr('Drivers', 'Female', ar), 'سائقات');
  assert.equal(agreeAr('Drivers', 'Male', ar), 'سائقون');
  assert.equal(agreeAr('Married', 'Female', ar), 'متزوجة');
  assert.equal(agreeAr('Married', 'Other', ar), 'متزوج');
  assert.equal(nationalityAr('Ethiopia', 'Female', ar), 'إثيوبية');
  assert.equal(nationalityAr('ethiopian', 'Male', ar), 'إثيوبي');
  assert.equal(nationalityAr('philipense', 'Female', ar), 'فلبينية');
});

test('gender agreement: English requests keep the original value', async () => {
  const ar = await arabicFor({ lang: 'en' }, ['Drivers']);
  assert.equal(agreeAr('Drivers', 'Female', ar), 'Drivers');
  assert.equal(nationalityAr('Ethiopia', 'Female', ar), 'Ethiopia');
});
