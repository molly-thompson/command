# Testing

Testing must demonstrate the agreed rules and safeguards, not only successful UI flows.

The commands and test framework will be documented when selected.

## Domain unit tests

Cover:

- Canonical week, day, and slot planning.
- Coarsening plans and separating plans from deadlines.
- Capacity calculations, including completed tasks and missing estimates.
- Time-block load, overlap, and unavailable-time warnings.
- Hierarchy depth, cycle prevention, and project inheritance.
- Parent-task and leaf-task behavior.
- Record-link normalization and validation.

## Database-backed guarantee tests

Run against containerized Postgres.

Verify:

- Workspace isolation on reads and writes.
- Rejection of cross-workspace references.
- Agent visibility across direct reads, search, and link traversal.
- Scope checks and separate delete permission.
- Bulk limits and destructive confirmation.
- Optimistic concurrency conflicts.
- Transactional mutation history.
- Hierarchical Trash and restore.
- Purge and tombstone replay behavior.

## Registry and boundary checks

Check that:

- Every operation declares required metadata and scopes.
- MCP exposure is explicit.
- Mutations participate in history.
- UI code cannot import server-only modules.
- Domain modules do not import infrastructure.
- Shared schemas remain server-independent.

## Integration verification

Before relying on the integrations, verify:

- Invitation-only signup is enforced server-side.
- MCP transport works across independent stateless instances.
- Exports preserve supported relationships without exposing credentials.
- Backup restoration includes tombstone replay.

## UI and accessibility

Verify keyboard navigation, visible focus, form errors, drawer focus behavior, responsive layouts, reduced motion, and an alternative to planner dragging.

WCAG 2.2 AA is the target. A chosen palette or component library is not evidence of compliance.

## Migration checks

Test migrations separately from application startup.

Destructive changes must follow an expand-then-contract approach.
