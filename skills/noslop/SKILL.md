---
name: noslop
description: >-
  Context-adaptive AI Design Director for any web surface — flagship editorial
  brands, local/commerce businesses, SaaS product sites, or data-rich
  dashboards with interactive charts. Routes architecture, motion, and visual
  proof to the brief, clears Playwright/axe hygiene, and supports directional
  steering (/noslop bolder, quieter, distill, animate, polish, style, remix).
---

# noslop — Context-Adaptive AI Design Director

Adapt every aesthetic, layout density, motion budget, and proof medium to the actual product. **Never force one house style onto different businesses, and never mistake `0` lint errors for great design.**

## Step 0: Classify Context on 3 Axes (Never Default to One Look)
1. **Archetype** — Load [modules/archetypes.md](./modules/archetypes.md) and match ONE:
   - `story-brand` *(hotels, luxury, portfolios, architecture, creative agencies)*
   - `local-commerce` *(clinics, cafes, workshops, restaurants, e-commerce)*
   - `product-saas` *(B2B SaaS, AI tools, dev platforms, technical products)*
   - `workspace-dashboard` *(analytics, fintech, ops consoles, telemetry, CRM, admin apps)*
2. **Proof Class:** `photo-led` | `artifact-led` | `data-viz-led` | `editorial-led` *(never force stock photos onto dashboards, SaaS, or typography-led sites)*.
3. **Motion Intensity:** `minimal` *(dashboards/ops)* | `subtle` *(local/commerce)* | `kinetic` *(product-saas)* | `choreographed` *(story-brand / animated showcases)*.

## Universal Craft Laws
1. **Avoid unnecessary secondary labels and descriptions. Let the layout do the explaining.**
2. **Fake Hype vs. Complete Scaffolds:** Never invent testimonials, logos, user counts, ratings, or stats. **DO** include complete editable operational data visitors need (rates/hours/FAQ on business sites; realistic records, units & timeframes on dashboards). List placeholders in chat handoff — **never** print *"Local demo — nothing is sent"* in the visible UI.
3. **Zero Wave-1/2/3 Slop:** No purple SaaS neon, no dry 1px hairline text monotony, **never reuse the exact same photo across multiple cards** (1 unique photo per visual slot or single-frame switcher), and cap inline display italic emphasis to **at most 1–2 focal headings** (never every H2).
4. **Cohesive Visuals (`Plywood Veto`):** Art-directed photography (`npx noslop media` with Pexels/Unsplash or bespoke editorial plates) > palette-matched vector/data visualization > NO photo. Never embed harsh-flash or clashing stock snapshots.
5. **Physical Motion Craft:** Animate GPU-composited properties only (`transform`, `clip-path`, `opacity`), never `transition: all`, use crisp easings (`cubic-bezier(0.22, 1, 0.36, 1)`), keep below-the-fold scroll-reveal text at `opacity: 1` (animate via `transform`/`clip-path` so WCAG contrast never fails at `y = 0`), and always honor `@media (prefers-reduced-motion: reduce)`.

## Build, Verify & Steer Workflow
1. **Frame & Contract (`CATEGORY.md` <= 18 lines + `DESIGN.md` <= 35 lines):** Run `npx noslop genome --brief "<outline>"` (optional `--mode`, `--archetype`, `--style <id>`, `--ref <screenshot>`), lock `DESIGN.md`, and pass `npx noslop lint DESIGN.md`.
2. **Build `v1` Context-Natively:** Follow the matched archetype in [modules/archetypes.md](./modules/archetypes.md) — real interactive charts/graphs & tables for `workspace-dashboard`, live demo for `product-saas`, monumental restraint & Moment of Certainty for `story-brand` / `local-commerce`.
3. **Clear the Hygiene Floor & Taste Hillclimb:** Load [modules/verify.md](./modules/verify.md), run `npx noslop audit --contract DESIGN.md`, clear all Gate 1 hard blockers, then run 2–3 targeted visual elevation passes.
4. **Directional Steering & Iteration:** Ask: *"What would your customer still hesitate about?"* Load [modules/remix.md](./modules/remix.md) for `/noslop style`, `/noslop remix`, `/noslop inspire`, or Impeccable-style steering (`/noslop bolder`, `quieter`, `distill`, `animate`, `polish`, `harden`).
