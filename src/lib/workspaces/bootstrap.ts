import { randomUUID } from "node:crypto";

import {
  workspace,
  workspaceSettings,
  workspaceTaskPriority,
  workspaceTaskStatus,
  workspaceTimeBlockType,
} from "#/lib/db/schema/domain.schema.ts";

import { defaultTaskPriorities, defaultTaskStatuses, defaultTimeBlockTypes } from "./defaults.ts";
import type { WorkspaceDatabase } from "./transaction.ts";

type BootstrapWorkspaceInput = {
  ownerId: string;
  timezone: string;
  dailyCapacityMinutes?: number;
  workingDaysPerWeek: number;
};

export async function bootstrapWorkspace(
  database: WorkspaceDatabase,
  input: BootstrapWorkspaceInput,
) {
  return database.transaction(async (transaction) => {
    const workspaceId = randomUUID();
    const [createdWorkspace] = await transaction
      .insert(workspace)
      .values({
        id: workspaceId,
        ownerId: input.ownerId,
      })
      .returning();
    const [settings] = await transaction
      .insert(workspaceSettings)
      .values({
        id: randomUUID(),
        workspaceId,
        timezone: input.timezone,
        dailyCapacityMinutes: input.dailyCapacityMinutes,
        workingDaysPerWeek: input.workingDaysPerWeek,
      })
      .returning();

    const statuses = await transaction
      .insert(workspaceTaskStatus)
      .values(
        defaultTaskStatuses.map((status, position) => ({
          ...status,
          id: randomUUID(),
          workspaceId,
          position,
        })),
      )
      .returning();
    const priorities = await transaction
      .insert(workspaceTaskPriority)
      .values(
        defaultTaskPriorities.map((priority, position) => ({
          ...priority,
          id: randomUUID(),
          workspaceId,
          position,
        })),
      )
      .returning();
    const timeBlockTypes = await transaction
      .insert(workspaceTimeBlockType)
      .values(
        defaultTimeBlockTypes.map((type, position) => ({
          ...type,
          id: randomUUID(),
          workspaceId,
          position,
        })),
      )
      .returning();

    return {
      workspace: createdWorkspace,
      settings,
      statuses,
      priorities,
      timeBlockTypes,
    };
  });
}
