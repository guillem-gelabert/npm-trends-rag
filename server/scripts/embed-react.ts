import cleanReadme from "./clean-markdown.ts";
import fetchReadmes from "./fetch-readmes.ts";
import generateEmbedding from "./generate-embeddings.ts";

const readmes = await fetchReadmes("react", "react-dom");

const content = await Promise.all(
  readmes.map(async (rm) => {
    const cleaned = await cleanReadme(rm);
    return cleaned;
  })
);

content.forEach(async (c) => {
  if (!c) {
    throw new Error("No content found");
  }
  const embedding = await generateEmbedding(c);

  console.log(embedding);
});
