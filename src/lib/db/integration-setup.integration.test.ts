import { afterAll, beforeAll, expect, it } from "vite-plus/test";

import { createPgliteTestDatabase } from "../../../test/pglite.ts";

let testDatabase: Awaited<ReturnType<typeof createPgliteTestDatabase>>;

beforeAll(async () => {
  testDatabase = await createPgliteTestDatabase();
});

afterAll(async () => {
  await testDatabase.close();
});

it("connects to the migrated test database", async () => {
  const result = await testDatabase.client.query<{ value: number }>("select 1 as value");

  expect(result.rows[0]?.value).toBe(1);
});
