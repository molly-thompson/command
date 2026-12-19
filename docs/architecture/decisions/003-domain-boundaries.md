# 003 Domain boundaries

Status: Accepted. Not implemented.

## Context

Business rules duplicated across handlers and queries would be difficult to test and keep consistent.

## Decision

Pure domain functions must own business rules.

Operations must load data, invoke domain functions, coordinate transactions, and persist results.

Repositories must construct queries and apply workspace and agent visibility before data leaves persistence.

## Consequences

Domain rules remain independently testable.

Capacity and overlap conditions may return warnings. Invalid relationships and inconsistent plans must fail.
