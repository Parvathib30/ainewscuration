/*
  # AI News Aggregation Platform Schema

  ## Overview
  This migration creates the database schema for an AI news aggregation platform
  that stores curated AI-related news articles with persona-based classifications.

  ## 1. New Tables

  ### `news_articles`
  Main table storing AI news articles with all required metadata:
  - `id` (uuid, primary key) - Unique identifier for each article
  - `headline` (text, required) - Article headline/title
  - `brief` (text, required) - One-line TL;DR summary
  - `summary` (text, required) - 2-4 sentence neutral summary
  - `source_name` (text, required) - Name of the original source
  - `source_url` (text, unique, required) - URL to the original article
  - `published_at` (timestamptz, required) - Original publication date/time
  - `created_at` (timestamptz) - When the article was added to our database
  - `raw_content` (text) - Original article content for reference
  - Unique constraint on `source_url` to prevent duplicates

  ### `article_personas`
  Junction table for many-to-many relationship between articles and personas:
  - `id` (uuid, primary key) - Unique identifier
  - `article_id` (uuid, foreign key) - References news_articles(id)
  - `persona` (text, required) - Persona classification (e.g., "Students & Researchers")
  - Foreign key with CASCADE delete to maintain referential integrity
  - Index on article_id for efficient filtering

  ## 2. Security
  - Enable RLS on both tables
  - Public read access for all users (no authentication required for viewing)
  - No write access from client (all writes through edge functions)

  ## 3. Indexes
  - Index on `news_articles.published_at` for date-based sorting and filtering
  - Index on `article_personas.article_id` for persona-based filtering
  - Index on `article_personas.persona` for efficient persona queries
*/

CREATE TABLE IF NOT EXISTS news_articles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  headline text NOT NULL,
  brief text NOT NULL,
  summary text NOT NULL,
  source_name text NOT NULL,
  source_url text UNIQUE NOT NULL,
  published_at timestamptz NOT NULL,
  created_at timestamptz DEFAULT now(),
  raw_content text
);

CREATE INDEX IF NOT EXISTS idx_news_articles_published_at 
  ON news_articles(published_at DESC);

CREATE TABLE IF NOT EXISTS article_personas (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  article_id uuid NOT NULL REFERENCES news_articles(id) ON DELETE CASCADE,
  persona text NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_article_personas_article_id 
  ON article_personas(article_id);

CREATE INDEX IF NOT EXISTS idx_article_personas_persona 
  ON article_personas(persona);

ALTER TABLE news_articles ENABLE ROW LEVEL SECURITY;
ALTER TABLE article_personas ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public read access to news articles"
  ON news_articles FOR SELECT
  TO anon
  USING (true);

CREATE POLICY "Allow public read access to article personas"
  ON article_personas FOR SELECT
  TO anon
  USING (true);

CREATE POLICY "Allow authenticated read access to news articles"
  ON news_articles FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Allow authenticated read access to article personas"
  ON article_personas FOR SELECT
  TO authenticated
  USING (true);
