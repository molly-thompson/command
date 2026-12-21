import { sql } from "drizzle-orm";
import {
  check,
  foreignKey,
  index,
  pgTable,
  primaryKey,
  text,
  timestamp,
  unique,
  uuid,
} from "drizzle-orm/pg-core";

import { user } from "./auth.schema";

export const workspace = pgTable(
  "workspace",
  {
    id: uuid("id").primaryKey(),
    ownerId: text("owner_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
  },
  (table) => [index("workspace_owner_id_idx").on(table.ownerId)],
);

export const workspaceSettings = pgTable("workspace_settings", {
  id: uuid("id").primaryKey(),
  workspaceId: uuid("workspace_id")
    .notNull()
    .references(() => workspace.id, { onDelete: "cascade" })
    .unique("workspace_settings_workspace_id_unique"),
});

export const project = pgTable(
  "project",
  {
    id: uuid("id").primaryKey(),
    workspaceId: uuid("workspace_id")
      .notNull()
      .references(() => workspace.id, { onDelete: "cascade" }),
    parentId: uuid("parent_id"),
  },
  (table) => [
    unique("project_workspace_id_id_unique").on(table.workspaceId, table.id),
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
  },
  (table) => [
    unique("task_workspace_id_id_unique").on(table.workspaceId, table.id),
    index("task_workspace_id_parent_id_idx").on(table.workspaceId, table.parentId),
    foreignKey({
      name: "task_parent_fk",
      columns: [table.workspaceId, table.parentId],
      foreignColumns: [table.workspaceId, table.id],
    }).onDelete("restrict"),
    check(
      "task_parent_id_not_self",
      sql`${table.parentId} is null or ${table.parentId} <> ${table.id}`,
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
  },
  (table) => [
    unique("note_workspace_id_id_unique").on(table.workspaceId, table.id),
    index("note_workspace_id_parent_id_idx").on(table.workspaceId, table.parentId),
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
  },
  (table) => [
    unique("skill_workspace_id_id_unique").on(table.workspaceId, table.id),
    index("skill_workspace_id_parent_id_idx").on(table.workspaceId, table.parentId),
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

export const projectTask = pgTable(
  "project_task",
  {
    workspaceId: uuid("workspace_id")
      .notNull()
      .references(() => workspace.id, { onDelete: "cascade" }),
    projectId: uuid("project_id").notNull(),
    taskId: uuid("task_id").notNull(),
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
