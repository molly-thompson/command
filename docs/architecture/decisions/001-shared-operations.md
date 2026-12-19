# 001 Shared operations

Status: Accepted. Not implemented.

## Context

Independent browser and agent handlers would risk inconsistent validation, authorization, visibility, and audit behavior.

## Decision

All application reads and writes must enter a central operation registry through `executeOperation()`.

Operations must define a stable name, description, Zod input schema, required scopes, and handler.

Browser server functions and MCP adapters must use this shared boundary.

## Consequences

Client hooks and transport adapters remain thin. Direct application access to repositories outside operations is prohibited.

Shared enforcement does not require identical browser and MCP capability catalogs.
