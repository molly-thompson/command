# 008 Purge tombstones

Status: Accepted. Not implemented.

## Context

Restoring a database backup could resurrect records permanently deleted after the backup was taken.

## Decision

Permanent deletion must create an external object-storage tombstone containing record type, identifier, and purge time, without content.

Tombstones must be durable before database deletion completes.

Every database restore must replay tombstones idempotently.

## Consequences

Database backups have a 30-day retention target. Tombstones must remain for 35 days.

A database restore alone is not a complete recovery procedure.
