import { describe, expect, it } from "vitest";
import { analyzeAdvisories } from "../src/analyzers/copy.js";
import { listInspiration } from "../src/commands/inspire.js";
import { buildBlindedVisualJudgePrompt } from "../src/commands/judge.js";
import { formatGenomeTable, listPopularStyles, sampleGenomes } from "../src/genome/sampler.js";
import type { PageSnapshot } from "../src/types.js";

function makeHotelSnapshot(overrides: Partial<PageSnapshot> = {}): PageSnapshot {
  return {
    url: "https://example.test",
    title: "Casa Solis — Coastal Boutique Hotel",
    proseText: "Sunlit suites overlooking the Adriatic. Check-in 15:00.",
    ctaTexts: ["Check Availability"],
    h1Text: "Wake to sea air and slow mornings.",
    h1FontFamily: '"Newsreader", serif',
    h1FontSizePx: 56,
    bodyFontFamily: '"DM Sans", sans-serif',
    bodyFontSizePx: 16,
    loadedFontFamilies: ["Newsreader", "DM Sans"],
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
      displayFont: "Newsreader",
      bodyFont: "DM Sans",
      bgHex: "#FCFBF8",
      accentHex: "#1C6B5A",
      polarity: "light",
      heroGeometry: "full-bleed",
      sectionCount: 6,
      cardCount: 4,
      borderRadiusMedianPx: 16,
      perceptual: {
        meanLuminance: 0.9,
        heroMediaCoverage: 0.55,
        heroVisualRichness: 0.55,
        layoutBoxHash: "h(0:0:12:1)|t(1:2:5:2)|m(0:0:12:9)|c(1:6:2:1)",
        crudeSvgIllustrationCount: 0,
        chromeSilhouette: "transparent-overlay-nav",
        aboveFoldWordCount: 42,
        foldVisualUnits: 2,
        foldDistinctImageFrames: 1,
        nestedBoxSoupSections: 0,
        overBoxedSections: 0,
        crampedPaddingSections: 0,
        interactiveWithTransitionRatio: 0.9,
        cssKeyframeCount: 3,
        photoQualityIssues: [],
        hairlineOnlySectionStreak: 0,
        tonalSurfaceVarietyCount: 3,
      },
      signatureHash: "v5-test-hash",
    },
    journey: {
      primaryCtaFound: true,
      primaryCtaLabel: "Check Availability",
      clicksToPrimaryAction: 1,
      interactiveControlsTested: 2,
      domChangedOnInteraction: true,
      hasForm: true,
      formHasRealEndpoint: false,
      formAppearsSimulated: true,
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

describe("noslop v5.0 — Human-First Design Psychology, Scaffolds, L.I.F.T. Rhythm & Inspire", () => {
  it("exposes human-care preset with shapeLanguage, scrollChoreography, favoriteFrameRule, and domain business scaffolds", () => {
    const styles = listPopularStyles();
    const humanCare = styles.find((s) => s.id === "human-care");
    expect(humanCare).toBeDefined();
    expect(humanCare?.shapeLanguage).toBe("organic-soft");
    expect(humanCare?.scrollChoreography).toBe("image-expand-scroll");

    const genomes = sampleGenomes({
      brief: "Casa Solis, a 22-room coastal boutique hotel with terrace dining and sea-view suites",
      style: "human-care",
      count: 3,
    });
    expect(genomes[0].shapeLanguage).toBe("organic-soft");
    expect(genomes[0].scrollChoreography).toBe("image-expand-scroll");
    expect(genomes[0].favoriteFrameRule).toMatch(/terrace|arrival|atmosphere/i);
    expect(genomes[0].businessScaffolds?.some((s) => /nightly rates|check-in/i.test(s))).toBe(true);

    const formatted = formatGenomeTable(genomes);
    expect(formatted).toContain("favoriteFrame:");
    expect(formatted).toContain("choreography:");
    expect(formatted).toContain("Business Scaffolds");
  });

  it("flags dry 1px hairline-only section monotony and stops pushing 'Local demo' banners into live UI", () => {
    const drySnap = makeHotelSnapshot({
      fingerprint: {
        ...makeHotelSnapshot().fingerprint,
        perceptual: {
          ...makeHotelSnapshot().fingerprint.perceptual!,
          hairlineOnlySectionStreak: 3,
          tonalSurfaceVarietyCount: 1,
        },
      },
    });
    const advisories = analyzeAdvisories(drySnap, "Coastal boutique hotel", "persuade");
    expect(advisories.map((a) => a.kind)).toContain("hairline-text-monotony");

    const sim = advisories.find((a) => a.kind === "simulated-form");
    expect(sim).toBeDefined();
    expect(sim?.fix).toContain("do not clutter the live UI");
  });

  it("provides curated inspiration resources filterable by category", () => {
    const all = listInspiration();
    expect(all.length).toBeGreaterThanOrEqual(20);
    const motion = listInspiration("motion");
    expect(motion.length).toBeGreaterThanOrEqual(4);
    expect(motion.map((r) => r.name)).toContain("Godly");
    expect(() => listInspiration("invalid-cat")).toThrow(/Unknown --category/);
  });

  it("checks Symbolic Warmth, Business Completeness, and Scroll Choreography in blinded judge prompt while staying 100% tool-blind", () => {
    const prompt = buildBlindedVisualJudgePrompt({
      brief: "Coastal boutique hotel with sea-view suites",
      desktopShot: "/s/desktop.png",
      midScrollShot: "/s/desktop-mid.png",
      hoverShot: "/s/desktop-hover.png",
    });
    expect(prompt).toContain("Symbolic Warmth & Shape Psychology");
    expect(prompt).toContain("L.I.F.T. Rhythm");
    expect(prompt).toContain("Signature Scroll/Hover Choreography");
    expect(prompt).not.toMatch(/noslop|audit\.json|Slop Bench/i);
  });
});
