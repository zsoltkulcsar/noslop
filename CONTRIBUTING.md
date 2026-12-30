# Contributing to `noslop`

Contributions are welcome, especially sharper deterministic analyzers, cross-vendor benchmark briefs, and verified Before/After showcase pairs.

## Principles for Contributions

1. **Keep `skills/noslop/SKILL.md` lean (`<= 65` lines).** Do not add prose rules unless they solve a real failure mode that cannot be checked deterministically. Conditional procedures belong in `skills/noslop/modules/`.
2. **Every analyzer rule needs a unit test.** Add test cases in `tests/` (`analyzers.test.ts`, `lint.test.ts`, `skillset.test.ts`, `init.test.ts`, `judge.test.ts`) covering both true positives and false-positive resistance.
3. **Commercial-safe typography only.** Any sampled Visual World in `src/genome/sampler.ts` must specify open-licensed fonts (e.g., SIL OFL) and avoid Wave-1 and Wave-2 AI slop clichés.
4. **No fabricated proof in showcases.** Any showcase page in `showcases/` must pass `noslop lint DESIGN.md` and `noslop audit` cleanly without invented stats, ratings, or testimonials.

## Local Workflow

```bash
npm install
npx playwright install chromium
npm run typecheck
npm run build
npm test
```
