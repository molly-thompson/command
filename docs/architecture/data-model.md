# Data model

This document records persistence decisions. Exact table definitions and migrations will be established during implementation.

## Identifiers and ownership

Use application-generated UUIDv7 identifiers stored in native UUID columns.

Workspace-owned tables must carry `workspace_id`. Workspace-local references must use composite `(workspace_id, id)` foreign keys where the referenced table supports them.

The authenticated session or personal access token must determine workspace context.

## Planned persistence areas

- Users and workspaces.
- Workspace planning settings.
- User display preferences.
- Projects.
- Tasks.
- Notes.
- Skills.
- Time blocks.
- Record links.
- Personal access tokens.
- Invitations.
- Audit logs.
- Change history.

Files and attachments are outside the first milestone.

## Common fields

Mutable records must carry `version` and `updated_at`.

Soft-deletable records must carry `deleted_at` and `trash_batch_id`.

The trash batch must support restoring a hierarchy deleted as one unit.

## Tasks

Tasks will support optional project and parent-task references.

Plan storage will use:

- `plan_kind`, containing `week`, `day`, `slot`, or null.
- `planned_on`, containing the relevant local date.
- `planned_start_time`, present only for slots.

Database checks must enforce valid plan shapes. Week plans must refer to Monday.

Slot end must be derived from start and estimate.

Cross-row rules, including parent-task restrictions and cycle prevention, require domain logic and guarantee tests.

Tasks will not have human-readable task keys. Projects may have an optional `code`.

## Notes

Notes will support optional project and parent-note references.

Archiving must remain distinct from soft deletion.

## Record links

Use a polymorphic link table for related-record connections.

Store endpoints in canonical order and enforce uniqueness.

Because endpoint types vary, domain and repository logic must verify endpoint existence, workspace ownership, and visibility. Guarantee tests must cover these checks.

## Settings and preferences

Workspace settings include:

- Timezone.
- `daily_capacity_minutes`.
- `working_days_per_week`.

Display preferences, such as theme and density, belong to the user.

## Tags

Store tags as normalized string arrays in JSONB with GIN indexes.

Introduce a separate tag model only if requirements such as rename, merge, or colour management justify it.

## Constraints

Use database constraints for supported structural invariants, including status, priority, kind, and plan shape.

Use shared Zod enums to keep application validation aligned.

Database constraints complement domain rules; they do not replace cross-record validation.

## Credentials

Personal access tokens must have required expiry, scopes, revocation metadata, and user/workspace ownership.

Store token lookup metadata and a hash, never a recoverable plaintext token. Display the plaintext token only once at creation.

Invitation credentials must be hashed, single-use, and expiring.

## History and audit

Change history must capture before and after state for every mutation and remain available while the record exists and throughout its 30-day Trash period.

Activity audit must remain separate from content history. Audit entries should include operation, actor, token reference, transport, resource reference, result status, duration, and operation ID, without record content.

The audit retention target is one year.
