'use strict';
process.env.FILE_SERVER_URL = 'https://files.example.com/';
process.env.NODE_ENV = 'test';
const test = require('node:test');
const assert = require('node:assert/strict');
const { resolveFileUrl } = require('../lib/fileUrl');
const { parseList } = require('../lib/parse');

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

test('parseList: all stored shapes', () => {
  assert.deepEqual(parseList('Skilled, Semi-skilled'), ['Skilled', 'Semi-skilled']);
  assert.deepEqual(parseList('{Skilled,"Semi-skilled"}'), ['Skilled', 'Semi-skilled']);
  assert.deepEqual(parseList('["English","Arabic"]'), ['English', 'Arabic']);
  assert.deepEqual(parseList('{"[\\"English\\",\\"Arabic\\"]","English"}'), ['English', 'Arabic']);
  assert.deepEqual(parseList(null), []);
  assert.deepEqual(parseList(''), []);
});
