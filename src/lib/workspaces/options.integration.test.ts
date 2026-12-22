import { randomUUID } from "node:crypto";

import { eq } from "drizzle-orm";
import { afterAll, beforeAll, describe, expect, it } from "vite-plus/test";

import { createPgliteTestDatabase } from "../../../test/pglite.ts";
import { createWorkspaceFixture } from "../../../test/workspace-fixtures.ts";
import {
  task,
  timeBlock,
  workspaceTaskPriority,
  workspaceTaskStatus,
  workspaceTimeBlockType,
} from "../db/schema/domain.schema.ts";
import {
  deleteTaskPriorityOption,
  deleteTaskStatusOption,
  deleteTimeBlockTypeOption,
  transferDefaultTaskPriority,
  transferDefaultTaskStatus,
  transferDefaultTimeBlockType,
  updateTaskStatusMapping,
} from "./option-operations.ts";
import { createTask } from "./task-creation.ts";

let testDatabase: Awaited<ReturnType<typeof createPgliteTestDatabase>>;

beforeAll(async () => {
  testDatabase = await createPgliteTestDatabase();
});

afterAll(async () => {
  await testDatabase.close();
});

describe("option default transfers", () => {
  it("leaves exactly one default in each category", async () => {
    const aggregate = await createWorkspaceFixture(testDatabase.db);
    const status = aggregate.statuses.find((option) => !option.isDefault)!;
    const priority = aggregate.priorities.find((option) => !option.isDefault)!;
    const type = aggregate.timeBlockTypes.find((option) => !option.isDefault)!;

    await transferDefaultTaskStatus(testDatabase.db, aggregate.workspace.id, status.id);
    await transferDefaultTaskPriority(testDatabase.db, aggregate.workspace.id, priority.id);
    await transferDefaultTimeBlockType(testDatabase.db, aggregate.workspace.id, type.id);

    const statuses = await testDatabase.db
      .select()
      .from(workspaceTaskStatus)
      .where(eq(workspaceTaskStatus.workspaceId, aggregate.workspace.id));
    const priorities = await testDatabase.db
      .select()
      .from(workspaceTaskPriority)
      .where(eq(workspaceTaskPriority.workspaceId, aggregate.workspace.id));
    const types = await testDatabase.db
      .select()
      .from(workspaceTimeBlockType)
      .where(eq(workspaceTimeBlockType.workspaceId, aggregate.workspace.id));

    expect(statuses.filter((option) => option.isDefault).map(({ id }) => id)).toEqual([status.id]);
    expect(priorities.filter((option) => option.isDefault).map(({ id }) => id)).toEqual([
      priority.id,
    ]);
    expect(types.filter((option) => option.isDefault).map(({ id }) => id)).toEqual([type.id]);
  });

  it("rolls back a transfer that fails after clearing the old default", async () => {
    const aggregate = await createWorkspaceFixture(testDatabase.db);
    const originalDefault = aggregate.statuses.find((option) => option.isDefault)!;
    const nextDefault = aggregate.statuses.find((option) => !option.isDefault)!;

    await testDatabase.client.exec(`
      create or replace function fail_status_default_transfer() returns trigger
      language plpgsql as $$
      begin
        if new.is_default then raise exception 'forced default transfer failure'; end if;
        return new;
      end; $$;
      create trigger fail_status_default_transfer_trigger
        before update on workspace_task_status
        for each row execute function fail_status_default_transfer();
    `);

    try {
      await expect(
        transferDefaultTaskStatus(testDatabase.db, aggregate.workspace.id, nextDefault.id),
      ).rejects.toThrow();
    } finally {
      await testDatabase.client.exec(`
        drop trigger if exists fail_status_default_transfer_trigger
          on workspace_task_status;
        drop function if exists fail_status_default_transfer();
      `);
    }

    const statuses = await testDatabase.db
      .select()
      .from(workspaceTaskStatus)
      .where(eq(workspaceTaskStatus.workspaceId, aggregate.workspace.id));
    expect(statuses.filter((option) => option.isDefault).map(({ id }) => id)).toEqual([
      originalDefault.id,
    ]);
  });
});

