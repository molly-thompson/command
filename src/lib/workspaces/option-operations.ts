import { and, eq, isNull } from "drizzle-orm";

import {
  task,
  timeBlock,
  workspaceTaskPriority,
  workspaceTaskStatus,
  workspaceTimeBlockType,
} from "#/lib/db/schema/domain.schema.ts";
import type { TaskPriority, TaskStatus } from "#/lib/db/schema/types.ts";

import {
  assertOptionCanBeDeleted,
  completionUpdateForMapping,
  WorkspaceOptionError,
} from "./option-rules.ts";
import {
  type WorkspaceDatabase,
  type WorkspaceTransaction,
  withLockedWorkspace,
} from "./transaction.ts";

export { WorkspaceOptionError } from "./option-rules.ts";

async function ensureExactlyOneDefault(
  transaction: WorkspaceTransaction,
  options: "status" | "priority" | "timeBlockType",
  workspaceId: string,
) {
  let defaults: Array<{ id: string }>;

  if (options === "status") {
    defaults = await transaction
      .select({ id: workspaceTaskStatus.id })
      .from(workspaceTaskStatus)
      .where(
        and(
          eq(workspaceTaskStatus.workspaceId, workspaceId),
          eq(workspaceTaskStatus.isDefault, true),
        ),
      );
  } else if (options === "priority") {
    defaults = await transaction
      .select({ id: workspaceTaskPriority.id })
      .from(workspaceTaskPriority)
      .where(
        and(
          eq(workspaceTaskPriority.workspaceId, workspaceId),
          eq(workspaceTaskPriority.isDefault, true),
        ),
      );
  } else {
    defaults = await transaction
      .select({ id: workspaceTimeBlockType.id })
      .from(workspaceTimeBlockType)
      .where(
        and(
          eq(workspaceTimeBlockType.workspaceId, workspaceId),
          eq(workspaceTimeBlockType.isDefault, true),
        ),
      );
  }

  if (defaults.length !== 1) {
    throw new WorkspaceOptionError(
      `Workspace ${workspaceId} must have exactly one default ${options} option.`,
    );
  }
}

export function transferDefaultTaskStatus(
  database: WorkspaceDatabase,
  workspaceId: string,
  optionId: string,
) {
  return withLockedWorkspace(database, workspaceId, async (transaction) => {
    const [option] = await transaction
      .select({ id: workspaceTaskStatus.id })
      .from(workspaceTaskStatus)
      .where(
        and(eq(workspaceTaskStatus.workspaceId, workspaceId), eq(workspaceTaskStatus.id, optionId)),
      );

    if (!option) throw new WorkspaceOptionError("Task status option was not found.");

    await transaction
      .update(workspaceTaskStatus)
      .set({ isDefault: false })
      .where(eq(workspaceTaskStatus.workspaceId, workspaceId));
    await transaction
      .update(workspaceTaskStatus)
      .set({ isDefault: true })
      .where(
        and(eq(workspaceTaskStatus.workspaceId, workspaceId), eq(workspaceTaskStatus.id, optionId)),
      );
    await ensureExactlyOneDefault(transaction, "status", workspaceId);
  });
}

export function transferDefaultTaskPriority(
  database: WorkspaceDatabase,
  workspaceId: string,
  optionId: string,
) {
  return withLockedWorkspace(database, workspaceId, async (transaction) => {
    const [option] = await transaction
      .select({ id: workspaceTaskPriority.id })
      .from(workspaceTaskPriority)
      .where(
        and(
          eq(workspaceTaskPriority.workspaceId, workspaceId),
          eq(workspaceTaskPriority.id, optionId),
        ),
      );

    if (!option) throw new WorkspaceOptionError("Task priority option was not found.");

    await transaction
      .update(workspaceTaskPriority)
      .set({ isDefault: false })
      .where(eq(workspaceTaskPriority.workspaceId, workspaceId));
    await transaction
      .update(workspaceTaskPriority)
      .set({ isDefault: true })
      .where(
        and(
          eq(workspaceTaskPriority.workspaceId, workspaceId),
          eq(workspaceTaskPriority.id, optionId),
        ),
      );
    await ensureExactlyOneDefault(transaction, "priority", workspaceId);
  });
}

export function transferDefaultTimeBlockType(
  database: WorkspaceDatabase,
  workspaceId: string,
  optionId: string,
) {
  return withLockedWorkspace(database, workspaceId, async (transaction) => {
    const [option] = await transaction
      .select({ id: workspaceTimeBlockType.id })
      .from(workspaceTimeBlockType)
      .where(
        and(
          eq(workspaceTimeBlockType.workspaceId, workspaceId),
          eq(workspaceTimeBlockType.id, optionId),
        ),
      );

    if (!option) throw new WorkspaceOptionError("Time-block type option was not found.");

    await transaction
      .update(workspaceTimeBlockType)
      .set({ isDefault: false })
      .where(eq(workspaceTimeBlockType.workspaceId, workspaceId));
    await transaction
      .update(workspaceTimeBlockType)
      .set({ isDefault: true })
      .where(
        and(
          eq(workspaceTimeBlockType.workspaceId, workspaceId),
          eq(workspaceTimeBlockType.id, optionId),
        ),
      );
    await ensureExactlyOneDefault(transaction, "timeBlockType", workspaceId);
  });
}

