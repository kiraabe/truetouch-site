-- Arabic machine translations. English source tables are not modified.
-- A row is served only when status = 'ready' and source_hash matches the current English values.

CREATE TABLE IF NOT EXISTS candidate_translations (
  candidate_id     uuid        NOT NULL REFERENCES candidates (candidate_id) ON DELETE CASCADE,
  locale           text        NOT NULL,
  fields           jsonb       NOT NULL DEFAULT '{}'::jsonb,
  source_hash      text        NOT NULL,
  status           text        NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'ready')),
  attempts         integer     NOT NULL DEFAULT 0,
  next_attempt_at  timestamptz NOT NULL DEFAULT now(),
  last_error       text,
  translated_at    timestamptz,
  PRIMARY KEY (candidate_id, locale)
);

CREATE TABLE IF NOT EXISTS blog_translations (
  blog_id          uuid        NOT NULL REFERENCES blogs (id) ON DELETE CASCADE,
  locale           text        NOT NULL,
  fields           jsonb       NOT NULL DEFAULT '{}'::jsonb,
  source_hash      text        NOT NULL,
  status           text        NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'ready')),
  attempts         integer     NOT NULL DEFAULT 0,
  next_attempt_at  timestamptz NOT NULL DEFAULT now(),
  last_error       text,
  translated_at    timestamptz,
  PRIMARY KEY (blog_id, locale)
);

CREATE TABLE IF NOT EXISTS testimonial_translations (
  testimonial_id   integer     NOT NULL REFERENCES testimonials (id) ON DELETE CASCADE,
  locale           text        NOT NULL,
  fields           jsonb       NOT NULL DEFAULT '{}'::jsonb,
  source_hash      text        NOT NULL,
  status           text        NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'ready')),
  attempts         integer     NOT NULL DEFAULT 0,
  next_attempt_at  timestamptz NOT NULL DEFAULT now(),
  last_error       text,
  translated_at    timestamptz,
  PRIMARY KEY (testimonial_id, locale)
);
