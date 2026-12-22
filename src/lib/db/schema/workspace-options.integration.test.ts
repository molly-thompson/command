import { randomUUID } from "node:crypto";

import { eq } from "drizzle-orm";
import { afterAll, beforeAll, describe, expect, it } from "vite-plus/test";

import { createPgliteTestDatabase } from "../../../../test/pglite.ts";
import { createWorkspaceFixture } from "../../../../test/workspace-fixtures.ts";
import {
  project,
  projectTask,
  task,
  timeBlock,
  workspace,
  workspaceSettings,
  workspaceTaskPriority,
  workspaceTaskStatus,
  workspaceTimeBlockType,
} from "./domain.schema.ts";

let testDatabase: Awaited<ReturnType<typeof createPgliteTestDatabase>>;

beforeAll(async () => {
  testDatabase = await createPgliteTestDatabase();
});

afterAll(async () => {
  await testDatabase.close();
});

describe("workspace option constraints", () => {
  it("enforces case-insensitive names only within one workspace", async () => {
    const first = await createWorkspaceFixture(testDatabase.db);
    const second = await createWorkspaceFixture(testDatabase.db);

    await testDatabase.db.insert(workspaceTaskStatus).values({
      id: randomUUID(),
      workspaceId: first.workspace.id,
      name: "Shared status",
      color: "#000000",
      underlyingStatus: "todo",
      position: 10,
    });

    await expect(
      testDatabase.db.insert(workspaceTaskStatus).values({
        id: randomUUID(),
        workspaceId: first.workspace.id,
        name: "SHARED STATUS",
        color: "#000000",
        underlyingStatus: "todo",
        position: 11,
      }),
    ).rejects.toThrow();

    await expect(
      testDatabase.db.insert(workspaceTaskStatus).values({
        id: randomUUID(),
        workspaceId: second.workspace.id,
        name: "shared status",
        color: "#000000",
        underlyingStatus: "todo",
        position: 10,
      }),
    ).resolves.toBeDefined();
  });

  it("enforces non-negative positions and canonical mappings", async () => {
    const aggregate = await createWorkspaceFixture(testDatabase.db);

    await expect(
      testDatabase.db.insert(workspaceTaskPriority).values({
        id: randomUUID(),
        workspaceId: aggregate.workspace.id,
        name: "negative",
        color: "#000000",
        underlyingPriority: "low",
        position: -1,
      }),
    ).rejects.toThrow();
    await expect(
      testDatabase.db.insert(workspaceTaskStatus).values({
        id: randomUUID(),
        workspaceId: aggregate.workspace.id,
        name: "invalid mapping",
        color: "#000000",
        underlyingStatus: "blocked" as never,
        position: 10,
      }),
    ).rejects.toThrow();
    await expect(
      testDatabase.db.insert(workspaceTimeBlockType).values({
        id: randomUUID(),
        workspaceId: aggregate.workspace.id,
        name: "custom type",
        color: "#000000",
        countsAsWork: true,
        position: 0,
      }),
    ).resolves.toBeDefined();
  });

  it("enforces at most one database default per category and workspace", async () => {
    const aggregate = await createWorkspaceFixture(testDatabase.db);
    const secondStatus = aggregate.statuses.find((option) => !option.isDefault);
    const secondPriority = aggregate.priorities.find((option) => !option.isDefault);
    const secondType = aggregate.timeBlockTypes.find((option) => !option.isDefault);

    await expect(
      testDatabase.db
        .update(workspaceTaskStatus)
        .set({ isDefault: true })
        .where(eq(workspaceTaskStatus.id, secondStatus!.id)),
    ).rejects.toThrow();
    await expect(
      testDatabase.db
        .update(workspaceTaskPriority)
        .set({ isDefault: true })
        .where(eq(workspaceTaskPriority.id, secondPriority!.id)),
    ).rejects.toThrow();
    await expect(
      testDatabase.db
        .update(workspaceTimeBlockType)
        .set({ isDefault: true })
        .where(eq(workspaceTimeBlockType.id, secondType!.id)),
    ).rejects.toThrow();

    await expect(
      testDatabase.db
        .update(workspaceTaskStatus)
        .set({ isDefault: false })
        .where(eq(workspaceTaskStatus.workspaceId, aggregate.workspace.id)),
    ).resolves.toBeDefined();
  });

  it("rejects cross-workspace option references and accepts nullable priority", async () => {
    const first = await createWorkspaceFixture(testDatabase.db);
    const second = await createWorkspaceFixture(testDatabase.db);

    await expect(
      testDatabase.db.insert(task).values({
        id: randomUUID(),
        workspaceId: first.workspace.id,
        title: "Cross-workspace status",
        statusOptionId: second.statuses[0].id,
      }),
    ).rejects.toThrow();
    await expect(
      testDatabase.db.insert(task).values({
        id: randomUUID(),
        workspaceId: first.workspace.id,
        title: "Cross-workspace priority",
        statusOptionId: first.statuses[0].id,
        priorityOptionId: second.priorities[0].id,
      }),
    ).rejects.toThrow();

    const [createdTask] = await testDatabase.db
      .insert(task)
      .values({
        id: randomUUID(),
        workspaceId: first.workspace.id,
        title: "No priority",
        statusOptionId: first.statuses[0].id,
        priorityOptionId: null,
      })
      .returning();

    expect(createdTask.priorityOptionId).toBeNull();

    await expect(
      testDatabase.db.insert(timeBlock).values({
        id: randomUUID(),
        workspaceId: first.workspace.id,
        typeId: second.timeBlockTypes[0].id,
        startAt: new Date("2026-01-01T10:00:00"),
        endAt: new Date("2026-01-01T11:00:00"),
      }),
    ).rejects.toThrow();
  });

  it("restricts option deletion while referenced", async () => {
    const aggregate = await createWorkspaceFixture(testDatabase.db);
    const status = aggregate.statuses[0];
    const priority = aggregate.priorities[0];
    const type = aggregate.timeBlockTypes[0];

    await testDatabase.db.insert(task).values({
      id: randomUUID(),
      workspaceId: aggregate.workspace.id,
      title: "Referenced",
      statusOptionId: status.id,
      priorityOptionId: priority.id,
    });
    await testDatabase.db.insert(timeBlock).values({
      id: randomUUID(),
      workspaceId: aggregate.workspace.id,
      typeId: type.id,
      startAt: new Date("2026-01-01T10:00:00"),
      endAt: new Date("2026-01-01T11:00:00"),
    });

    await expect(
      testDatabase.db.delete(workspaceTaskStatus).where(eq(workspaceTaskStatus.id, status.id)),
    ).rejects.toThrow();
    await expect(
      testDatabase.db
        .delete(workspaceTaskPriority)
        .where(eq(workspaceTaskPriority.id, priority.id)),
    ).rejects.toThrow();
    await expect(
      testDatabase.db.delete(workspaceTimeBlockType).where(eq(workspaceTimeBlockType.id, type.id)),
    ).rejects.toThrow();
  });

  it("cascades workspace deletion through options and referencing records", async () => {
    const aggregate = await createWorkspaceFixture(testDatabase.db);
    await testDatabase.db.insert(task).values({
      id: randomUUID(),
      workspaceId: aggregate.workspace.id,
      title: "Cascade",
      statusOptionId: aggregate.statuses[0].id,
    });
    await testDatabase.db.insert(timeBlock).values({
      id: randomUUID(),
      workspaceId: aggregate.workspace.id,
      typeId: aggregate.timeBlockTypes[0].id,
      startAt: new Date("2026-01-01T10:00:00"),
      endAt: new Date("2026-01-01T11:00:00"),
    });
    await testDatabase.db.delete(workspace).where(eq(workspace.id, aggregate.workspace.id));

    const [remainingSettings] = await testDatabase.db
      .select({ id: workspaceSettings.id })
      .from(workspaceSettings)
      .where(eq(workspaceSettings.workspaceId, aggregate.workspace.id));
    const [remainingStatus] = await testDatabase.db
      .select({ id: workspaceTaskStatus.id })
      .from(workspaceTaskStatus)
      .where(eq(workspaceTaskStatus.workspaceId, aggregate.workspace.id));
    const [remainingPriority] = await testDatabase.db
      .select({ id: workspaceTaskPriority.id })
      .from(workspaceTaskPriority)
      .where(eq(workspaceTaskPriority.workspaceId, aggregate.workspace.id));
    const [remainingType] = await testDatabase.db
      .select({ id: workspaceTimeBlockType.id })
      .from(workspaceTimeBlockType)
      .where(eq(workspaceTimeBlockType.workspaceId, aggregate.workspace.id));
    const [remainingTask] = await testDatabase.db
      .select({ id: task.id })
      .from(task)
      .where(eq(task.workspaceId, aggregate.workspace.id));
    const [remainingTimeBlock] = await testDatabase.db
      .select({ id: timeBlock.id })
      .from(timeBlock)
      .where(eq(timeBlock.workspaceId, aggregate.workspace.id));

    expect(remainingSettings).toBeUndefined();
    expect(remainingStatus).toBeUndefined();
    expect(remainingPriority).toBeUndefined();
    expect(remainingType).toBeUndefined();
    expect(remainingTask).toBeUndefined();
    expect(remainingTimeBlock).toBeUndefined();
  });
});

