import { describe, expect, it } from "vitest";
import { analyzeAdvisories, detectWave2EditorialSlop } from "../src/analyzers/copy.js";
import { lintDesignMarkdown } from "../src/analyzers/design-lint.js";
import { evaluateGate1 } from "../src/analyzers/gate1.js";
import { buildBlindedVisualJudgePrompt } from "../src/commands/judge.js";
import { listPopularStyles, sampleGenomes } from "../src/genome/sampler.js";
import { fetchMediaAssets } from "../src/media/pipeline.js";
import type { PageSnapshot } from "../src/types.js";

function makeSnapshot(overrides: Partial<PageSnapshot> = {}): PageSnapshot {
  return {
    url: "https://example.test",
    title: "Linden Physiotherapy",
    proseText: "Calm one-on-one physiotherapy and movement recovery.",
    ctaTexts: ["Book an Assessment"],
    h1Text: "Move without pain again.",
    h1FontFamily: '"Fraunces", serif',
    h1FontSizePx: 54,
    bodyFontFamily: '"DM Sans", sans-serif',
    bodyFontSizePx: 16,
    loadedFontFamilies: ["Fraunces", "DM Sans"],
    runtimeErrors: [],
    axeViolations: [],
    slopCopRaw: {
      templatedFontsFound: [],
      accentStripeCount: 0,
      glassmorphismCount: 0,
      coloredGlowCount: 0,
      emojiNavSamples: [],
      centeredInterMatch: false,
      permaDarkMatch: false,
      numberedStepsCount: 0,
      statBannerCount: 0,
      faqAccordionCount: 0,
      dottedWireframeCount: 0,
      eyebrowLabelCount: 0,
    },
    fingerprint: {
      displayFont: "Fraunces",
      bodyFont: "DM Sans",
      bgHex: "#F6F1E7",
      accentHex: "#B8542A",
      polarity: "light",
      heroGeometry: "asymmetric-split",
      sectionCount: 5,
      cardCount: 3,
      borderRadiusMedianPx: 10,
      perceptual: {
        meanLuminance: 0.92,
        heroMediaCoverage: 0,
        heroVisualRichness: 0.35,
        layoutBoxHash: "h(0:0:12:1)|t(1:2:5:2)|m(7:2:5:4)|c(1:5:2:1)",
        crudeSvgIllustrationCount: 0,
        chromeSilhouette: "minimal-inline-header",
        aboveFoldWordCount: 45,
        foldVisualUnits: 2,
        foldDistinctImageFrames: 1,
        nestedBoxSoupSections: 0,
        overBoxedSections: 0,
        crampedPaddingSections: 0,
        interactiveWithTransitionRatio: 0.85,
        cssKeyframeCount: 2,
        photoQualityIssues: [],
      },
      signatureHash: "v4-test-hash",
    },
    journey: {
      primaryCtaFound: true,
      primaryCtaLabel: "Book an Assessment",
      clicksToPrimaryAction: 1,
      interactiveControlsTested: 1,
      domChangedOnInteraction: true,
      hasForm: false,
      formHasRealEndpoint: false,
      formAppearsSimulated: false,
    },
    viewports: [
      {
        name: "desktop",
        width: 1440,
        height: 900,
        scrollWidth: 1440,
        clientWidth: 1440,
        hasHorizontalOverflow: false,
        headerWrapped: false,
        headerHeight: 68,
        h1VisibleAboveFold: true,
        primaryCtaVisibleAboveFold: true,
        mainVisibleAboveFold: true,
        heroAnchorVisibleAboveFold: true,
        smallTouchTargets: 0,
        tinyTouchTargets: 0,
        smallTouchTargetSamples: [],
        stuckHiddenElements: 0,
      },
      {
        name: "mobile",
        width: 390,
        height: 844,
        scrollWidth: 390,
        clientWidth: 390,
        hasHorizontalOverflow: false,
        headerWrapped: false,
        headerHeight: 60,
        h1VisibleAboveFold: true,
        primaryCtaVisibleAboveFold: true,
        mainVisibleAboveFold: true,
        heroAnchorVisibleAboveFold: true,
        smallTouchTargets: 0,
        tinyTouchTargets: 0,
        smallTouchTargetSamples: [],
        stuckHiddenElements: 0,
      },
    ],
    ...overrides,
  };
}

