# Command

Command is a connected workspace for tasks, projects, notes, skills, and daily planning. Rather than treating these as isolated functions, Command connects them within a shared workspace, allowing information and context to flow between different areas of the application. In doing so, Command aims to simplify the management of work and knowledge. Its web interface provides intuitive, direct interaction, while its MCP capabilities expose workspace functionality to AI agents, enabling them to interact with Command as part of broader workflows.

## Overview

### Key domain areas

Application domain areas are grouped as follows:

- Tasks — Manage individual tasks, priorities, deadlines, and progress
- Projects — Organise work around larger goals and outcomes
- Notes — Capture and organise information and knowledge
- Skills — Manage reusable knowledge and capabilities
- Planning — Organise time and activities through daily and longer-term planning

### Interfaces

Command provides two primary interfaces for interacting with workspace functionality:

- Web application — A user-facing interface for directly managing and interacting with your workspace
- MCP integration — Exposes workspace capabilities to compatible AI agents, enabling them to interact with Command and incorporate its functionality into broader workflows

## Project Status

Command is currently in early development. The project is undergoing initial setup, with implementation and refinement of its core functionality ongoing.

Architecture, interfaces, and features may evolve as development progresses.

## Stack

- Core:
  - Language: TypeScript
  - Framework: React 19, TanStack Start
  - Build and runtime: Vite+, Nitro
  - Authentication: Better Auth
- UI:
  - Styling: Tailwind CSS v4
  - Components: shadcn/ui (Base UI), ReUI
- Data:
  - Database: PostgreSQL
  - ORM: Drizzle ORM
  - Validation: Zod
  - Data fetching: TanStack Query
- Tooling:
  - Environment management: Varlock
  - Testing: Vitest, React Testing Library
  - Code quality: Oxlint, Oxfmt
- Deployment:
  - Build: Cloud Build
  - Hosting: Cloud Run

## Documentation

Project documentation is maintained in the [docs/](docs/) directory.

| Category                                 | Description                                                  |
| ---------------------------------------- | ------------------------------------------------------------ |
| [Concepts](docs/concepts/)               | Product vision, scope, and domain concepts                   |
| [Architecture](docs/architecture/)       | System architecture, data model, and architectural decisions |
| [Getting started](docs/getting-started/) | Local development and configuration                          |
| [Engineering](docs/engineering/)         | Security, testing, and deployment                            |
| [Reference](docs/reference/)             | Authentication, integrations, and design system              |
| [Proposals](docs/proposals/)             | Open questions and proposed changes                          |

See the [documentation index](docs/index.md) for a complete guide.

### Key documents

If you're getting familiar with the codebase, these are good places to start:

- [Local development](docs/getting-started/local-development.md) — Setting up and running Command locally.
- [Domain model](docs/concepts/domain-model.md) — Understanding the core concepts and relationships within Command.
- [Architecture overview](docs/architecture/overview.md) — Understanding the system's overall structure and design.
- [Architecture decisions](docs/architecture/decisions/README.md) — Exploring the reasoning behind significant architectural choices.

## Getting Started

This is an overview of the key steps. For the full getting started guide, see [Local Development](docs/getting-started/local-development.md) and [Configuration](docs/getting-started/configuration.md).

### Prerequisites

- Node.js >=26.15.1
- pnpm 12+

### Installation

Clone the repository and install dependencies:

```bash
git clone https://github.com/molly-thompson/command.git
cd command
pnpm install
```

Configure your environment variables in .env.local, using [.env.schema](/.env.schema) as a template.

> [!WARNING] Never commit sensitive information, including secrets.

Once configured, start the development server:

```bash
pnpm dev
```

View the application running locally on http://localhost:3000.

## Acknowledgements

Command is built on [Cove Stack](https://github.com/mugnavo/cove), a TanStack Start starter providing the foundation for its application stack and development tooling.

The project builds upon and adapts this foundation to support Command's own architecture, functionality, and design direction.
