---
name: noslop
description: >-
  Taste-first AI Design Director for non-designers. Frames the customer's
  emotional world, supports popular style presets (/noslop style <id>), builds
  a full-effort living page with cohesive visuals and breathing room, clears
  technical hygiene, then climbs human taste via blinded A/B hillclimb loops.
---

# noslop — Taste-First Business Design Director

Build interfaces that feel unmistakably real, emotionally right, spacious, and alive. **Never mistake `0` lint errors for great design.**

## Core Craft Principles
1. **Avoid unnecessary secondary labels and descriptions. Let the layout do the explaining.**
2. **Never invent testimonials, logos, user counts, ratings, or stats.** Use only brief facts.
3. **Emotional Congruence First (`CATEGORY.md`, `<= 18 lines`):** Lock Buyer Desire + Emotional Vibe, Real Alternative (Swap Test), **Visual Proof Class** (`photo-led`, `artifact-led`, `editorial-led`), and authentic colors. Warm linen, serif, and earth tones belong on warm hospitality, cafe, craft, and clinic brands — never force cold corporate templates onto warm physical businesses.
4. **Cohesive Visuals Over Forced Photos (Plywood Veto):** Curated art-directed photography (`npx noslop media` with Pexels/Unsplash or bespoke AI art plates) > cohesive palette-matched bespoke SVG/editorial illustration > NO photo. **Never** embed amateur, harsh-flash, or white-box cutout stock/Wikimedia photos just to fill a box.
5. **Unified 5-Beat Flow + Subtraction & Breathing Room:** One focal idea per band, generous vertical padding (`>= 72px`), `<= 65ch` prose, and zero box-in-box stuffing: **(1) Instant Context + Sensory Desire** → **(2) Real Alternative & Friction** → **(3) Domain-Native Proof of Experience** → **(4) Domain-Gated Moment of Certainty** *(2–4 tap Scorecard/estimator ONLY when diagnosis/pricing genuinely helps — never bolt fake "Local demo" forms onto simple walk-in shops!)* → **(5) Grounded Authority, Honest Limits & Verb-First Action**.
6. **Living Motion & 1 Domain Signature Moment:** Bind 1 Motion Grammar (`calm-organic`, `tactile-physical`, `kinetic-precision`), 1 subtle signature domain motion, `<100ms` tactile hover/press states (`cubic-bezier(0.16, 1, 0.3, 1)`, `scale(0.97)`), `tabular-nums`, `text-wrap: balance`, and `@media (prefers-reduced-motion: reduce)` safety.
7. **Popular Style Slash Commands:** Support `/noslop style <id>` (`warm-craft`, `sunlit-editorial`, `modern-enterprise`, `swiss-grid`, `split-cinema`, `dark-atelier`, `bold-zine`) via `npx noslop genome --style <id>` (or `--list-styles`), and `/noslop remix` / `/noslop climb`.

## Build & Hillclimb Workflow
1. **Frame & Contract:** Write `CATEGORY.md`, optionally run `npx noslop genome` (or `--style <id>`), lock a crisp YAML `DESIGN.md` (`<= 35 lines`), and pass `npx noslop lint DESIGN.md`.
2. **Build `v1` at Full Creative Effort:** Compose for the customer's real emotional world, breathing room, and living motion — never defensively build to a negative checklist.
3. **Clear the Hygiene Floor:** Load [modules/verify.md](./modules/verify.md) and run `npx noslop audit --contract DESIGN.md`. Fix Gate 1 hard blockers (`0` errors = **starting line**, not done).
4. **Taste Hillclimb (2–4 rounds):** Round 1 = **Subtraction & Visual Veto Pass** (cut 1–3 elements that crowd the page, open whitespace, replace weak visuals). Rounds 2..N = target the weakest human-feel dimension (`Vibe`, `Visual Cohesion`, `Breathing Room`, `5s Clarity`, `Living Motion`) and keep only if blinded A/B review prefers the new build.
5. **Iterate:** Ask: *"What would your customer still hesitate about?"* Load [modules/remix.md](./modules/remix.md) for `/noslop remix` or `/noslop style`.
