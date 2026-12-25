'use strict';
const config = require('../config');

const TIMEOUT_MS = 120000;
const MAX_CHUNK_CHARS = 1500;
const BLOCK_END = /<\/(p|h[1-6]|li|ul|ol|div|blockquote|table|pre|section|article)>/gi;
const HAS_TAGS = /<[a-z][\s\S]*?>/i;
const HAS_LATIN = /[A-Za-z]/;
const FENCE = /^\s*(```|~~~)/;
const LINE_PREFIX = /^(?:\s*(?:#{1,6}\s+|>\s?|[-*+]\s+|\d+[.)]\s+))*/;
const INLINE = /(!\[[^\]\n]*\]\([^)\s]+\)|\[[^\]\n]*\]\([^)\s]+\)|`[^`\n]+`)/;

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

async function ask(texts, format) {
  const out = await post('/translate', { q: texts, source: 'en', target: 'ar', format });
  const translated = Array.isArray(out.translatedText) ? out.translatedText : [out.translatedText];
  if (translated.length !== texts.length) throw new Error('LibreTranslate returned a mismatched batch');
  // LibreTranslate sometimes prefixes plain-text output with "::" for no reason in the source.
  return translated.map((text) => text.replace(/^::\s*/, ''));
}

// LibreTranslate often returns short Title Case phrases unchanged, but translates the lowercase form.
const isShortPhrase = (text) => {
  const words = text.trim().split(/\s+/).length;
  return words >= 2 && words <= 12;
};

// Translates English strings to Arabic in one request. Returns strings in input order.
async function translateTexts(texts, format = 'text') {
  if (!texts.length) return [];
  const translated = await ask(texts, format);
  if (format !== 'text') return translated;
  const retry = texts.map((_, i) => i).filter((i) => translated[i].trim() === texts[i].trim() && isShortPhrase(texts[i]));
  if (retry.length) {
    const sent = retry.map((i) => texts[i].toLowerCase());
    const again = await ask(sent, format);
    retry.forEach((i, k) => {
      if (again[k].trim() !== sent[k].trim()) translated[i] = again[k];
    });
  }
  return translated;
}

async function translateInBatches(texts) {
  const out = [];
  let batch = [];
  let size = 0;
  for (const text of texts) {
    if (batch.length && size + text.length > MAX_CHUNK_CHARS) {
      out.push(...await translateTexts(batch));
      batch = [];
      size = 0;
    }
    batch.push(text);
    size += text.length;
  }
  if (batch.length) out.push(...await translateTexts(batch));
  return out;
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

// Markdown becomes literal tokens plus { t } slots for prose. Only prose slots are sent to LibreTranslate.
function planMarkdown(source) {
  const tokens = [];
  const texts = [];
  const addProse = (text) => {
    const core = text.trim();
    if (!HAS_LATIN.test(core)) {
      tokens.push(text);
      return;
    }
    const lead = text.match(/^\s*/)[0];
    tokens.push(lead, { t: texts.length }, text.slice(lead.length + core.length));
    texts.push(core);
  };

  let inFence = false;
  source.split('\n').forEach((line, index) => {
    if (index > 0) tokens.push('\n');
    if (FENCE.test(line)) {
      inFence = !inFence;
      tokens.push(line);
      return;
    }
    if (inFence) {
      tokens.push(line);
      return;
    }
    const prefix = line.match(LINE_PREFIX)[0];
    tokens.push(prefix);
    line.slice(prefix.length).split(INLINE).forEach((piece, i) => {
      if (i % 2 === 0) {
        addProse(piece);
      } else if (piece.startsWith('[')) {
        const close = piece.indexOf(']');
        tokens.push('[');
        addProse(piece.slice(1, close));
        tokens.push(piece.slice(close));
      } else {
        tokens.push(piece);
      }
    });
  });
  return { tokens, texts };
}

function joinMarkdown({ tokens }, translated) {
  return tokens.map((token) => (typeof token === 'string' ? token : translated[token.t])).join('');
}

async function translateMarkdown(source) {
  const plan = planMarkdown(source);
  return joinMarkdown(plan, await translateInBatches(plan.texts));
}

async function translateHtml(source) {
  const chunks = splitHtml(source);
  const pending = chunks.map((c, i) => ({ c, i })).filter(({ c }) => c.trim());
  const translated = await translateTexts(pending.map(({ c }) => c), 'html');
  const result = [...chunks];
  pending.forEach(({ i }, k) => { result[i] = translated[k]; });
  return result.join('');
}

// Translates a long HTML or Markdown body, keeping markup, links and images intact.
async function translateBody(source) {
  return HAS_TAGS.test(source) ? translateHtml(source) : translateMarkdown(source);
}

module.exports = { translateTexts, translateBody, isAvailable, splitHtml, planMarkdown, joinMarkdown };
