import type { TaskStatus } from "#/lib/db/schema/types.ts";

export class WorkspaceOptionError extends Error {}

export function assertOptionCanBeDeleted(
  category: string,
  options: Array<{ id: string; isDefault: boolean }>,
  optionId: string,
  isReferenced: boolean,
) {
  const option = options.find((candidate) => candidate.id === optionId);

  if (!option) throw new WorkspaceOptionError(`${category} option was not found.`);
  if (options.length === 1) {
    throw new WorkspaceOptionError(`The final ${category} option cannot be deleted.`);
  }
  if (option.isDefault) {
    throw new WorkspaceOptionError(`Transfer the default ${category} before deleting it.`);
  }
  if (isReferenced) {
    throw new WorkspaceOptionError(`The ${category} option is still in use.`);
  }
}

export function completedAtForNewTask(underlyingStatus: TaskStatus, now = new Date()) {
  return underlyingStatus === "done" ? now : null;
}

export function completionUpdateForMapping(previousStatus: TaskStatus, nextStatus: TaskStatus) {
  if (previousStatus !== "done" && nextStatus === "done") return "set-missing" as const;
  if (previousStatus === "done" && nextStatus !== "done") return "clear" as const;
  return "preserve" as const;
}
