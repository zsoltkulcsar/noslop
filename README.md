# noslop

**An open-source AI Design Director skillset, pre-code `DESIGN.md` linter, seeded Visual World sampler, Playwright + axe-core verifier, and blinded cross-vendor visual judge for non-designers.**

![Version](https://img.shields.io/badge/version-6.0.0-111827)
![Node](https://img.shields.io/badge/node-%3E%3D20.0.0-006838)
![Tests](https://img.shields.io/badge/vitest-44%20passing-006838)
![Skill Size](https://img.shields.io/badge/SKILL.md-35%20lines-1d4ed8)
![License](https://img.shields.io/badge/license-MIT-4b5563)

Give `noslop` a plain-English business outline — or pick a popular style directly via `/noslop style <preset>` (`npx noslop genome --style <id>`). Instead of forcing one house look onto every product or burying your coding agent in 1,000 lines of rules, **`noslop` v6.0 ("Context-Adaptive Design Director")** routes architecture, visual proof, and motion intensity on **3 axes** (`archetype`, `proofClass`, `motionIntensity`), pairs **14 commercial-safe foundry typefaces**, adds Impeccable-style directional steering (`/noslop bolder|quieter|distill|animate|polish|harden`), and verifies every build with Playwright, `@axe-core/playwright`, Wave-3 & Data-Viz detectors, and blinded visual hillclimb loops.

## What's New in v6.0

- **3-Axis Context Router (`modules/archetypes.md`):** Classifies every brief across **4 Archetypes** (`story-brand`, `local-commerce`, `product-saas`, `workspace-dashboard`), **4 Proof Classes** (`photo-led`, `artifact-led`, `data-viz-led`, `editorial-led`), and **4 Motion Intensities** (`minimal`, `subtle`, `kinetic`, `choreographed`) — so analytics dashboards open directly into live SVG/Canvas charts while flagship brands get choreographed photography.
- **14 Foundry Typeface Pairings & 8 Style Presets:** Expanded typography pool (including Fontshare `Cabinet Grotesk`, `Satoshi`, `Boska`, `Switzer`, `Sentient`, `General Sans`, `Clash Display`) + `human-care` style preset + `npx noslop inspire` curated inspiration directory.
- **Directional Steering Commands (`modules/remix.md`):** Surgical refinement passes (`/noslop bolder`, `/noslop quieter`, `/noslop distill`, `/noslop animate`, `/noslop polish`, `/noslop harden`) and `--archetype` / `--ref` flags on `noslop genome`.
- **Wave-3 & Data-Viz Detectors:** Deterministically catches `duplicate-photo-reuse`, `italic-heading-spam`, `hairline-text-monotony`, and `dashboard-viz-missing`, alongside `docs/DESIGN_CRAFT_PLAYBOOK.md` (synthesizing 37 design/motion/psychology breakdowns).
- **Field-Verified Craft Upgrades (v6.0.0 Polish):** Encodes full-bleed `100svh` sticky-curtain heroes, WCAG-safe `opacity: 1` transform/clip-path scroll choreography, interactive expanding photo blades, 1-tap visual workbenches (replacing `<select>` walls), palette-graded Esri street mini-maps, sticky-filter editorial blogs with `#hash`-routed single-article readers, and zero-overlap CSS Grid mega-menus — validated across our 3-domain proof hub ([showcases/v6-cross-domain](showcases/v6-cross-domain/index.html)) and 7-page Gallagher Transport flagship build ([showcases/gallagher-transport-angellist](showcases/gallagher-transport-angellist/index.html) — `0` Gate 1 blockers, `0` axe violations, `0/100`–`4/100` Clean `A`/`A+` on `slop-detect`).

## Contents

- [Why `noslop` Exists](#why-noslop-exists)
- [Visual Proof & Benchmarks](#visual-proof--benchmarks)
- [Architecture & Workflow](#architecture--workflow)
- [Core Components](#core-components)
- [Installation & Quickstart](#installation--quickstart)
- [Complete CLI Reference](#complete-cli-reference)
- [Example `DESIGN.md` Contract](#example-designmd-contract)
- [12-Build Cross-Vendor Pilot Brute-Test](#12-build-cross-vendor-pilot-brute-test)
- [Repository Layout](#repository-layout)
- [Development & Testing](#development--testing)
- [Deep Dives & License](#deep-dives--license)

---

## Why `noslop` Exists

Most AI design skills make websites worse while tripling token spend. On **[daily.dev/slop-bench](https://daily.dev/slop-bench/)** (Claude Opus 5.6, 25 pages per setup, lower Slop Score is better):

| Rank | Setup | Slop Score (of 25) | Cost / page | What the Data Shows |
| :---: | :--- | :---: | :---: | :--- |
| **#1** | **Google `DESIGN.md` spec** | `4.80` | `$1.25` | Writing a bespoke token contract before coding cut slop by 48% vs. bare models. |
| **#2** | **Unslop UI playbook** | `7.00` | `$0.96` | Quiet chrome, no card soup, bespoke visual schematics. |
| **#3** | **One-line prompt** | `7.60` | `$0.81` | Short constraints consistently beat bloated prompt rulebooks. |
| **#9** | **No skill (baseline)** | `9.30` | `$0.95` | Bare model baseline. |
| **#10** | **Impeccable** | `9.60` | `$3.36` | Worse than no skill at 3.5x the token cost. |
| **#11** | **Anthropic `frontend-design`** | `9.60` | `$1.10` | Worse than no skill. |
| **#16** | **Taste Skill** | `11.00` | `$1.45` | Long prescriptive rules trigger pink-elephant defaults. |
| **#19** | **Borrowed brand `DESIGN.md`** | `12.40` | `$0.98` | Cloning another brand's tokens produces recognizable slop. |

Real-world stress tests exposed **three additional failures** that Slop Bench alone does not catch:

1. **Wave-2 "AI Editorial" Slop:** Ban purple gradients and LLMs immediately regress to warm cream (`#F5F2EA`), terracotta/rust accents, italic serif headlines, and monospace `01 / 02 / 03` kickers across every business.
2. **Zero-Slop != Human Preference:** A sterile off-white wireframe can score `0/100` on automated slop checks while losing blind human comparisons to pages with authentic photography (for physical businesses) or bespoke domain schematics (for software products).
3. **Silent Empty Data Shells:** Static data apps can pass basic HTML checks while rendering blank `<tbody>` tables when `fetch()` fails offline or placeholder tokens go unreplaced.

`noslop` v3.0.0 engineers solutions to all of these directly into code and verification gates.

---

## Visual Proof & Benchmarks

### 1. Live Business Redesign: Gallagher Transport International

We audited the live production site (`https://gallaghertransport.com`), explored 3 visual directions with a live Tweaks Bar ([diverge.html](showcases/gallagher-transport/diverge.html)), and built a System-1 v3.0 redesign ([index.html](showcases/gallagher-transport/index.html) | [DESIGN.md](showcases/gallagher-transport/DESIGN.md)):

| Live Production Baseline (`13` Gate 1 errors) | `noslop v3.0.0` Redesign (`0` errors, `0/100` Slop Cop) |
| :---: | :---: |
| ![Gallagher Transport Live Baseline](showcases/gallagher-transport/before-report/screenshots/desktop.png) | ![Gallagher Transport v3.0 Redesign](showcases/gallagher-transport/after-report/screenshots/desktop.png) |

| Metric | Live Baseline | `noslop v3.0.0` |
| :--- | :---: | :---: |
| **`noslop lint DESIGN.md`** | N/A | **PASS** (`0` warnings, `18.61:1` ink/bg, `6.91:1` accent) |
| **Gate 1 Hard Errors** | `13` (5 broken images, 16 tiny touch targets, wrapping 296px header) | **`0` (PASS)** |
| **WCAG 2.1 AA (`axe-core`)** | `2` serious violations | **`0` violations** |
| **Design Slop Cop** | Baseline | **`0 / 100`** |
| **Section-Rhythm / Wave-2 Flags** | N/A | **`0` warnings** |
| **Buyer Information Flow** | Dense multi-row menu & scattered copy | Connected 4-stop Freight Route Timeline (`A Origin -> D Your Door`), plain-English Shipment Check, asymmetric client proof, mobile hero photo above fold |

### 2. Zero-History Held-Out Blind Tests (Photo-Led vs. Artifact-Led)

Two unseen businesses built by zero-history Codex agents reading only `skills/noslop/SKILL.md` + `modules/verify.md` (zero hardcoded industry templates), then blind-judged by **Claude Opus 5.5**:

| Photo-Led (`experience`): Soraia Vineyard Hotel | Artifact-Led (`operate`): ChronoDiff |
| :---: | :---: |
| ![Soraia Vineyard Hotel](showcases/blind-test/soraia-hotel/report/screenshots/desktop.png) | ![ChronoDiff](showcases/blind-test/chronodiff/report/screenshots/desktop.png) |

- **Soraia Vineyard Hotel (`photo-led`):** [index.html](showcases/blind-test/soraia-hotel/index.html) | [CATEGORY.md](showcases/blind-test/soraia-hotel/CATEGORY.md) | [DESIGN.md](showcases/blind-test/soraia-hotel/DESIGN.md) (`Gate 1 PASS`, `0/100` Slop Cop, `100%` hero media, `0.68` Slop Distance, passed Claude Opus 5.5 1-Second Logo-Swap Test).
- **ChronoDiff (`artifact-led`):** [index.html](showcases/blind-test/chronodiff/index.html) | [CATEGORY.md](showcases/blind-test/chronodiff/CATEGORY.md) | [DESIGN.md](showcases/blind-test/chronodiff/DESIGN.md) (`Gate 1 PASS`, `0` warnings, `0/100` Slop Cop, `0%` forced stock photos, **`0.88 / 1.00` pairwise perceptual distance from Soraia**).

### 3. Empty Data-Shell Fix Verified (`yasf-dashboard`)

During our cross-vendor brute-test, `noslop` lost `0-3` on `yasf-dashboard` because unreplaced placeholders left empty table shells. `v3.0.0` added the deterministic **Gate 1 Empty Data-Shell Detector** and inline JSON fallback rule. Once fixed, [yasf-dashboard__noslop-v3-verified](showcases/bench/runs/yasf-dashboard__noslop-v3-verified/site/index.html) passes Gate 1 with `0` errors, `0` axe violations, and a populated pixel-art conveyor pipeline:

![Verified YASF Factory Dashboard](showcases/bench/runs/yasf-dashboard__noslop-v3-verified/report/screenshots/desktop.png)

---

## Architecture & Workflow

```mermaid
flowchart LR
    A["Plain-English Brief"] --> B["Stage 0: CATEGORY.md\n(Real leaders, palette, Proof Class)"]
    B --> C{"Proof Class?"}
    C -- "photo-led" --> D["noslop media\n(Licensed local photos + media.json)"]
    C -- "artifact-led / editorial-led" --> E["noslop genome\n(3 orthogonal Visual Worlds)"]
    D --> E
    E --> F["Write DESIGN.md\n(<= 35 lines YAML + Markdown)"]
    F --> G["noslop lint DESIGN.md\n(WCAG contrast + Wave-1/2 checks)"]
    G --> H["Build System-1 UI\n(HTML/CSS/JS + inline data fallback)"]
    H --> I["noslop audit --contract DESIGN.md\n(Playwright Gate 1 + Spec-to-DOM + Squint + 14 Slop Cop)"]
    I --> J["noslop judge --stranger / --exec claude|codex\n(5-Second Stranger + Tool-Blind Review)"]
```

---

### Popular Style Presets (`/noslop style <id>` or `npx noslop genome --style <id>`)

Run `npx noslop genome --list-styles` or pick a proven aesthetic direction directly:

| Style ID | Aesthetic Direction | Best For |
| :--- | :--- | :--- |
| `human-care` | Sunlit warm alabaster, deep botanical slate, soft organic curves (16–24px), clean icons | Boutique hotels, clinics, spas, hospitality, wellness |
| `warm-craft` | Warm linen, espresso ink, roasted terracotta/brass, organic warmth | Cafes, workshops, bakeries, boutiques, artisan brands |
| `sunlit-editorial` | Sunlit chalk, deep pine ink, soft oat stone, calm breathing room | Physiotherapy, dental, clinics, wellness, hospitality |
| `modern-enterprise` | Pure white, cool ice surfaces, maritime navy + brand primary | B2B logistics, finance, SaaS, dispatch, operations |
| `swiss-grid` | Stark white, jet black, 1px architectural hairlines, cobalt/vermilion | Architecture, engineering, technical studios |
| `split-cinema` | Full-bleed atmospheric opening transitioning smoothly into daylight | Flagship clinics, hotels, travel, launches |
| `dark-atelier` | Tinted obsidian `#09090B -> #18181B` lightness-stepped dark studio | Developer tools, AI products, hardware, luxury |
| `bold-zine` | Monumental condensed poster type, tactile sticker seal, B&W photo | Indie shops, events, creative agencies |

---

## Core Components

1. **30-Line `SKILL.md` + 2 Conditional Modules (`verify.md`, `remix.md`)**
   - **Stage 0 `CATEGORY.md`:** Researches 3 to 5 real category leaders and the client's existing palette before coding. Locks buyer fear, target emotion, authentic colors, and **Visual Proof Class** (`photo-led`, `artifact-led`, or `editorial-led`).
   - **System-1 Logical Business Flow:** Structures pages around a first-time buyer's actual decision sequence: Instant Clarity -> Plain-English Scope -> Visual How-It-Works Diagram -> Interactive Moment of Certainty -> Human Proof -> Frictionless Action.
   - **Micro-Craft & Motion Grammars:** GPU-only CSS animations (`calm-organic`, `tactile-physical`, `kinetic-precision`), `prefers-reduced-motion`, `tabular-nums`, `text-wrap: balance/pretty`, zero heading opacity fades, and Refero's Removal Test.
2. **Pre-Code Token Linter (`noslop lint [DESIGN.md]`) & Closed-Loop Contract Check (`--contract DESIGN.md`)**
   - Parses YAML tokens in `DESIGN.md` before HTML/CSS is authored.
   - Enforces required tokens (`bodyBg`, `ink`, `accent`, `display`, `body`), computes real WCAG 2.1 contrast ratios (`ink/bg`, `accent`), blocks Wave-1 templated fonts (`Inter`, `Roboto`, `Space Grotesk`, `Plus Jakarta Sans`, `Outfit`, `Syne`) and purple defaults, warns on Wave-2 warm cream + rust + serif clichés, verifies **dark-mode elevation by lightness** (`surface > bodyBg`, no pure `#000000` halation), checks **operate-mode action vs. status color separation**, and caps contracts at `<= 45` lines.
   - Passing `--contract DESIGN.md` to `noslop audit` closes the spec-to-DOM loop by verifying the rendered page's actual computed colors and loaded `@font-face` families obey `DESIGN.md`.
3. **Seeded Visual Worlds (`noslop genome`) + Perceptual Slop Distance**
   - Samples 3 strictly orthogonal **Visual Worlds** (`Crisp Modern Enterprise`, `Stark Swiss Architectural Grid`, `Deep Horizon -> Daylight Workbench`, `Full-Bleed Photographic Editorial`, `Dark Material Studio`) while excluding recent builds tracked in `~/.noslop/ledger.json`.
   - Computes pixel-first **Perceptual Slop Distance (`0.00` to `1.00`)** across surface luminance, hero media coverage, quantized layout-box hash, chrome silhouette, and palette.
4. **Zero-API-Key Licensed Photography (`noslop media`)**
   - Fetches commercial photography locally (`Pexels` when `PEXELS_API_KEY` is set, otherwise `Openverse` and `Wikimedia Commons`) with `media.json` license provenance and strict **Atmospheric vs. Evidentiary** tagging.
5. **Single-Pass Playwright Verifier (`noslop audit`)**
   - Launches Chromium once across desktop (`1440x900`) and mobile (`390x844`, plus optional `--tablet` at `820x1180`), using an ephemeral `127.0.0.1` HTTP server for local `@font-face` assets with automatic sandbox `file://` fallback.
   - **Gate 1 (Hard Pass/Fail):** `pageerror` and `console.error`, broken `<img>`, `@font-face` load failures, horizontal overflow, stuck `opacity: 0`, **`prefers-reduced-motion: reduce` resilience sweep**, **Empty Data-Shell Detector** (catches blank `<tbody>` tables and empty `operate`-mode shells), `photo-led` media coverage (`>= 15%`), mobile first-screen primary CTA check, mobile touch targets `< 24px` (excluding `.sr-only` skip links), and real **`@axe-core/playwright`** WCAG 2.1 AA.
   - **Design Slop Cop (All 14 Slop Bench Signals):** Computes `Math.round(100 * flagged / 14)` across `templated_fonts`, `hero_font_mix`, `purple_accent`, `gradients` (exempting photographic legibility scrims), `accent_stripe`, `glassmorphism`, `colored_glow`, `emoji_nav`, `centered_inter`, `perma_dark`, `numbered_steps`, `stat_banner`, `headline_badge`, and `faq`.
   - **v3.1 Craft, UX & Squint Checks:** Captures a grayscale + slight-blur **`squint.png`** fold render for color-independent hierarchy review, flags **WCAG 1.4.1 color-only status dots**, **competing solid-accent primary CTAs per viewport band**, **mode-calibrated `h1ToBodyRatio` floors**, **missing keyboard `Tab` `:focus-visible` rings**, **hover-only touch traps**, **high-friction above-fold forms (`>= 6` required fields)**, consecutive identical section grids (**Section-Rhythm Monotony**), **Wave-2 Editorial Slop**, untraced numerals, and vague CTAs (`Submit`, `Continue`, `Get Started`).
6. **5-Second Stranger Check & Tool-Blind Cross-Vendor Judge (`noslop judge` & `noslop compare`)**
   - Emits both `stranger-prompt.md` (**100% tool-blind AND brief-blind** using `desktop.png`, `mobile.png`, and `squint.png` to eliminate the "curse of knowledge") and `judge-prompt.md` (100% tool-blind `H, D1–D6` rubric with the **1-Second Logo-Swap Test**), with optional `--stranger` and `--exec claude|codex` cross-vendor execution.

---

## Installation & Quickstart

### Prerequisites

- **Node.js `>= 20.0.0`**
- **Playwright Chromium** (installed automatically with `npx playwright install chromium`)
- Optional: `PEXELS_API_KEY` for higher-resolution Pexels photography (not required; `noslop media` falls back to Openverse and Wikimedia Commons)
- Optional: Local `claude` or `codex` CLI if using `noslop judge --exec`

### Install From Source

```bash
git clone https://github.com/zsoltkulcsar/noslop.git
cd noslop
npm install
npx playwright install chromium
npm run build
```

### Run End-to-End on Any Business Idea

```bash
# 1. Install lean AGENTS.md + SKILL.md into your target project (auto-detects Claude/Cursor/Codex/Antigravity)
npx noslop init --dir /path/to/your-project

# 2. Sample 3 orthogonal Visual Worlds from your business outline
npx noslop genome \
  --brief "Family-owned U.S. customs broker and international freight forwarder" \
  --mode persuade \
  --proof photo-led

# 3. Validate your DESIGN.md contract before writing any HTML/CSS
npx noslop lint DESIGN.md

# 4. Download licensed photography locally (only when proof class is photo-led)
npx noslop media \
  --query "container ship ocean freight cargo port" \
  --out ./assets \
  --count 4 \
  --role atmospheric

# 5. Run single-pass Playwright audit (Gate 1 + Closed-Loop Contract + Squint + Design Slop Cop + Slop Distance)
npx noslop audit ./index.html \
  --mode persuade \
  --proof photo-led \
  --contract DESIGN.md \
  --brief "Family-owned U.S. customs broker and international freight forwarder"

# 6. Capture screenshots and run a brief-blind 5-Second Stranger test or full blinded review
npx noslop judge ./index.html \
  --brief "Family-owned U.S. customs broker and international freight forwarder" \
  --stranger \
  --exec claude

# 7. Compare Before vs. After in one browser pass + generate randomized A/B blind judge prompt
npx noslop compare before.html after.html \
  --mode persuade \
  --brief "Family-owned U.S. customs broker and international freight forwarder"
```

---

## Complete CLI Reference

| Command | Purpose | Key Options |
| :--- | :--- | :--- |
| `noslop init` | Installs lean `AGENTS.md` + single-target `SKILL.md` (zero template lock-in). | `--agent auto\|claude\|cursor\|codex\|antigravity\|canonical\|none`, `--dir <path>` |
| `noslop genome` | Samples orthogonal Visual Worlds & Chrome Silhouettes, excluding recent runs. | `-b, --brief <text>` (required), `-m, --mode persuade\|operate\|read\|experience`, `--proof photo-led\|artifact-led\|editorial-led`, `-c, --count <n>`, `--exclude-last`, `--seed <text>`, `--ledger <path>`, `--json` |
| `noslop lint [file]` | Lints `DESIGN.md` YAML tokens, WCAG contrast ratios, and Wave-1/Wave-2 slop tells before coding. | `[file]` (defaults to `DESIGN.md`), `--json` |
| `noslop media` | Downloads licensed commercial photography locally with `media.json` provenance. | `-q, --query <text>` (required), `-c, --count <1-8>`, `--orientation landscape\|portrait\|square`, `--role atmospheric\|evidentiary`, `-o, --out <dir>`, `--json` |
| `noslop audit <target>` | Runs Gate 1, `@axe-core/playwright`, `--contract` Spec-to-DOM check, `squint.png`, reduced-motion sweep, 14-signal Design Slop Cop, and Perceptual Slop Distance. | `<target>` (URL or local HTML path), `-m, --mode`, `--proof auto\|photo-led\|artifact-led\|editorial-led`, `--contract <DESIGN.md>`, `-b, --brief <text>`, `-o, --out <dir>`, `--tablet`, `--ledger <path>`, `--json` |
| `noslop judge <target>` | Captures screenshots (`desktop.png`, `mobile.png`, `squint.png`) and emits `stranger-prompt.md` (brief-blind) + `judge-prompt.md` (tool-blind). | `<target>`, `-m, --mode`, `-b, --brief <text>`, `-o, --out <dir>`, `--tablet`, `--stranger`, `--exec claude\|codex` |
| `noslop compare <before> <after>` | Audits two targets in one browser session, diffs Gate 1 + Slop Cop + axe, and creates a randomized A/B blind judge prompt. | `<before> <after>`, `-m, --mode`, `-b, --brief <text>`, `-o, --out <dir>`, `--tablet`, `--ledger <path>`, `--json` |

---

## Example `DESIGN.md` Contract

`noslop lint DESIGN.md` checks your token contract before any HTML or CSS is generated:

```markdown
---
surfaceMode: persuade
proofClass: photo-led
bodyBg: "#FFFFFF"
surface: "#F4F7FA"
ink: "#0B192C"
muted: "#475569"
accent: "#006838"
display: "Bricolage Grotesque"
body: "DM Sans"
motionGrammar: tactile-physical
---

# Gallagher Transport International — Design Contract
- Visual World: Crisp Modern Enterprise (white ground, deep maritime navy ink, authentic emerald accent).
- Typography: Bricolage Grotesque display + DM Sans tabular body copy (no monospace phone numbers).
- Rhythm: Full-bleed daylight hero -> 3-column plain-English services -> connected 4-stop Freight Route Timeline -> interactive Shipment Check -> asymmetric 60/40 proof -> direct contact bar.
```

Running `npx noslop lint DESIGN.md` verifies `ink/bg = 18.61:1` (AAA), `accent = 6.91:1` (AA), non-templated fonts, zero Wave-1/Wave-2 flags, and concise length (`<= 45` lines).

---

## 12-Build Cross-Vendor Pilot Brute-Test

Using our reusable harness ([bench/prepare-and-run.mjs](bench/prepare-and-run.mjs) and [bench/score-and-arena.mjs](bench/score-and-arena.mjs)), we tested 4 setups (`no-skill`, `google-design-md`, `unslop-ui`, `noslop v2.2`) across 3 briefs (`yasf-landing`, `yasf-dashboard` with `factory.json`, and an unseen local-service brief `kestrel-hvac`) on Codex (`11/12` completed; `kestrel-hvac__google-design-md` hit token cap at 50k). Three zero-history Gemini Vision subagents judged all 15 opaque pairs blind:

| Setup | Blind Elo | Record | Honest Outcome |
| :--- | :---: | :---: | :--- |
| **`unslop-ui`** | **`1574`** | `7W - 1L` | Swept software briefs (`6-0`) with bespoke isometric schematics despite `21/100` Slop Cop; lost to `noslop` on `kestrel-hvac`. |
| **`noslop` (`v2.2` tested)** | **`1502`** | `4W - 4L` | **Undefeated `2-0` on unseen `kestrel-hvac`** (only Gate 1 PASS); **`2-1` on `yasf-landing`** (beat `google-design-md` and `no-skill`); `0-3` on `yasf-dashboard` due to unreplaced `FACTORYDATA` placeholders. |
| **`google-design-md`** | `1474` | `2W - 4L` | Clean typography, no bespoke visual schematics; 1 DNF on `kestrel-hvac`. |
| **`no-skill`** | `1450` | `2W - 6L` | Regressed into Wave-2 warm cream/rust templates on `kestrel-hvac`. |

That single `yasf-dashboard` loss directly created `v3.0.0`'s **Empty Data-Shell Detector**, **inline JSON fallback rule**, and **expanded visual mechanism schematic directive**.

---

## Repository Layout

```text
noslop/
├── skills/noslop/
│   ├── SKILL.md                  # 30-line domain-agnostic AI Design Director skill
│   └── modules/
│       ├── verify.md             # Verification loop & audit workflow
│       └── remix.md              # Iterative refinement & direction remixing
├── src/
│   ├── cli.ts                    # Commander CLI entry point (7 commands)
│   ├── analyzers/
│   │   ├── design-lint.ts        # Pre-code DESIGN.md YAML + WCAG + Dark-Mode + Wave-1/2 linter
│   │   ├── contract.ts           # Closed-loop Spec-to-DOM DESIGN.md vs Playwright verifier
│   │   ├── gate1.ts              # Hard pass/fail checks + Reduced-Motion + Empty Data-Shell
│   │   ├── slop-cop.ts           # Exact 14-signal Design Slop Cop scorer
│   │   ├── copy.ts               # Copy honesty, WCAG 1.4.1, H1 scale, focus, friction & Wave-2
│   │   ├── contrast.ts           # WCAG 2.1 luminance & contrast math
│   │   ├── layout.ts             # Layout, overflow, and rhythm checks
│   │   ├── typography.ts         # Font audit & templated font detection
│   │   └── compare.ts            # Single-browser Before vs. After diff
│   ├── browser/inspect.ts        # Playwright + axe-core + squint.png + keyboard/reduced-motion
│   ├── genome/sampler.ts         # 5 Visual Worlds + ledger anti-repetition + Slop Distance
│   ├── media/pipeline.ts         # Zero-API-key Pexels/Openverse/Wikimedia fetcher
│   ├── commands/                 # init, genome, lint, media, audit, judge, compare
│   └── report/                   # Terminal + HTML report generators
├── evals/
│   └── routing.json              # W1 skill line-budget, module-routing & a1..a6 binary eval spec
├── tests/                        # 32 Vitest tests across 6 test files
├── bench/                        # Reusable cross-vendor brute-test & Elo arena scripts
├── showcases/
│   ├── gallagher-transport/      # Live logistics redesign + 3-direction explorer + Tweaks Bar
│   ├── blind-test/               # Soraia Vineyard Hotel (photo-led) & ChronoDiff (artifact-led)
│   ├── bench/                    # Blind arena metadata + verified v3 YASF dashboard
│   └── slop-bench-compare/       # Real daily.dev/slop-bench comparison board
└── docs/
    ├── PORTFOLIO_CASE_STUDY.md   # Full v1 -> v3.0 engineering case study
    └── LINKEDIN_POST.md          # Anti-slop public launch post
```

---

## Development & Testing

```bash
npm run typecheck   # Strict TypeScript type checking
npm run build       # Compile TypeScript to dist/
npm test            # Run all 37 Vitest tests across 7 suites (including v4.0 taste, anti-stuffing & W1 evals)
npm pack --dry-run  # Inspect published package contents (dist/, skills/, README.md, LICENSE)
```

---

## Deep Dives & License

- [Portfolio Engineering Case Study](docs/PORTFOLIO_CASE_STUDY.md)
- [LinkedIn Launch Post](docs/LINKEDIN_POST.md)
- [Contributing Guide](CONTRIBUTING.md)

MIT License. See [LICENSE](./LICENSE).
