# 004 Canonical planning

Status: Accepted. Not implemented.

## Context

Independent week, day, and slot values could contradict each other.

## Decision

A task will have at most one canonical plan at week, day, or slot granularity.

Coarser values must be derived. Coarsening a plan must discard finer detail.

Slots and time blocks will use floating local date-times in the workspace timezone. Slot end will be derived from the estimate.

Timezone changes must explicitly confirm their effect on existing slots.

## Consequences

The first milestone will not support split plans, plan history, or recurrence.

Integration boundaries must convert imported timestamps to the application's chosen time model.
