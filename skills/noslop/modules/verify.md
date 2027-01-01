# Module: `verify` — Hygiene Floor, Anti-Stuffing Audit & Taste Hillclimb Loop

Load this module when verifying and hillclimbing a built page. **Never mistake `0` lint errors for great design.**

## Step 1: Clear the Hygiene Floor (Single Browser Pass)

```bash
npx noslop audit <url-or-file> --mode <persuade|operate|read|experience> --contract DESIGN.md --brief "<plain-English brief>" --out .noslop-report
```
*(Pass `--tablet` only when tablet `820x1180` layout matters. `--contract DESIGN.md` verifies rendered colors & loaded fonts match `DESIGN.md`.)*

Review `.noslop-report/audit.json`:
1. **Gate 1 (Hygiene Floor — must reach `0` hard blockers before Taste Hillclimb):**
   - Runtime JS `pageerror` / `console.error`, broken `<img>`, `@font-face` failures, horizontal overflow (`1440px` / `390px`), stuck `opacity: 0` (normal + `prefers-reduced-motion: reduce`), empty data shells, mobile touch targets `< 24px`, and `@axe-core/playwright` `critical` / `serious` WCAG 2.1 AA violations.
2. **Human-Feel, Wave-3 Slop & Data-Viz Advisories (`v6.0`):**
   - Check `duplicate-photo-reuse`, `italic-heading-spam`, `dashboard-viz-missing`, `hairline-text-monotony`, `fold-overstuffed`, `nested-box-soup`, `cramped-section-padding`, `static-lifeless-page`, `photo-quality-mismatch`, `color-only-status`, `competing-primary-ctas`, `missing-focus-visible`, and untraced hype metrics.
   - Design Slop Cop (`0–21` healthy diagnostic range — never sacrifice genuine warmth, icons, tonal cards, or charts just to chase `0/100`).

## Step 2: Gate 2 — 5-Second Stranger Check & Taste Hillclimb (`Cold Read + V1–V6`)

`audit` captures living multi-state views (`desktop.png`, `desktop-mid.png`, `desktop-hover.png`, `desktop-full.png`, `squint.png`, `mobile.png`) and writes both `.noslop-report/stranger-prompt.md` (100% tool-blind AND brief-blind) and `.noslop-report/judge-prompt.md` (Cold Human Read `0–10` + `V1–V6` + Plywood Veto + Copy Swap Test):

- **Tier 1 (Preferred — Cross-Vendor or Zero-History Vision Subagent):**
  - Run `npx noslop judge <url-or-file> --brief "<brief>" --exec claude` (or `--exec codex`, different model family than builder), or spawn a fresh zero-history vision subagent with ONLY `judge-prompt.md` + screenshot paths.
- **Tier 2 (`UNVERIFIED_SELF_GRADE` Fallback):**
  - Inspect `desktop.png`, `desktop-mid.png`, `desktop-hover.png`, `squint.png`, and `mobile.png` adversarially: name the single ugliest element (Plywood Check) and 1–2 elements to subtract. Label output `UNVERIFIED_SELF_GRADE`.
- **Tier 3 (No-Vision Environment):**
  - **Refuse to fabricate scores.** Print screenshot + prompt paths for human review.

### Live Browser QA Traps (Verify Visually Before Shipping)
- **Scroll-Reveal Contrast Trap:** Never initialize below-the-fold `[data-anim]` text at `opacity < 1` (e.g. `0.25`) — `axe-core` evaluates contrast at `y = 0` and flags dimmed text as serious WCAG AA failures. Animate via `transform` / `clip-path` at `opacity: 1` instead.
- **External Map Tile & Pan Trap:** Always inspect live rendered map tiles in Chromium (some third-party providers silently serve `"API KEY REQUIRED"` placeholder tiles with HTTP 200), ensure custom map pins have `44×44px` tap targets, and prefer instant `setView` + `tileLayer.redraw()` over stalled cross-country `flyTo` animations.
- **Mega-Menu Positioning & Label Truncation:** Test every expandable header panel both at `y = 0` and scrolled mid-page (verify panels open right below the header, never stacked at the bottom of the screen), and verify collapsed photo blades or compact nav pills never clip with `...`.

## Step 3: The Taste Hillclimb Loop (`2–4` Rounds, Keep or Revert)

1. **Round 1 (Mandatory Subtraction & Visual Elevation Pass):** Remove 1–3 elements that stuff the fold, break any dry hairline-only section streaks with tonal shifts/icons/media, verify real business completeness (without fake hype or "Local demo" banners), and replace any weak image.
2. **Rounds 2..N:** Pick **1 high-impact move** targeting the weakest dimension (`V1 Symbolic Warmth & Vibe`, `V2 Visual Cohesion`, `V3 L.I.F.T. Rhythm & Breathing Room`, `V4 Content Flow`, `V5 Typography`, `V6 Scroll/Hover Choreography`), then run `npx noslop compare <prev> <curr>` for a randomized unlabelled A/B check.
3. **Keep ONLY if** blockers remain `0` AND the blinded A/B review prefers the new build; otherwise revert to the previous snapshot. Ship when `Cold Human Read >= 8/10` and all `V1–V6 >= 4`.
