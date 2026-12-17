# Product and dashboard interfaces

Product UI should disappear into the task. Familiarity is a feature when users need to move quickly and trust the controls.

## 1. Structure & layout

- **Orientation:** Make the current location (breadcrumb/active nav), primary task, and next action immediately obvious.
- **Density matching:** Match information density to the work. Dense tables and compact controls are appropriate for power users and admin workflows; decorative padding and oversized KPI cards are not.
- **Standard controls:** Prefer standard navigation, forms, tables, tabs, menus, and dialogs over novel replacements.
- **Grouping:** Use spacing, alignment, and subtle dividers before adding nested borders, cards, or background fills.
- **Vocabulary:** Keep one consistent component and terminology vocabulary across the surface (e.g., don't mix "Delete" and "Remove" for the same action, or "Edit" modal vs. inline edit arbitrarily).

## 2. Data tables & lists

- **Alignment:** Left-align text, right-align numbers/currency/counts, and apply `tabular-nums` so columns scan vertically.
- **Long content:** Truncate or wrap gracefully with full value accessible on hover/detail view; never let a long email, role name, or ID blow out table width.
- **Overflow & mobile:** Wrap wide tables in a dedicated horizontal scroll container (`overflow-x-auto`) or switch to a structured mobile card layout at `< 768px`, preserving primary actions.
- **Controls & bulk actions:** Keep row actions predictable (inline icon buttons with `aria-label` or a row menu). Show bulk action bars only when rows are selected, with clear selection count and deselect option.
- **Empty & filtered states:** Distinguish "no data yet" (onboarding CTA) from "no results match filters" (clear-filters CTA).

## 3. Forms & mutations

- **Labels & help:** Use visible `<label>` elements above inputs. Reserve placeholders for format hints, never as label replacements.
- **Validation & errors:** Validate on blur or submit (avoid aggressive error flashes while typing). Place errors inline directly beneath the field and link via `aria-describedby`. For long forms, provide a top summary or scroll/focus the first invalid field.
- **Submit safety:** Disable or lock the submit button while in flight, show a clear loading indicator, and prevent duplicate submissions. Preserve user input on error so they can recover without retyping.
- **Destructive actions:** Require explicit confirmation (dialog with clear consequence naming) for irreversible deletes/revocations; never use a one-click icon without confirmation.

## 4. Overlays, feedback & responsiveness

- **Overlay clipping:** Prevent dropdowns, tooltips, and popovers from being clipped by `overflow: hidden` or `overflow: auto` ancestors (render in a portal). Ensure Escape closes overlays and focus returns to the trigger.
- **Feedback hierarchy:**
  - *Inline:* field validation, row-level status.
  - *Banner/Alert:* page-level warnings, permission limits, failed initial load with retry.
  - *Toast:* brief confirmation of background/async actions ("Role updated")—never use auto-dismissing toasts for critical errors that require reading or action.
- **Motion:** Use quick transitions (`150ms–200ms`) only for state changes and feedback. Do not choreograph routine page loads.
- **Structural responsiveness:** Collapse sidebars into drawers/sheets on mobile, reflow filter bars cleanly, and keep primary actions reachable without horizontal page scroll.

## 5. Finish

Exercise the interface at desktop (`1280px+`) and mobile (`375px`) sizes with realistic data, empty states, and error paths. Fix observable issues that obstruct the task or break consistency. Do not redesign working areas outside the requested scope.
