# Deployment and recovery

The target deployment is a portable Node.js container on Google Cloud Run.

No deployment pipeline, production environment, or verified recovery procedure exists yet.

## Runtime layout

One service will host browser server functions and MCP.

Cloud Run Jobs will handle backups, Trash purge, and invitation cleanup.

```mermaid
flowchart LR
    B[Browser] --> S[Cloud Run service]
    M[MCP client] --> S
    S --> D[Neon Postgres]
    S --> E[Resend]
    J[Cloud Run Jobs] --> D
    J --> O[Backup and tombstone storage]
```

Application logic must not depend on Cloud Run-specific APIs, local disk, or shared in-memory state.

## Database migrations

Run migrations as a separate pre-deployment CI step.

Use expand-then-contract for destructive schema changes so application and schema transitions can be deployed safely.

Do not run uncontrolled migrations independently in each service instance.

## Backup requirements

The target backup cadence is daily.

Database backups must be retained for 30 days. Purge tombstones must be retained for 35 days.

Storage permissions, encryption configuration, monitoring, and restore-test cadence remain to be specified.

## Permanent deletion

A purge must durably record an external tombstone before completing database deletion.

Tombstones contain identifiers and purge metadata, not record content.

The implementation must define failure handling for a tombstone that was persisted when the corresponding database deletion did not complete.

## Recovery requirements

A recovery procedure must:

1. Restore the selected database backup.
2. Replay retained purge tombstones idempotently.
3. Verify isolation and data integrity.
4. Verify that permanently deleted records have not been reintroduced.
5. Restore service only after the required checks.

These are requirements, not an executable runbook.

## Export

Human-initiated export will support Markdown and JSON and preserve supported relationships.

Change history is excluded.

Restore from export remains to be designed. Export must not be advertised as a complete backup-and-restore mechanism.
