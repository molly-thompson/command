import { defineRelations } from "drizzle-orm";

import * as schema from "./";

export const relations = defineRelations(schema, (r) => ({
  workspace: {
    owner: r.one.user({
      from: r.workspace.ownerId,
      to: r.user.id,
      optional: false,
    }),
    settings: r.one.workspaceSettings({
      from: r.workspace.id,
      to: r.workspaceSettings.workspaceId,
    }),
    taskStatuses: r.many.workspaceTaskStatus({
      from: r.workspace.id,
      to: r.workspaceTaskStatus.workspaceId,
    }),
    taskPriorities: r.many.workspaceTaskPriority({
      from: r.workspace.id,
      to: r.workspaceTaskPriority.workspaceId,
    }),
    timeBlockTypes: r.many.workspaceTimeBlockType({
      from: r.workspace.id,
      to: r.workspaceTimeBlockType.workspaceId,
    }),
    projects: r.many.project({
      from: r.workspace.id,
      to: r.project.workspaceId,
    }),
    tasks: r.many.task({
      from: r.workspace.id,
      to: r.task.workspaceId,
    }),
    notes: r.many.note({
      from: r.workspace.id,
      to: r.note.workspaceId,
    }),
    skills: r.many.skill({
      from: r.workspace.id,
      to: r.skill.workspaceId,
    }),
    projectTasks: r.many.projectTask({
      from: r.workspace.id,
      to: r.projectTask.workspaceId,
    }),
    projectNotes: r.many.projectNote({
      from: r.workspace.id,
      to: r.projectNote.workspaceId,
    }),
    projectSkills: r.many.projectSkill({
      from: r.workspace.id,
      to: r.projectSkill.workspaceId,
    }),
    noteTasks: r.many.noteTask({
      from: r.workspace.id,
      to: r.noteTask.workspaceId,
    }),
    noteSkills: r.many.noteSkill({
      from: r.workspace.id,
      to: r.noteSkill.workspaceId,
    }),
    taskSkills: r.many.taskSkill({
      from: r.workspace.id,
      to: r.taskSkill.workspaceId,
    }),
    timeBlocks: r.many.timeBlock({
      from: r.workspace.id,
      to: r.timeBlock.workspaceId,
    }),
    activityLogs: r.many.activityLog({
      from: r.workspace.id,
      to: r.activityLog.workspaceId,
    }),
  },
  workspaceSettings: {
    workspace: r.one.workspace({
      from: r.workspaceSettings.workspaceId,
      to: r.workspace.id,
      optional: false,
    }),
  },
  workspaceTaskStatus: {
    workspace: r.one.workspace({
      from: r.workspaceTaskStatus.workspaceId,
      to: r.workspace.id,
      optional: false,
    }),
    tasks: r.many.task({
      from: [r.workspaceTaskStatus.workspaceId, r.workspaceTaskStatus.id],
      to: [r.task.workspaceId, r.task.statusOptionId],
    }),
  },
  workspaceTaskPriority: {
    workspace: r.one.workspace({
      from: r.workspaceTaskPriority.workspaceId,
      to: r.workspace.id,
      optional: false,
    }),
    tasks: r.many.task({
      from: [r.workspaceTaskPriority.workspaceId, r.workspaceTaskPriority.id],
      to: [r.task.workspaceId, r.task.priorityOptionId],
    }),
  },
  workspaceTimeBlockType: {
    workspace: r.one.workspace({
      from: r.workspaceTimeBlockType.workspaceId,
      to: r.workspace.id,
      optional: false,
    }),
    timeBlocks: r.many.timeBlock({
      from: [r.workspaceTimeBlockType.workspaceId, r.workspaceTimeBlockType.id],
      to: [r.timeBlock.workspaceId, r.timeBlock.typeId],
    }),
  },
  project: {
    workspace: r.one.workspace({
      from: r.project.workspaceId,
      to: r.workspace.id,
      optional: false,
    }),
    parent: r.one.project({
      from: [r.project.workspaceId, r.project.parentId],
      to: [r.project.workspaceId, r.project.id],
      alias: "project_parent",
    }),
    children: r.many.project({
      from: [r.project.workspaceId, r.project.id],
      to: [r.project.workspaceId, r.project.parentId],
      alias: "project_parent",
    }),
    tasks: r.many.task({
      from: [
        r.project.workspaceId.through(r.projectTask.workspaceId),
        r.project.id.through(r.projectTask.projectId),
      ],
      to: [
        r.task.workspaceId.through(r.projectTask.workspaceId),
        r.task.id.through(r.projectTask.taskId),
      ],
    }),
    notes: r.many.note({
      from: [
        r.project.workspaceId.through(r.projectNote.workspaceId),
        r.project.id.through(r.projectNote.projectId),
      ],
      to: [
        r.note.workspaceId.through(r.projectNote.workspaceId),
        r.note.id.through(r.projectNote.noteId),
      ],
    }),
    skills: r.many.skill({
      from: [
        r.project.workspaceId.through(r.projectSkill.workspaceId),
        r.project.id.through(r.projectSkill.projectId),
      ],
      to: [
        r.skill.workspaceId.through(r.projectSkill.workspaceId),
        r.skill.id.through(r.projectSkill.skillId),
      ],
    }),
    projectTasks: r.many.projectTask({
      from: [r.project.workspaceId, r.project.id],
      to: [r.projectTask.workspaceId, r.projectTask.projectId],
    }),
    projectNotes: r.many.projectNote({
      from: [r.project.workspaceId, r.project.id],
      to: [r.projectNote.workspaceId, r.projectNote.projectId],
    }),
    projectSkills: r.many.projectSkill({
      from: [r.project.workspaceId, r.project.id],
      to: [r.projectSkill.workspaceId, r.projectSkill.projectId],
    }),
  },
  task: {
    workspace: r.one.workspace({
      from: r.task.workspaceId,
      to: r.workspace.id,
      optional: false,
    }),
    statusOption: r.one.workspaceTaskStatus({
      from: [r.task.workspaceId, r.task.statusOptionId],
      to: [r.workspaceTaskStatus.workspaceId, r.workspaceTaskStatus.id],
      optional: false,
    }),
    priorityOption: r.one.workspaceTaskPriority({
      from: [r.task.workspaceId, r.task.priorityOptionId],
      to: [r.workspaceTaskPriority.workspaceId, r.workspaceTaskPriority.id],
    }),
    parent: r.one.task({
      from: [r.task.workspaceId, r.task.parentId],
      to: [r.task.workspaceId, r.task.id],
      alias: "task_parent",
    }),
    children: r.many.task({
      from: [r.task.workspaceId, r.task.id],
      to: [r.task.workspaceId, r.task.parentId],
      alias: "task_parent",
    }),
    projects: r.many.project({
      from: [
        r.task.workspaceId.through(r.projectTask.workspaceId),
        r.task.id.through(r.projectTask.taskId),
      ],
      to: [
        r.project.workspaceId.through(r.projectTask.workspaceId),
        r.project.id.through(r.projectTask.projectId),
      ],
    }),
    notes: r.many.note({
      from: [
        r.task.workspaceId.through(r.noteTask.workspaceId),
        r.task.id.through(r.noteTask.taskId),
      ],
      to: [
        r.note.workspaceId.through(r.noteTask.workspaceId),
        r.note.id.through(r.noteTask.noteId),
      ],
    }),
    skills: r.many.skill({
      from: [
        r.task.workspaceId.through(r.taskSkill.workspaceId),
        r.task.id.through(r.taskSkill.taskId),
      ],
      to: [
        r.skill.workspaceId.through(r.taskSkill.workspaceId),
        r.skill.id.through(r.taskSkill.skillId),
      ],
    }),
    projectTasks: r.many.projectTask({
      from: [r.task.workspaceId, r.task.id],
      to: [r.projectTask.workspaceId, r.projectTask.taskId],
    }),
    noteTasks: r.many.noteTask({
      from: [r.task.workspaceId, r.task.id],
      to: [r.noteTask.workspaceId, r.noteTask.taskId],
    }),
    taskSkills: r.many.taskSkill({
      from: [r.task.workspaceId, r.task.id],
      to: [r.taskSkill.workspaceId, r.taskSkill.taskId],
    }),
  },
  note: {
    workspace: r.one.workspace({
      from: r.note.workspaceId,
      to: r.workspace.id,
      optional: false,
    }),
    parent: r.one.note({
      from: [r.note.workspaceId, r.note.parentId],
      to: [r.note.workspaceId, r.note.id],
      alias: "note_parent",
    }),
    children: r.many.note({
      from: [r.note.workspaceId, r.note.id],
      to: [r.note.workspaceId, r.note.parentId],
      alias: "note_parent",
    }),
    projects: r.many.project({
      from: [
        r.note.workspaceId.through(r.projectNote.workspaceId),
        r.note.id.through(r.projectNote.noteId),
      ],
      to: [
        r.project.workspaceId.through(r.projectNote.workspaceId),
        r.project.id.through(r.projectNote.projectId),
      ],
    }),
    tasks: r.many.task({
      from: [
        r.note.workspaceId.through(r.noteTask.workspaceId),
        r.note.id.through(r.noteTask.noteId),
      ],
      to: [
        r.task.workspaceId.through(r.noteTask.workspaceId),
        r.task.id.through(r.noteTask.taskId),
      ],
    }),
    skills: r.many.skill({
      from: [
        r.note.workspaceId.through(r.noteSkill.workspaceId),
        r.note.id.through(r.noteSkill.noteId),
      ],
      to: [
        r.skill.workspaceId.through(r.noteSkill.workspaceId),
        r.skill.id.through(r.noteSkill.skillId),
      ],
    }),
    projectNotes: r.many.projectNote({
      from: [r.note.workspaceId, r.note.id],
      to: [r.projectNote.workspaceId, r.projectNote.noteId],
    }),
    noteTasks: r.many.noteTask({
      from: [r.note.workspaceId, r.note.id],
      to: [r.noteTask.workspaceId, r.noteTask.noteId],
    }),
    noteSkills: r.many.noteSkill({
      from: [r.note.workspaceId, r.note.id],
      to: [r.noteSkill.workspaceId, r.noteSkill.noteId],
    }),
  },
  skill: {
    workspace: r.one.workspace({
      from: r.skill.workspaceId,
      to: r.workspace.id,
      optional: false,
    }),
    parent: r.one.skill({
      from: [r.skill.workspaceId, r.skill.parentId],
      to: [r.skill.workspaceId, r.skill.id],
      alias: "skill_parent",
    }),
    children: r.many.skill({
      from: [r.skill.workspaceId, r.skill.id],
      to: [r.skill.workspaceId, r.skill.parentId],
      alias: "skill_parent",
    }),
    projects: r.many.project({
      from: [
        r.skill.workspaceId.through(r.projectSkill.workspaceId),
        r.skill.id.through(r.projectSkill.skillId),
      ],
      to: [
        r.project.workspaceId.through(r.projectSkill.workspaceId),
        r.project.id.through(r.projectSkill.projectId),
      ],
    }),
    notes: r.many.note({
      from: [
        r.skill.workspaceId.through(r.noteSkill.workspaceId),
        r.skill.id.through(r.noteSkill.skillId),
      ],
      to: [
        r.note.workspaceId.through(r.noteSkill.workspaceId),
        r.note.id.through(r.noteSkill.noteId),
      ],
    }),
    tasks: r.many.task({
      from: [
        r.skill.workspaceId.through(r.taskSkill.workspaceId),
        r.skill.id.through(r.taskSkill.skillId),
      ],
      to: [
        r.task.workspaceId.through(r.taskSkill.workspaceId),
        r.task.id.through(r.taskSkill.taskId),
      ],
    }),
    projectSkills: r.many.projectSkill({
      from: [r.skill.workspaceId, r.skill.id],
      to: [r.projectSkill.workspaceId, r.projectSkill.skillId],
    }),
    noteSkills: r.many.noteSkill({
      from: [r.skill.workspaceId, r.skill.id],
      to: [r.noteSkill.workspaceId, r.noteSkill.skillId],
    }),
    taskSkills: r.many.taskSkill({
      from: [r.skill.workspaceId, r.skill.id],
      to: [r.taskSkill.workspaceId, r.taskSkill.skillId],
    }),
  },
  timeBlock: {
    workspace: r.one.workspace({
      from: r.timeBlock.workspaceId,
      to: r.workspace.id,
      optional: false,
    }),
    type: r.one.workspaceTimeBlockType({
      from: [r.timeBlock.workspaceId, r.timeBlock.typeId],
      to: [r.workspaceTimeBlockType.workspaceId, r.workspaceTimeBlockType.id],
      optional: false,
    }),
  },
  activityLog: {
    workspace: r.one.workspace({
      from: r.activityLog.workspaceId,
      to: r.workspace.id,
      optional: false,
    }),
    actor: r.one.user({
      from: r.activityLog.actorUserId,
      to: r.user.id,
    }),
  },
  projectTask: {
    workspace: r.one.workspace({
      from: r.projectTask.workspaceId,
      to: r.workspace.id,
      optional: false,
    }),
    project: r.one.project({
      from: [r.projectTask.workspaceId, r.projectTask.projectId],
      to: [r.project.workspaceId, r.project.id],
      optional: false,
    }),
    task: r.one.task({
      from: [r.projectTask.workspaceId, r.projectTask.taskId],
      to: [r.task.workspaceId, r.task.id],
      optional: false,
    }),
  },
  projectNote: {
    workspace: r.one.workspace({
      from: r.projectNote.workspaceId,
      to: r.workspace.id,
      optional: false,
    }),
    project: r.one.project({
      from: [r.projectNote.workspaceId, r.projectNote.projectId],
      to: [r.project.workspaceId, r.project.id],
      optional: false,
    }),
    note: r.one.note({
      from: [r.projectNote.workspaceId, r.projectNote.noteId],
      to: [r.note.workspaceId, r.note.id],
      optional: false,
    }),
  },
  projectSkill: {
    workspace: r.one.workspace({
      from: r.projectSkill.workspaceId,
      to: r.workspace.id,
      optional: false,
    }),
    project: r.one.project({
      from: [r.projectSkill.workspaceId, r.projectSkill.projectId],
      to: [r.project.workspaceId, r.project.id],
      optional: false,
    }),
    skill: r.one.skill({
      from: [r.projectSkill.workspaceId, r.projectSkill.skillId],
      to: [r.skill.workspaceId, r.skill.id],
      optional: false,
    }),
  },
  noteTask: {
    workspace: r.one.workspace({
      from: r.noteTask.workspaceId,
      to: r.workspace.id,
      optional: false,
    }),
    note: r.one.note({
      from: [r.noteTask.workspaceId, r.noteTask.noteId],
      to: [r.note.workspaceId, r.note.id],
      optional: false,
    }),
    task: r.one.task({
      from: [r.noteTask.workspaceId, r.noteTask.taskId],
      to: [r.task.workspaceId, r.task.id],
      optional: false,
    }),
  },
  noteSkill: {
    workspace: r.one.workspace({
      from: r.noteSkill.workspaceId,
      to: r.workspace.id,
      optional: false,
    }),
    note: r.one.note({
      from: [r.noteSkill.workspaceId, r.noteSkill.noteId],
      to: [r.note.workspaceId, r.note.id],
      optional: false,
    }),
    skill: r.one.skill({
      from: [r.noteSkill.workspaceId, r.noteSkill.skillId],
      to: [r.skill.workspaceId, r.skill.id],
      optional: false,
    }),
  },
  taskSkill: {
    workspace: r.one.workspace({
      from: r.taskSkill.workspaceId,
      to: r.workspace.id,
      optional: false,
    }),
    task: r.one.task({
      from: [r.taskSkill.workspaceId, r.taskSkill.taskId],
      to: [r.task.workspaceId, r.task.id],
      optional: false,
    }),
    skill: r.one.skill({
      from: [r.taskSkill.workspaceId, r.taskSkill.skillId],
      to: [r.skill.workspaceId, r.skill.id],
      optional: false,
    }),
  },
}));
