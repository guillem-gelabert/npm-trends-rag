import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import fetchReadmes from "../scripts/fetch-readmes";
import cleanReadmes from "../scripts/clean-markdown";
import generateEmbeddings from "../scripts/generate-embeddings";
import { useDatabase } from "../database/database";

export default defineEventHandler(async () => {
  const db = useDatabase();

  const seedPath = resolve(process.cwd(), "data/seed.mdn");
  const file = await readFile(seedPath, "utf8");

  const names = file
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith("#"));

  if (!names.length) return { inserted: 0, attempted: 0, skipped: 0 };

  const readmes = await fetchReadmes(...names);
  const cleaned = cleanReadmes(...readmes);
  const embeddings = await generateEmbeddings(...cleaned);

  let inserted = 0;
  let skipped = 0;

  for (let i = 0; i < names.length; i++) {
    const name = names[i];
    const content = cleaned[i];
    const embedding = embeddings.data[i]?.embedding;

    if (!content || !embedding) {
      skipped++;
      continue;
    }

    await db.insertPackage(name, content, embedding);
    inserted++;
  }

  return { inserted, attempted: names.length, skipped };
});
