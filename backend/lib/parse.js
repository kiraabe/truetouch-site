'use strict';

// The admin stores skill_level / language_skills as TEXT in several shapes:
//   "Skilled, Semi-skilled"        {Skilled,"Semi-skilled"}
//   ["English","Arabic"]           {"[\"English\",\"Arabic\"]"}
// parseList() normalises all of them to a de-duplicated string array.

function splitTopLevel(str) {
  const parts = [];
  let cur = '';
  let inQuotes = false;
  let escaped = false;
  for (const ch of str) {
    if (escaped) { cur += ch; escaped = false; continue; }
    if (ch === '\\') { cur += ch; escaped = true; continue; }
    if (ch === '"') { inQuotes = !inQuotes; cur += ch; continue; }
    if (ch === ',' && !inQuotes) { parts.push(cur); cur = ''; continue; }
    cur += ch;
  }
  parts.push(cur);
  return parts;
}

function unquote(s) {
  s = s.trim();
  if (s.length >= 2 && s.startsWith('"') && s.endsWith('"')) {
    s = s.slice(1, -1).replace(/\\(["\\])/g, '$1');
  }
  return s.trim();
}

function parseList(raw) {
  const out = [];
  const push = (v) => {
    const t = String(v).trim().replace(/^["'{[]+|["'}\]]+$/g, '').trim();
    if (t) out.push(t);
  };

  const visit = (input, depth = 0) => {
    if (input == null) return;
    if (Array.isArray(input)) { input.forEach((i) => visit(i, depth)); return; }
    const s = String(input).trim();
    if (!s) return;
    if (depth > 12) { push(s); return; }

    if (s.startsWith('[') || (s.startsWith('"') && s.endsWith('"'))) {
      try { visit(JSON.parse(s), depth + 1); return; } catch { /* not JSON */ }
    }
    if (s.startsWith('{') && s.endsWith('}')) {
      splitTopLevel(s.slice(1, -1)).forEach((el) => visit(unquote(el), depth + 1));
      return;
    }
    s.split(',').forEach(push);
  };

  visit(raw);
  return [...new Set(out)];
}

module.exports = { parseList };
