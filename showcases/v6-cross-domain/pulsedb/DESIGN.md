# DESIGN.md — PulseDB

```yaml
archetype: "product-saas"
mode: "persuade"
proof: "artifact-led"
colors: { heroBg: "#FFFFFF", heroInk: "#0A1628", bodyBg: "#FFFFFF", surface: "#F4F7FA", ink: "#0B1320", accent: "#006838" }
fonts: { display: "Outfit", body: "Manrope", mono: "JetBrains Mono" }
shape: "architectural-crisp"
motion: { intensity: "kinetic", grammar: "kinetic-precision", choreography: "interactive-domain-widget" }
```

## Visual & Semantic System
- **Palette:** `#FFFFFF` canvas, `#0A1628` navy ink, `#F4F7FA` slate surface, `#006838` emerald accent, `#D8E1EC` structural hairlines, `#B42318` lock-danger, `#B54708` lock-warning.
- **Typography:** `Outfit` (display 500–700), `Manrope` (body 400–600), `JetBrains Mono` (SQL/telemetry 400–500, `tabular-nums`). Architectural `6px` radii; zero italic heading spam.
- **Motion:** GPU-composited (`transform`, `opacity`), `<140ms`, `cubic-bezier(0.16, 1, 0.3, 1)`, `prefers-reduced-motion: reduce` safe.

## Section Rhythm (L.I.F.T.)
1. **Header (`60px`):** PulseDB mark + 4 nav anchors + 1 primary CTA (`Run Lock Check`).
2. **Split Hero (`#FFFFFF`):** Left engineering proposition + primary CTA + Postgres 13–17 strip; Right **Interactive SQL Migration Safety Simulator** (3 real migrations, lock-risk analyzer, execution/lock-queue plan, zero-downtime diff).
3. **Shadow Pipeline (`#F4F7FA`):** Custom interactive SVG 4-stage pipeline (`Shadow Table → Dual-Write Trigger → Backfill Throttle → Atomic Cutover`) with clickable stage inspection.
4. **Lock Verification & CI Guardrails (`#FFFFFF`):** Real Postgres lock-mode matrix + `pulsedb check` CLI integration.
5. **Plans & Technical FAQ (`#F4F7FA` + `#FFFFFF`):** Editable Indie/Team/Enterprise tiers, Postgres 13–17 compatibility, accordion FAQ, compact `#0A1628` footer.

## Craft Guardrails
- Zero stock photos, zero glowing 3D blobs, zero fake testimonials/counts, zero `"Local demo"` UI banners.
- WCAG 2.1 AA contrast (`>= 4.5:1`), never color-only status, visible `:focus-visible`, `>= 44px` mobile touch targets.
