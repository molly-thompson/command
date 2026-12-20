# 007 MCP adapter

Status: Accepted. Not implemented.

## Context

Handwritten MCP definitions could drift from application capabilities and enforcement.

## Decision

MCP exposure will be generated from explicitly opted-in registry operations through a thin adapter.

Use the official TypeScript MCP SDK behind a replaceable module.

The transport must support stateless operation across scale-to-zero and multiple instances.

## Consequences

There will be no blanket operation exposure.

Initial work should establish skill list, get, and search capabilities before expanding the catalog.

Stateless HTTP transport compatibility with the chosen web runtime must be verified during implementation.
