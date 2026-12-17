# Visual verification & browser testing

"It compiles" and "lint passes" do not verify layout, contrast, responsiveness, or interaction. Use this workflow whenever a browser, dev server, or simulator is available.

## 1. Representative viewports

Always inspect at least:
- **Mobile:** `375×812` (checks vertical stacking, touch targets, drawer navigation, no horizontal page overflow)
- **Desktop:** `1280×800` or `1440×900` (checks grid proportions, sidebar/content balance, table column alignment)
- **Tablet (when layout changes around `md`/`lg`):** `768×1024`
- **Any user-reported failing size**

## 2. States to exercise & inspect

Do not stop at the happy-path default state. Exercise and inspect:
1. **Default / populated state:** real domain data, tabular numbers, image crops, font loading settled.
2. **Stress / overflow state:** long titles/emails/role names, multi-line descriptions, high counts.
3. **Empty state:** zero items vs. zero search/filter matches.
4. **Loading & disabled states:** skeletons/spinners without layout jump, disabled buttons while submitting.
5. **Error & recovery state:** inline field validation error, failed API call with retry or preserved input.
6. **Overlays & keyboard flow:** open dialog/drawer/dropdown/popover (verify no clipping, `Escape` closes, `Tab` order and `focus-visible` ring are clear).
7. **Theme parity (if supported):** check both light and dark mode for contrast and surface hierarchy.

## 3. Fix-and-reverify loop

1. Collect all observable visual and interaction defects in one pass.
2. Fix material issues in a focused batch (avoid touching unrelated working screens).
3. Re-render and re-inspect the exact viewports and states that failed.
4. Run the project's static checks (`typecheck`, `lint`, `build`, or relevant tests) after the final edit.

## 4. Honest reporting

In the final response, explicitly separate:
- **Visual / interactive checks performed:** which routes, viewports, and states were actually rendered and exercised.
- **Code / build checks performed:** lint, typecheck, or build commands run after the final edit.
- **Limitations:** if a browser/simulator was unavailable or a state could not be triggered, state it plainly—never imply a visual pass without rendering.
