# Module: `archetypes` — Context-Adaptive Craft Playbooks (4 Surface Archetypes)

Load this module before coding so layout density, typography, data visualization, and motion fit the brief instead of collapsing into one look.

---

## 1. `workspace-dashboard` (`mode: operate` · `proof: data-viz-led` or `artifact-led` · `motion: minimal`)
*Best for: Analytics, fintech/treasury, dispatch/logistics, smart-energy/telemetry, CRM, ops consoles, admin tools.*

- **Above-the-Fold Rule:** Open **directly into the live workspace** — compact top bar (`48–56px`) + collapsible/clean sidebar or segmented filter bar + KPI strip + primary interactive chart visible immediately. **Zero** marketing hero banners, zero giant fluff headlines!
- **Real Interactive Charts & Graphs (Mandatory when data/metrics exist):**
  - Build crisp, real **SVG or Canvas** visualizations (or lightweight Chart.js / ECharts when bundled cleanly — inline SVG with dynamic JS works offline with zero CDN risk!):
    1. At least **1 primary time-series or multi-series trend chart** (area/line/grouped bar) with clean gridlines, explicit axis ticks & units (`€`, `MW`, `%`, `ms`), legend, and **interactive hover crosshair/tooltip**.
    2. At least **1 secondary breakdown chart** (stacked bar, horizontal category distribution, donut/ring with center total, or sparklines) so patterns are scannable at a glance.
  - **WCAG 1.4.1 Data Accessibility:** Never encode status or series by color alone — pair with direct labels, line dashes/markers, icons, or numeric deltas.
- **Data Craft & Interaction:**
  - Strict `font-variant-numeric: tabular-nums` on every KPI, axis label, delta badge, and table column (right-align numbers!).
  - **Live Reactivity:** Timeframe toggles (`24H`, `7D`, `30D`, `YTD`), segment/region filters, and search MUST dynamically recompute KPIs, re-render charts smoothly, and filter table rows.
  - **Progressive Disclosure:** Clicking a table row or alert opens a crisp **slide-over detail drawer** (Esc + close button + focus return) instead of cramming 14 columns into one flat table.
- **Motion:** `minimal` — crisp `<120ms` filter/tab/drawer transitions (`cubic-bezier(0.16, 1, 0.3, 1)`), zero distracting scroll theatrics.

---

## 2. `story-brand` (`mode: persuade` or `experience` · `proof: photo-led` or `editorial-led` · `motion: choreographed`)
*Best for: Boutique hotels, luxury hospitality, architecture firms, creative agencies, portfolios, museums, vineyards, flagship launches.*

- **Editorial Restraint Over SaaS Bloat:**
  - Cut prose by **~40%** compared to standard marketing pages — let monumental display typography (`clamp(3.2rem, 6.5vw, 6.2rem)`) and edge-to-edge photography carry the emotional weight.
  - **No SaaS Pricing Calculators:** Replace sprawling multi-box estimator forms with a **whisper-quiet floating booking/inquiry bar** or sleek slide-over drawer.
  - **Mix Aspect Ratios & Never Duplicate Photos:** Pair tall `3:4` portraits with wide `16:9` landscapes; use **1 unique photograph per visible card** (or a single-frame interactive room/project switcher — never repeat the same photo twice!).
  - **Cap Italic Display Spans:** At most **1–2** headings with inline italic emphasis per page (Hero + 1 anchor section), never every H2.
- **Signature Choreography:** Pick **1** bold, silky scroll/hover centerpiece (`image-expand-scroll`, `sticky-overlap-reveal`, `hover-wave-gallery`, or `horizontal-showcase-band`) + smooth image parallax/unmasking, always honoring `prefers-reduced-motion: reduce`.

---

## 3. `local-commerce` (`mode: persuade` · `proof: photo-led` · `motion: subtle`)
*Best for: Clinics, physiotherapy, dental studios, cafes, bakeries, restaurants, workshops, salons, boutique e-commerce.*

- **Symbolic Human Warmth (`Level 5–7 Psychology`):** Open with warm human care or tactile craft in natural light — never sterile empty rooms or harsh-flash stock cutouts. Pair organic soft radii (`14–22px`) and approachable palettes with crisp line icons.
- **Complete Business Scaffolds (Zero Fake Hype):** Include transparent offer/menu/service pricing, hours, street address, team/maker credibility, practical FAQ, and low-friction booking/ordering (zero invented `4.9/5` reviews; zero visible *"Local demo"* banners).
- **L.I.F.T. Rhythm:** Alternate at least 3 distinct band structures with intentional tonal surface shifts (never stack 3+ flat 1px hairline text lists).

---

## 4. `product-saas` (`mode: persuade` · `proof: artifact-led` · `motion: kinetic`)
*Best for: B2B SaaS, developer tools, AI apps, APIs, fintech platforms, workflow software.*

- **Live Artifact First:** Put a clickable, realistic interactive product preview, workflow stepper, or terminal/API explorer right in or immediately below the fold — **zero** forced stock office photography or glowing 3D neural-net clichés.
- **Sharp Precision:** Architectural geometry (`4–8px` radii), crisp sans + monospace pairing, honest mechanics/architecture diagram, clear plans/tiers, and kinetic `<150ms` tactile state feedback.

---

## 5. Proven High-Craft Component Patterns (Field-Verified)

Reach for these structural upgrades when elevating beyond basic sections:

- **Full-Bleed Sticky Curtain Hero (`100svh`):** Fixed transparent header transitioning to solid brand dark (`.is-solid`, zero `backdrop-filter`) over a `position: sticky` edge-to-edge photographic hero, while the rounded content sheet (`position: relative; z-index: 5`) glides smoothly upward over it on scroll.
- **Interactive Expanding Photo Blades (3–4 Core Services):** Full-width side-by-side photographic panels (`flex-grow` spring expand/collapse on click or debounced hover) instead of stacked alternating rows or generic 3-icon-cards. Keep top micro-tags concise so collapsed blades never truncate with `...`, and show an active checkmark/indicator instead of a misleading `×` close icon.
- **1-Tap Visual Workbenches Over `<select>` Dropdowns:** Replace stacked HTML dropdowns with tactile icon mode tiles + tappable pill chips + a live dynamic 3-stage timeline/checklist that updates immediately on click.
- **Palette-Graded Embedded Street Maps:** For multi-office/location cards, embed compact street maps directly inside each location card using zero-API-key Esri Dark/Light Gray Canvas tiles color-graded via CSS (`sepia` + `hue-rotate` + `saturate` on `.leaflet-tile-pane` only) so maps blend natively into the site's palette, paired with custom `44×44px` brand pins and direct Google Maps directions links.
- **Editorial Blog + Sticky Filter Dock + Single-Article Reader:** Never dump 5+ long-form articles into a 10,000px scrolling wall. Pair a sticky category/search filter bar (`position: sticky` below fixed header) and featured photo blog feed (**1 unique photo per post**, zero duplicates) with a `#hash`-routed dedicated full-article reader (`← Back to all guides`).
- **Expandable Mega-Menus & Clean Footers:** Stack multi-panel mega-menus in `display: grid; grid-area: 1 / 1` with explicit `hidden` toggling so panels always anchor directly below the fixed header; omit oversized faint giant footer watermarks in favor of crisp, well-proportioned link columns.
