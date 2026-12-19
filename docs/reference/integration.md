# Integrations

This document records the intended integration boundaries. No endpoint, credential setup, or operational integration is available yet.

## MCP

Use the official TypeScript MCP SDK behind a replaceable adapter.

Expose only operations explicitly opted into MCP. Generate tool metadata from the operation registry and invoke the shared executor.

The adapter must not duplicate business rules, authorization, or persistence.

Stateless HTTP transport must be verified with TanStack Start and Cloud Run before it is treated as established.

The initial capability work should cover skill listing, retrieval, and search.

The final server name and tool catalog remain to be defined.

## Authentication

Use self-hosted Better Auth.

Invitation-only access must be enforced server-side. Each successful signup must establish the user's workspace.

Passkeys and social sign-in are deferred.

## Email

Use Resend for application email, including invitations.

Sender configuration, templates, delivery failure handling, and development behavior must be documented during implementation.

## Database

Use Neon Postgres through Drizzle ORM.

Database access must remain behind workspace-scoped repositories and registered operations.

## Hosting and jobs

Use Cloud Run for the application service and Cloud Run Jobs for scheduled operational work.

Keep application behavior portable to another standard Node.js container environment.

## Deferred integrations

ICS import and MCP OAuth are outside the first milestone.

Do not add placeholder production endpoints or invented setup instructions for deferred capabilities.
