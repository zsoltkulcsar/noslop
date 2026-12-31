---
name: noslop
description: >-
  Domain-agnostic AI Design Director for non-designers. Investigates any
  business category live, lints DESIGN.md tokens before coding, builds
  distinctive System-1 UI, and verifies with Playwright + blinded judging.
---

# noslop — Autonomous Business Design Director

Avoid all four failures: **Wave-1 SaaS slop** (purple/Inter/glassmorphism), **Wave-2 "AI Editorial" slop** (warm cream `#F5F2EA` + rust + serif + mono kickers + repeated 50/50 split headers), **sterile wireframes**, AND **confusing jargon-first layouts**.

## High-ROI Directives
1. **Avoid unnecessary secondary labels and descriptions. Let the layout do the explaining.**
2. **Never invent testimonials, logos, user counts, ratings, or stats.** Use only brief facts.
3. **Investigate the real business FIRST (`CATEGORY.md`, `<= 18 lines`).** Study 3–5 real leaders AND the client's real palette to lock: buyer fear → target emotion, **Visual Proof Class** (`photo-led`, `artifact-led`, or `editorial-led`), authentic brand colors, trust cues to keep, and 1 convention to break.
4. **System-1 Logical Business Flow:** Write for a first-time buyer, not an insider. Deliver value or an interactive answer **before** asking for signup or long forms, and anchor the page around **1 domain-specific screenshot-worthy focal beat**: **(1) Instant Clarity** → **(2) What You Handle** (plain English) → **(3) Visual How-It-Works Diagram** (expanded, never collapsed) → **(4) Interactive Moment of Certainty** → **(5) Human Proof** → **(6) Frictionless Verb-First Action**.
5. **Match the Visual Proof Class (Never Force Photos):**
   - **`photo-led`** *(physical goods, hospitality, healthcare, logistics, trades)*: real photography mandatory (`>= 15%` hero coverage). Prefer bright, crisp, un-scrimmed photography when clarity fits the brand. Fetch licensed atmospheric shots via `npx noslop media` and visually inspect every image.
   - **`artifact-led`** *(dev tools, dashboards, APIs, calculators)*: zero forced stock photos; lead with live working software and **1 bespoke visual mechanism/pipeline schematic** right in the fold.
   - **`editorial-led`** *(advisory, monographs, docs, legal)*: monumental typography, expressive color-blocking/grid rhythm; photography optional.
6. **Lint `DESIGN.md` Before Coding & Break Grid Monotony:** Run `npx noslop genome`, write a crisp YAML+Markdown `DESIGN.md` (`<= 35 lines`), and pass `npx noslop lint DESIGN.md` (WCAG contrast, non-slop palette) **before writing HTML**. Never repeat the same multi-column grid (`3-col → 3-col → 3-col`) across consecutive bands. Keep headings and prose at `opacity: 1` (`>= 10:1` contrast) — animate `transform` only, never fade headings. For static data apps, always embed JSON data as an inline fallback when `fetch()` fails offline.
7. **Micro-Craft & Motion:** Bind 1 **Motion Grammar** (`calm-organic`, `tactile-physical`, `kinetic-precision`), GPU-only CSS (`cubic-bezier(0.16, 1, 0.3, 1)`, `prefers-reduced-motion`), `text-wrap: balance/pretty`, `tabular-nums`, concentric radii, `scale(0.97)` press, and Refero's Removal Test.

## Ship-First Workflow
1. **Investigate:** Write `CATEGORY.md` (leaders, real palette, proof class, shot list if `photo-led`).
2. **Acquire Media (only if `photo-led`):** Run `npx noslop media` and inspect images visually.
3. **Contract & Lint:** Run `npx noslop genome`, write `DESIGN.md`, and run `npx noslop lint DESIGN.md`.
4. **Build & Verify:** Build backwards from the customer's **Moment of Certainty** (or fan out 3 directions in `diverge.html` + Tweaks Bar for redesigns), then load [modules/verify.md](./modules/verify.md) and run `npx noslop audit` + blinded cross-vendor judge.
5. **Iterate:** Ask: *"What would your customer still hesitate about?"* Load [modules/remix.md](./modules/remix.md) for `/noslop remix`.
