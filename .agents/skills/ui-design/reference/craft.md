# Uizze craft checks

Adapted from Impeccable's craft floor. Apply after choosing the direction, not as a substitute for one. The project's established system and explicit user choices take priority over general aesthetic preferences.

## 1. Visual & structural craft

Check these together while exercising the actual screen:

- **Hierarchy:** The primary task or message reads first; supporting metadata is visibly subordinate. Use scale, weight, alignment, and whitespace before adding more borders or containers.
- **Typography:**
  - Body text: comfortable reading size (`14px–16px` for product UI, `16px–18px` for long-form reading) and line height (`1.4–1.6` for body, `1.1–1.25` for headings).
  - Readable measure: cap long-form prose around `60ch–75ch`.
  - Deliberate weights and coherent scale; no clipped ascenders/descenders, awkward heading wraps, or truncated essential labels.
  - Use `tabular-nums` (`font-variant-numeric: tabular-nums`) for tables, prices, counts, timestamps, and metrics so columns align.
  - A system font or existing project font is appropriate for product UI; introduce a distinctive face only when the direction benefits and licensing/loading are handled.
- **Spacing & alignment:**
  - Relationships are visible: tighter spacing within a group, wider spacing between distinct sections.
  - Optical alignment agrees with the grid (icons aligned with text baselines, card padding consistent across siblings). Avoid arbitrary one-off pixel/rem gaps.
- **Color & contrast:**
  - Semantic roles stay consistent (primary action, destructive, warning, success, muted).
  - Text contrast meets WCAG 2.1 AA: **>= 4.5:1** for normal text, **>= 3:1** for large text (`>= 18pt` / `24px` or `>= 14pt` / `18.66px` bold) and UI component borders/icons.
  - Focus indicators are clearly visible (`focus-visible` ring with >= 3:1 contrast against adjacent colors).
  - Disabled and error states remain legible; **color alone never communicates meaning** (pair with icon, label, or pattern).
  - If the product supports dark mode, verify surface hierarchy, border visibility, and asset/logo contrast in both themes.
- **Surfaces & assets:**
  - Coherent border radii (nested inner radius <= outer radius, e.g., `inner = outer - padding`), consistent border weight, and restrained elevation.
  - Correct image aspect ratios and `object-cover` / `object-position` crops; sharp assets at displayed size; explicit dimensions or aspect-ratio boxes to prevent layout shift (CLS).
  - No broken images, accidental seams, or duplicate device/status chrome.

## 2. Controls, keyboard & accessibility

- **Labels & semantics:** Use native `<button>`, `<a>`, `<input>`, `<select>`, `<label>` elements before ARIA workarounds. Every icon-only button has an accessible name (`aria-label` or `sr-only` text).
- **Touch & pointer targets:** Interactive controls have a comfortable hit area (aim for **>= 44×44px** on touch/mobile, and at least **24×24px** minimum on dense desktop toolbars with adequate spacing).
- **Keyboard operation:**
  - `Tab` / `Shift+Tab` follows visual reading order; no keyboard traps.
  - `Enter` / `Space` activates buttons and toggles; `Escape` closes dialogs, popovers, and menus and restores focus to the trigger.
  - Composite widgets (tabs, menus, listboxes, comboboxes) support `Arrow` keys per WAI-ARIA patterns.
- **States & recovery:** Loading (`aria-busy` or clear spinner/skeleton), disabled (explain why when non-obvious), empty (explain what belongs here + primary next action), and error states (inline near the field + actionable recovery).

## 3. Layout & resilience

Test at the requested width, mobile (`375px`), tablet (`768px`), and desktop (`1280px+`):
- Stress-test with **long names/emails/titles**, **empty lists**, **large numbers**, **200% text zoom**, and **overflowing menus**.
- Prevent horizontal page overflow on mobile; contain wide tables inside dedicated horizontal scroll wrappers or transform them into stacked cards.
- Ensure dropdowns, tooltips, and popovers are not clipped by `overflow: hidden` / `overflow: auto` ancestors (use portals or proper positioning).

## 4. Motion & content

- **Motion:** Explain continuity, state, or feedback. Keep content visible without animation, honor `prefers-reduced-motion: reduce`, avoid blocking interaction behind entrance sequences, and ensure transitions are interruptible/reversible.
- **Content:** Use real product language and credible data. Label fixtures as illustrative. Do not invent customers, testimonials, capabilities, or performance results.

## 5. Detect habitual design

Avoid shipping generic defaults—see [anti-slop](anti-slop.md) for specific patterns to replace. Ask what the screen actually communicates and enables. “It compiles” and “nothing overlaps” do not establish visual quality.

## 6. Close the loop

Batch material corrections, recapture the affected sizes/states, and inspect the new captures (see [visual-verification](visual-verification.md)). Check actual controls as well as screenshots, and run the project's relevant typecheck/lint/test commands.

Report the scope of verification accurately. Do not turn an unavailable browser, failed service call, skipped device, or unresolved finding into a pass.
