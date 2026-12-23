import { randomUUID } from "node:crypto";

import { user } from "../src/lib/db/schema/auth.schema.ts";
import { bootstrapWorkspace } from "../src/lib/workspaces/bootstrap.ts";
import type { WorkspaceDatabase } from "../src/lib/workspaces/transaction.ts";

export async function createWorkspaceFixture(database: WorkspaceDatabase) {
  const ownerId = randomUUID();

  await database.insert(user).values({
    id: ownerId,
    name: `Owner ${ownerId}`,
    email: `${ownerId}@example.com`,
  });

  return bootstrapWorkspace(database, {
    ownerId,
    timezone: "UTC",
    workingDaysPerWeek: 5,
  });
}
