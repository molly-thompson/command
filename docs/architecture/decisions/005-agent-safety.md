# 005 Agent safety

Status: Accepted. Not implemented.

## Context

Scopes alone do not limit mistakes, excessive bulk changes, or accidental disclosure.

## Decision

The shared executor and repositories must enforce agent safeguards.

Requirements include separate delete permission, rate limits, a 25-record agent bulk cap, mutation history, and preview with expiring confirmation for project deletion or changes affecting more than 10 records.

Human permanent-deletion flows must also use the applicable confirmation safeguards. Agents must not permanently purge records.

Hidden records must be excluded from agent reads, search, and relationship traversal. Hidden time blocks may appear only as opaque busy time and must retain applicable workload contribution.

## Consequences

Individual MCP tools must not implement weaker alternatives.

Exact rate thresholds and the interaction between scheduled purge and interactive confirmation remain to be specified.
