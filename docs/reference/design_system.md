# Command design foundations

## Direction

Command uses a warm, grounded visual system for a personal workspace used for planning, tasks, projects, and notes. The Command design brief guides its identity; the Softr snapshot is a read-only comparative reference. Its palette, typography, and interaction patterns are adapted deliberately rather than copied with its application code, dependencies, or stylesheet.

Existing semantic CSS variable names remain in place so the current Radix-based components continue to work while the global palette changes.
The reference-only Softr snapshot is excluded from Command's TypeScript project so its omitted SDK packages and separate route types do not enter Command's checks.

## Semantic color tokens

| Role                        | Light                             | Dark                              |
| --------------------------- | --------------------------------- | --------------------------------- |
| Background / foreground     | `#F5F4EE` / `#252923`             | `#20251F` / `#ECEEE5`             |
| Surface / foreground        | `#FCFBF7` / `#252923`             | `#292F28` / `#ECEEE5`             |
| Card / foreground           | `#FCFBF7` / `#252923`             | `#292F28` / `#ECEEE5`             |
| Popover / foreground        | `#FFFDF9` / `#252923`             | `#30372F` / `#ECEEE5`             |
| Primary / foreground        | `#657B64` / `#FFFFFF`             | `#A4B69A` / `#20251F`             |
| Secondary / foreground      | `#E9EBE2` / `#343C32`             | `#343C33` / `#E5E9DF`             |
| Muted / foreground          | `#F0F0E9` / `#696F66`             | `#2D342D` / `#AAB2A3`             |
| Accent / foreground         | `#E1E5D9` / `#343C32`             | `#3A4539` / `#F0F1E9`             |
| Destructive / foreground    | `#C45D54` / `#111111`             | `#E17B70` / `#251817`             |
| Success                     | `#587C5E`                         | `#91B995`                         |
| Warning                     | `#926E31`                         | `#E0B96C`                         |
| Border / input / focus ring | `#E3E3D9` / `#D9DDD2` / `#82977D` | `#3C463B` / `#465044` / `#A4B69A` |
| Sidebar / foreground        | `#EEEFE7` / `#252923`             | `#252C25` / `#ECEEE5`             |
| Sidebar accent / foreground | `#E1E5D9` / `#343C32`             | `#343D33` / `#F0F1E9`             |

The destructive aliases `--danger` and `--danger-muted` support the existing authentication error state. Chart colors use five distinct, muted categorical colors that have light and dark variants.

## Typography

| Use              | Family        | Size and line height                  |
| ---------------- | ------------- | ------------------------------------- |
| Display          | Outfit        | 36px / 42px; mobile 28px / 34px       |
| Headline large   | Outfit        | 28px / 34px                           |
| Headline medium  | Outfit        | 22px / 28px                           |
| Title large      | Outfit        | 18px / 24px                           |
| Title medium     | Figtree       | 15px / 22px                           |
| Body large       | Figtree       | 16px / 24px                           |
| Body medium      | Figtree       | 14px / 21px                           |
| Body small       | Figtree       | 13px / 18px                           |
| Labels           | Figtree       | 11–14px, 14–20px line height          |
| Numeric and code | IBM Plex Mono | 11–13px, tabular figures where useful |

The global `font-display`, `font-heading`, `font-sans`, `font-body`, and `font-mono` theme names map to these families. The type-size tokens are available as Tailwind utilities; existing screens are not restructured as part of this phase.

## Shape, spacing, elevation, and motion

- The spacing base is 4px (`--spacing: 0.25rem`); existing Tailwind spacing utilities remain available.
- Radius tokens map to 4px small, 8px default/medium, 10px large, 14px extra-large, and 20px 2XL. Full rounding remains available for pills and switches.
- Raised, floating, and overlay elevation tokens use low-contrast warm shadows in light mode and restrained black shadows in dark mode.
- Motion tokens define 120ms state changes, 220ms surface entry, and 150ms surface exit. A reduced-motion media query minimizes transitions and animations.
- Borders use semantic low-contrast tokens. Floating layers should prefer the floating elevation token over heavy generic shadows as components are reviewed in Phase 2.

## Theme behavior

The existing application shell remains responsible for reading and saving the workspace theme preference and applying the `dark` class. This phase changes the global token values and native `color-scheme`, not preference storage or theme-toggle behavior.

## Component system

The Phase 2 component inventory, including retained, improved, added, and deferred components, lives in [`UI_COMPONENT_INVENTORY.md`](./UI_COMPONENT_INVENTORY.md). Existing application screens remain intact; `/ui-primitives` now previews the canonical shared components instead of a separate showcase-only implementation.

Radix remains the default primitive library. Base UI is used only for the new searchable Combobox: the existing Radix Select does not filter options, and implementing a custom searchable list would add keyboard and accessibility behavior that a maintained primitive already provides. Existing Radix components were not migrated.

The Task detail form uses the Combobox for project selection, where the list can grow over time. Other controls continue to use Radix or native HTML where those primitives fit. No code or runtime dependency is imported from `reference/softr/`; it remains a separate comparison snapshot.

The `/ui-primitives` theme preview temporarily applies the dark class so portaled overlays and controls show the selected theme. It restores the prior class when the route unmounts and does not change the saved workspace preference.

## Phase 5: Application shell & persistent global interactions

Command's shell unifies navigation, top bar, search, quick capture, and mobile viewports:

- **Sidebar Architecture:**
  - Standardized icon sizing (16px / `size-4`) with uniform alignment and subtle active/hover states.
  - Clear navigation hierarchy categorized into **Planning** (Overview, Inbox, Today, This week), **Collections** (Projects, Tasks, Notes, Calendar), **Intelligence** (Skills), and **Projects** (live database list with project codes).
  - Collapsible desktop icon-rail (`w-16` collapsed vs `w-64` expanded) with tooltips and `⌘B` / `Ctrl+B` toggle.
  - Refined footer with user profile initials avatar, workspace settings, theme switch, and sign out.
- **Top Bar Contract:**
  - Standard 52px height (`h-13`) with sticky positioning and backdrop blur (`bg-[var(--card)]/90 backdrop-blur-md`).
  - Contextual breadcrumb trail on the left (e.g. `Projects / Project Name` or page title).
  - Search trigger with `⌘K` badge and Quick Capture trigger with `C` shortcut.
- **Responsive Mobile Navigation Dock:**
  - Pinned bottom bar on mobile (`lg:hidden`) for thumb reachability: Today, This week, Tasks, Projects, and Notes with active indicators and safe-area inset support.
  - Full mobile drawer accessible via top-bar hamburger button.
- **Global Interactions:**
  - `GlobalSearchDialog`: Debounced multi-entity search across Projects, Tasks, Notes, and Skills with keyboard arrow navigation, entity tags, and deep-linking.
  - `QuickCaptureDialog`: Fast capture modal with Task/Note tabs, planned/due dates, project selector, and inline markdown editor with `⌘+Enter` submission.
