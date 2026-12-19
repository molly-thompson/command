# Open questions

The following items are unresolved. Their presence here does not change accepted decisions or expand the first milestone.

## Product and interaction

- Define Markdown conflict comparison and resolution.
- Decide whether drawer state is URL-backed.
- Define detail URL conventions.
- Resolve remaining top-bar action placement.
- Define the explicit interaction for cascading completion of parent tasks.

## Agent access

- Set per-token rate thresholds.
- Set the maximum lifetime for read-only personal access tokens.
- Choose the MCP server name.
- Finalize the initial operation exposure catalog.

## Runtime verification

- Verify stateless official MCP SDK HTTP transport with TanStack Start and Cloud Run.
- Verify server-side rejection of signup without a valid invitation.
- Establish a cold-start response-time budget from measurement.

## Deletion and recovery

- Define scheduled-purge authorization separately from interactive confirmation.
- Define how Empty Trash handles confirmation and bulk constraints.
- Define backup-storage permissions and encryption configuration.
- Set restore-test cadence.
- Define restore from export.
- Define the recovery behavior when a tombstone is persisted but database deletion fails.

## Post-milestone scope

- Account deletion.
- Sharing between users.
- Files and attachments.
- Saved named views.
- ICS import.
- Offline capture and notifications.
- MCP OAuth.
- Passkeys and social sign-in.
- Recurring tasks and time blocks.

These items require explicit scope and design decisions before implementation.

## Resolving a question

Record the accepted outcome in the relevant specification or a new decision record, then remove or link the resolved question.

A design decision may be accepted before implementation. Do not mark the associated behavior as implemented until it exists and has been verified.
