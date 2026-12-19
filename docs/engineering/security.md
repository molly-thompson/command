# Security requirements

This document defines required controls. None should be described as operational until implemented and tested.

## Access and isolation

Command will be invitation-only.

The server must reject signup without a valid invitation. Invitations must be single-use, expiring, and stored hashed.

Each user will have one isolated workspace. Workspace context must come from authentication, never request input.

Workspace isolation must apply to all operations and relationship traversal.

## Personal access tokens

Tokens must:

- Have an expiry.
- Be scoped to a user and workspace.
- Use least-privilege permissions.
- Separate deletion permission from ordinary writes.
- Store a hash rather than recoverable plaintext.
- Reveal plaintext only once.
- Support revocation and last-used metadata.

Never include plaintext tokens in logs, ordinary operation results, exports, or agent-readable records.

Exact rate limits and the maximum lifetime of read-only tokens remain open.

## Agent controls

The shared executor must enforce per-token rate limits and an agent bulk cap of 25 records.

Project deletion and changes affecting more than 10 records require preview and expiring confirmation.

Agents must not permanently purge records.

Planner access to time blocks should default to read-only.

## Hidden data

Agent visibility must apply before records leave repositories.

Hidden notes and time blocks must not leak through direct reads, search, links, or nested results.

A hidden time block may expose opaque busy time, without its private content. It must still contribute load when its configuration requires that.

## Recovery

Soft deletion must retain records for 30 days.

Every mutation must record before and after state.

Permanent deletion must create an external tombstone so restored backups do not resurrect purged records.

## Audit

Audit reads, mutations, denials, and failures without storing record content or credentials.

The retention target is one year.

## Content rendering

Rendered Markdown must be sanitized.

Client-side controls are not substitutes for server-side validation, authorization, or visibility enforcement.

## Outstanding operational design

Backup-storage access, encryption configuration, restore-test cadence, and account deletion require further decisions.

No security certification or compliance claim is implied by these requirements.
