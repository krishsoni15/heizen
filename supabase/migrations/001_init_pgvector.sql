-- Heizen AI Business Assistant — Supabase PostgreSQL + pgvector Migration
-- Run this SQL in your Supabase SQL Editor to enable vector search and lead storage.

-- 1. Enable pgvector extension
CREATE EXTENSION IF NOT EXISTS vector;

-- 2. Source documents table (one row per unique website page)
CREATE TABLE IF NOT EXISTS documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  source_url TEXT NOT NULL UNIQUE,
  content_hash TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_documents_source_url ON documents (source_url);
CREATE INDEX IF NOT EXISTS idx_documents_content_hash ON documents (content_hash);

-- 3. Semantic document chunks table (768 dims matches Gemini text-embedding-004)
--    If using gemini-embedding-001 with outputDimensionality=768, dimensions still match 768.
CREATE TABLE IF NOT EXISTS document_chunks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  document_id UUID NOT NULL REFERENCES documents(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  heading TEXT,
  embedding VECTOR(768),
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_document_chunks_document_id ON document_chunks (document_id);

-- HNSW cosine similarity index for fast approximate nearest neighbor search
CREATE INDEX IF NOT EXISTS idx_document_chunks_embedding_hnsw
  ON document_chunks
  USING hnsw (embedding vector_cosine_ops)
  WITH (m = 16, ef_construction = 64);

-- 4. Full-text search index for hybrid retrieval (keyword + vector via RRF k=60)
ALTER TABLE document_chunks
  ADD COLUMN IF NOT EXISTS search_vector TSVECTOR
  GENERATED ALWAYS AS (to_tsvector('english', coalesce(heading, '') || ' ' || content)) STORED;

CREATE INDEX IF NOT EXISTS idx_document_chunks_fts
  ON document_chunks
  USING gin (search_vector);

-- 5. Demo leads table (only explicit-consent demonstration submissions)
CREATE TABLE IF NOT EXISTS leads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_name TEXT,
  customer_name TEXT,
  email TEXT,
  industry TEXT,
  requirement TEXT,
  current_system TEXT,
  budget TEXT,
  timeline TEXT,
  ai_summary TEXT,
  suggested_features JSONB NOT NULL DEFAULT '[]'::jsonb,
  integrations JSONB NOT NULL DEFAULT '[]'::jsonb,
  lead_score INTEGER NOT NULL DEFAULT 0 CHECK (lead_score >= 0 AND lead_score <= 100),
  status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'qualified', 'consultation_requested', 'archived')),
  is_demo BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_leads_created_at ON leads (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_leads_score ON leads (lead_score DESC);

-- 6. Cosine similarity vector search RPC function
CREATE OR REPLACE FUNCTION match_document_chunks(
  query_embedding VECTOR(768),
  match_count INTEGER DEFAULT 10,
  similarity_threshold FLOAT DEFAULT 0.35
)
RETURNS TABLE (
  id UUID,
  document_id UUID,
  content TEXT,
  heading TEXT,
  metadata JSONB,
  title TEXT,
  source_url TEXT,
  similarity FLOAT
)
LANGUAGE SQL
STABLE
AS $$
  SELECT
    dc.id,
    dc.document_id,
    dc.content,
    dc.heading,
    dc.metadata,
    d.title,
    d.source_url,
    (1 - (dc.embedding <=> query_embedding))::FLOAT AS similarity
  FROM document_chunks dc
  INNER JOIN documents d ON d.id = dc.document_id
  WHERE dc.embedding IS NOT NULL
    AND (1 - (dc.embedding <=> query_embedding)) >= similarity_threshold
  ORDER BY dc.embedding <=> query_embedding ASC
  LIMIT match_count;
$$;

-- 7. Keyword search RPC function for Reciprocal Rank Fusion (RRF k=60)
CREATE OR REPLACE FUNCTION keyword_search_chunks(
  query_text TEXT,
  match_count INTEGER DEFAULT 10
)
RETURNS TABLE (
  id UUID,
  document_id UUID,
  content TEXT,
  heading TEXT,
  metadata JSONB,
  title TEXT,
  source_url TEXT,
  rank_score FLOAT
)
LANGUAGE SQL
STABLE
AS $$
  SELECT
    dc.id,
    dc.document_id,
    dc.content,
    dc.heading,
    dc.metadata,
    d.title,
    d.source_url,
    ts_rank_cd(dc.search_vector, plainto_tsquery('english', query_text))::FLOAT AS rank_score
  FROM document_chunks dc
  INNER JOIN documents d ON d.id = dc.document_id
  WHERE dc.search_vector @@ plainto_tsquery('english', query_text)
  ORDER BY rank_score DESC
  LIMIT match_count;
$$;

