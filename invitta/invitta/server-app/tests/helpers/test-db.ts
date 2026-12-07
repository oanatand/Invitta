import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import { fileURLToPath } from "node:url";
import * as schema from "@/db/schema";

/**
 * In-memory Postgres (PGlite) with the real migrations applied. Use it to replace `@/db/client`:
 *
 *   vi.mock("@/db/client", async () => (await import("./helpers/test-db")).createTestDb());
 */
export async function createTestDb() {
  const client = new PGlite();
  const db = drizzle(client, { schema });
  await migrate(db, { migrationsFolder: fileURLToPath(new URL("../../drizzle", import.meta.url)) });
  return { db, sql: client, schema };
}

export type TestDb = Awaited<ReturnType<typeof createTestDb>>["db"];