export function updateTaskStatusMapping(
  database: WorkspaceDatabase,
  workspaceId: string,
  optionId: string,
  underlyingStatus: TaskStatus,
) {
  return withLockedWorkspace(database, workspaceId, async (transaction) => {
    const [option] = await transaction
      .select()
      .from(workspaceTaskStatus)
      .where(
        and(eq(workspaceTaskStatus.workspaceId, workspaceId), eq(workspaceTaskStatus.id, optionId)),
      );

    if (!option) throw new WorkspaceOptionError("Task status option was not found.");

    const [updatedOption] = await transaction
      .update(workspaceTaskStatus)
      .set({ underlyingStatus })
      .where(
        and(eq(workspaceTaskStatus.workspaceId, workspaceId), eq(workspaceTaskStatus.id, optionId)),
      )
      .returning();

    const completionUpdate = completionUpdateForMapping(option.underlyingStatus, underlyingStatus);

    if (completionUpdate === "set-missing") {
      await transaction
        .update(task)
        .set({ completedAt: new Date() })
        .where(
          and(
            eq(task.workspaceId, workspaceId),
            eq(task.statusOptionId, optionId),
            isNull(task.completedAt),
          ),
        );
    } else if (completionUpdate === "clear") {
      await transaction
        .update(task)
        .set({ completedAt: null })
        .where(and(eq(task.workspaceId, workspaceId), eq(task.statusOptionId, optionId)));
    }

    return updatedOption;
  });
}

export function updateTaskPriorityMapping(
  database: WorkspaceDatabase,
  workspaceId: string,
  optionId: string,
  underlyingPriority: TaskPriority,
) {
  return withLockedWorkspace(database, workspaceId, async (transaction) => {
    const [option] = await transaction
      .select()
      .from(workspaceTaskPriority)
      .where(
        and(
          eq(workspaceTaskPriority.workspaceId, workspaceId),
          eq(workspaceTaskPriority.id, optionId),
        ),
      );

    if (!option) throw new WorkspaceOptionError("Task priority option was not found.");

    const [updatedOption] = await transaction
      .update(workspaceTaskPriority)
      .set({ underlyingPriority })
      .where(
        and(
          eq(workspaceTaskPriority.workspaceId, workspaceId),
          eq(workspaceTaskPriority.id, optionId),
        ),
      )
      .returning();

    return updatedOption;
  });
}

export function deleteTaskStatusOption(
  database: WorkspaceDatabase,
  workspaceId: string,
  optionId: string,
) {
  return withLockedWorkspace(database, workspaceId, async (transaction) => {
    const options = await transaction
      .select()
      .from(workspaceTaskStatus)
      .where(eq(workspaceTaskStatus.workspaceId, workspaceId));
    const [referencingTask] = await transaction
      .select({ id: task.id })
      .from(task)
      .where(and(eq(task.workspaceId, workspaceId), eq(task.statusOptionId, optionId)))
      .limit(1);
    assertOptionCanBeDeleted("task status", options, optionId, Boolean(referencingTask));

    await transaction
      .delete(workspaceTaskStatus)
      .where(
        and(eq(workspaceTaskStatus.workspaceId, workspaceId), eq(workspaceTaskStatus.id, optionId)),
      );
    await ensureExactlyOneDefault(transaction, "status", workspaceId);
  });
}

export function deleteTaskPriorityOption(
  database: WorkspaceDatabase,
  workspaceId: string,
  optionId: string,
) {
  return withLockedWorkspace(database, workspaceId, async (transaction) => {
    const options = await transaction
      .select()
      .from(workspaceTaskPriority)
      .where(eq(workspaceTaskPriority.workspaceId, workspaceId));
    const [referencingTask] = await transaction
      .select({ id: task.id })
      .from(task)
      .where(and(eq(task.workspaceId, workspaceId), eq(task.priorityOptionId, optionId)))
      .limit(1);
    assertOptionCanBeDeleted("task priority", options, optionId, Boolean(referencingTask));

    await transaction
      .delete(workspaceTaskPriority)
      .where(
        and(
          eq(workspaceTaskPriority.workspaceId, workspaceId),
          eq(workspaceTaskPriority.id, optionId),
        ),
      );
    await ensureExactlyOneDefault(transaction, "priority", workspaceId);
  });
}

export function deleteTimeBlockTypeOption(
  database: WorkspaceDatabase,
  workspaceId: string,
  optionId: string,
) {
  return withLockedWorkspace(database, workspaceId, async (transaction) => {
    const options = await transaction
      .select()
      .from(workspaceTimeBlockType)
      .where(eq(workspaceTimeBlockType.workspaceId, workspaceId));
    const [referencingTimeBlock] = await transaction
      .select({ id: timeBlock.id })
      .from(timeBlock)
      .where(and(eq(timeBlock.workspaceId, workspaceId), eq(timeBlock.typeId, optionId)))
      .limit(1);
    assertOptionCanBeDeleted("time-block type", options, optionId, Boolean(referencingTimeBlock));

    await transaction
      .delete(workspaceTimeBlockType)
      .where(
        and(
          eq(workspaceTimeBlockType.workspaceId, workspaceId),
          eq(workspaceTimeBlockType.id, optionId),
        ),
      );
    await ensureExactlyOneDefault(transaction, "timeBlockType", workspaceId);
  });
}
