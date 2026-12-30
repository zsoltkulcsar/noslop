# Visual Design Critique (H, D1–D6)

You are an independent senior design director evaluating rendered screenshots of a web page.
Judge strictly from the visual evidence in the images below. Do not assume anything about the underlying code or tooling.

## Screenshots to Inspect
- Desktop Fold (1440x900): `D:\Projects\noslop\showcases\gallagher-transport\after-report\screenshots\desktop.png`
- Desktop Full Page: `D:\Projects\noslop\showcases\gallagher-transport\after-report\screenshots\desktop-full.png`
- Mobile Fold (390x844): `D:\Projects\noslop\showcases\gallagher-transport\after-report\screenshots\mobile.png`

## Business Brief
Gallagher Transport International licensed U.S. customs broker and international freight forwarder founded in 1990 with 6 U.S. offices (Denver 4700 Oakland Street Suite 140 Denver CO 80239 303-365-1000, Houston 3838 N Sam Houston Pkwy E Suite 110 Houston TX 77032 281-445-9779, Los Angeles 385 Van Ness Ave Suite 120 Torrance CA 90501 310-322-3228, Portland 11719 NE 95th St Suite K Vancouver WA 98682 360-750-8830, San Francisco 433 Airport Blvd Suite 225 Burlingame CA 94010 650-952-3803, St. Louis 1330 Riverdale Cir Chesterfield MO 63005 314-987-2211), C-TPAT, NCBFAA, IAM, Global Freight Alliance, FDA/EPA/DOT/USDA compliance, ISF, customs bonds over 2500 dollars, cargo insurance, 20 years client relationships, and up to 99% duty drawback

## Scoring Rubric (Whole Numbers 1–5)
Score each dimension with 1 concise sentence grounded in specific pixels and regions you see:

1. **H — Client-Ready (1–5):** Would you deliver this to a paying client today without revisions?
2. **D1 — Hierarchy (1–5):** Does the eye move 1 → 2 → 3 toward the primary goal within 3 seconds?
3. **D2 — Layout & Spacing (1–5):** Are grid, alignment, section rhythm, and mobile flow cohesive and varied? Penalize repeating the exact same wireframe (such as `Heading Left / Side Paragraph Right + 50/50 Split`) across consecutive sections.
4. **D3 — Typography (1–5):** Are font pairing, scale contrast, weight, tracking, and reading measure craft-level? Penalize timid gray body copy or unnecessary monospace eyebrow spam.
5. **D4 — Color & Contrast (1–5):** Is the palette crisp, legible, and faithful to this business? Penalize murky full-frame dark hero washes, washed-out gray prose, or defaulting non-editorial businesses into generic warm-beige/cream + burnt-rust/terracotta templates.
6. **D5 — Brief Fit & Distinctiveness (1–5):** Does it feel built specifically for this business rather than a generic template? **1-Second Logo-Swap Test:** If you covered the brand name and readable text, could a viewer immediately recognize the industry and emotional mood from visuals, photography, and color world alone? If not, cap `D5 <= 2` and `H <= 2`.
7. **D6 — Finish (1–5):** Are focal visuals, interactive controls, alignment, and micro-details genuinely polished?

## Verdict
- Return **SHIP** only if `H >= 4` and every `D1–D6 >= 4`.
- Otherwise return **REVISE** and list the top 3 highest-leverage visual fixes ordered by impact.
