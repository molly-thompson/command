# Configuration

The inherited configuration contract lives in `.env.schema`.

Put local values in the uncommitted `.env.local`. Keep schema definitions and generated types aligned when adding configuration.

## Foundation settings

| Setting              | Purpose                                                        |
| -------------------- | -------------------------------------------------------------- |
| `VITE_BASE_URL`      | Public application origin used by the browser and Better Auth. |
| `DATABASE_URL`       | PostgreSQL connection string. Server secret.                   |
| `BETTER_AUTH_SECRET` | Better Auth signing secret. Server secret.                     |

The default local application origin is `http://localhost:3000`.

Generate an authentication secret with:

```sh
vpr auth:secret
```

Validate configuration with:

```sh
vpr env:load
```

Application code should use the validated environment interface:

```ts
import { ENV } from "varlock/env";
```

Do not expose server secrets through public environment variables or browser bundles.

## Inherited OAuth settings

The template includes optional GitHub and Google OAuth credentials.

Social sign-in is outside Command's first milestone. Those template settings do not make social sign-in part of Command's accepted scope. Provider configuration and UI must be reconciled with that scope.

## Command-specific configuration

Configuration for invitation email, MCP, operational limits, backups, and tombstone storage must be added as those capabilities are implemented.

Do not document invented variable names before the configuration contract defines them.

## Persisted settings

Workspace planning settings belong in the database, not environment variables:

- Timezone.
- Daily capacity.
- Working days per week.

User presentation preferences, including theme and density, must remain separate from workspace planning settings.
