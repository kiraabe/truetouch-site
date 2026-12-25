-- Arabic translations of English database text. English tables are never modified.
-- Keyed by the SHA-256 of the English source, so identical text is translated once.
-- The three per-content tables from the earlier draft are dropped; the API never read them.

DROP TABLE IF EXISTS candidate_translations, blog_translations, testimonial_translations;

CREATE TABLE IF NOT EXISTS arabic_translations (
  source_hash     text        PRIMARY KEY,
  source_text     text        NOT NULL,
  translated_text text,
  status          text        NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'ready')),
  attempts        integer     NOT NULL DEFAULT 0,
  next_attempt_at timestamptz NOT NULL DEFAULT now(),
  last_error      text,
  translated_at   timestamptz
);

CREATE INDEX IF NOT EXISTS arabic_translations_due_idx
  ON arabic_translations (next_attempt_at) WHERE status = 'pending';
