# Simplify an interface

Remove obstacles between the user and the main task without removing necessary capability.

## 1. Find the excess

- **Primary goal first:** Identify the one primary goal of the screen and the minimum information required to complete it confidently.
- **Collapse container soup:** Remove nested cards-inside-cards, redundant borders, and decorative backgrounds where whitespace and alignment already define grouping.
- **Consolidate actions:** Prefer one obvious primary action and a small number of clearly subordinate actions. Group infrequent or secondary row/page actions into an overflow menu rather than showing 5+ buttons per row.
- **Reduce visual variation:** Normalize stray font sizes, button variants, badge colors, icon styles, and spacing steps down to the project's core scale.
- **Progressive disclosure:** Move advanced filters, secondary metadata, or rare configuration into expandable sections, tabs, or drawers—while keeping essential status and primary actions immediately visible.
- **Tighten copy:** Replace multi-sentence instructional paragraphs with concise labels, scannable empty-state prompts, or inline helper text only where needed.

## 2. Preserve clarity & safety

- Do not hide required actions behind mystery icons, hover-only reveals (broken on touch), or unlabeled gestures.
- Do not remove `<label>`s, `focus-visible` states, accessibility semantics, error messages, confirmation steps for destructive actions, or recovery paths.
- Do not flatten genuinely complex domain information (e.g., permissions matrices, financial breakdowns) until it becomes ambiguous or harder to verify.
- Prefer spacing and alignment over nested cards; prefer plain, concrete language over explanatory prose.

## 3. Verify

Confirm that the simplified result still supports the complete task—including edge cases, empty/error states, and keyboard/touch access—at both desktop and mobile sizes.
