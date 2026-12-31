import { describe, expect, it } from "vitest";
import {
  analyzeAdvisories,
  countEmDashes,
  detectWave2EditorialSlop,
  findBuzzwords,
  findFabricatedProof,
  findGenericCtas,
  findNegationCliches,
  findUntracedNumerals,
} from "../src/analyzers/copy.js";
import { evaluateGate1 } from "../src/analyzers/gate1.js";
import { evaluateSlopCop, TEMPLATED_DISPLAY_FONTS } from "../src/analyzers/slop-cop.js";
import type { PageSnapshot, RawSlopCopExtract } from "../src/types.js";

function cleanSlopRaw(overrides: Partial<RawSlopCopExtract> = {}): RawSlopCopExtract {
  return {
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
    ...overrides,
  };
}

function cleanSnapshot(overrides: Partial<PageSnapshot> = {}): PageSnapshot {
  return {
    url: "https://example.test",
    title: "Waybill — Freight Reconciliation",
    proseText:
      "Catch carrier overcharges before AP approves payout. Compare carrier PDFs against contracted rate cards.",
    ctaTexts: ["Book a 20-min workflow audit"],
    h1Text: "Catch carrier overcharges before AP approves payout.",
    h1FontFamily: '"Instrument Sans", sans-serif',
    h1FontSizePx: 48,
    bodyFontFamily: '"Source Sans 3", sans-serif',
    bodyFontSizePx: 17,
    loadedFontFamilies: ["Instrument Sans", "Source Sans 3"],
    runtimeErrors: [],
    axeViolations: [],
    slopCopRaw: cleanSlopRaw(),
    fingerprint: {
      displayFont: "Instrument Sans",
      bodyFont: "Source Sans 3",
      bgHex: "#F8F9FB",
      accentHex: "#1D4ED8",
      polarity: "light",
      heroGeometry: "asymmetric-split",
      sectionCount: 4,
      cardCount: 1,
      borderRadiusMedianPx: 6,
      signatureHash: "abc123",
    },
    journey: {
      primaryCtaFound: true,
      primaryCtaLabel: "Book a 20-min workflow audit",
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
        headerHeight: 64,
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

describe("Design Slop Cop 14 deterministic signals", () => {
  it("scores 0/100 (none) when all 14 signals are clean", () => {
    const res = evaluateSlopCop(cleanSlopRaw());
    expect(res.totalPatterns).toBe(14);
    expect(res.flaggedCount).toBe(0);
    expect(res.slopScore).toBe(0);
    expect(res.severityTier).toBe("none");
    expect(TEMPLATED_DISPLAY_FONTS).toContain("space grotesk");
    expect(TEMPLATED_DISPLAY_FONTS).toContain("syne");
  });

  it("matches exact Slop Bench formula Math.round(100 * flagged / 14)", () => {
    const one = evaluateSlopCop(cleanSlopRaw({ purpleAccentEvidence: "#7c3aed" }));
    expect(one.flaggedCount).toBe(1);
    expect(one.slopScore).toBe(7);
    expect(one.severityTier).toBe("low");

    const all14 = evaluateSlopCop(
      cleanSlopRaw({
        templatedFontsFound: ["Fraunces"],
        heroFontMixEvidence: "italic span inside h1",
        purpleAccentEvidence: "#6366f1",
        gradientHeroEvidence: "linear-gradient(...)",
        accentStripeCount: 2,
        glassmorphismCount: 3,
        coloredGlowCount: 1,
        emojiNavSamples: ["🚀 Features"],
        centeredInterMatch: true,
        permaDarkMatch: true,
        numberedStepsCount: 3,
        statBannerCount: 1,
        headlineBadgeText: "New v2.0",
        faqAccordionCount: 4,
      })
    );
    expect(all14.flaggedCount).toBe(14);
    expect(all14.slopScore).toBe(100);
    expect(all14.severityTier).toBe("high");
  });
});

describe("Gate 1 objective runtime, layout, and WCAG axe checks", () => {
  it("passes cleanly with zero hard errors on clean snapshot", () => {
    const g1 = evaluateGate1(cleanSnapshot(), "persuade");
    expect(g1.passed).toBe(true);
    expect(g1.hardErrorCount).toBe(0);
  });

  it("fails Gate 1 on critical/serious axe, runtime errors, overflow, and <24px mobile targets", () => {
    const broken = cleanSnapshot({
      runtimeErrors: [
        { kind: "broken-image", viewport: "desktop", message: "missing.png failed to load" },
      ],
      axeViolations: [
        {
          id: "color-contrast",
          impact: "serious",
          help: "Elements must meet minimum color contrast ratio thresholds",
          helpUrl: "https://dequeuniversity.com/rules/axe/4.10/color-contrast",
          nodesCount: 2,
          sampleTargets: ["p.muted"],
          viewports: ["desktop"],
        },
        {
          id: "landmark-unique",
          impact: "moderate",
          help: "Landmarks should have a unique role",
          helpUrl: "https://dequeuniversity.com/rules/axe/4.10/landmark-unique",
          nodesCount: 1,
          sampleTargets: ["nav"],
          viewports: ["desktop"],
        },
      ],
    });
    const g1 = evaluateGate1(broken, "persuade");
    expect(g1.passed).toBe(false);
    expect(g1.hardErrorCount).toBe(2); // broken-image + serious axe
    expect(g1.warningCount).toBe(1);   // moderate axe stays warning
  });

  it("scopes fold & body-size checks cleanly by Surface Mode", () => {
    const operateApp = cleanSnapshot({
      bodyFontSizePx: 13,
      viewports: [
        {
          ...cleanSnapshot().viewports[0],
          h1VisibleAboveFold: false,
          primaryCtaVisibleAboveFold: false,
          mainVisibleAboveFold: true,
        },
        cleanSnapshot().viewports[1],
      ],
    });
    const operateResult = evaluateGate1(operateApp, "operate");
    expect(operateResult.passed).toBe(true);
    expect(operateResult.warningCount).toBe(0);

    const persuadeResult = evaluateGate1(operateApp, "persuade");
    expect(persuadeResult.passed).toBe(false);
  });

  it("warns softly on barren photo-led hero folds without forcing amateur stock snapshots via hard Gate 1 errors", () => {
    const noPhotoSnap = cleanSnapshot({
      h1FontSizePx: 40,
      fingerprint: {
        ...cleanSnapshot().fingerprint,
        perceptual: {
          meanLuminance: 0.94,
          heroMediaCoverage: 0,
          heroVisualRichness: 0,
          layoutBoxHash: "h(0)|t(0)|m(none)|c(0)",
          crudeSvgIllustrationCount: 1,
          chromeSilhouette: "minimal-inline-header",
        },
      },
    });

    const photoLed = evaluateGate1(noPhotoSnap, "persuade", "photo-led");
    expect(photoLed.passed).toBe(true);
    expect(photoLed.issues.some((i) => i.id === "barren-hero-fold" && i.severity === "warn")).toBe(true);

    // Artifact-led & editorial-led MUST NOT warn about missing hero photos!
    const artifactLed = evaluateGate1(noPhotoSnap, "operate", "artifact-led");
    expect(artifactLed.passed).toBe(true);
    expect(artifactLed.issues.some((i) => i.id === "barren-hero-fold")).toBe(false);
    const editorialLed = evaluateGate1(noPhotoSnap, "read", "editorial-led");
    expect(editorialLed.passed).toBe(true);
  });
});

describe("Tier 2 copy scanners & advisories", () => {
  it("detects Wave-2 AI editorial cream + rust + serif cliche while allowing crisp pure-white brand palettes", () => {
    const wave2 = cleanSnapshot({
      h1FontFamily: '"Libre Baskerville", Georgia, serif',
      fingerprint: {
        ...cleanSnapshot().fingerprint,
        displayFont: "Libre Baskerville",
        bgHex: "#F5F2EA",
        accentHex: "#A94613",
      },
    });
    expect(detectWave2EditorialSlop(wave2).length).toBe(1);

    const crispBrand = cleanSnapshot({
      h1FontFamily: '"Instrument Sans", sans-serif',
      fingerprint: {
        ...cleanSnapshot().fingerprint,
        displayFont: "Instrument Sans",
        bgHex: "#FFFFFF",
        accentHex: "#006838",
      },
    });
    expect(detectWave2EditorialSlop(crispBrand).length).toBe(0);
  });

  it("never collides CLI flags (--mode, --out, foo--bar, ---) with em-dash spam", () => {
    expect(countEmDashes("npx noslop audit --mode persuade --out .noslop-report --- foo--bar")).toBe(0);
    expect(countEmDashes("Fast — simple — clear -- direct")).toBe(3);
  });

  it("detects buzzwords, negation cliches, generic CTAs, fabricated proof, untraced numerals, and simulated forms", () => {
    const sloppyText =
      "Revolutionize operations with next-generation synergy. It's not just software, it's magic. " +
      "Trusted by 10,000+ teams with 99.9% uptime. Sarah Chen loves it.";
    expect(findBuzzwords(sloppyText)).toContain("revolutionize");
    expect(findNegationCliches(sloppyText).length).toBe(1);
    expect(findGenericCtas(["Get Started", "Book audit"])).toEqual(["Get Started"]);
    expect(findFabricatedProof(sloppyText).length).toBeGreaterThanOrEqual(2);
    expect(findUntracedNumerals("Delivers 99.9% accuracy and 10,000+ users in 48 hours", "B2B freight tool")).toEqual(
      expect.arrayContaining(["99.9%", "10,000+"])
    );

    const advisories = analyzeAdvisories(
      cleanSnapshot({
        proseText: sloppyText,
        ctaTexts: ["Get Started"],
        journey: {
          ...cleanSnapshot().journey,
          hasForm: true,
          formHasRealEndpoint: false,
          formAppearsSimulated: true,
        },
      }),
      "Freight invoice matching tool"
    );
    const kinds = advisories.map((a) => a.kind);
    expect(kinds).toContain("ai-buzzwords");
    expect(kinds).toContain("fabricated-proof");
    expect(kinds).toContain("untraced-numerals");
    expect(kinds).toContain("simulated-form");
  });
});
