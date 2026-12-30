# Engineering Case Study: Building `noslop` v3.0

**How a non-designer turned empirical AI benchmark failures into a 30-line design director skill, a pre-code token linter, and a cross-vendor verification harness.**

---

## 1. The Problem

I am not a designer. Whenever I asked coding agents to build a landing page or product UI using popular AI design skills, the output fell into one of two traps:

1. **Wave-1 SaaS Slop:** Inter font, indigo-to-violet gradients, glowing pill badges above the H1, frosted glass cards, and 3 identical icon boxes in a row.
2. **Repeated Templates:** Even when a skill prevented purple gradients, every project I generated for completely different businesses came out looking like the same webpage with swapped copy.

Before writing a single line of code for my own skillset, I studied the public leaderboard at [daily.dev/slop-bench](https://daily.dev/slop-bench/) (Claude Opus 5.6, 25 pages per setup, lower Slop Score is better):

- **#1 Google `DESIGN.md` spec (`4.80`, `$1.25`)** cut slop by 48% compared to **#9 No skill (`9.30`, `$0.95`)**.
- **#2 Unslop UI (`7.00`, `$0.96`)** and **#3 One-line prompt (`7.60`, `$0.81`)** beat bare models with short, quiet constraints.
- **#10 Impeccable (`9.60`, `$3.36`)**, **#11 Anthropic `frontend-design` (`9.60`)**, **#16 Taste Skill (`11.00`)**, and **#19 Borrowed brand `DESIGN.md` (`12.40`)** all scored **worse than using no skill at all**, often at 2x to 3.5x the token cost.

The pattern was clear: giant prescriptive prompt templates and borrowed brand stylesheets trigger "pink elephant" regression. Short, bespoke contracts written before code outperform 1,000-line style rulebooks.

---

## 2. Iteration History: What Actually Broke (and How We Fixed It)

Rather than assuming my first design skill worked, I stress-tested every version against unseen businesses, live production sites, and blinded cross-vendor judges. Each failure exposed a blind spot that shaped the next release.

### v1 -> v2.0: Moving Anti-Repetition Outside the LLM
Asking an LLM to "be creative and unique" does not work across sessions because the model has no memory of what it generated yesterday.

In `v2.0`, I moved diversity and verification into deterministic TypeScript tooling:
- **Lean `SKILL.md` (`<= 65` lines)** plus two conditional modules (`verify.md`, `remix.md`) so the agent never drowns in instructions.
- **`noslop genome`:** Samples 3 orthogonal Visual Worlds outside the LLM and records used combinations in `~/.noslop/ledger.json` so consecutive projects cannot reuse the same visual structure.
- **`noslop audit`:** Launches Chromium once via Playwright (`1440x900` desktop + `390x844` mobile) to run Gate 1 checks (runtime errors, broken images, font failures, horizontal overflow, touch targets, and real `@axe-core/playwright` WCAG 2.1 AA) alongside all 14 exact Slop Bench signals and a pixel-first **Perceptual Slop Distance (`0.00` to `1.00`)**.
- **`noslop judge --exec claude|codex`:** Strips all traces of `noslop` and linter numbers from the prompt and sends rendered screenshots to a different model family to eliminate self-grading bias.

### v2.0 -> v2.1: The "Slop-Free != Beautiful" Discovery
Early v2.0 prototypes scored `0/100` on Design Slop Cop, yet three different businesses still felt sterile and flat. A dental studio or boutique hotel needs photography and atmosphere; a PostgreSQL migration tool does not.

To solve this without hardcoding industry templates, `v2.1` introduced two mechanisms:
1. **Stage 0 `CATEGORY.md`:** Before writing CSS, the agent researches 3 to 5 real category leaders, locks the buyer's core fear and target emotion, and assigns a **Visual Proof Class**:
   - `photo-led` (physical spaces, hospitality, trades, logistics, healthcare): real photography mandatory (`>= 15%` hero coverage), downloaded locally with `npx noslop media` (zero API key required, using Pexels/Openverse/Wikimedia with `media.json` provenance).
   - `artifact-led` (dev tools, dashboards, APIs): zero forced stock photos; lead with live working software.
   - `editorial-led` (advisory, legal, monographs): typography and architectural grid rhythm; photography optional.
2. **Held-Out Zero-History Blind Proof:** Two unseen businesses built by zero-history Codex agents reading only `SKILL.md` + `verify.md`, blind-judged by Claude Opus 5.5:
   - **Soraia Vineyard Hotel (`photo-led`):** Gate 1 PASS, `0/100` Slop Cop, `100%` hero media, `0.68` Slop Distance, passed the 1-Second Logo-Swap Test (`D1=4, D3=4, D4=4, D5=4`).
   - **ChronoDiff (`artifact-led`):** Gate 1 PASS (`0` warnings), `0/100` Slop Cop, `0%` forced photos, and **`0.88 / 1.00` pairwise perceptual distance** from Soraia.

### v2.1 -> v2.2: Catching Wave-2 "AI Editorial" Slop on a Live Business
Next, I pointed `noslop` at a real live business website: [gallaghertransport.com](https://gallaghertransport.com), a family-owned U.S. customs broker and freight forwarder.

Auditing the live site surfaced **13 Gate 1 hard errors** (5 broken accreditation images, 16 tiny touch targets, 2 serious WCAG axe violations, and a 296px wrapping header).

My first redesign fixed the technical errors, yet visually it failed in two ways:
1. **Wave-2 AI Editorial Slop:** Because 4 of 5 early `sampler.ts` worlds leaned warm cream + terracotta/rust + serif, the redesign dropped Gallagher's real crisp emerald/white brand identity for the exact "AI editorial" cliché LLMs fall back to when purple is banned.
2. **Insider Jargon Flow:** It dumped a customs tariff estimator too early instead of guiding a first-time importer step by step from origin port to delivery door.

We built an interactive 3-direction explorer with a live dev Tweaks Bar ([diverge.html](../showcases/gallagher-transport/diverge.html)), locked Gallagher's real emerald (`#006838`) and crisp white enterprise system, and restructured the page around **System-1 Logical Business Flow**:
1. Instant Clarity (bright container-ship hero above desktop and mobile folds)
2. Plain-English Services (Ocean, Air, Customs)
3. Connected 4-Stop Freight Route Timeline (`A Origin -> B In Transit -> C U.S. Port -> D Your Door`)
4. Plain-English Interactive Shipment Check
5. Asymmetric 60/40 Client Proof
6. Direct Human Contact (unified tabular sans phone numbers, zero friction)

Result: **`13 -> 0` Gate 1 errors**, **`2 -> 0` WCAG axe violations**, **`0/100` Slop Cop**, and **`18.61:1` primary text contrast**.

### v2.2 -> v3.0: The 12-Build Cross-Vendor Pilot Brute-Test
Before shipping v3.0, I wanted hard proof against the top public benchmarks on Slop Bench. I built a reusable harness ([bench/prepare-and-run.mjs](../bench/prepare-and-run.mjs), [bench/score-and-arena.mjs](../bench/score-and-arena.mjs)) and tested 4 setups (`no-skill`, `google-design-md`, `unslop-ui`, and `noslop v2.2`) across 3 briefs (`yasf-landing`, `yasf-dashboard` with `factory.json`, and an unseen local-service brief `kestrel-hvac`) using Codex (`11/12` builds completed; `kestrel-hvac__google-design-md` hit token cap at 50k).

Three fresh, zero-history Gemini Vision subagents judged all 15 opaque pairs blind (cross-vendor: built by OpenAI Codex, judged by Google Gemini), paired with a local human blind voting arena ([vote.html](../showcases/bench/vote.html)).

| Setup | Blind Elo | Record | Key Signal |
| :--- | :---: | :---: | :--- |
| **`unslop-ui`** | **`1574`** | `7W - 1L` | Swept software briefs (`6-0`) with bespoke isometric schematics despite `21/100` Slop Cop. |
| **`noslop` (`v2.2`)** | **`1502`** | `4W - 4L` | **Undefeated `2-0` on unseen `kestrel-hvac`** (only Gate 1 PASS); **`2-1` on `yasf-landing`** (beat `google-design-md` & `no-skill`); `0-3` on `yasf-dashboard`. |
| **`google-design-md`** | `1474` | `2W - 4L` | Clean typography, no bespoke visual schematics; 1 DNF. |
| **`no-skill`** | `1450` | `2W - 6L` | Collapsed into Wave-2 warm cream/rust templates on `kestrel-hvac`. |

That single test produced the four highest-value insights of the entire project:
1. **Zero-slop (`0/100`) does not guarantee human preference.** `unslop-ui` won software briefs by drawing rich domain schematics and keeping workflow stages expanded.
2. **Why `noslop` lost `0-3` on `yasf-dashboard`:** Codex exited early leaving `FACTORYDATA` and `FONTDATA` placeholders unreplaced, rendering an empty table wireframe that old Gate 1 did not catch.
3. **`noslop`'s sharpest edge is real-world businesses.** On the unseen `kestrel-hvac` brief, `noslop` was the only setup to pass Gate 1 and went `2-0` undefeated.
4. **Pre-code linting beats post-hoc repair.** Catching weak contrast or Wave-2 warm-cream/rust palettes in `DESIGN.md` before HTML is written saves entire rebuild cycles.

---

## 3. What Shipped in `noslop` v3.0.0

Every finding from the brute-test became deterministic code or a concise rule in `v3.0.0`:

- **`noslop lint [DESIGN.md]`:** Parses YAML design tokens before coding, checks real WCAG 2.1 contrast ratios (`ink/bg`, `accent`), rejects Wave-1 templated fonts and purple defaults, flags Wave-2 warm cream + rust + serif clichés, and caps contracts at `<= 45` lines.
- **Gate 1 Empty Data-Shell Detector:** Inspects rendered `<tbody>` tables and `operate`-mode shells to fail builds that render blank wireframes when `fetch()` fails offline or placeholders remain unreplaced. Verified on the repaired [yasf-dashboard__noslop-v3-verified](../showcases/bench/runs/yasf-dashboard__noslop-v3-verified/site/index.html) (`0` Gate 1 errors, `0` axe violations, populated pixel-art conveyor pipeline and live tables).
- **Section-Rhythm Monotony & Wave-2 Advisories:** Flags 3+ consecutive sections using identical multi-column grids and warns on Wave-2 editorial clichés in `noslop audit`.
- **Rebalanced 5 Visual Worlds:** Replaced warm-cream defaults in `src/genome/sampler.ts` with 5 balanced palettes (Crisp Modern Enterprise, Stark Swiss Architectural Grid, Deep Horizon -> Daylight Workbench, Full-Bleed Photographic Editorial, Dark Material Studio).
- **30-Line `SKILL.md`:** Encodes System-1 buyer flow, expanded visual schematics for `artifact-led` apps, zero heading opacity fades, and inline JSON fallbacks, backed by 22 Vitest unit tests across 5 test files.

---

## 4. Lessons for Building AI Skills That Actually Work

1. **Measure against bare models, not your own intuition.** Many popular skills score worse than `No skill` while tripling token spend.
2. **Never let an agent grade its own design.** Self-grading inflates scores; cross-vendor blind pairwise judging surfaces real visual flaws immediately.
3. **Move state and verification out of prompts into code.** Prompts forget past runs and hallucinate WCAG contrast; a 50-line TypeScript linter and a single Playwright run do not.
4. **Treat every failed benchmark run as a new deterministic test.** The `yasf-dashboard` empty-shell loss directly created the Gate 1 check that now prevents it permanently.
