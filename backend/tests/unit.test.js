'use strict';
process.env.FILE_SERVER_URL = 'https://files.example.com/';
process.env.IMAGE_MODE = '';
process.env.NODE_ENV = 'test';
const test = require('node:test');
const assert = require('node:assert/strict');
const config = require('../lib/config');
const { resolveFileUrl } = require('../lib/fileUrl');
const { parseList } = require('../lib/parse');

const withImageMode = (mode, publicApiUrl, fn) => {
  const prev = { imageMode: config.imageMode, publicApiUrl: config.publicApiUrl };
  config.imageMode = mode;
  config.publicApiUrl = publicApiUrl;
  try { fn(); } finally { Object.assign(config, prev); }
};

test('resolveFileUrl: bare filename uses the default folder', () => {
  assert.equal(resolveFileUrl('170-a b.jpg', 'candidates/profile_pictures'),
    'https://files.example.com/uploads/candidates/profile_pictures/170-a%20b.jpg');
});
test('resolveFileUrl: relative path gets /uploads prefix', () => {
  assert.equal(resolveFileUrl('blogs/170-cover.jpg', 'x'), 'https://files.example.com/uploads/blogs/170-cover.jpg');
  assert.equal(resolveFileUrl('uploads/blogs/c.jpg'), 'https://files.example.com/uploads/blogs/c.jpg');
});
test('resolveFileUrl: leading-slash and absolute URLs', () => {
  assert.equal(resolveFileUrl('/uploads/testimonials/a.png'), 'https://files.example.com/uploads/testimonials/a.png');
  assert.equal(resolveFileUrl('https://cdn.example.com/a.jpg'), 'https://cdn.example.com/a.jpg');
});
test('resolveFileUrl: no double encoding, empty and Builder.io are null', () => {
  assert.equal(resolveFileUrl('a%20b.jpg', 'f'), 'https://files.example.com/uploads/f/a%20b.jpg');
  assert.equal(resolveFileUrl('', 'f'), null);
  assert.equal(resolveFileUrl(null, 'f'), null);
  assert.equal(resolveFileUrl('https://cdn.builder.io/api/v1/image/x', 'f'), null);
});

test('resolveFileUrl: IMAGE_MODE unset returns direct file server links', () => {
  withImageMode('', '', () => {
    assert.equal(resolveFileUrl('blogs/170-cover.jpg', 'x'), 'https://files.example.com/uploads/blogs/170-cover.jpg');
  });
});
test('resolveFileUrl: IMAGE_MODE=proxy wraps file server links with a relative proxy path', () => {
  withImageMode('proxy', '', () => {
    assert.equal(resolveFileUrl('blogs/170-a b.jpg', 'x'),
      '/api/proxy-file?url=' + encodeURIComponent('https://files.example.com/uploads/blogs/170-a%20b.jpg'));
    assert.equal(resolveFileUrl('/uploads/testimonials/a.png'),
      '/api/proxy-file?url=' + encodeURIComponent('https://files.example.com/uploads/testimonials/a.png'));
  });
});
test('resolveFileUrl: IMAGE_MODE=proxy prefixes PUBLIC_API_URL when set', () => {
  withImageMode('proxy', 'https://api.example.com', () => {
    assert.equal(resolveFileUrl('blogs/c.jpg'),
      'https://api.example.com/api/proxy-file?url=' + encodeURIComponent('https://files.example.com/uploads/blogs/c.jpg'));
  });
});
test('resolveFileUrl: IMAGE_MODE=proxy leaves other hosts and null values unchanged', () => {
  withImageMode('proxy', '', () => {
    assert.equal(resolveFileUrl('https://cdn.example.com/a.jpg'), 'https://cdn.example.com/a.jpg');
    assert.equal(resolveFileUrl(''), null);
  });
});

test('parseList: all stored shapes', () => {
  assert.deepEqual(parseList('Skilled, Semi-skilled'), ['Skilled', 'Semi-skilled']);
  assert.deepEqual(parseList('{Skilled,"Semi-skilled"}'), ['Skilled', 'Semi-skilled']);
  assert.deepEqual(parseList('["English","Arabic"]'), ['English', 'Arabic']);
  assert.deepEqual(parseList('{"[\\"English\\",\\"Arabic\\"]","English"}'), ['English', 'Arabic']);
  const nestedSkills = Array.from({ length: 8 }, () => null).reduce((value) => JSON.stringify([value]), 'Dishwashing');
  assert.deepEqual(parseList(nestedSkills), ['Dishwashing']);
  assert.deepEqual(parseList(null), []);
  assert.deepEqual(parseList(''), []);
});
