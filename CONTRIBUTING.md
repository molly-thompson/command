# Contributing

Command is in pre-implementation. Contributions should implement the agreed design without presenting planned capabilities as completed work.

## Before making a change

1. Read the product overview, domain model, and architecture.
2. Check the accepted decision records.
3. Identify unresolved decisions relevant to the change.
4. Keep the implementation within the agreed milestone, unless the scope is explicitly changed.

Do not silently resolve a product or architectural ambiguity through implementation.

## Architectural rules

- Route application reads and writes through registered operations.
- Keep business rules in pure domain functions.
- Let operations coordinate persistence and transactions.
- Enforce workspace and agent visibility within request-scoped repositories.
- Keep browser server functions and MCP adapters thin.
- Keep shared schemas free of server-only imports.
- Do not introduce application dependence on local disk or shared process memory.

See [Architecture](docs/architecture/overview.md).

## Testing

Add domain tests for business rules and database-backed guarantee tests for isolation, visibility, concurrency, and destructive safeguards.

See [Testing](docs/engineering/testing.md).

## Documentation

Update documentation alongside changes that affect behavior, architecture, configuration, security, or operations.

Use these distinctions consistently:

- Accepted decisions describe choices already made.
- Requirements describe what the implementation must do.
- Proposals describe choices not yet accepted.
- Implemented behavior describes code that exists and has been verified.

Do not change a feature from planned to implemented solely because its design has been accepted.

## Changing a decision

Add a new decision record when changing an accepted architectural choice. Explain the context, alternatives, decision, and consequences, and link the superseded record.

Preserve the history of why the earlier decision was made.

## Tooling

Executable contribution, formatting, linting, and test commands will be documented once the repository tooling has been established and verified.
