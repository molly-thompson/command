import { eq } from "drizzle-orm";

import { workspace } from "#/lib/db/schema/domain.schema.ts";

export type WorkspaceDatabase = typeof import("#/lib/db/index.ts").db;

export type WorkspaceTransaction = Parameters<Parameters<WorkspaceDatabase["transaction"]>[0]>[0];

export async function withLockedWorkspace<T>(
  database: WorkspaceDatabase,
  workspaceId: string,
  action: (transaction: WorkspaceTransaction) => Promise<T>,
) {
  return database.transaction(async (transaction) => {
    const [lockedWorkspace] = await transaction
      .select({ id: workspace.id })
      .from(workspace)
      .where(eq(workspace.id, workspaceId))
      .for("update");

    if (!lockedWorkspace) {
      throw new Error(`Workspace ${workspaceId} was not found.`);
    }

    return action(transaction);
  });
}
