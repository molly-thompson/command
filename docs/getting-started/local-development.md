# Local development

Command uses Cove as its application foundation. The template supplies development tooling and authentication scaffolding; Command-specific functionality remains to be implemented.

## Prerequisites

The current upstream template requires:

- Node.js 26 or later.
- pnpm 12 or later.
- Vite Plus, including its command-line tools.
- A PostgreSQL database.

Use the versions declared by this repository where they differ from upstream.

Docker is optional if you use another development PostgreSQL instance.

## Install dependencies

From the repository root:

```sh
pnpm install
```

## Configure the environment

Create an uncommitted `.env.local` using `.env.schema` as the configuration reference.

Set the application origin, database connection, and Better Auth secret.

Generate a secret with:

```sh
vpr auth:secret
```

Copy the generated value into `BETTER_AUTH_SECRET`. Do not commit it.

Validate the environment:

```sh
vpr env:load
```

## Start the local database

If using the supplied Compose configuration:

```sh
docker compose up -d
```

The upstream configuration creates a development database named `cove` on port 5432. Match `DATABASE_URL` to your repository's configuration.

The supplied database credentials are for local development only.

## Apply migrations

For a fresh scaffold with no initial migration, generate one:

```sh
vpr db generate
```

Apply committed migrations:

```sh
vpr db migrate
```

Do not generate a new migration merely to start an existing checkout whose schema changes already have committed migrations.

## Start the application

```sh
vpr dev
```

The default development origin is `http://localhost:3000`.

Starting the template does not imply that Command's product features or invitation controls have been implemented.

## Common commands

```sh
vpr check
vpr test
vpr test watch
vpr test:e2e
vpr build
vpr start
```

Consult `package.json` for the repository's actual script definitions.

## Authentication schema changes

After changing the Better Auth configuration:

```sh
vpr auth:generate
vpr db generate
```

Review the generated schema and migration before applying:

```sh
vpr db migrate
```

## Development safety

Use development-only credentials and data.

Never commit `.env.local`, real access tokens, invitation credentials, or production database URLs.