describe("project relationships", () => {
  it("allows repeated project codes", async () => {
    const aggregate = await createWorkspaceFixture(testDatabase.db);

    await expect(
      testDatabase.db.insert(project).values([
        { id: randomUUID(), workspaceId: aggregate.workspace.id, name: "One", code: "" },
        { id: randomUUID(), workspaceId: aggregate.workspace.id, name: "Two", code: "" },
        { id: randomUUID(), workspaceId: aggregate.workspace.id, name: "Three", code: "OPS" },
        { id: randomUUID(), workspaceId: aggregate.workspace.id, name: "Four", code: "OPS" },
      ]),
    ).resolves.toBeDefined();
  });

  it("accepts duplicate and null project-task ranks", async () => {
    const aggregate = await createWorkspaceFixture(testDatabase.db);
    const [projectRow] = await testDatabase.db
      .insert(project)
      .values({ id: randomUUID(), workspaceId: aggregate.workspace.id, name: "Project" })
      .returning();
    const tasks = await testDatabase.db
      .insert(task)
      .values(
        ["One", "Two", "Three"].map((title) => ({
          id: randomUUID(),
          workspaceId: aggregate.workspace.id,
          title,
          statusOptionId: aggregate.statuses[0].id,
        })),
      )
      .returning();

    await expect(
      testDatabase.db.insert(projectTask).values([
        {
          workspaceId: aggregate.workspace.id,
          projectId: projectRow.id,
          taskId: tasks[0].id,
          rank: "same",
        },
        {
          workspaceId: aggregate.workspace.id,
          projectId: projectRow.id,
          taskId: tasks[1].id,
          rank: "same",
        },
        {
          workspaceId: aggregate.workspace.id,
          projectId: projectRow.id,
          taskId: tasks[2].id,
          rank: null,
        },
      ]),
    ).resolves.toBeDefined();
  });

  it("creates a non-unique project ordering index", async () => {
    const result = await testDatabase.client.query<{
      indisunique: boolean;
      column_names: string;
    }>(`
      select i.indisunique, pg_get_indexdef(i.indexrelid) as column_names
      from pg_index i
      join pg_class c on c.oid = i.indexrelid
      where c.relname = 'project_task_workspace_id_project_id_rank_idx'
    `);

    expect(result.rows).toHaveLength(1);
    expect(result.rows[0]?.indisunique).toBe(false);
    expect(result.rows[0]?.column_names).toContain("(workspace_id, project_id, rank)");
  });

  it("rejects cross-workspace project-task membership", async () => {
    const first = await createWorkspaceFixture(testDatabase.db);
    const second = await createWorkspaceFixture(testDatabase.db);
    const [projectRow] = await testDatabase.db
      .insert(project)
      .values({ id: randomUUID(), workspaceId: first.workspace.id, name: "Project" })
      .returning();
    const [taskRow] = await testDatabase.db
      .insert(task)
      .values({
        id: randomUUID(),
        workspaceId: second.workspace.id,
        title: "Task",
        statusOptionId: second.statuses[0].id,
      })
      .returning();

    await expect(
      testDatabase.db.insert(projectTask).values({
        workspaceId: first.workspace.id,
        projectId: projectRow.id,
        taskId: taskRow.id,
      }),
    ).rejects.toThrow();
  });
});
