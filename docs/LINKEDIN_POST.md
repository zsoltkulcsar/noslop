# LinkedIn Launch Post (`noslop` v3.0)

I am not a designer. For months, every website I generated with popular AI design skills looked like the same purple SaaS template, or the exact same cream-and-terracotta "editorial" clone.

When I checked daily.dev/slop-bench, the data explained why:
- Google's bespoke DESIGN.md spec scored 4.80 (48% less slop than a bare model)
- Using no skill at all scored 9.30
- Several hyped design skills scored 9.60 to 12.40 (worse than no skill, at up to 3.5x the token cost)

Giant 1,000-line prompt rulebooks and borrowed brand styles make LLMs collapse harder into default templates.

So I built **noslop v3.0**, an open-source AI Design Director skillset and Playwright CLI built for non-designers, and brute-tested it before publishing.

Here is what changed once we stopped guessing and started measuring:

1. **Pre-code token linting (`noslop lint DESIGN.md`)**
Instead of fixing ugly colors after generating 800 lines of HTML, `noslop` checks YAML design tokens first: real WCAG 2.1 contrast math, blocked Wave-1 templated fonts, and warnings for Wave-2 warm-cream/rust clichés.

2. **Real business investigation before layout (`CATEGORY.md`)**
Instead of forcing stock photos everywhere (or nowhere), the skill routes each business into `photo-led`, `artifact-led`, or `editorial-led`. On a held-out blind test judged by Claude Opus 5.5, a vineyard hotel got 100% atmospheric photography while a PostgreSQL tool got 0% forced photos and 0.88/1.00 visual distance between them.

3. **A real-world stress test on a live logistics site**
Auditing `gallaghertransport.com` surfaced 13 Gate 1 errors (5 broken images, 16 tiny touch targets, 2 serious WCAG axe violations, wrapping 296px header). Our v3.0 redesign kept their real emerald brand palette, rebuilt the page around a plain-English Origin-to-Door buyer flow, and dropped errors from 13 to 0 with 0/100 Design Slop Cop.

4. **Honest 12-build cross-vendor brute-test (built on Codex, blind-judged by Gemini Vision)**
We ran 4 setups (`no-skill`, `google-design-md`, `unslop-ui`, `noslop`) across 3 briefs:
- `unslop-ui`: 1574 Elo (7W-1L), won software briefs with bespoke isometric schematics
- `noslop`: 1502 Elo (4W-4L), undefeated 2-0 on the unseen local-service brief (the only setup to pass Gate 1) and 2-1 on the SaaS landing page
- `google-design-md`: 1474 Elo (2W-4L)
- `no-skill`: 1450 Elo (2W-6L)

And the 0-3 loss on the dashboard brief taught us the best lesson of all: the agent had left unreplaced JSON placeholders, rendering a blank table shell. That single failure became v3.0's Gate 1 Empty Data-Shell Detector and inline data fallback rule, now verified with 22 automated tests.

The whole skill is 30 lines of Markdown paired with deterministic TypeScript tooling (`init`, `genome`, `lint`, `media`, `audit`, `judge`, `compare`).

If you build UI with Claude Code, Codex, Cursor, or Antigravity and want your sites to stop looking like every other AI demo, check out the repo and case study in the comments.

What is the biggest "instant AI slop" tell you notice on websites right now?
