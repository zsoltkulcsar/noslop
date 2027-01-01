# Design Craft Playbook (`noslop` v5.0 Reference)

A practical distillation of the visual communication, psychology, layout, motion, and inspiration frameworks built into **`noslop` v5.0**.

---

## 1. The 7 Levels of Design Psychology & Symbolic Interaction
1. **Basic Associations:** Universal color/signal recognition.
2. **Visual Perception:** Gestalt proximity, figure-ground separation, and clear contrast.
3. **Cognitive Load:** Effortless scanning and low mental effort.
4. **Behavioral Action:** Clear, low-friction calls to action.
5. **Subconscious Associations & Symbolic Interaction:** Every photo, shape, texture, and typeface acts as cultural shorthand (warm lived hospitality signals comfort in 0.5 seconds; an empty room signals furniture).
6. **Predictive Processing:** Satisfy viewer expectations for effortless navigation, and subvert them intentionally once or twice (e.g., an expanding focal image or deep tonal band shift) to earn genuine attention.
7. **Metacognition & Self-Persuasion:** Mirror the visitor's desired state so they picture themselves inside the experience.

## 2. Shape Psychology & 5 Layers of Color
- **Organic curves & circles (`16–24px` radii, pill actions):** Warmth, care, hospitality, community, and human safety.
- **Squares & sharp geometry (`2–6px` radii):** Stability, precision, engineering, and institutional structure.
- **5 Layers of Color:** Functional (legibility & contrast), Emotional (atmosphere), Cultural (category cues), Competitive (standing apart from clones), and Strategic (signature recall).

## 3. The L.I.F.T. Layout System & Contrast-vs-Uniformity
- **Leverage Points:** One undeniable primary visual anchor ("Favorite Frame") per viewport.
- **Internal Rhythm:** Alternate section layouts, density, and tonal backgrounds across the scroll.
- **Friction & Flow:** Pair smooth reading paths (Z-pattern hero, F-pattern details) with intentional visual contrast (tonal surface shifts, asymmetric photo+story bands, crisp icons/cards) so the page never collapses into flat 1px hairline monotony.
- **Transferability:** Proportions, touch ergonomics, and focus hold cleanly from `1440px` desktop to `390px` mobile.

## 4. Signature Scroll & Hover Choreography Menu
Use **one** lightweight, `prefers-reduced-motion`-safe centerpiece per landing page:
1. **`image-expand-scroll`** — Feature photograph smoothly expands from a framed inset as it enters viewport focus.
2. **`sticky-overlap-reveal`** — Sticky anchor band smoothly unmasks the next contrasting band on scroll.
3. **`hover-wave-gallery`** — Multi-panel gallery where the hovered room/offer smoothly expands while siblings soften.
4. **`horizontal-showcase-band`** — Smooth horizontal track breaking vertical scroll monotony (with touch swipe + keyboard support).
5. **`interactive-domain-widget`** — One practical live tool (e.g., stay date/room matcher, service estimator, or interactive map/filter).

## 5. Complete Business Scaffolds vs. Banned Fake Hype
- **NEVER fabricate hype:** Zero invented `4.9/5` star ratings, fake testimonials, made-up press logos, or invented user/guest counts.
- **ALWAYS ship a complete business experience:** Include realistic, editable operational details customers need to book or buy (rates/tiers, hours, address, amenities, FAQ, booking UX) and list editable placeholder values cleanly in the developer handoff summary — never print `"Local demo — nothing is sent"` inside the visible UI.

## 6. Curated Inspiration (`npx noslop inspire`)
Run `npx noslop inspire` to browse curated non-template galleries across motion (`Godly`, `Awwwards`, `Hover States`, `Codrops`), landing pages (`Minimal Gallery`, `Site of Sites`, `Land-book`, `Maxi Best Of`), sections (`Unsection`, `Landing Folio`), commerce (`Commerce Cream`), typography (`Fonts In Use`, `Fontshare`, `Fontbrief`), and mood boards (`Cosmos`, `Savee`).
