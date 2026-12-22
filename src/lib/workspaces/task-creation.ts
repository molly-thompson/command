import { randomUUID } from "node:crypto";

import { and, eq } from "drizzle-orm";

import { task, workspaceTaskPriority, workspaceTaskStatus } from "#/lib/db/schema/domain.schema.ts";

import { completedAtForNewTask } from "./option-rules.ts";
import { type WorkspaceDatabase, withLockedWorkspace } from "./transaction.ts";

type TaskInsert = typeof task.$inferInsert;

export type CreateTaskInput = Omit<
  TaskInsert,
  "id" | "statusOptionId" | "priorityOptionId" | "completedAt" | "searchVector"
> & {
  id?: string;
  statusOptionId?: string;
  priorityOptionId?: string | null;
};

export async function createTask(database: WorkspaceDatabase, input: CreateTaskInput) {
  return withLockedWorkspace(database, input.workspaceId, async (transaction) => {
    const statusPredicate = input.statusOptionId
      ? eq(workspaceTaskStatus.id, input.statusOptionId)
      : eq(workspaceTaskStatus.isDefault, true);
    const [statusOption] = await transaction
      .select()
      .from(workspaceTaskStatus)
      .where(and(eq(workspaceTaskStatus.workspaceId, input.workspaceId), statusPredicate))
      .limit(1);

    if (!statusOption) {
      throw new Error(
        input.statusOptionId
          ? "Task status option was not found in the task workspace."
          : "The task workspace has no default status option.",
      );
    }

    if (input.priorityOptionId) {
      const [priorityOption] = await transaction
        .select({ id: workspaceTaskPriority.id })
        .from(workspaceTaskPriority)
        .where(
          and(
            eq(workspaceTaskPriority.workspaceId, input.workspaceId),
            eq(workspaceTaskPriority.id, input.priorityOptionId),
          ),
        )
        .limit(1);

      if (!priorityOption) {
        throw new Error("Task priority option was not found in the task workspace.");
      }
    }

    const [createdTask] = await transaction
      .insert(task)
      .values({
        ...input,
        id: input.id ?? randomUUID(),
        statusOptionId: statusOption.id,
        priorityOptionId: input.priorityOptionId ?? null,
        completedAt: completedAtForNewTask(statusOption.underlyingStatus),
      })
      .returning();

    return createdTask;
  });
}
