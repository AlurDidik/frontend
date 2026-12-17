# Audit an implemented interface

Review only what can be observed in the implementation or rendered result. Do not invent missing requirements or turn personal taste into a defect. **An audit is read-only unless the user also asked for fixes.**

## 1. Inspection pillars

Evaluate the target surface across these six dimensions:

1. **Task clarity & hierarchy:** Is the primary task, current location, and primary CTA obvious? Do decorative elements or competing buttons distract from it?
2. **Design system consistency:** Does it reuse the project's tokens, typography scale, spacing, radii, and component primitives, or introduce one-off overrides?
3. **Layout, responsive & media:** Check desktop (`1280px+`) and mobile (`375px`) behavior, horizontal overflow, text truncation/wrapping, clipped overlays, and image aspect ratios/sharpness.
4. **States & recovery:** Check loading, empty, error, success, disabled, and dirty/unsaved states. Can the user recover from failures without losing work?
5. **Accessibility & controls:** Check semantic HTML, `<label>` associations, `aria-label` on icon-only buttons, keyboard navigation (`Tab`, `Enter`, `Escape`, `Arrow`), `focus-visible` rings, touch target size (`>= 44×44px` mobile / `>= 24×24px` dense desktop), and WCAG AA contrast (`4.5:1` text / `3:1` large & UI).
6. **Perceived performance:** Check for layout shift (CLS), missing image dimensions, unvirtualized huge lists, or blocking entrance animations.

## 2. Severity rubric

- **Critical:** Blocks the primary task, causes data loss, creates a keyboard trap, or fails severe accessibility/contrast on core controls.
- **High:** Major usability friction, broken mobile layout/overflow, missing error/loading recovery, or clipped/unreachable controls.
- **Medium:** Noticeable visual inconsistency, weak hierarchy, suboptimal responsive wrapping, or missing secondary states.
- **Low:** Minor spacing/alignment polish, subtle copy or token drift.

## 3. Output format

Order findings by **user impact** (Critical -> Low). For each finding, include:

- **[Severity] Short title**
- **Screen / State:** exact route, component, and viewport/state observed.
- **Evidence:** what was directly observed in code or rendered UI (include file/line or visual symptom).
- **Smallest concrete fix:** the minimal change needed to resolve it.

End with a brief **Verification Scope** note distinguishing what was rendered/tested interactively vs. inspected in source code only, and any checks that could not run. If nothing material is found within the inspected scope, state that clearly.
