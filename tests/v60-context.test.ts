import { describe, expect, it } from "vitest";
import { analyzeAdvisories } from "../src/analyzers/copy.js";
import { evaluateGate1 } from "../src/analyzers/gate1.js";
import { formatGenomeTable, inferArchetype, sampleGenomes } from "../src/genome/sampler.js";
import type { PageSnapshot } from "../src/types.js";

function makeDashboardSnapshot(overrides: Partial<PageSnapshot> = {}): PageSnapshot {
  return {
    url: "https://example.test",
    title: "Helios Grid — Regional Energy Telemetry",
    proseText: "Live substation load, solar generation curves, and grid dispatch alerts.",
    ctaTexts: ["Export CSV"],
    h1Text: "Regional Grid Telemetry",
    h1FontFamily: '"Cabinet Grotesk", sans-serif',
    h1FontSizePx: 28,
    bodyFontFamily: '"Satoshi", sans-serif',
    bodyFontSizePx: 14,
    loadedFontFamilies: ["Cabinet Grotesk", "Satoshi", "JetBrains Mono"],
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
      displayFont: "Cabinet Grotesk",
      bodyFont: "Satoshi",
      bgHex: "#09090B",
      accentHex: "#22C55E",
      polarity: "dark",
      heroGeometry: "utility-workbench",
      sectionCount: 4,
      cardCount: 6,
      borderRadiusMedianPx: 8,
      perceptual: {
        meanLuminance: 0.08,
        heroMediaCoverage: 0,
        heroVisualRichness: 0.45,
        layoutBoxHash: "h(0:0:12:1)|t(1:1:4:1)|m(none)|c(10:1:2:1)",
        crudeSvgIllustrationCount: 0,
        chromeSilhouette: "compact-utility-bar",
        duplicatePhotoSrcCount: 0,
        italicHeadingCount: 0,
        dataVizElementCount: 2,
        tabularNumsApplied: true,
      },
      signatureHash: "v6-dash-hash",
    },
    journey: {
      primaryCtaFound: true,
      primaryCtaLabel: "Export CSV",
      clicksToPrimaryAction: 1,
      interactiveControlsTested: 2,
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
        headerHeight: 54,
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
        headerHeight: 52,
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

describe("noslop v6.0 — Context-Adaptive Archetypes, Foundry Diversity & Wave-3/Data-Viz Detectors", () => {
  it("routes opposite briefs cleanly across all 4 archetypes, proof classes, and motion intensities", () => {
    expect(inferArchetype("Real-time grid energy analytics dashboard with multi-series charts", "operate")).toBe(
      "workspace-dashboard"
    );
    expect(inferArchetype("24-room coastal luxury boutique hotel perched above a cove", "persuade")).toBe("story-brand");
    expect(inferArchetype("Developer API platform for automated database migrations", "persuade")).toBe("product-saas");
    expect(inferArchetype("Neighborhood physiotherapy clinic and sports recovery", "persuade")).toBe("local-commerce");

    const dash = sampleGenomes({
      brief: "Real-time regional renewable energy grid analytics dashboard with live charts",
      mode: "operate",
      count: 3,
    })[0];
    expect(dash.archetype).toBe("workspace-dashboard");
    expect(dash.proofClass).toBe("data-viz-led");
    expect(dash.motionIntensity).toBe("minimal");
    expect(dash.density).toBe("compact");
    expect(dash.vizStrategy).toMatch(/SVG\/Canvas|tooltips|tabular-nums/i);

    const story = sampleGenomes({
      brief: "24-room coastal boutique hotel perched above a rocky Mediterranean cove",
      mode: "persuade",
      count: 3,
    })[0];
    expect(story.archetype).toBe("story-brand");
    expect(story.motionIntensity).toBe("choreographed");
    expect(formatGenomeTable([dash])).toContain("Archetype: `workspace-dashboard`");
  });

  it("fixes the v5.0 font-hash collision so different --style presets on the same brief get diverse typography", () => {
    const brief = "Hotel Maris, a 24-room coastal boutique hotel perched above a cove";
    const gCinema = sampleGenomes({ brief, style: "split-cinema", count: 1 })[0];
    const gCare = sampleGenomes({ brief, style: "human-care", count: 1 })[0];
    const gCraft = sampleGenomes({ brief, style: "warm-craft", count: 1 })[0];

    const distinctFonts = new Set([
      gCinema.typographySystem.display,
      gCare.typographySystem.display,
      gCraft.typographySystem.display,
    ]);
    expect(distinctFonts.size).toBeGreaterThanOrEqual(2);
  });

  it("flags duplicate-photo-reuse, Wave-3 italic-heading-spam, and missing dashboard data visualizations", () => {
    const snap = makeDashboardSnapshot({
      fingerprint: {
        ...makeDashboardSnapshot().fingerprint,
        perceptual: {
          ...makeDashboardSnapshot().fingerprint.perceptual!,
          duplicatePhotoSrcCount: 1,
          duplicatePhotoSamples: ["suite.jpg (×2)"],
          italicHeadingCount: 5,
          dataVizElementCount: 0,
        },
      },
    });
    const advisories = analyzeAdvisories(
      snap,
      "Regional energy analytics dashboard with live charts",
      "operate",
      "data-viz-led"
    );
    const kinds = advisories.map((a) => a.kind);
    expect(kinds).toEqual(
      expect.arrayContaining(["duplicate-photo-reuse", "italic-heading-spam", "dashboard-viz-missing"])
    );

    // Clean data-viz-led dashboard passes Gate 1 with 0 errors and zero forced-photo warnings!
    const cleanDash = makeDashboardSnapshot();
    const g1 = evaluateGate1(cleanDash, "operate", "data-viz-led");
    expect(g1.passed).toBe(true);
    expect(g1.hardErrorCount).toBe(0);
    expect(g1.issues.some((i) => i.id === "barren-hero-fold")).toBe(false);
  });
});
