import { randomUUID } from "node:crypto";

import { and, eq } from "drizzle-orm";
import { afterAll, beforeAll, describe, expect, it } from "vite-plus/test";

import { createPgliteTestDatabase } from "../../../test/pglite.ts";
import { createWorkspaceFixture } from "../../../test/workspace-fixtures.ts";
import { task } from "../db/schema/domain.schema.ts";
import { createTask } from "./task-creation.ts";
import { updateTaskStatus } from "./task-operations.ts";

let testDatabase: Awaited<ReturnType<typeof createPgliteTestDatabase>>;

beforeAll(async () => {
  testDatabase = await createPgliteTestDatabase();
});

afterAll(async () => {
  await testDatabase.close();
});

describe("task option integration", () => {
  it("resolves only the default status and leaves omitted priority null", async () => {
    const aggregate = await createWorkspaceFixture(testDatabase.db);
    const created = await createTask(testDatabase.db, {
      id: randomUUID(),
      workspaceId: aggregate.workspace.id,
      title: "Defaults",
    });
    const defaultStatus = aggregate.statuses.find((option) => option.isDefault);

    expect(created.statusOptionId).toBe(defaultStatus?.id);
    expect(created.priorityOptionId).toBeNull();
    expect(created.completedAt).toBeNull();
  });

  it("rejects supplied options from another workspace", async () => {
    const first = await createWorkspaceFixture(testDatabase.db);
    const second = await createWorkspaceFixture(testDatabase.db);

    await expect(
      createTask(testDatabase.db, {
        workspaceId: first.workspace.id,
        title: "Wrong status",
        statusOptionId: second.statuses[0].id,
      }),
    ).rejects.toThrow("Task status option was not found");
    await expect(
      createTask(testDatabase.db, {
        workspaceId: first.workspace.id,
        title: "Wrong priority",
        priorityOptionId: second.priorities[0].id,
      }),
    ).rejects.toThrow("Task priority option was not found");
  });

  it("sets completion timestamps only for done-mapped task creation", async () => {
    const aggregate = await createWorkspaceFixture(testDatabase.db);
    const done = aggregate.statuses.find((option) => option.underlyingStatus === "done")!;
    const todo = aggregate.statuses.find((option) => option.underlyingStatus === "todo")!;
    const [doneTask, todoTask] = await Promise.all([
      createTask(testDatabase.db, {
        workspaceId: aggregate.workspace.id,
        title: "Done",
        statusOptionId: done.id,
      }),
      createTask(testDatabase.db, {
        workspaceId: aggregate.workspace.id,
        title: "Todo",
        statusOptionId: todo.id,
      }),
    ]);

    expect(doneTask.completedAt).toBeInstanceOf(Date);
    expect(todoTask.completedAt).toBeNull();
  });

  it("atomically maintains completion through task status transitions", async () => {
    const aggregate = await createWorkspaceFixture(testDatabase.db);
    const todo = aggregate.statuses.find((option) => option.underlyingStatus === "todo")!;
    const done = aggregate.statuses.find((option) => option.underlyingStatus === "done")!;
    const cancelled = aggregate.statuses.find((option) => option.underlyingStatus === "cancelled")!;
    const created = await createTask(testDatabase.db, {
      workspaceId: aggregate.workspace.id,
      title: "Lifecycle",
      statusOptionId: todo.id,
    });

    const completed = await updateTaskStatus(
      testDatabase.db,
      aggregate.workspace.id,
      created.id,
      done.id,
    );
    const originalCompletedAt = completed.completedAt;
    const reopened = await updateTaskStatus(
      testDatabase.db,
      aggregate.workspace.id,
      created.id,
      cancelled.id,
    );
    const completedAgain = await updateTaskStatus(
      testDatabase.db,
      aggregate.workspace.id,
      created.id,
      done.id,
    );

    expect(originalCompletedAt).toBeInstanceOf(Date);
    expect(reopened.completedAt).toBeNull();
    expect(completedAgain.completedAt).toBeInstanceOf(Date);
    expect(completedAgain.completedAt?.getTime()).toBeGreaterThanOrEqual(
      originalCompletedAt!.getTime(),
    );
  });

  it("preserves an existing completion timestamp between done-mapped options", async () => {
    const aggregate = await createWorkspaceFixture(testDatabase.db);
    const done = aggregate.statuses.find((option) => option.underlyingStatus === "done")!;
    const doneAlias = await testDatabase.db
      .insert(task)
      .values({
        id: randomUUID(),
        workspaceId: aggregate.workspace.id,
        title: "Already done",
        statusOptionId: done.id,
        completedAt: new Date("2025-01-01T00:00:00.000Z"),
      })
      .returning()
      .then(([row]) => row);
    const [newDoneOption] = await testDatabase.db
      .insert((await import("../db/schema/domain.schema.ts")).workspaceTaskStatus)
      .values({
        id: randomUUID(),
        workspaceId: aggregate.workspace.id,
        name: "Also complete",
        color: "#000000",
        underlyingStatus: "done",
        position: 20,
      })
      .returning();

    const updated = await updateTaskStatus(
      testDatabase.db,
      aggregate.workspace.id,
      doneAlias.id,
      newDoneOption.id,
    );

    expect(updated.completedAt?.toISOString()).toBe("2025-01-01T00:00:00.000Z");
  });

  it("rolls back a task change when the target option is invalid", async () => {
    const aggregate = await createWorkspaceFixture(testDatabase.db);
    const created = await createTask(testDatabase.db, {
      workspaceId: aggregate.workspace.id,
      title: "Unchanged",
    });

    await expect(
      updateTaskStatus(testDatabase.db, aggregate.workspace.id, created.id, randomUUID()),
    ).rejects.toThrow();

    const [persisted] = await testDatabase.db
      .select()
      .from(task)
      .where(and(eq(task.workspaceId, aggregate.workspace.id), eq(task.id, created.id)));
    expect(persisted.statusOptionId).toBe(created.statusOptionId);
    expect(persisted.completedAt).toBeNull();
  });
});
