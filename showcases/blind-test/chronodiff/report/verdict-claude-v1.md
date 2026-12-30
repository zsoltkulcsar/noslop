# ChronoDiff: Visual Design Critique

**Verdict: REVISE.** H is 3, and D1, D5 and D6 are below 4.

Note: the full-page screenshot is the same as the desktop fold. The whole page is one ~920px screen with nothing below it.

| Dim | Score | Evidence |
|---|---|---|
| **H: Client-Ready** | **3** | The demo panel is well built, but the page gives no way to install or adopt the tool, so I wouldn't hand it to a client yet. |
| **D1: Hierarchy** | **3** | The eye goes cleanly from the H1 to the lime database illustration to the lime "Copy SQL" button. But that strongest CTA copies demo SQL, and the header's main button is "Export report", which reads like an app control rather than a step toward adoption. |
| **D2: Layout & Spacing** | **4** | The desktop two-column panel is well gridded, and the bottoms of both columns line up. On mobile, though, "lock analyzer" in the H1 runs straight into the illustration (around x 435), and on desktop the illustration's circuit line extends past the 1310px container edge to about 1325px. |
| **D3: Typography** | **4** | The tightly tracked heavy H1 pairs well with the clean monospace code, and the scale contrast is strong. Two flaws: "ACCESS  EXCLUSIVE" shows a visibly doubled word space, and the ~13px gray meta text ("Lock duration", footer) is underweighted. |
| **D4: Color & Contrast** | **4** | The charcoal, lime and coral palette is consistent and has clear meaning: lime marks the safe path, coral hatching marks "Blocked". Code is easy to read. The lime-on-dark look is a common dev-tool convention, though. |
| **D5: Brief Fit & Distinctiveness** | **3** | It passes the logo-swap test: SQL, the database stack and the hatched block timeline clearly signal a database safety tool. The lock-timeline visual is distinctive, but the isometric database-and-padlock art is stock-like. Most importantly, there's no sign of a CLI, a GitHub Action or a pull request, which are the core of the brief. |
| **D6: Finish** | **3** | Desktop details are polished: the tab underline, the "High risk" badge, the line-3 highlight with its warning icon. Against that, the mobile headline collides with the illustration, the illustration overshoots the grid, the double word space is visible, and the footer strip feels like an afterthought. |

## Top 3 fixes, by impact

1. **Give the page an adoption path and connect it to pull requests.** Put an install snippet in the hero (for example `npx chronodiff check` or a `uses: chronodiff/action@v1` YAML block) with a "View on GitHub" or stars button. Replace "Export report" in the header with that GitHub link. Then add sections below the fold, such as a mock PR check comment showing the ACCESS EXCLUSIVE warning, a rules list, and CI setup. Right now the page is a single-screen demo, not a product page.
2. **Fix the mobile hero.** Let the H1 use the full width and move the illustration above or below it, or shrink it into a small accent, so "analyzer" no longer runs into it. Re-check the line breaks at 390px.
3. **Replace the generic illustration and clean up the details.** Swap the isometric database stack for a product-specific visual, such as a migration diff annotated with the lock timeline, and keep it inside the 1310px grid. Fix the double space in "ACCESS EXCLUSIVE" and bring the meta and footer text up to about 14px with better contrast.
