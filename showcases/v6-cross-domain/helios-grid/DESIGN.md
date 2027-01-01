# Design Contract — Helios Grid

Archetype: `workspace-dashboard` | Mode: `operate` | Proof Class: `data-viz-led` | Motion: `minimal`

```yaml
archetype: "workspace-dashboard"
mode: "operate"
proof: "data-viz-led"
colors:
  heroBg: "#09090B"
  heroInk: "#FAFAFA"
  bodyBg: "#09090B"
  surface: "#18181B"
  ink: "#FAFAFA"
  accent: "#38BDF8"
  accentInk: "#09090B"
  deriveFromHeroPhoto: false
fonts:
  display: "Cabinet Grotesk"
  body: "Satoshi"
  mono: "JetBrains Mono"
shape: "architectural-crisp"
motion:
  intensity: "minimal"
  grammar: "kinetic-precision"
  choreography: "interactive-domain-widget"
```

- **Surface & Color Semantics:** `#09090B` canvas, `#18181B` elevated telemetry cards (`#27272A` borders), `#FAFAFA` primary ink, `#A1A1AA` muted labels. `#38BDF8` cyan exclusively for active filters, focus rings, and primary dispatch action. Telemetry statuses strictly use icon + text + semantic hue (`#10B981` Optimal, `#F59E0B` Watch, `#F43F5E` Alert).
- **Layout:** Compact `54px` utility command bar (Region + Timeframe controls + Dispatch/Export), 4 `tabular-nums` KPI cards with sparklines, 2 interactive inline SVG charts (Multi-Series Generation vs. Demand + Substation Load & BESS Headroom), and filterable Substation/Incident table opening a slide-over Dispatch Drawer.
- **Motion & A11y:** `<120ms` `cubic-bezier(0.16, 1, 0.3, 1)` GPU-only transitions (`transform`, `opacity`), zero `transition: all`, full `prefers-reduced-motion: reduce`, WCAG 2.1 AA contrast & keyboard navigation, `>= 44px` mobile touch targets at `390px`.
