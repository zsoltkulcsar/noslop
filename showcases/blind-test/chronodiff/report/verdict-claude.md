# ChronoDiff visual critique: REVISE

| Dim | Score | Evidence |
|---|---|---|
| **H — Client-Ready** | **3** | The product demo is strong: the red-highlighted risky line 3, the `ACCESS EXCLUSIVE` card and the hatched "Blocked" timeline. But the hero has no install or GitHub call to action, the Pull request annotation card has dead space, and the illustration is generic, so it isn't ready to hand over. |
| **D1 — Hierarchy** | **3** | The headline reads first. After that, the loudest thing on the page is the lime "Copy SQL" button inside the demo (≈y 605), and the only nav button is "Export report". So the main goal for an open-source CLI (install it or star it) has no visual anchor in the first 3 seconds. |
| **D2 — Layout & Spacing** | **3** | The 1180px container and the two-column demo grid are solid. Below them it slips: <br>• The right card has about 130px of empty space under the "Flags" line. <br>• The two lower cards' header dividers don't line up (≈958 vs ≈943), because the left header holds the toggle. <br>• The gap between the demo and the lower cards (~28px) is much tighter than the spacing above. <br>• On mobile, the illustration takes about 280px of the fold before the demo starts. |
| **D3 — Typography** | **3** | The mono code text is crisp and easy to read. The heavy display headline is tracked so tight that letters nearly touch ("analyzer"), especially on mobile where it runs edge to edge. The large bold mono `ACCESS EXCLUSIVE` adds a third type voice that competes with the sans headings. |
| **D4 — Color & Contrast** | **4** | The near-black, lime and salmon-red palette is cohesive, and the colors carry meaning (safe, blocked, high risk). Syntax colors are well judged. The small grey mono labels ("Lock acquired", footer text) are a bit low in contrast. |
| **D5 — Brief Fit & Distinctiveness** | **4** | Passes the logo-swap test. Without the text, the SQL diff with a flagged line, the lock-timeline bars and the PR annotation clearly say "Postgres migration risk tooling", with a precise, cautionary mood. The isometric database-and-lock illustration is the one stock-feeling element. |
| **D6 — Finish** | **3** | The demo details are polished: the warning glyph on line 3, the hatched bars and the risk pills. But the button styles are inconsistent (filled "Copy SQL", ghost "Copy config", segmented toggle). The warning glyph disappears on mobile. The mobile nav icons (`>_`, book) have no labels. The cards have unbalanced heights. |

## Verdict: **REVISE**

**Top 3 fixes, highest impact first:**

1. **Give the hero a clear primary action.**
   - Add an install chip that copies on click (e.g. `npx chronodiff check` or `uses: chronodiff/action@v1`) and a "View on GitHub ★" button under the subhead.
   - Replace "Export report" in the nav with GitHub / Docs.
   - Make the demo's "Copy SQL" a secondary style so it stops pulling focus away from the hero.

2. **Fix the rhythm and balance below the demo.**
   - Let the two lower cards size to their content, or fill the PR annotation card with a second finding or status-check row so there's no dead space.
   - Line up the two header dividers.
   - Widen the gap between sections to roughly 64–80px.
   - On mobile, shrink or drop the illustration so the Migration SQL panel lands in the first screen.

3. **Tighten the typography and small details.**
   - Loosen the headline tracking by about 1–2% (and more at mobile sizes).
   - Set `ACCESS EXCLUSIVE` in the heading sans, or a lighter mono, so there are only two type voices.
   - Make all buttons follow one style system.
   - Keep the line-3 warning glyph on mobile and add labels to the mobile nav icons.
   - Raise the contrast of the small grey labels.
