# Module: `remix` — Directional Steering (`/noslop <cmd>`), Popular Styles & Reference Grounding

Load this module when the user invokes `/noslop style`, `/noslop remix`, `/noslop inspire`, or any directional refinement command (`bolder`, `quieter`, `distill`, `animate`, `polish`, `harden`).

## 0. Directional Steering Commands (Inspired by Impeccable + Emil Kowalski)
When the user asks to steer an existing build without rebuilding from scratch, execute ONLY the targeted surgical pass and re-run `npx noslop audit`:
- **`/noslop bolder`** — Amplify timid hierarchy: push display scale (`1.3–1.6x`), increase tonal contrast between bands, introduce one asymmetric edge-bleed visual or dramatic focal anchor.
- **`/noslop quieter`** — Calm noisy layouts: cut competing borders/shadows/badges, reduce visible copy by 30%, widen relief-zone padding (`>= 80px`), soften secondary accents.
- **`/noslop distill`** — Strip redundant wrappers, extra eyebrow labels, repetitive cards, and SaaS calculator bloat until every viewport communicates one unmistakable focal idea.
- **`/noslop animate`** — Upgrade flat static pages with context-appropriate GPU-only motion (`transform`/`opacity`/`clip-path`, zero `transition: all`, crisp `cubic-bezier(0.16, 1, 0.3, 1)` hover/press states + 1 signature scroll/interactive choreography, `prefers-reduced-motion` safe).
- **`/noslop polish`** — Final optical finish pass: tighten headline kerning/line-height (`text-wrap: balance`), align baselines and `tabular-nums`, verify 1:1 unique photos (zero repeats), cap inline italic headings to `<= 2`, refine `:focus-visible` rings.
- **`/noslop harden`** — Production resilience pass (essential for dashboards/apps): test empty/error/loading states, extreme text lengths, keyboard Tab/Esc drawer traps, mobile `390px` horizontal overflow, and WCAG 2.1 AA contrast on dense tables/charts.

## 1. Popular Style Mode (`/noslop style <preset>`) & Reference Grounding (`--ref`)

When the user wants a specific proven vibe or visual reference anchor:
```bash
npx noslop genome --list-styles
npx noslop genome --brief "<business outline>" --style <preset> --ref "<optional-screenshot-or-url>"
```
Available presets:
- `human-care` — Sunlit warm alabaster, deep botanical slate, soft organic curves (16–24px), clean icons, warm hospitality/care calm (boutique hotels, clinics, spas, dining)
- `warm-craft` — Warm linen, espresso ink, terracotta/brass, organic editorial warmth (cafes, workshops, artisan brands, boutique inns)
- `sunlit-editorial` — Sunlit chalk, deep pine ink, soft oat stone, calm breathing room (physiotherapy, dental, clinics, wellness, hospitality)
- `modern-enterprise` — Pure white, cool ice surfaces, maritime navy + brand primary (B2B logistics, finance, SaaS)
- `swiss-grid` — Stark white, jet black, 1px architectural hairlines, surgical cobalt/vermilion (architecture, engineering, studios)
- `split-cinema` — Full-bleed atmospheric opening hero transitioning smoothly into crisp daylight content (flagship hotels, retreats, launches)
- `dark-atelier` — Tinted obsidian `#09090B` -> `#18181B` lightness-stepped elevation + chalk ink (dev tools, AI, hardware, luxury)
- `bold-zine` — Monumental condensed poster typography, tactile sticker/seal accent, documentary B&W photography (indie shops, events)

Browse curated non-template inspiration references anytime via `npx noslop inspire --category <motion|landing|sections|commerce|typography|mood>`.

## 1. Anti-Collapse Rules for `/noslop remix`

1. Read existing `DESIGN.md` (and current styles if present) to extract v1's **polarity**, **macrostructure**, and **display typeface**.
2. Sample genuinely orthogonal alternatives excluding the previous build:
   ```bash
   npx noslop genome --brief "<business outline>" --mode <mode> --exclude-last
   ```
3. **Hard Remix Bans:** The remixed build MUST NOT reuse v1's:
   - Color polarity (e.g., light paper → tinted stone or warm obsidian)
   - Hero macrostructure (e.g., asymmetric split → full-bleed plate, typographic manifesto, or product-first workbench)
   - Display font family (switch to a completely different commercial-safe display face)
4. Update `DESIGN.md` (`<= 28 lines`) recording the banned v1 traits and locking the new candidate before editing UI code.

## 2. Optional Best-of-3 Rendered Fold Switcher (`diverge.html`)

When a non-designer explicitly wants to compare visual directions with their eyes before committing:
- Build a single self-contained `diverge.html` showcasing **3 ultra-lean (~120-line) above-the-fold prototypes** matching the 3 orthogonal genomes from `npx noslop genome`.
- Label each option with **1 plain-English customer-feeling sentence** (zero design jargon) and allow trait mixing (e.g., *"A's calm daylight palette + B's interactive proof + C's compact header"*).
- Once the user picks or mixes a direction, expand only the winner into the full build and delete or archive `diverge.html`.

## 3. Optional Image-First Art Direction & Dev-Mode Live Tweaks Bar

- **Image-First Clean Plate Workflow (when an image generator is available):** Generate a `16:9` hero composition reference explicitly instructing *"Do NOT use a conventional website hero layout."* Strip all UI chrome into a clean background art plate, inspect both images visually to write `DESIGN.md`, and optionally animate the clean plate as a seamless `5–8s` muted loop (`Start Frame === End Frame`).
- **Dev-Mode Live Tweaks Bar (for rapid visual tuning without full rebuilds):** When the user wants to dial fonts, scale, accent color, scrim opacity, or motion weight live, add a collapsible dev-only Tweaks Panel docked cleanly in the desktop header with a 1-click *Copy CSS Tokens* button (gated off for production).
- **Shape & Affordance Contrast:** Vary border radii and elevation across containers, buttons, and inputs so clickable actions read unmistakably differently from passive containers.

## 4. Blinded A/B Verification (v1 vs. v2)

```bash
npx noslop compare <v1-url-or-file> <v2-url-or-file> --mode <mode> --brief "<business outline>" --out .noslop-report/compare
```

This runs both builds in a single Chromium session, diffs Gate 1 errors + Design Slop Cop scores + axe violations + Slop Distance, and copies randomized screenshots to `blind/candidate-{a,b}-*.png` with a 100% tool-blind `pairwise-judge-prompt.md`. Judge A vs. B before opening `compare-mapping.json`.
