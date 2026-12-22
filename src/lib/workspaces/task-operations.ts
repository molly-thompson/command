import { and, eq } from "drizzle-orm";

import { task, workspaceTaskStatus } from "#/lib/db/schema/domain.schema.ts";

import { completionUpdateForMapping } from "./option-rules.ts";
import { type WorkspaceDatabase, withLockedWorkspace } from "./transaction.ts";

export function updateTaskStatus(
  database: WorkspaceDatabase,
  workspaceId: string,
  taskId: string,
  statusOptionId: string,
) {
  return withLockedWorkspace(database, workspaceId, async (transaction) => {
    const [existingTask] = await transaction
      .select()
      .from(task)
      .where(and(eq(task.workspaceId, workspaceId), eq(task.id, taskId)));

    if (!existingTask) throw new Error("Task was not found.");

    const [currentStatus] = await transaction
      .select()
      .from(workspaceTaskStatus)
      .where(
        and(
          eq(workspaceTaskStatus.workspaceId, workspaceId),
          eq(workspaceTaskStatus.id, existingTask.statusOptionId),
        ),
      );
    const [nextStatus] = await transaction
      .select()
      .from(workspaceTaskStatus)
      .where(
        and(
          eq(workspaceTaskStatus.workspaceId, workspaceId),
          eq(workspaceTaskStatus.id, statusOptionId),
        ),
      );

    if (!currentStatus) {
      throw new Error("The task references a status option outside its workspace.");
    }
    if (!nextStatus) {
      throw new Error("Task status option was not found in the task workspace.");
    }

    const completionUpdate = completionUpdateForMapping(
      currentStatus.underlyingStatus,
      nextStatus.underlyingStatus,
    );
    const completedAt =
      completionUpdate === "set-missing"
        ? (existingTask.completedAt ?? new Date())
        : completionUpdate === "clear"
          ? null
          : existingTask.completedAt;

    const [updatedTask] = await transaction
      .update(task)
      .set({ statusOptionId: nextStatus.id, completedAt })
      .where(and(eq(task.workspaceId, workspaceId), eq(task.id, taskId)))
      .returning();

    return updatedTask;
  });
}