describe("option deletion", () => {
  it("rejects referenced, final, and current-default options", async () => {
    const aggregate = await createWorkspaceFixture(testDatabase.db);
    const defaultStatus = aggregate.statuses.find((option) => option.isDefault)!;
    const usedPriority = aggregate.priorities[0];
    const type = aggregate.timeBlockTypes[0];

    await createTask(testDatabase.db, {
      workspaceId: aggregate.workspace.id,
      title: "Uses options",
      statusOptionId: aggregate.statuses[0].id,
      priorityOptionId: usedPriority.id,
    });
    await testDatabase.db.insert(timeBlock).values({
      id: randomUUID(),
      workspaceId: aggregate.workspace.id,
      typeId: type.id,
      startAt: new Date("2026-01-01T10:00:00"),
      endAt: new Date("2026-01-01T11:00:00"),
    });

    await expect(
      deleteTaskStatusOption(testDatabase.db, aggregate.workspace.id, defaultStatus.id),
    ).rejects.toThrow("Transfer the default");
    await expect(
      deleteTaskPriorityOption(testDatabase.db, aggregate.workspace.id, usedPriority.id),
    ).rejects.toThrow("still in use");
    await expect(
      deleteTimeBlockTypeOption(testDatabase.db, aggregate.workspace.id, type.id),
    ).rejects.toThrow("still in use");
  });

  it("rejects deletion of the final option", async () => {
    const aggregate = await createWorkspaceFixture(testDatabase.db);
    const defaultStatus = aggregate.statuses.find((option) => option.isDefault)!;

    await testDatabase.db
      .delete(workspaceTaskStatus)
      .where(eq(workspaceTaskStatus.workspaceId, aggregate.workspace.id));
    await testDatabase.db.insert(workspaceTaskStatus).values({
      ...defaultStatus,
      id: randomUUID(),
    });
    const [onlyStatus] = await testDatabase.db
      .select()
      .from(workspaceTaskStatus)
      .where(eq(workspaceTaskStatus.workspaceId, aggregate.workspace.id));

    await expect(
      deleteTaskStatusOption(testDatabase.db, aggregate.workspace.id, onlyStatus.id),
    ).rejects.toThrow("final task status option");
  });

  it("allows deleting an unused former default after transfer", async () => {
    const aggregate = await createWorkspaceFixture(testDatabase.db);
    const oldDefault = aggregate.statuses.find((option) => option.isDefault)!;
    const nextDefault = aggregate.statuses.find((option) => !option.isDefault)!;

    await transferDefaultTaskStatus(testDatabase.db, aggregate.workspace.id, nextDefault.id);
    await deleteTaskStatusOption(testDatabase.db, aggregate.workspace.id, oldDefault.id);

    const statuses = await testDatabase.db
      .select()
      .from(workspaceTaskStatus)
      .where(eq(workspaceTaskStatus.workspaceId, aggregate.workspace.id));
    expect(statuses.some((option) => option.id === oldDefault.id)).toBe(false);
    expect(statuses.filter((option) => option.isDefault)).toHaveLength(1);
  });
});

describe("status mapping changes", () => {
  it("sets missing completion, preserves existing timestamps, and clears on remapping", async () => {
    const aggregate = await createWorkspaceFixture(testDatabase.db);
    const todo = aggregate.statuses.find((option) => option.underlyingStatus === "todo")!;
    const existingDate = new Date("2025-01-01T00:00:00.000Z");
    const withoutCompletion = await createTask(testDatabase.db, {
      workspaceId: aggregate.workspace.id,
      title: "Missing completion",
      statusOptionId: todo.id,
    });
    const withCompletion = await testDatabase.db
      .insert(task)
      .values({
        id: randomUUID(),
        workspaceId: aggregate.workspace.id,
        title: "Existing completion",
        statusOptionId: todo.id,
        completedAt: existingDate,
      })
      .returning()
      .then(([row]) => row);

    await updateTaskStatusMapping(testDatabase.db, aggregate.workspace.id, todo.id, "done");
    const completedTasks = await testDatabase.db
      .select()
      .from(task)
      .where(eq(task.statusOptionId, todo.id));
    const completedMissing = completedTasks.find((row) => row.id === withoutCompletion.id)!;
    const completedExisting = completedTasks.find((row) => row.id === withCompletion.id)!;

    expect(completedExisting.completedAt?.toISOString()).toBe(existingDate.toISOString());
    expect(completedMissing.completedAt).toBeInstanceOf(Date);

    await updateTaskStatusMapping(testDatabase.db, aggregate.workspace.id, todo.id, "backlog");
    const cleared = await testDatabase.db
      .select({ id: task.id, completedAt: task.completedAt })
      .from(task)
      .where(eq(task.statusOptionId, todo.id));
    expect(cleared).toHaveLength(2);
    expect(cleared.every((row) => row.completedAt === null)).toBe(true);
    expect(cleared.some((row) => row.id === withoutCompletion.id)).toBe(true);
    expect(cleared.some((row) => row.id === withCompletion.id)).toBe(true);
  });

  it("rolls back an option mapping and task updates together", async () => {
    const aggregate = await createWorkspaceFixture(testDatabase.db);
    const todo = aggregate.statuses.find((option) => option.underlyingStatus === "todo")!;
    const created = await createTask(testDatabase.db, {
      workspaceId: aggregate.workspace.id,
      title: "Rollback mapping",
      statusOptionId: todo.id,
    });

    await testDatabase.client.exec(`
      create or replace function fail_task_option_mapping() returns trigger
      language plpgsql as $$ begin raise exception 'forced task failure'; end; $$;
      create trigger fail_task_option_mapping_trigger
        before update on task
        for each row execute function fail_task_option_mapping();
    `);

    try {
      await expect(
        updateTaskStatusMapping(testDatabase.db, aggregate.workspace.id, todo.id, "done"),
      ).rejects.toThrow();
    } finally {
      await testDatabase.client.exec(`
        drop trigger if exists fail_task_option_mapping_trigger on task;
        drop function if exists fail_task_option_mapping();
      `);
    }

    const [persistedOption] = await testDatabase.db
      .select()
      .from(workspaceTaskStatus)
      .where(eq(workspaceTaskStatus.id, todo.id));
    const [persistedTask] = await testDatabase.db
      .select()
      .from(task)
      .where(eq(task.id, created.id));
    expect(persistedOption.underlyingStatus).toBe("todo");
    expect(persistedTask.completedAt).toBeNull();
  });
});
