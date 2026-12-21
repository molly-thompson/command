import { sql } from "drizzle-orm";
import {
  boolean,
  check,
  customType,
  date,
  foreignKey,
  index,
  integer,
  jsonb,
  numeric,
  pgTable,
  primaryKey,
  text,
  timestamp,
  unique,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";

import { user } from "./auth.schema";
import type {
  ActivityLogChangeKind,
  ActivityLogStatus,
  PlanGranularity,
  TaskPriority,
  TaskStatus,
} from "./types";

const tsvector = customType<{ data: string; driverData: string }>({
  dataType() {
    return "tsvector";
  },
});

export const workspace = pgTable(
  "workspace",
  {
    id: uuid("id").primaryKey(),
    ownerId: text("owner_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [index("workspace_owner_id_idx").on(table.ownerId)],
);

export const workspaceSettings = pgTable(
  "workspace_settings",
  {
    id: uuid("id").primaryKey(),
    workspaceId: uuid("workspace_id")
      .notNull()
      .references(() => workspace.id, { onDelete: "cascade" })
      .unique("workspace_settings_workspace_id_unique"),
    timezone: text("timezone").notNull(),
    dailyCapacityMinutes: integer("daily_capacity_minutes").default(420).notNull(),
    workingDaysPerWeek: numeric("working_days_per_week", {
      precision: 2,
      scale: 1,
      mode: "number",
    }).notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [
    check(
      "workspace_settings_daily_capacity_minutes_range",
      sql`${table.dailyCapacityMinutes} between 0 and 1440`,
    ),
    check(
      "workspace_settings_working_days_per_week_range",
      sql`${table.workingDaysPerWeek} between 0 and 7`,
    ),
    check(
      "workspace_settings_working_days_per_week_half_days",
      sql`mod(${table.workingDaysPerWeek} * 2, 1) = 0`,
    ),
  ],
);

export const workspaceTaskStatus = pgTable(
  "workspace_task_status",
  {
    id: uuid("id").primaryKey(),
    workspaceId: uuid("workspace_id")
      .notNull()
      .references(() => workspace.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    color: text("color").notNull(),
    underlyingStatus: text("underlying_status").$type<TaskStatus>().notNull(),
    position: integer("position").notNull(),
    isDefault: boolean("is_default").default(false).notNull(),
  },
  (table) => [
    unique("workspace_task_status_workspace_id_id_unique").on(table.workspaceId, table.id),
    uniqueIndex("workspace_task_status_workspace_id_name_unique").on(
      table.workspaceId,
      sql`lower(${table.name})`,
    ),
    uniqueIndex("workspace_task_status_workspace_id_default_unique")
      .on(table.workspaceId)
      .where(sql`${table.isDefault}`),
    check(
      "workspace_task_status_underlying_status_check",
      sql`${table.underlyingStatus} in ('backlog', 'todo', 'in progress', 'done', 'cancelled')`,
    ),
    check("workspace_task_status_position_check", sql`${table.position} >= 0`),
  ],
);

export const workspaceTaskPriority = pgTable(
  "workspace_task_priority",
  {
    id: uuid("id").primaryKey(),
    workspaceId: uuid("workspace_id")
      .notNull()
      .references(() => workspace.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    color: text("color").notNull(),
    underlyingPriority: text("underlying_priority").$type<TaskPriority>().notNull(),
    position: integer("position").notNull(),
    isDefault: boolean("is_default").default(false).notNull(),
  },
  (table) => [
    unique("workspace_task_priority_workspace_id_id_unique").on(table.workspaceId, table.id),
    uniqueIndex("workspace_task_priority_workspace_id_name_unique").on(
      table.workspaceId,
      sql`lower(${table.name})`,
    ),
    uniqueIndex("workspace_task_priority_workspace_id_default_unique")
      .on(table.workspaceId)
      .where(sql`${table.isDefault}`),
    check(
      "workspace_task_priority_underlying_priority_check",
      sql`${table.underlyingPriority} in ('low', 'medium', 'high')`,
    ),
    check("workspace_task_priority_position_check", sql`${table.position} >= 0`),
  ],
);

export const workspaceTimeBlockType = pgTable(
  "workspace_time_block_type",
  {
    id: uuid("id").primaryKey(),
    workspaceId: uuid("workspace_id")
      .notNull()
      .references(() => workspace.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    color: text("color").notNull(),
    countsAsWork: boolean("counts_as_work").notNull(),
    position: integer("position").notNull(),
    isDefault: boolean("is_default").default(false).notNull(),
  },
  (table) => [
    unique("workspace_time_block_type_workspace_id_id_unique").on(table.workspaceId, table.id),
    uniqueIndex("workspace_time_block_type_workspace_id_name_unique").on(
      table.workspaceId,
      sql`lower(${table.name})`,
    ),
    uniqueIndex("workspace_time_block_type_workspace_id_default_unique")
      .on(table.workspaceId)
      .where(sql`${table.isDefault}`),
    check("workspace_time_block_type_position_check", sql`${table.position} >= 0`),
  ],
);

export const project = pgTable(
  "project",
  {
    id: uuid("id").primaryKey(),
    workspaceId: uuid("workspace_id")
      .notNull()
      .references(() => workspace.id, { onDelete: "cascade" }),
    parentId: uuid("parent_id"),
    name: text("name").notNull(),
    code: text("code").notNull().default(""),
    description: text("description").notNull().default(""),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
    deletedAt: timestamp("deleted_at", { withTimezone: true }),
    searchVector: tsvector("search_vector").generatedAlwaysAs(
      sql.raw(
        "setweight(to_tsvector('english', coalesce(name, '')), 'A') || setweight(to_tsvector('english', coalesce(description, '')), 'B')",
      ),
    ),
  },
  (table) => [
    unique("project_workspace_id_id_unique").on(table.workspaceId, table.id),
    index("project_workspace_id_deleted_at_idx").on(table.workspaceId, table.deletedAt),
    index("project_workspace_id_parent_id_idx").on(table.workspaceId, table.parentId),
    foreignKey({
      name: "project_parent_fk",
      columns: [table.workspaceId, table.parentId],
      foreignColumns: [table.workspaceId, table.id],
    }).onDelete("restrict"),
    check(
      "project_parent_id_not_self",
      sql`${table.parentId} is null or ${table.parentId} <> ${table.id}`,
    ),
    index("project_search_vector_idx").using("gin", table.searchVector),
  ],
);

export const task = pgTable(
  "task",
  {
    id: uuid("id").primaryKey(),
    workspaceId: uuid("workspace_id")
      .notNull()
      .references(() => workspace.id, { onDelete: "cascade" }),
    parentId: uuid("parent_id"),
    title: text("title").notNull(),
    description: text("description").notNull().default(""),
    statusOptionId: uuid("status_option_id").notNull(),
    priorityOptionId: uuid("priority_option_id"),
    dueDate: date("due_date", { mode: "string" }),
    planGranularity: text("plan_granularity").$type<PlanGranularity>(),
    planDate: date("plan_date", { mode: "string" }),
    planSlotStart: timestamp("plan_slot_start"),
    estimateMinutes: integer("estimate_minutes"),
    tags: jsonb("tags").$type<string[]>().notNull().default([]),
    completedAt: timestamp("completed_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
    deletedAt: timestamp("deleted_at", { withTimezone: true }),
    searchVector: tsvector("search_vector").generatedAlwaysAs(
      sql.raw(
        "setweight(to_tsvector('english', coalesce(title, '')), 'A') || setweight(to_tsvector('english', coalesce(description, '')), 'B')",
      ),
    ),
  },
  (table) => [
    unique("task_workspace_id_id_unique").on(table.workspaceId, table.id),
    index("task_workspace_id_deleted_at_idx").on(table.workspaceId, table.deletedAt),
    index("task_workspace_id_status_option_id_idx").on(table.workspaceId, table.statusOptionId),
    index("task_workspace_id_priority_option_id_idx").on(table.workspaceId, table.priorityOptionId),
    index("task_workspace_id_parent_id_idx").on(table.workspaceId, table.parentId),
    index("task_workspace_id_plan_granularity_plan_date_idx").on(
      table.workspaceId,
      table.planGranularity,
      table.planDate,
    ),
    index("task_workspace_id_due_date_idx").on(table.workspaceId, table.dueDate),
    index("task_tags_idx").using("gin", table.tags),
    index("task_search_vector_idx").using("gin", table.searchVector),
    foreignKey({
      name: "task_status_option_fk",
      columns: [table.workspaceId, table.statusOptionId],
      foreignColumns: [workspaceTaskStatus.workspaceId, workspaceTaskStatus.id],
    }).onDelete("restrict"),
    foreignKey({
      name: "task_priority_option_fk",
      columns: [table.workspaceId, table.priorityOptionId],
      foreignColumns: [workspaceTaskPriority.workspaceId, workspaceTaskPriority.id],
    }).onDelete("restrict"),
    foreignKey({
      name: "task_parent_fk",
      columns: [table.workspaceId, table.parentId],
      foreignColumns: [table.workspaceId, table.id],
    }).onDelete("restrict"),
    check(
      "task_parent_id_not_self",
      sql`${table.parentId} is null or ${table.parentId} <> ${table.id}`,
    ),
    check(
      "task_plan_granularity_check",
      sql`${table.planGranularity} is null or ${table.planGranularity} in ('week', 'day', 'slot')`,
    ),
    check(
      "task_estimate_minutes_positive",
      sql`${table.estimateMinutes} is null or ${table.estimateMinutes} > 0`,
    ),
    check(
      "task_plan_shape_check",
      sql`(
        (${table.planGranularity} is null and ${table.planDate} is null and ${table.planSlotStart} is null)
        or (${table.planGranularity} = 'week' and ${table.planDate} is not null and ${table.planSlotStart} is null)
        or (${table.planGranularity} = 'day' and ${table.planDate} is not null and ${table.planSlotStart} is null)
        or (${table.planGranularity} = 'slot' and ${table.planDate} is null and ${table.planSlotStart} is not null)
      )`,
    ),
    check(
      "task_plan_week_is_monday_check",
      sql`${table.planGranularity} is distinct from 'week' or extract(isodow from ${table.planDate}) = 1`,
    ),
  ],
);

export const note = pgTable(
  "note",
  {
    id: uuid("id").primaryKey(),
    workspaceId: uuid("workspace_id")
      .notNull()
      .references(() => workspace.id, { onDelete: "cascade" }),
    parentId: uuid("parent_id"),
    title: text("title").notNull(),
    content: text("content").notNull().default(""),
    category: text("category").notNull().default("general"),
    tags: jsonb("tags").$type<string[]>().notNull().default([]),
    pinned: boolean("pinned").notNull().default(false),
    archived: boolean("archived").notNull().default(false),
    sourceUrl: text("source_url"),
    hiddenFromAgents: boolean("hidden_from_agents").notNull().default(false),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
    deletedAt: timestamp("deleted_at", { withTimezone: true }),
    searchVector: tsvector("search_vector").generatedAlwaysAs(
      sql.raw(
        "setweight(to_tsvector('english', coalesce(title, '')), 'A') || setweight(to_tsvector('english', coalesce(content, '')), 'B')",
      ),
    ),
  },
  (table) => [
    unique("note_workspace_id_id_unique").on(table.workspaceId, table.id),
    index("note_workspace_id_parent_id_idx").on(table.workspaceId, table.parentId),
    index("note_workspace_id_updated_at_idx").on(table.workspaceId, table.updatedAt),
    index("note_workspace_id_deleted_at_idx").on(table.workspaceId, table.deletedAt),
    index("note_tags_idx").using("gin", table.tags),
    index("note_search_vector_idx").using("gin", table.searchVector),
    foreignKey({
      name: "note_parent_fk",
      columns: [table.workspaceId, table.parentId],
      foreignColumns: [table.workspaceId, table.id],
    }).onDelete("restrict"),
    check(
      "note_parent_id_not_self",
      sql`${table.parentId} is null or ${table.parentId} <> ${table.id}`,
    ),
  ],
);

export const skill = pgTable(
  "skill",
  {
    id: uuid("id").primaryKey(),
    workspaceId: uuid("workspace_id")
      .notNull()
      .references(() => workspace.id, { onDelete: "cascade" }),
    parentId: uuid("parent_id"),
    name: text("name").notNull(),
    description: text("description").notNull().default(""),
    content: text("content").notNull().default(""),
    tags: jsonb("tags").$type<string[]>().notNull().default([]),
    archived: boolean("archived").notNull().default(false),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
    deletedAt: timestamp("deleted_at", { withTimezone: true }),
    searchVector: tsvector("search_vector").generatedAlwaysAs(
      sql.raw(
        "setweight(to_tsvector('english', coalesce(name, '')), 'A') || setweight(to_tsvector('english', coalesce(description, '')), 'B') || setweight(to_tsvector('english', coalesce(content, '')), 'C')",
      ),
    ),
  },
  (table) => [
    unique("skill_workspace_id_id_unique").on(table.workspaceId, table.id),
    unique("skill_workspace_id_name_unique").on(table.workspaceId, table.name),
    index("skill_workspace_id_parent_id_idx").on(table.workspaceId, table.parentId),
    index("skill_workspace_id_deleted_at_idx").on(table.workspaceId, table.deletedAt),
    index("skill_tags_idx").using("gin", table.tags),
    index("skill_search_vector_idx").using("gin", table.searchVector),
    foreignKey({
      name: "skill_parent_fk",
      columns: [table.workspaceId, table.parentId],
      foreignColumns: [table.workspaceId, table.id],
    }).onDelete("restrict"),
    check(
      "skill_parent_id_not_self",
      sql`${table.parentId} is null or ${table.parentId} <> ${table.id}`,
    ),
  ],
);

export const timeBlock = pgTable(
  "time_block",
  {
    id: uuid("id").primaryKey(),
    workspaceId: uuid("workspace_id")
      .notNull()
      .references(() => workspace.id, { onDelete: "cascade" }),
    title: text("title").notNull().default(""),
    description: text("description").notNull().default(""),
    typeId: uuid("type_id").notNull(),
    startAt: timestamp("start_at").notNull(),
    endAt: timestamp("end_at").notNull(),
    hiddenFromAgents: boolean("hidden_from_agents").notNull().default(false),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
    deletedAt: timestamp("deleted_at", { withTimezone: true }),
  },
  (table) => [
    unique("time_block_workspace_id_id_unique").on(table.workspaceId, table.id),
    index("time_block_workspace_id_start_at_idx").on(table.workspaceId, table.startAt),
    index("time_block_workspace_id_end_at_idx").on(table.workspaceId, table.endAt),
    index("time_block_workspace_id_deleted_at_idx").on(table.workspaceId, table.deletedAt),
    index("time_block_workspace_id_type_id_idx").on(table.workspaceId, table.typeId),
    foreignKey({
      name: "time_block_type_fk",
      columns: [table.workspaceId, table.typeId],
      foreignColumns: [workspaceTimeBlockType.workspaceId, workspaceTimeBlockType.id],
    }).onDelete("restrict"),
    check(
      "time_block_start_at_end_at_check",
      sql`${table.startAt} is not null and ${table.endAt} is not null and ${table.endAt} > ${table.startAt}`,
    ),
  ],
);

export const activityLog = pgTable(
  "activity_log",
  {
    id: uuid("id").primaryKey(),
    workspaceId: uuid("workspace_id")
      .notNull()
      .references(() => workspace.id, { onDelete: "cascade" }),
    actorUserId: text("actor_user_id").references(() => user.id, { onDelete: "set null" }),
    oauthClientId: text("oauth_client_id"),
    eventType: text("event_type").notNull(),
    operation: text("operation").notNull(),
    resourceType: text("resource_type"),
    resourceId: uuid("resource_id"),
    status: text("status").$type<ActivityLogStatus>(),
    durationMs: integer("duration_ms"),
    changeKind: text("change_kind").$type<ActivityLogChangeKind>(),
    beforeState: jsonb("before_state").$type<Record<string, unknown>>(),
    afterState: jsonb("after_state").$type<Record<string, unknown>>(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    unique("activity_log_workspace_id_id_unique").on(table.workspaceId, table.id),
    index("activity_log_workspace_resource_created_at_idx").on(
      table.workspaceId,
      table.resourceType,
      table.resourceId,
      table.createdAt.desc(),
    ),
    index("activity_log_operation_idx").on(table.operation),
    index("activity_log_workspace_created_at_idx").on(table.workspaceId, table.createdAt.desc()),
    index("activity_log_actor_user_id_created_at_idx").on(
      table.actorUserId,
      table.createdAt.desc(),
    ),
    check(
      "activity_log_duration_ms_check",
      sql`${table.durationMs} is null or ${table.durationMs} >= 0`,
    ),
    check(
      "activity_log_status_check",
      sql`${table.status} is null or ${table.status} in ('success', 'denied', 'error')`,
    ),
  ],
);

export const projectTask = pgTable(
  "project_task",
  {
    workspaceId: uuid("workspace_id")
      .notNull()
      .references(() => workspace.id, { onDelete: "cascade" }),
    projectId: uuid("project_id").notNull(),
    taskId: uuid("task_id").notNull(),
    rank: text("rank"),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    primaryKey({
      name: "project_task_pk",
      columns: [table.workspaceId, table.projectId, table.taskId],
    }),
    foreignKey({
      name: "project_task_project_fk",
      columns: [table.workspaceId, table.projectId],
      foreignColumns: [project.workspaceId, project.id],
    }).onDelete("cascade"),
    foreignKey({
      name: "project_task_task_fk",
      columns: [table.workspaceId, table.taskId],
      foreignColumns: [task.workspaceId, task.id],
    }).onDelete("cascade"),
    index("project_task_task_id_project_id_idx").on(
      table.workspaceId,
      table.taskId,
      table.projectId,
    ),
    index("project_task_workspace_id_project_id_rank_idx").on(
      table.workspaceId,
      table.projectId,
      table.rank,
    ),
  ],
);

export const projectNote = pgTable(
  "project_note",
  {
    workspaceId: uuid("workspace_id")
      .notNull()
      .references(() => workspace.id, { onDelete: "cascade" }),
    projectId: uuid("project_id").notNull(),
    noteId: uuid("note_id").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    primaryKey({
      name: "project_note_pk",
      columns: [table.workspaceId, table.projectId, table.noteId],
    }),
    foreignKey({
      name: "project_note_project_fk",
      columns: [table.workspaceId, table.projectId],
      foreignColumns: [project.workspaceId, project.id],
    }).onDelete("cascade"),
    foreignKey({
      name: "project_note_note_fk",
      columns: [table.workspaceId, table.noteId],
      foreignColumns: [note.workspaceId, note.id],
    }).onDelete("cascade"),
    index("project_note_note_id_project_id_idx").on(
      table.workspaceId,
      table.noteId,
      table.projectId,
    ),
  ],
);

export const projectSkill = pgTable(
  "project_skill",
  {
    workspaceId: uuid("workspace_id")
      .notNull()
      .references(() => workspace.id, { onDelete: "cascade" }),
    projectId: uuid("project_id").notNull(),
    skillId: uuid("skill_id").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    primaryKey({
      name: "project_skill_pk",
      columns: [table.workspaceId, table.projectId, table.skillId],
    }),
    foreignKey({
      name: "project_skill_project_fk",
      columns: [table.workspaceId, table.projectId],
      foreignColumns: [project.workspaceId, project.id],
    }).onDelete("cascade"),
    foreignKey({
      name: "project_skill_skill_fk",
      columns: [table.workspaceId, table.skillId],
      foreignColumns: [skill.workspaceId, skill.id],
    }).onDelete("cascade"),
    index("project_skill_skill_id_project_id_idx").on(
      table.workspaceId,
      table.skillId,
      table.projectId,
    ),
  ],
);

export const noteTask = pgTable(
  "note_task",
  {
    workspaceId: uuid("workspace_id")
      .notNull()
      .references(() => workspace.id, { onDelete: "cascade" }),
    noteId: uuid("note_id").notNull(),
    taskId: uuid("task_id").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    primaryKey({
      name: "note_task_pk",
      columns: [table.workspaceId, table.noteId, table.taskId],
    }),
    foreignKey({
      name: "note_task_note_fk",
      columns: [table.workspaceId, table.noteId],
      foreignColumns: [note.workspaceId, note.id],
    }).onDelete("cascade"),
    foreignKey({
      name: "note_task_task_fk",
      columns: [table.workspaceId, table.taskId],
      foreignColumns: [task.workspaceId, task.id],
    }).onDelete("cascade"),
    index("note_task_task_id_note_id_idx").on(table.workspaceId, table.taskId, table.noteId),
  ],
);

export const noteSkill = pgTable(
  "note_skill",
  {
    workspaceId: uuid("workspace_id")
      .notNull()
      .references(() => workspace.id, { onDelete: "cascade" }),
    noteId: uuid("note_id").notNull(),
    skillId: uuid("skill_id").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    primaryKey({
      name: "note_skill_pk",
      columns: [table.workspaceId, table.noteId, table.skillId],
    }),
    foreignKey({
      name: "note_skill_note_fk",
      columns: [table.workspaceId, table.noteId],
      foreignColumns: [note.workspaceId, note.id],
    }).onDelete("cascade"),
    foreignKey({
      name: "note_skill_skill_fk",
      columns: [table.workspaceId, table.skillId],
      foreignColumns: [skill.workspaceId, skill.id],
    }).onDelete("cascade"),
    index("note_skill_skill_id_note_id_idx").on(table.workspaceId, table.skillId, table.noteId),
  ],
);

export const taskSkill = pgTable(
  "task_skill",
  {
    workspaceId: uuid("workspace_id")
      .notNull()
      .references(() => workspace.id, { onDelete: "cascade" }),
    taskId: uuid("task_id").notNull(),
    skillId: uuid("skill_id").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    primaryKey({
      name: "task_skill_pk",
      columns: [table.workspaceId, table.taskId, table.skillId],
    }),
    foreignKey({
      name: "task_skill_task_fk",
      columns: [table.workspaceId, table.taskId],
      foreignColumns: [task.workspaceId, task.id],
    }).onDelete("cascade"),
    foreignKey({
      name: "task_skill_skill_fk",
      columns: [table.workspaceId, table.skillId],
      foreignColumns: [skill.workspaceId, skill.id],
    }).onDelete("cascade"),
    index("task_skill_skill_id_task_id_idx").on(table.workspaceId, table.skillId, table.taskId),
  ],
);
