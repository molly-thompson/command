# 002 Workspace isolation

Status: Accepted. Not implemented.

## Context

Isolation must not depend on each caller remembering a workspace filter.

## Decision

Each user will receive one workspace at signup.

Authentication must resolve workspace context. Request-scoped repositories must not accept a caller-selected workspace.

Workspace-keyed composite foreign keys must prevent cross-workspace references where applicable.

Membership, roles, and workspace switching are outside launch scope.

## Consequences

Isolation becomes part of persistence structure and repository construction.

Postgres row-level security is deferred as a possible additional safeguard, not the initial isolation mechanism.
