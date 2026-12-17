---
name: ui-design
description: Design, build, or improve web and mobile interfaces using real product examples from UIZZE’s 800,000+ web and iOS screens. Use for UI design, UX design, frontend or web design, mobile app UI, responsive layouts, design systems, redesigns, visual polish, interface critique, and requests like “make this UI better.”
license: Apache-2.0
metadata:
  uizze-version: uizze-design-v13
  design-stack-version: 4.4.0
---

# Uizze UI Design

## 1. Work from the product

Before designing or editing UI, inspect the actual codebase and constraints:
1. Read the brief, target screen/route, and any `PRODUCT.md` or `DESIGN.md`.
2. Inspect existing design tokens, theme CSS (e.g., `globals.css`), shared UI primitives (e.g., `components/ui/`), and layout shells so new work inherits the established system.
3. Identify the **audience**, **primary task**, **reachable states** (loading, empty, error, success, disabled, overflow), and **intended result**.

Rules of precedence:
- User request and project constraints outrank this skill.
- Preserve an established visual system for extensions and polish; replace it only for an approved redesign.
- Ask only about missing choices that would materially change the work. A precise request is enough to proceed—do not turn a small fix into a discovery workshop.

## 2. Select the workflow

Load only the playbooks relevant to the requested action. Multiple complementary playbooks may be combined.

| Intent / Situation | Playbook |
| :--- | :--- |
| New interface, page, or major redesign | [new-work](reference/new-work.md) |
| Product, admin, or dashboard UI (tables, forms, filters, drawers) | [operate](reference/operate.md) |
| Visual refinement and polish of existing UI | [polish](reference/polish.md) |
| Simplification, decluttering, or reducing cognitive load | [distill](reference/distill.md) |
| Explicit UI/UX audit (read-only unless fixes were requested) | [audit](reference/audit.md) |
| Native iOS work (combine with action playbook) | [iOS](reference/ios.md) |
| Explicit `/overdrive`, “Uizze Overdrive”, or ambitious interaction work | [Overdrive](reference/overdrive.md) |

**Cross-cutting standards (apply during implementation & review):**
- Craft, accessibility, typography, color, and layout floor: [craft](reference/craft.md)
- Avoiding generic AI UI patterns: [anti-slop](reference/anti-slop.md)
- Browser/device rendering and state verification: [visual-verification](reference/visual-verification.md)

> Overdrive is opt-in, not the default for ordinary UI work, and requires a chosen direction before implementation. These are self-contained Markdown playbooks, not an installer, background service, or executable engine.

## 3. Optional Uizze evidence

Read [the reference policy](references/uizze-reference-policy.md) before using `find_ui_references` or `find_ui_materials`. Inspect relevant visual evidence when it can inform layout, state, interaction, or assets. Use the host's available tools, not invented calls or connections. Paid retrieval is optional; missing access does not block local design work.

Distinguish an exact reference, a related example, no match, and a service error. Briefly disclose any limitation that affected the result. Never claim an image was inspected or a state was found without evidence.

## 4. Finish gate

Follow [visual-verification](reference/visual-verification.md) to close the loop:
1. Build the requested scope and exercise all reachable states (including long text, empty lists, validation/network errors, and keyboard navigation).
2. Render and inspect the real result at representative desktop (`1280×800` / `1440×900`) and mobile (`375×812`) sizes—plus any reported failing size.
3. Compare against the chosen direction or supplied reference, not merely the absence of runtime errors.
4. Batch material fixes, re-render, and re-inspect. Stop once the requested result is verified; do not invent extra scope.
5. Keep the handoff concise: what changed, what was actually verified (distinguishing code/build checks from visual/browser verification), and any remaining limitation.

A skill does not authorize publishing, purchases, new dependencies, account changes, or destructive actions.
