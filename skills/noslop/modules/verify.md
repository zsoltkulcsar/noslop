# Module: `verify` — Two-Tier Runtime Gate, Design Slop Cop & Blinded Visual Critique

Load this module only when verifying a built page. Never mistake passing a hygiene check for great visual design.

## Step 1: Gate 1 + Design Slop Cop + Slop Distance (Single Browser Pass)

```bash
npx noslop audit <url-or-file> --mode <persuade|operate|read|experience> --contract DESIGN.md --brief "<plain-English brief>" --out .noslop-report
```
*(Pass `--tablet` only when tablet `820x1180` layout matters. `--contract DESIGN.md` closes the loop by verifying rendered colors and loaded fonts match your linted `DESIGN.md`.)*

Review all 4 outputs in `.noslop-report/audit.json`:
1. **Gate 1 (Hard Pass/Fail — must be `0` errors):**
   - Runtime JS `pageerror` / `console.error`, broken `<img>` (`naturalWidth === 0`), `@font-face` load errors, horizontal overflow (`1440px` / `390px`), stuck `opacity: 0` sections after scroll, mode-scoped fold anchor, mobile touch targets `< 24px`, and `@axe-core/playwright` `critical` / `serious` WCAG 2.1 AA violations.
2. **Design Slop Cop (14 Deterministic Signals from `daily.dev/slop-bench`):**
   - Exact formula `Math.round((100 * flagged) / 14)` — **lower is better** (target `0` or `<= 7`).
   - Checks: `templated_fonts`, `hero_font_mix`, `purple_accent`, `gradients`, `accent_stripe`, `glassmorphism`, `colored_glow`, `emoji_nav`, `centered_inter`, `perma_dark`, `numbered_steps`, `stat_banner`, `headline_badge`, `faq`.
3. **Slop Distance (Cross-Run Uniqueness):**
   - Measures rendered distance (`0.00–1.00`) from vanilla AI clusters and past builds in `~/.noslop/ledger.json`. If `< 0.35`, re-sample via `npx noslop genome --exclude-last`.
4. **Tier 2 Advisories & Functional Honesty:**
   - Check untraced numerals (every metric must trace to the brief), simulated forms (label local/demo forms honestly rather than claiming a fake submission succeeded), `U1–U7` copy clutter, and hype verbs.

## Step 2: Gate 2 — 5-Second Stranger Check & Blinded Visual Judge (`H, D1–D6`)

`audit` writes both `.noslop-report/stranger-prompt.md` (**100% tool-blind AND brief-blind** — tests whether a cold stranger understands the offer and main CTA in 5 seconds using `desktop.png`, `mobile.png`, and grayscale `squint.png`) and `.noslop-report/judge-prompt.md` (100% tool-blind full `H, D1–D6` rubric). Execute the highest tier available:

- **Tier 1 (Preferred — Cross-Vendor or Zero-History Vision Subagent):**
  - If local cross-vendor CLI is available: run `npx noslop judge <url-or-file> --brief "<brief>" --exec claude` (or `--exec codex`, always picking a **different model family** than the builder to eliminate self-preference!).
  - Otherwise, if the host supports subagents + vision, spawn a **fresh zero-history subagent** with ONLY `judge-prompt.md` + screenshot paths (zero source code, zero `audit.json`). Record `judgeMode: "blinded-subagent"`.
- **Tier 2 (`UNVERIFIED_SELF_GRADE` Fallback):**
  - If no separate model/subagent is available, inspect `desktop.png`, `desktop-full.png`, and `mobile.png` adversarially: assume the page is a `3/5` draft and cite at least 2 concrete visual defects before awarding any `>= 4`. Explicitly label output `UNVERIFIED_SELF_GRADE` (never claim blinded `SHIP`).
- **Tier 3 (No-Vision Environment):**
  - **Refuse to fabricate `H, D1–D6` scores.** Print the exact paths to the screenshots and `judge-prompt.md` for human or external vision review.

## Step 3: Plainness Traps & Targeted Upgrade Routing

If Gate 2 returns `REVISE` (`H < 4` or any `D1–D6 < 4`), apply only the targeted fix below and re-run `npx noslop judge` (fast screenshot-only) then final `noslop audit` (max 3 loops):

| Weak Dimension | Root Cause | Targeted Fix |
| :--- | :--- | :--- |
| `D1 / D2 < 4` | Weak eye flow, card soup, or monotonous boxes | Apply Refero Removal Test (strip unnecessary card chrome), shift to asymmetric column ratios or tonal full-bleed bands, cut micro-labels. |
| `D3 < 4` | Timid typography or poor measure | Widen display scale (`clamp(2.5rem, 5vw, 4.5rem)`), tighten tracking (`-0.03em`), add `text-wrap: balance`, lock prose to `<= 65ch`. |
| `D4 < 4` | Sterile white/gray flatness or poor contrast | Shift to hue-tinted 90/9/1 neutrals + crisp surface step; reserve accent strictly for interactive CTAs; re-verify `axe` contrast. |
| `D5 < 4` | Looks reusable for any competitor | Anchor around the domain's real Moment of Certainty, authentic materials/artifacts, or re-sample with `noslop genome --exclude-last`. |
| `D6 < 4` | Raw edges, lifeless controls, or robotic copy | Add `tabular-nums`, concentric radii, `scale(0.97)` press states, `<300ms` `ease-out`, clear focus rings, and concrete human copy. |
