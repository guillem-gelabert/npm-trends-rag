-- prisma/migrations/<timestamp>-enable-pgvector/migration.sql
CREATE EXTENSION IF NOT EXISTS vector;

CREATE TABLE "Document" (
  id SERIAL PRIMARY KEY,
  title TEXT NOT NULL,
  embedding VECTOR(1536) -- openai text-embedding-3-small returns 1536 dimensions
);