describe("noslop v4.0 — Emotional Congruence, Popular Styles, Plywood Veto & Anti-Stuffing", () => {
  it("supports all 8 Popular Style presets and brief-aware warm emotional affinity", () => {
    const styles = listPopularStyles();
    expect(styles.length).toBe(8);
    expect(styles.map((s) => s.id)).toEqual(
      expect.arrayContaining([
        "human-care",
        "warm-craft",
        "sunlit-editorial",
        "modern-enterprise",
        "swiss-grid",
        "split-cinema",
        "dark-atelier",
        "bold-zine",
      ])
    );

    const explicit = sampleGenomes({
      brief: "Neighborhood physiotherapy clinic",
      style: "sunlit-editorial",
      count: 3,
    });
    expect(explicit[0].styleId).toBe("sunlit-editorial");

    const autoWarm = sampleGenomes({
      brief: "Neighborhood physiotherapy and sports movement recovery clinic",
      mode: "persuade",
      proofClass: "photo-led",
      count: 3,
    });
    expect(["human-care", "warm-craft", "sunlit-editorial", "split-cinema"]).toContain(autoWarm[0].styleId);
  });

  it("context-gates Wave-2 warm cream+rust: allows it on clinics/cafes, flags it on B2B SaaS", () => {
    const warmClinic = makeSnapshot();
    expect(detectWave2EditorialSlop(warmClinic, "Neighborhood physiotherapy clinic")).toHaveLength(0);

    const techSaas = makeSnapshot({ title: "CloudScale API", h1Text: "Kubernetes telemetry" });
    expect(detectWave2EditorialSlop(techSaas, "B2B SaaS Kubernetes analytics platform")).toHaveLength(1);

    const warmMd = `---
surfaceMode: persuade
bodyBg: "#F6F1E7"
ink: "#1E1815"
accent: "#A84422"
display: "Fraunces"
body: "DM Sans"
---
# Neighborhood espresso & bike craft`;
    expect(lintDesignMarkdown(warmMd).issues.map((i) => i.id)).not.toContain("wave2-editorial-palette");

    const saasMd = `---
surfaceMode: operate
bodyBg: "#F6F1E7"
ink: "#1E1815"
accent: "#A84422"
display: "Fraunces"
body: "DM Sans"
---
# B2B SaaS analytics dashboard`;
    expect(lintDesignMarkdown(saasMd).issues.map((i) => i.id)).toContain("wave2-editorial-palette");
  });

  it("Plywood Veto: refuses silent Wikimedia dump without API key or --allow-commons, and Gate 1 never forces ugly photos", async () => {
    const mediaRes = await fetchMediaAssets({
      query: "physiotherapy clinic daylight",
      env: {},
    });
    expect(mediaRes.status).toBe("no-curated-provider");
    expect(mediaRes.assets).toHaveLength(0);

    // Gate 1 passes cleanly when bespoke visual richness >= 0.08 even with 0% stock <img>!
    const gate = evaluateGate1(makeSnapshot(), "persuade", "photo-led");
    expect(gate.passed).toBe(true);
    expect(gate.hardErrorCount).toBe(0);
  });

  it("catches stuffed folds, nested box-soup, cramped padding, lifeless pages, and upscaled/squashed photos", () => {
    const base = makeSnapshot();
    const bad = makeSnapshot({
      fingerprint: {
        ...base.fingerprint,
        perceptual: {
          ...base.fingerprint.perceptual!,
          aboveFoldWordCount: 142,
          foldVisualUnits: 6,
          foldDistinctImageFrames: 3,
          nestedBoxSoupSections: 1,
          crampedPaddingSections: 2,
          interactiveWithTransitionRatio: 0.1,
          cssKeyframeCount: 0,
          photoQualityIssues: ["clinic.jpg low-res hero (640x420)"],
        },
      },
    });
    const kinds = analyzeAdvisories(bad, "Neighborhood physiotherapy clinic", "persuade").map((a) => a.kind);
    expect(kinds).toEqual(
      expect.arrayContaining([
        "fold-overstuffed",
        "nested-box-soup",
        "cramped-section-padding",
        "static-lifeless-page",
        "photo-quality-mismatch",
      ])
    );
  });

  it("includes Cold Human Read, Plywood Veto, Copy Swap Test, and multi-state captures in blinded judge prompt", () => {
    const prompt = buildBlindedVisualJudgePrompt({
      brief: "Neighborhood physiotherapy clinic",
      desktopShot: "/s/desktop.png",
      midScrollShot: "/s/desktop-mid.png",
      hoverShot: "/s/desktop-hover.png",
      squintShot: "/s/squint.png",
    });
    expect(prompt).toContain("Cold Human Read (0–10)");
    expect(prompt).toContain("Plywood Veto");
    expect(prompt).toContain("Copy & Logo-Swap Test");
    expect(prompt).toContain("desktop-mid.png");
    expect(prompt).toContain("desktop-hover.png");
    expect(prompt).not.toMatch(/noslop|audit\.json|Slop Bench/i);
  });
});
