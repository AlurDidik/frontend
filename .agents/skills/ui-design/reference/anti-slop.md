# Avoiding generic AI UI ("anti-slop")

Use this guide during design and review to catch habitual, template-driven UI choices and replace them with product-grounded structure.

## Common AI UI defaults to challenge

| Habitual Pattern | Why it fails | Product-grounded replacement |
| :--- | :--- | :--- |
| **Hero + 3 equal icon-title-text cards** on every page | Forces unrelated content into symmetric marketing boxes | Match layout to the surface's job: operational workspace, structured table/list, editorial flow, or focused form |
| **Decorative KPI cards / fake sparklines** | Wastes above-the-fold space with invented or low-signal numbers | Show only metrics that drive a real decision, or start directly with the primary workflow |
| **Card-inside-card soup** (3+ nested borders/shadows) | Creates visual noise and eats horizontal space on mobile | Use whitespace, typography weight, and 1px hairline dividers to separate sections; reserve cards for distinct interactive or scannable units |
| **Gratuitous gradients, glow blobs & glassmorphism** | Reduces text contrast and looks generic across unrelated products | Use solid, high-contrast surfaces from the project's token palette; reserve translucent blur for true overlays (nav bars, modals) |
| **Indiscriminate pill badges everywhere** | Competes with real status indicators and primary CTAs | Restrict badges to meaningful state (Pending, Active, Error) or counts; use plain text or subtle tags for metadata |
| **Low-contrast gray-on-gray text** | Fails WCAG AA (`< 4.5:1`) and makes dense UI fatiguing to scan | Keep primary text high-contrast and secondary text >= 4.5:1 against its actual surface |
| **Identical staggered fade-in animations** | Delays perceived speed and feels choreographed on routine views | Render product UI immediately; use short (`150–200ms`) transitions only for state changes and continuity |
| **Inconsistent radii & ad-hoc colors** | Breaks visual trust and signals unreviewed generated code | Stick strictly to the project's radius scale and semantic color tokens |

## Quick sanity check

Ask three questions before shipping:
1. **Could this layout belong to any generic SaaS template, or does it fit this exact product's domain and task?**
2. **If I remove half the borders, badges, and decorative icons, does the hierarchy become clearer?**
3. **Are every metric, label, and empty state grounded in real product data rather than placeholder hype?**
