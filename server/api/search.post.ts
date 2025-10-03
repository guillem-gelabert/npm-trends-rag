import { readFileSync } from "fs";
import prisma, { type PackageData } from "../../lib/prisma";
import generateEmbeddings from "../scripts/generate-embeddings";
import fetchReadmes from "../scripts/fetch-readmes";
import cleanReadmes from "../scripts/clean-markdown";

export default defineEventHandler(async (event) => {
  const body = await readBody(event);
  const packageName = await body.packageName;

  await prisma.$connect();
  const results = await prisma.package.getByPackageName(packageName);

  return results;

  let embeddings;
  if (!results) {
    const readmes = await fetchReadmes(packageName);
    const cleanedReadmes = cleanReadmes(...readmes);
    embeddings = await generateEmbeddings(...cleanedReadmes);
    if (readmes.length) {
      prisma.package.create({
        packageName,
        packageDescription: cleanedReadmes[0],
        embedding: embeddings.data[0].embedding,
      });
    }
  }

  const neighbors = await prisma.package.getNearestNeighbors(
    results.embeddings
  );
  return neighbors.map((n) => n.packageName);
});
