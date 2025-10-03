import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";
import { packages } from "./schema";
import { cosineDistance, desc, eq, gt, sql } from "drizzle-orm";
import { createHash } from "node:crypto";

const md5 = (input: string) => {
  return createHash("md5").update(input).digest("hex");
};

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});
const db = drizzle(pool, { schema });

export type Package = typeof packages.$inferSelect;

export const useDatabase = () => {
  /**
   * Find a package by name
   */
  const findByPackageName = async (packageName: string) => {
    const result = await db
      .select()
      .from(packages)
      .where(eq(packages.name, packageName));
    return result;
  };

  /**
   * Insert a package into the database
   * with hashed content
   */
  const insertPackage = async (
    packageName: string,
    content: string,
    embedding: number[]
  ) => {
    await db
      .insert(packages)
      .values({ name: packageName, content: md5(content), embedding })
      .onConflictDoNothing({ target: packages.name });
  };

  /**
   * Find closest neighbors to a package
   */
  const findClosestNeighbors = async (
    embedding: Package["embedding"],
    n: number
  ) => {
    const similarity = sql<number>`1 - (${cosineDistance(
      packages.embedding,
      embedding
    )})`;

    return db
      .select({ name: packages.name, similarity })
      .from(packages)
      .where(gt(similarity, 0.5))
      .orderBy((t) => desc(t.similarity))
      .limit(n);
  };

  return {
    findByPackageName,
    insertPackage,
    findClosestNeighbors,
  };
};
