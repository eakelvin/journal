-- Replace the earlier sample schema if it is still present.
DROP TABLE IF EXISTS story_categories;
DROP TABLE IF EXISTS categories;

DO $$
BEGIN
  IF EXISTS (
    SELECT 1
    FROM information_schema.columns
    WHERE table_schema = 'public'
      AND table_name = 'stories'
      AND column_name = 'summary'
  ) OR EXISTS (
    SELECT 1
    FROM information_schema.columns
    WHERE table_schema = 'public'
      AND table_name = 'stories'
      AND column_name = 'id'
      AND data_type = 'text'
  ) THEN
    DROP TABLE stories;
  END IF;
END $$;

CREATE TABLE IF NOT EXISTS stories (
  id SERIAL PRIMARY KEY,
  url TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  snippet TEXT,
  source TEXT NOT NULL,
  source_slug TEXT NOT NULL,
  published_at TIMESTAMPTZ NOT NULL,
  categories TEXT[] NOT NULL,
  verified BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS stories_published_at_idx ON stories (published_at DESC);
CREATE INDEX IF NOT EXISTS stories_categories_gin_idx ON stories USING GIN (categories);
