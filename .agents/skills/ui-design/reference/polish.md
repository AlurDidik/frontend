# Refine an existing interface

Polish improves the interface that exists; it does not conceal a redesign. Preserve the product's visual language, content, behavior, and scope unless the user explicitly asks to change them.

## 1. Inspect the real result

Render or run the interface when possible. Check representative desktop (`1280×800` / `1440×900`) and mobile (`375×812`) sizes for web work, or the relevant device class for native work. Judge the rendered result rather than source code alone.

## 2. Polish checklist (prioritize by user impact)

1. **Hierarchy & primary action:**
   - Is the primary action unmistakably clear, with secondary/destructive actions visually subordinate?
   - Can a user scan the page heading, key status, and main control in under 2 seconds?
2. **Spacing, alignment & rhythm:**
   - Are sibling cards, form rows, and toolbar controls aligned on a consistent baseline/grid?
   - Are internal paddings tighter than gaps between separate sections?
   - Eliminate arbitrary one-off margins or uneven card heights in grid rows.
3. **Typography & truncation:**
   - Check heading scale, body readability, `tabular-nums` on numbers, and line wrapping.
   - Fix awkward 1-word orphans in headings, clipped ascenders, or unstyled overflow on long names/badges.
4. **Color, contrast & surface consistency:**
   - Reuse existing design tokens; replace hardcoded hex/rgb values that drift from the theme.
   - Verify text and icon contrast (>= 4.5:1 normal, >= 3:1 large/UI) in both light and dark modes if supported.
   - Ensure consistent border radii, border weights, and shadow levels across sibling components.
5. **Interactive states & feedback:**
   - Verify `hover`, `focus-visible`, `active`, `disabled`, and `loading` states on every interactive element.
   - Confirm empty, error, and success states exist and match the product's feedback pattern.
6. **Layout & clipping:**
   - Fix horizontal overflow on mobile, clipped dropdowns/popovers inside scroll containers, and distorted image aspect ratios.
7. **Noise removal:**
   - Remove decorative badges, redundant borders, or filler copy that competes with the task.

## 3. Execute & re-verify

Fix related issues in one coherent pass. Reuse existing tokens and components, avoid speculative cleanup, and leave working areas outside scope untouched. Re-render and confirm the changed surface at desktop and mobile sizes after the fixes.
