import { readFileSync } from "fs";
import prisma, { type PackageData } from "../../lib/prisma";
import generateEmbeddings from "../scripts/generate-embeddings";
import fetchReadmes from "../scripts/fetch-readmes";
import cleanReadmes from "../scripts/clean-markdown";

export default defineEventHandler(async (event) => {
  const file = readFileSync("./data/seed.mdn");
  const packages = file.toString("utf-8").split("\n");
  const readmes = await fetchReadmes(...packages);
  const cleanedReadmes = cleanReadmes(...readmes);
  const embeddings = await generateEmbeddings(...cleanedReadmes);
  const data: Array<PackageData> = packages
    .map((p, idx) => {
      const readme = cleanedReadmes[idx];
      const embedding = embeddings.data[idx].embedding;

      if (!readme || !embedding) return null;

      return {
        packageName: p,
        packageDescription: readme,
        embedding: embedding,
      };
    })
    .filter((a: PackageData | null): a is PackageData => {
      return !!a;
    });
  await prisma.$connect();
  const insertCount = await prisma.package.createMany(data.filter((p) => !!p));
  return insertCount;
});
