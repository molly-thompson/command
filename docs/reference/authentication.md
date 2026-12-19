# Authentication

Command inherits Better Auth scaffolding from Cove.

Authentication identifies the user. Command must additionally implement invitation enforcement, workspace resolution, operation authorization, and agent access controls.

## Template foundation

The upstream foundation includes:

- Better Auth configuration in `src/lib/auth/auth.ts`.
- A Drizzle PostgreSQL adapter.
- TanStack Start cookie integration.
- Email/password authentication.
- GitHub and Google provider configuration.
- Session-cookie caching.
- Authentication middleware in `src/lib/auth/middleware.ts`.

Verify these paths against this repository when changing the inherited setup.

## Command requirements

Before the application is ready for invitations, the implementation must:

- Reject signup without a valid invitation on the server.
- Create exactly one workspace for each new user.
- Resolve workspace context from authenticated identity.
- Route product operations through the shared executor.
- Enforce workspace isolation and operation permissions.
- Implement personal access tokens and their safeguards separately.

An authenticated session alone does not authorize access to a requested record.

## Session freshness

The template distinguishes between middleware that may use cached session data and middleware that fetches fresh session state.

Sensitive or destructive operations must use appropriately fresh authentication state. The implementation must not assume cached session data immediately reflects revocation.

## Social sign-in

Social sign-in is deferred for Command's first milestone.

Inherited provider configuration and sign-in UI must be disabled or removed from the initial product where necessary. Leaving credentials unset is not a substitute for deliberately configuring the supported authentication flows.

## Schema maintenance

After changing Better Auth configuration, regenerate its schema, generate a database migration, review the changes, and apply the migration.

Do not manually treat generated authentication tables as Command's complete workspace or authorization model.
