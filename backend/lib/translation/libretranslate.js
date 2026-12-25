'use strict';
const config = require('../config');

const TIMEOUT_MS = 120000;
const MAX_CHUNK_CHARS = 1500;
const BLOCK_END = /<\/(p|h[1-6]|li|ul|ol|div|blockquote|table|pre|section|article)>/gi;

async function post(path, body) {
  const res = await fetch(`${config.libretranslateUrl}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!res.ok) throw new Error(`LibreTranslate answered ${res.status}`);
  return res.json();
}

async function isAvailable() {
  try {
    const res = await fetch(`${config.libretranslateUrl}/languages`, { signal: AbortSignal.timeout(3000) });
    return res.ok;
  } catch {
    return false;
  }
}

// Translates English strings to Arabic in one request. Returns strings in input order.
async function translateTexts(texts, format = 'text') {
  if (!texts.length) return [];
  const out = await post('/translate', { q: texts, source: 'en', target: 'ar', format });
  const translated = Array.isArray(out.translatedText) ? out.translatedText : [out.translatedText];
  if (translated.length !== texts.length) throw new Error('LibreTranslate returned a mismatched batch');
  return translated;
}

// Splits HTML at block boundaries so each request stays small and tags are never cut in half.
function splitHtml(html) {
  const chunks = [];
  let current = '';
  let last = 0;
  for (const match of html.matchAll(BLOCK_END)) {
    const end = match.index + match[0].length;
    const piece = html.slice(last, end);
    last = end;
    if (current && current.length + piece.length > MAX_CHUNK_CHARS) {
      chunks.push(current);
      current = '';
    }
    current += piece;
  }
  const rest = html.slice(last);
  if (rest) current += rest;
  if (current) chunks.push(current);
  return chunks;
}

// Splits Markdown or plain text at blank lines.
function splitText(text) {
  const chunks = [];
  let current = '';
  for (const paragraph of text.split(/(\n\s*\n)/)) {
    if (current && current.length + paragraph.length > MAX_CHUNK_CHARS) {
      chunks.push(current);
      current = '';
    }
    current += paragraph;
  }
  if (current) chunks.push(current);
  return chunks;
}

const HAS_TAGS = /<[a-z][\s\S]*?>/i;

// Translates a long HTML or Markdown body, keeping markup intact. Whitespace-only chunks pass through unchanged.
async function translateBody(source) {
  const isHtml = HAS_TAGS.test(source);
  const chunks = isHtml ? splitHtml(source) : splitText(source);
  const pending = chunks.map((c, i) => ({ c, i })).filter(({ c }) => c.trim());
  const translated = await translateTexts(pending.map(({ c }) => c), isHtml ? 'html' : 'text');
  const result = [...chunks];
  pending.forEach(({ i }, k) => { result[i] = translated[k]; });
  return result.join('');
}

module.exports = { translateTexts, translateBody, isAvailable, splitHtml, splitText };
