import { type Package, Prisma, PrismaClient } from "@prisma/client";
import type OpenAI from "openai";

const prismaClientSingleton = () => {
  return new PrismaClient();
};

declare const globalThis: {
  prismaGlobal: ReturnType<typeof prismaClientSingleton>;
} & typeof global;

const prisma = globalThis.prismaGlobal ?? prismaClientSingleton();

export interface PackageData {
  packageName: string;
  packageDescription: string;
  embedding: OpenAI.Embeddings.Embedding["embedding"];
}

const extendedPrismaClient = prisma.$extends({
  model: {
    package: {
      async create(data: PackageData): Promise<Package> {
        return await prisma.$queryRaw<Package>`
        INSERT INTO "Package" ("packageName", "packageDescription", "embedding", "createdAt", "updatedAt")
          VALUES (${data.packageName}, ${
          data.packageDescription
        }, ${JSON.stringify(data.embedding)}::vector, NOW(), NOW())
        `;
      },
      async createMany(data: Array<PackageData>): Promise<number> {
        const values = Prisma.join(
          data.map(
            (item) =>
              Prisma.sql`(${item.packageName}, ${
                item.packageDescription
              }, ${JSON.stringify(item.embedding)}::vector, NOW(), NOW())`
          )
        );

        return await prisma.$executeRaw`
        INSERT INTO "Package" ("packageName", "packageDescription", "embedding", "createdAt", "updatedAt")
          VALUES ${values}
          ON CONFLICT ("packageName") DO NOTHING;
        `;
      },
      async getNearestNeighbors(data: PackageData["embedding"]) {
        return await prisma.$queryRaw<Array<Package>>`
        SELECT "packageName" FROM "Package" ORDER BY "embedding" <-> ${data}::vector LIMIT 10;`;
      },
      async getByPackageName(data: PackageData["packageName"]) {
        const results = await prisma.$queryRaw<Package | null>`
        SELECT "packageName", "embedding"::text FROM "Package" WHERE "packageName" = ${data};`;

        if (!results) return null;

        return {
          ...results[0],
          embedding: JSON.parse(results[0].embedding),
        };
      },
    },
  },
});

export default extendedPrismaClient;

if (process.env.NODE_ENV !== "production") globalThis.prismaGlobal = prisma;
