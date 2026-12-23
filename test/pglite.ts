import { fileURLToPath } from "node:url";

import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";

const migrationsFolder = fileURLToPath(new URL("../drizzle", import.meta.url));

export async function createPgliteTestDatabase() {
  const client = new PGlite();
  const db = drizzle({ client });

  await migrate(db, { migrationsFolder });

  return {
    client,
    db,
    async close() {
      await client.close();
    },
  };
}
