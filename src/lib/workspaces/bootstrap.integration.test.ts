import { eq } from "drizzle-orm";
import { afterAll, beforeAll, describe, expect, it } from "vite-plus/test";

import { createPgliteTestDatabase } from "../../../test/pglite.ts";
import { createWorkspaceFixture } from "../../../test/workspace-fixtures.ts";
import { user } from "../db/schema/auth.schema.ts";
import {
  workspace,
  workspaceSettings,
  workspaceTaskPriority,
  workspaceTaskStatus,
  workspaceTimeBlockType,
} from "../db/schema/domain.schema.ts";
import { bootstrapWorkspace } from "./bootstrap.ts";

let testDatabase: Awaited<ReturnType<typeof createPgliteTestDatabase>>;

beforeAll(async () => {
  testDatabase = await createPgliteTestDatabase();
});

afterAll(async () => {
  await testDatabase.close();
});

describe("workspace bootstrap", () => {
  it("returns the complete inserted aggregate with exactly one default per category", async () => {
    const result = await createWorkspaceFixture(testDatabase.db);

    expect(result.workspace).toBeDefined();
    expect(result.settings.workspaceId).toBe(result.workspace.id);
    expect(result.statuses).toHaveLength(5);
    expect(result.priorities).toHaveLength(3);
    expect(result.timeBlockTypes).toHaveLength(5);
    expect(result.statuses.filter((option) => option.isDefault)).toHaveLength(1);
    expect(result.priorities.filter((option) => option.isDefault)).toHaveLength(1);
    expect(result.timeBlockTypes.filter((option) => option.isDefault)).toHaveLength(1);
    expect(
      [...result.statuses, ...result.priorities, ...result.timeBlockTypes].every(
        (option) => option.workspaceId === result.workspace.id,
      ),
    ).toBe(true);
  });

  it("preserves default positions, mappings, colors, and workload behavior", async () => {
    const result = await createWorkspaceFixture(testDatabase.db);

    expect(
      result.statuses.map(({ name, underlyingStatus, position }) => ({
        name,
        underlyingStatus,
        position,
      })),
    ).toEqual([
      { name: "backlog", underlyingStatus: "backlog", position: 0 },
      { name: "todo", underlyingStatus: "todo", position: 1 },
      { name: "in progress", underlyingStatus: "in progress", position: 2 },
      { name: "done", underlyingStatus: "done", position: 3 },
      { name: "cancelled", underlyingStatus: "cancelled", position: 4 },
    ]);
    expect(result.statuses.find((option) => option.isDefault)?.name).toBe("todo");
    expect(result.priorities.find((option) => option.isDefault)?.name).toBe("medium");
    expect(result.timeBlockTypes.find((option) => option.isDefault)?.name).toBe("unavailable");
    expect(
      Object.fromEntries(result.timeBlockTypes.map((option) => [option.name, option.countsAsWork])),
    ).toEqual({
      meeting: true,
      appointment: false,
      personal: false,
      focus: false,
      unavailable: false,
    });
    expect(result.statuses.find((option) => option.name === "todo")?.color).toBe("#3B82F6");
  });

  it("returns the actual persisted records without another retrieval query", async () => {
    const result = await createWorkspaceFixture(testDatabase.db);
    const storedStatuses = await testDatabase.db
      .select()
      .from(workspaceTaskStatus)
      .where(eq(workspaceTaskStatus.workspaceId, result.workspace.id));

    expect(storedStatuses.map(({ id }) => id).sort()).toEqual(
      result.statuses.map(({ id }) => id).sort(),
    );
  });

  it("rolls back the complete aggregate when a bootstrap write fails", async () => {
    const ownerId = "rollback-owner";
    await testDatabase.db.insert(user).values({
      id: ownerId,
      name: "Rollback Owner",
      email: "rollback-owner@example.com",
    });

    await expect(
      bootstrapWorkspace(testDatabase.db, {
        ownerId,
        timezone: "UTC",
        workingDaysPerWeek: 1.2,
      }),
    ).rejects.toThrow();

    const workspaces = await testDatabase.db
      .select()
      .from(workspace)
      .where(eq(workspace.ownerId, ownerId));
    const settings = await testDatabase.db
      .select()
      .from(workspaceSettings)
      .innerJoin(workspace, eq(workspaceSettings.workspaceId, workspace.id))
      .where(eq(workspace.ownerId, ownerId));
    const statuses = await testDatabase.db
      .select()
      .from(workspaceTaskStatus)
      .innerJoin(workspace, eq(workspaceTaskStatus.workspaceId, workspace.id))
      .where(eq(workspace.ownerId, ownerId));
    const priorities = await testDatabase.db
      .select()
      .from(workspaceTaskPriority)
      .innerJoin(workspace, eq(workspaceTaskPriority.workspaceId, workspace.id))
      .where(eq(workspace.ownerId, ownerId));
    const types = await testDatabase.db
      .select()
      .from(workspaceTimeBlockType)
      .innerJoin(workspace, eq(workspaceTimeBlockType.workspaceId, workspace.id))
      .where(eq(workspace.ownerId, ownerId));

    expect(workspaces).toHaveLength(0);
    expect(settings).toHaveLength(0);
    expect(statuses).toHaveLength(0);
    expect(priorities).toHaveLength(0);
    expect(types).toHaveLength(0);
  });
});
