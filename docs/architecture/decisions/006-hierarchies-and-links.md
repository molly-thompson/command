# 006 Hierarchies and links

Status: Accepted. Not implemented.

## Context

Containment trees and related-record associations have different semantics.

## Decision

Task and note hierarchies will use nullable parent foreign keys.

Other navigable associations will use a symmetric polymorphic record-link table.

The implementation must enforce depth limits, cycle prevention, workspace ownership, and endpoint existence.

## Consequences

Task hierarchy rules include project inheritance and leaf-only capacity.

Trash, restore, purge, and agent visibility must handle graph links explicitly.
