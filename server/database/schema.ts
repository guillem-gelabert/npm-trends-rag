import {
  text,
  varchar,
  vector,
  pgTable,
  index,
  timestamp,
} from "drizzle-orm/pg-core";

export const packages = pgTable(
  "packages",
  {
    name: text("name").primaryKey(),
    content: varchar().notNull(), // Hashed readme
    embedding: vector("embedding", { dimensions: 1536 }).notNull(),
    updated_at: timestamp(),
    created_at: timestamp().defaultNow().notNull(),
  },
  (table) => [
    index("embeddingIndex").using(
      "hnsw",
      table.embedding.op("vector_cosine_ops")
    ),
  ]
);
