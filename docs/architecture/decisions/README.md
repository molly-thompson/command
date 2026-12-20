# Architecture decisions

These records describe accepted choices for an application that has not yet been implemented.

| Record                               | Decision                                              |
| ------------------------------------ | ----------------------------------------------------- |
| [001](001-shared-operations.md)      | Shared operations for all reads and writes            |
| [002](002-workspace-isolation.md)    | One workspace per user with structural isolation      |
| [003](003-domain-boundaries.md)      | Separate domain rules, orchestration, and persistence |
| [004](004-canonical-planning.md)     | One canonical task plan                               |
| [005](005-agent-safety.md)           | Shared agent-safety enforcement                       |
| [006](006-hierarchies-and-links.md)  | Parent references for trees, links for associations   |
| [007](007-mcp-adapter.md)            | Registry-generated MCP exposure                       |
| [008](008-purge-tombstones.md)       | External tombstones for permanent deletion            |
| [009](009-optimistic-concurrency.md) | Optimistic concurrency for updates                    |

A replacement decision must link the record it supersedes.
