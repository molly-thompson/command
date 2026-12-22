import { getTableConfig } from "drizzle-orm/pg-core";
import { describe, expect, it } from "vite-plus/test";

import {
  project,
  projectTask,
  task,
  timeBlock,
  workspaceTaskPriority,
  workspaceTaskStatus,
  workspaceTimeBlockType,
} from "./domain.schema.ts";

function indexColumnNames(index: ReturnType<typeof getTableConfig>["indexes"][number]) {
  return index.config.columns.map((column) => ("name" in column ? column.name : undefined));
}

describe("workspace option schema", () => {
  it.each([
    ["status", workspaceTaskStatus],
    ["priority", workspaceTaskPriority],
    ["time-block type", workspaceTimeBlockType],
  ])("defines option integrity constraints for %s", (_label, optionTable) => {
    const config = getTableConfig(optionTable);

    expect(config.uniqueConstraints.some((constraint) => constraint.name?.includes("id"))).toBe(
      true,
    );
    expect(
      config.indexes.some(
        (index) => index.config.name?.endsWith("_workspace_id_name_unique") && index.config.unique,
      ),
    ).toBe(true);
    expect(
      config.indexes.some(
        (index) =>
          index.config.name?.endsWith("_workspace_id_default_unique") &&
          index.config.unique &&
          index.config.where,
      ),
    ).toBe(true);
    expect(config.checks.some((constraint) => constraint.name.endsWith("_position_check"))).toBe(
      true,
    );
  });

  it("removes project code uniqueness", () => {
    const config = getTableConfig(project);

    expect(
      config.uniqueConstraints.some(
        (constraint) =>
          constraint.columns.map((column) => column.name).join(",") === "workspace_id,code",
      ),
    ).toBe(false);
    expect(project.code.notNull).toBe(true);
    expect(project.code.default).toBe("");
  });

  it("keeps project-task rank non-unique", () => {
    const config = getTableConfig(projectTask);
    const orderingIndex = config.indexes.find(
      (index) => index.config.name === "project_task_workspace_id_project_id_rank_idx",
    );

    expect(projectTask.rank.notNull).toBe(false);
    expect(orderingIndex?.config.unique).toBe(false);
    expect(orderingIndex && indexColumnNames(orderingIndex)).toEqual([
      "workspace_id",
      "project_id",
      "rank",
    ]);
  });

  it("references workspace-scoped option records", () => {
    const taskForeignKeys = getTableConfig(task).foreignKeys;
    const timeBlockForeignKeys = getTableConfig(timeBlock).foreignKeys;

    expect(taskForeignKeys.find((key) => key.getName() === "task_status_option_fk")?.onDelete).toBe(
      "restrict",
    );
    expect(
      taskForeignKeys.find((key) => key.getName() === "task_priority_option_fk")?.onDelete,
    ).toBe("restrict");
    expect(
      timeBlockForeignKeys.find((key) => key.getName() === "time_block_type_fk")?.onDelete,
    ).toBe("restrict");
    expect(task.priorityOptionId.notNull).toBe(false);
  });
});
