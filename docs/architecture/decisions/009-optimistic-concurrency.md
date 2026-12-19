# 009 Optimistic concurrency

Status: Accepted. Not implemented.

## Context

Humans and agents may edit the same record concurrently.

## Decision

Every mutable record must carry a version. Updates must include the caller's expected version.

A mismatch must return a typed conflict instead of silently overwriting newer changes.

## Consequences

Clients must support conflict recovery.

The Markdown comparison and resolution interaction remains to be designed.
