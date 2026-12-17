# New interface or major redesign

Adapted by Uizze from the licensed Impeccable new-work workflow; see the archive's NOTICE and MODIFICATIONS.md.

## 1. Establish what must remain true

Read the brief, representative screens, components, tokens, assets, and existing product/design documentation (`PRODUCT.md`, `DESIGN.md`, `globals.css`, `components/ui/`). Separate product facts from visual choices:

- **Addition to an established surface:** inherits its identity. Solve the new task, hierarchy, content, and states without an identity exercise.
- **New surface inside an established product:** inherits its visual system (tokens, typography, component primitives) while adapting composition to the task.
- **Approved redesign:** may replace the visual language, not the product's truth, working behavior, data contracts, or explicit brand commitments.
- **New product:** needs a chosen direction, not a default dashboard or landing-page template.

Choose the surface's main purpose: **persuade**, **operate**, **read**, or **experience**.
- *Persuade* (landing, pricing, onboarding): communicate the real offer and primary action immediately.
- *Operate* (admin, dashboard, editor): expose current location, tasks, and system state clearly.
- *Read* (docs, reports, articles): prioritize structure, measure (`60ch–75ch`), and wayfinding.
- *Experience* (showcase, interactive canvas): lead with the work itself.

## 2. Decide before building

Ask only what changes the result: audience, job, primary action, real content, constraints, and what must not change. Do not re-ask settled facts or request CSS values from the user.

For an open-ended whole surface or new identity, propose **2–3 substantially different, product-grounded directions** before coding. For each option, specify:
1. **First viewport & composition** (what occupies the initial screen and why)
2. **Information density** (compact operational vs. spacious editorial)
3. **Type, color & material character** (surface contrast, accent discipline, border/elevation style)
4. **Key interaction** (the primary workflow or signature interaction)
5. **Real tradeoff** (what this direction optimizes for vs. what it gives up)

Get the user's choice before committing a new identity; an already supplied direction or explicit delegation is enough. Do not present color-swapped versions of the same template.

Use relevant real-product references when available, and inspect them. Extract the structural lesson (how a table exposes comparison, how a form recovers from errors, how onboarding teaches the next action). A reference is evidence, not a license to copy a brand.

## 3. Design contract

Before writing UI code for a non-trivial screen, write a concise **Design Contract** in your working plan or brief (never in browser-delivered UI):

```markdown
- **Purpose & Audience:** [Who uses this and what job they are completing]
- **First Viewport:** [Primary focal point + primary CTA + visible context]
- **Visual System:** [Existing tokens/primitives used, or chosen direction's type/color/surface roles]
- **Responsive Strategy:** [What stacks, collapses into drawers/sheets, scrolls horizontally, or stays sticky at 375px / 768px / 1280px]
- **Reachable States:** [Default, loading, empty, validation/network error, success, disabled, long-text overflow]
- **Finish Condition:** [Concrete user flows + viewports to verify before declaring done]
```

Do not create a heavy documentation system for a small task.

## 4. Build the chosen direction

- **Lead with substance:** Start with the first meaningful viewport using realistic domain content and actual assets. Do not replace missing product substance with decorative KPI cards, empty charts, gradients, or invented metrics.
- **Comp fidelity (when a visual comp is provided):** Measure layout regions, spacing, type scale, asset crops, and control placement against the image at its dimensions. Keep text and controls semantic and accessible—never ship a static screenshot as a fake interface or invent features shown in placeholder imagery.
- **System coherence:** Carry the selected visual language through navigation, inputs, buttons, tables, empty states, and dialogs. Do not quietly dilute the approved direction into a generic template.
- **Assets & tokens:** Use existing project assets, icon sets, and licensed materials. Verify image/font sources and provide functional fallbacks; do not install new dependencies without task authority. Preserve existing `DESIGN.md` unless an update is explicitly in scope.

## 5. Complete and verify

Apply [craft](craft.md), [anti-slop](anti-slop.md), and [operate](operate.md) or [iOS](ios.md) where relevant:
1. Implement all reachable states (loading, empty, error, disabled, success, recovery)—not impossible decorative states.
2. Make responsive choices structural and test with long values and small screens (`375×812`).
3. Implement the actual primary interaction; a convincing screenshot with inert controls is unfinished.
4. Follow [visual-verification](visual-verification.md): render at desktop and mobile sizes, wait for fonts/images, inspect settled states, batch material fixes, and re-verify.

Do not announce a complete visual pass when rendering, a required state, or the requested target was not checked.
