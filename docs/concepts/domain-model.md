# Domain model

The domain model defines the concepts and rules the implementation must preserve.

## Records and ownership

Each user will have exactly one workspace in the initial model. Workspace-owned records must remain isolated from other workspaces.

The principal concepts are:

| Concept     | Purpose                                                                |
| ----------- | ---------------------------------------------------------------------- |
| Project     | Organize related work and knowledge.                                   |
| Task        | Represent work that can be tracked and planned.                        |
| Note        | Hold knowledge and Markdown content.                                   |
| Skill       | Hold reusable guidance accessible through selected agent capabilities. |
| Time block  | Represent an interval of time, with planning and workload semantics.   |
| Record link | Connect two related records without creating a hierarchy.              |

Tasks and notes may belong to a project or stand alone.

```mermaid
flowchart TD
    U[User] --> W[Workspace]
    W --> P[Projects]
    W --> T[Tasks]
    W --> N[Notes]
    W --> S[Skills]
    W --> B[Time blocks]
    P -. optional parent .-> T
    P -. optional parent .-> N
    T --> ST[Subtasks]
    N --> NN[Nested notes]
```

## Task lifecycle

Task statuses are `todo`, `in_progress`, `done`, and `cancelled`.

Priorities are `low`, `medium`, `high`, and `urgent`.

Completing a task must set `completed_at`. Reopening or cancelling it must clear that value.

## Hierarchies

Tasks may nest to a maximum depth of 3. Notes may nest to a maximum depth of 5.

The implementation must reject self-parenting and cycles.

Subtasks must inherit their parent's project. Moving a parent task between projects must move its descendants.

Parent tasks are organizational containers:

- They must not carry a plan or estimate.
- Their status must be derived from their children.
- Only leaf tasks contribute task load to capacity.
- Completing a parent with open subtasks must either fail or explicitly cascade completion.

Trashing a parent must trash its descendants as one restorable unit.

## Planning

A task may have no plan or exactly one canonical plan:

| Granularity | Stored intent                                         |
| ----------- | ----------------------------------------------------- |
| Week        | Work during the week beginning on a specified Monday. |
| Day         | Work on a specified calendar date.                    |
| Slot        | Work from a specified local date and time.            |

Coarser values must be derived from the canonical plan. Moving from a slot to a day or week must discard the finer detail.

A due date is a deadline, not a planned work date.

An open task with no plan belongs in Inbox. An open task with a past plan needs replanning. Automatic rollover and plan history are outside the first milestone.

## Estimates and capacity

An estimate represents expected work duration, not a commitment.

Scheduling a task without an estimate must prompt for one. Missing estimates contribute zero load.

Capacity calculations must include leaf, non-cancelled tasks with estimates, including completed tasks. Completing work must not free its planned capacity.

Daily capacity is one reference value applied to every day.

Weekly capacity is:

`daily capacity × configured working days per week`

Working days per week may range from 0.5 to 7 in half-day increments. This setting does not identify particular weekdays or define availability.

Week-level tasks contribute to weekly load without being assigned to a particular day.

Time blocks may contribute load. Meetings count by default; other kinds do not count by default.

Capacity, overlap, and unavailable-time warnings must not block scheduling. Unavailable blocks do not reduce the configured capacity value.

## Time semantics

Weeks start on Monday.

Plans and time blocks use floating local date-times interpreted in the workspace timezone.

Changing the workspace timezone changes the real-time interpretation of existing slots and must require explicit confirmation.

A task slot's end is derived from its start and estimate.

## Related records

Record links are symmetric, untyped related-record connections between projects, tasks, notes, skills, and time blocks.

The implementation must:

- Store each link once in canonical endpoint order.
- Reject self-links and duplicates.
- Verify that both endpoints exist in the same workspace.
- Hide links from normal views while either endpoint is trashed.
- Restore link visibility when the endpoint is restored.
- Omit hidden endpoints and their links from agent-visible results.

## Ordering

Manual task order is scoped to siblings within a project, using fractional ranks.

Tasks without a project have no manual order.

## Deletion and archiving

Deletion is soft by default. Trashed records are retained for 30 days before scheduled purge.

Archiving is separate from deletion and applies to notes.

Permanent deletion, recovery, and backup handling must follow the security and deployment requirements.
