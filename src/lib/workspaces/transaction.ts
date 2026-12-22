import { eq } from "drizzle-orm";
import type { AnyRelations } from "drizzle-orm";
import type { PgAsyncDatabase, PgAsyncTransaction } from "drizzle-orm/pg-core";
import type { PgQueryResultHKT } from "drizzle-orm/pg-core";

import { workspace } from "#/lib/db/schema/domain.schema.ts";

export type WorkspaceDatabase<
  TQueryResult extends PgQueryResultHKT = PgQueryResultHKT,
  TRelations extends AnyRelations = AnyRelations,
> = PgAsyncDatabase<TQueryResult, TRelations>;

export type WorkspaceTransaction<
  TQueryResult extends PgQueryResultHKT = PgQueryResultHKT,
  TRelations extends AnyRelations = AnyRelations,
> = PgAsyncTransaction<TQueryResult, TRelations>;

export async function withLockedWorkspace<T, TDatabase extends WorkspaceDatabase>(
  database: TDatabase,
  workspaceId: string,
  action: (transaction: Parameters<Parameters<TDatabase["transaction"]>[0]>[0]) => Promise<T>,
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
