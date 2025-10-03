import generateEmbeddings from "../scripts/generate-embeddings";
import fetchReadmes from "../scripts/fetch-readmes";
import cleanReadmes from "../scripts/clean-markdown";
import { useDatabase } from "../database/database";

export default defineEventHandler(async (event) => {
  const body = await readBody(event);
  const packageName = await body.packageName;

  const db = useDatabase();
  const results = await db.findByPackageName(packageName);

  let embedding: number[] | undefined = results[0]?.embedding ?? undefined;
  let neighbors: { name: string; similarity: number }[] = [];

  if (!results.length) {
    const readmes = await fetchReadmes(packageName);
    const cleanedReadmes = cleanReadmes(...readmes);
    const embeddingsResponse = await generateEmbeddings(...cleanedReadmes);
    embedding = embeddingsResponse.data[0].embedding;
    if (readmes.length) {
      await db.insertPackage(packageName, cleanedReadmes[0], embedding);
    }
  }

  neighbors = await db.findClosestNeighbors(embedding, 5);

  return neighbors;
});
