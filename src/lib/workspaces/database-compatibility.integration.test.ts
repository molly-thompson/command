import { afterAll, beforeAll, describe, expect, it } from "vite-plus/test";

import { createPgliteTestDatabase } from "../../../test/pglite.ts";
import { user } from "../db/schema/auth.schema.ts";
import { bootstrapWorkspace } from "./bootstrap.ts";

let testDatabase: Awaited<ReturnType<typeof createPgliteTestDatabase>>;

beforeAll(async () => {
  testDatabase = await createPgliteTestDatabase();
});

afterAll(async () => {
  await testDatabase.close();
});

describe("workspace database compatibility", () => {
  it("runs workspace operations with the PGlite database", async () => {
    await testDatabase.db.insert(user).values({
      id: "owner",
      name: "Owner",
      email: "owner@example.com",
    });
    const result = await bootstrapWorkspace(testDatabase.db, {
      ownerId: "owner",
      timezone: "UTC",
      workingDaysPerWeek: 5,
    });

    expect(result.statuses).toHaveLength(5);
  });
});
