# Product overview

Command is intended to bring task management, project management, knowledge, and personal planning into one coherent workspace.

The product should feel grounded, unhurried, and interconnected. Agent access is an additional capability, not the product's primary purpose.

## Intended users

The initial audience is individuals who use the application daily to capture work, plan their time, and keep related knowledge close to their tasks.

Command will initially be private and invitation-only. Each user will have one isolated workspace. An invitation will grant access to the service, not access to another user's workspace.

## User priorities

The product should prioritize these needs, in order:

1. Capture something with little friction.
2. Review what matters today or this week.
3. Organize and edit work in context.
4. Find records and move between them quickly.
5. Monitor project status and deadlines.

## Core ideas

### Linked work and knowledge

Projects, tasks, notes, skills, and time blocks will support explicit related-record links. Hierarchies and related-record links serve different purposes and must remain distinct.

### Progressive planning

A task may remain unplanned or be planned for a week, day, or time slot. Planning should add precision when useful without requiring a precise schedule for every task.

### Capacity as feedback

Estimates and time blocks will help users understand workload. Capacity warnings must inform decisions without preventing intentional over-planning.

### Controlled agent access

Selected application capabilities will be available through MCP. Agents must use the same business rules as the browser application, with additional scope, visibility, rate, and bulk controls.

## First milestone

The first milestone is intended to make Command safe to invite one other person.

Its planned scope includes:

- CRUD for projects, tasks, notes, skills, and time blocks.
- Subtasks, nested notes, and related-record links.
- Week, day, and slot planning, including drag-to-schedule.
- Estimates and capacity feedback.
- Configurable table, board, list, and calendar presentations.
- Global search.
- Personal access tokens and selected MCP operations.
- Hidden records, Trash, restore, and change history.
- Invitation-only access.
- Markdown and JSON export.
- Scheduled backups.
- Responsive application navigation and shell.

## Deferred scope

The first milestone excludes:

- Files and attachments.
- Saved named views.
- ICS import.
- Offline capture and notifications.
- MCP OAuth.
- Passkeys and social sign-in.
- Recurring tasks and time blocks.
- Account-deletion UI.
- Sharing records or workspaces between users.

Deferred items are not implied requirements of the initial implementation.

## Quality goals

The implementation must target:

- WCAG 2.2 AA.
- Current evergreen browsers, including mobile Safari.
- English with UK date and time conventions.
- A portable Node.js container deployment.
- User data export.
- Best-effort availability without an SLA.

These are targets to verify, not current compliance or availability claims.
