import OpenAI from "openai";
import dotenv from "dotenv";

dotenv.config({ path: "../.env" });

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

async function generateEmbeddings(...input: Array<string>) {
  const embedding = await openai.embeddings.create({
    input,
    model: "text-embedding-3-small",
    encoding_format: "float",
  });

  return embedding;
}

export default generateEmbeddings;
