# Architecture overview

Command will use one application core shared by the browser and MCP transports.

The architecture prioritizes workspace isolation, recoverability, consistent business rules, safe agent access, portability, and low operational complexity.

## Chosen stack

| Area                | Decision                    |
| ------------------- | --------------------------- |
| Language            | TypeScript                  |
| Web framework       | TanStack Start              |
| Routing             | TanStack Router             |
| Client server-state | TanStack Query              |
| Database            | Neon Postgres               |
| Persistence         | Drizzle ORM                 |
| Validation          | Zod                         |
| Authentication      | Self-hosted Better Auth     |
| Email               | Resend                      |
| Hosting             | Google Cloud Run            |
| MCP                 | Official TypeScript MCP SDK |

## Application flow

```mermaid
flowchart TD
    UI[Browser components] --> H[Thin query and mutation hooks]
    H --> SF[Server-function adapter]
    MCP[MCP adapter] --> EX[Shared operation executor]
    SF --> EX
    EX --> OP[Registered operation]
    OP --> D[Pure domain functions]
    OP --> R[Request-scoped repositories]
    R --> DB[Postgres]
    EX --> A[History and audit infrastructure]
```

Every application capability, including reads, must be represented by an operation.

## Responsibilities

### UI

Components own rendering and interaction. They must not contain business rules or import server-only code.

Hooks must remain thin adapters between components and server functions.

### Transport adapters

Browser server functions and MCP must translate transport requests and responses. They must not independently implement authorization, business validation, or persistence logic.

### Operation registry and executor

Each registered operation must define its stable name, description, input schema, required scopes, and handler.

MCP exposure must be explicit. Registering an operation does not automatically expose it to agents.

The executor must apply shared enforcement, including:

- Authenticated user, workspace, and actor resolution.
- Scope checks.
- Agent rate, bulk, and confirmation controls.
- Input validation.
- Expected-version checks for updates.
- Transaction coordination.
- Mutation history and activity audit.
- Typed results, warnings, and errors.

### Domain functions

Pure domain functions own planning rules, hierarchy rules, capacity calculations, and relationship integrity. They must not depend on databases or infrastructure.

### Repositories

Request-scoped repositories own persistence queries and enforce workspace and agent visibility.

They must derive their workspace context from authentication, not accept a caller-selected workspace.

### Infrastructure

Infrastructure owns database connections, authentication, email, logging, background jobs, and external storage.

Shared schema modules must not import server-only infrastructure.

## Results and failures

Operations should return results with structured warnings where appropriate.

Capacity, overlap, due-date, unavailable-time, and missing-estimate conditions may produce warnings. Structural invalidity must fail.

Typed errors include:

- `validation`
- `unauthenticated`
- `forbidden`
- `not_found`
- `conflict`
- `rate_limited`
- `confirmation_required`

## Concurrency

Mutable records must carry a version.

Updates must require the caller's expected version and fail with `conflict` rather than overwrite concurrent changes.

Markdown conflict-resolution interaction remains open.

## Frontend state

TanStack Query keys must derive from operation and input.

Optimistic updates are initially limited to planner drag-and-drop and task status.

Data-view state will use URL search parameters. Saved named views are deferred.

Markdown must be sanitized when rendered and edited as raw Markdown.

## Search

Search will use shared Postgres full-text functionality across tasks, notes, projects, and skills.

The design calls for title-weighted generated search vectors, stemming, and prefix matching.

Search must be workspace-scoped and exclude trashed and agent-hidden records as applicable. Semantic and typo-tolerant search are not planned.

## Runtime

One Cloud Run service will host browser server functions and MCP. Cloud Run Jobs will handle backup, purge, and invitation cleanup.

The application must not rely on local disk or shared in-memory state.

Database migrations will run separately before deployment.

See the [decision records](decisions/README.md) for rationale.
