import { describe, expect, it } from "vitest";
import { analyzeAdvisories } from "../src/analyzers/copy.js";
import { contrastRatioHex, lintDesignMarkdown } from "../src/analyzers/design-lint.js";
import { evaluateGate1 } from "../src/analyzers/gate1.js";
import type { PageSnapshot } from "../src/types.js";

describe("noslop v3.0 DESIGN.md pre-code linter", () => {
  it("passes cleanly on a crisp, high-contrast, non-slop DESIGN.md contract", () => {
    const good = `---
bodyBg: "#FFFFFF"
ink: "#0B1320"
accent: "#006838"
accentInk: "#FFFFFF"
display: "Instrument Sans"
body: "DM Sans"
---
# Gallagher Transport — Crisp Enterprise Maritime
Direct customs brokerage and freight forwarding clarity.
`;
    const res = lintDesignMarkdown(good, "DESIGN.md");
    expect(res.passed).toBe(true);
    expect(res.errorCount).toBe(0);
    expect(res.warningCount).toBe(0);
    expect(res.extracted.inkOnBgContrast).toBeGreaterThan(15);
    expect(res.extracted.accentContrast).toBeGreaterThan(6);
  });

  it("fails on low contrast or missing tokens and warns on Wave-1 purple and Wave-2 cream/rust/serif", () => {
    const badContrast = `---
bodyBg: "#FFFFFF"
ink: "#CCCCCC"
accent: "#7C3AED"
accentInk: "#FFFFFF"
display: "Inter"
body: "Inter"
---`;
    const res1 = lintDesignMarkdown(badContrast);
    expect(res1.passed).toBe(false);
    expect(res1.issues.some((i) => i.id === "low-ink-contrast")).toBe(true);
    expect(res1.issues.some((i) => i.id === "templated-font-token")).toBe(true);
    expect(res1.issues.some((i) => i.id === "wave1-purple-accent")).toBe(true);

    const wave2 = `---
surfaceMode: operate
bodyBg: "#F5F2EA"
ink: "#13211F"
accent: "#A94613"
accentInk: "#FFFFFF"
display: "Libre Baskerville"
body: "Public Sans"
---
# B2B SaaS cloud analytics console`;
    const res2 = lintDesignMarkdown(wave2);
    expect(res2.passed).toBe(true);
    expect(res2.issues.some((i) => i.id === "wave2-editorial-palette")).toBe(true);
    expect(contrastRatioHex("#FFFFFF", "#000000")).toBe(21);
  });
});

describe("noslop v3.0 Empty-Shell Gate 1 & Section-Rhythm detector", () => {
  it("fails Gate 1 on empty data shells and warns on 3+ consecutive identical section grids", () => {
    const snap: PageSnapshot = {
      url: "file:///dashboard.html",
      title: "Dashboard",
      proseText: "YASF payments",
      ctaTexts: ["Add item"],
      h1Text: "Payments",
      h1FontFamily: "DM Sans",
      h1FontSizePx: 28,
      bodyFontFamily: "DM Sans",
      bodyFontSizePx: 15,
      loadedFontFamilies: ["DM Sans"],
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
        displayFont: "DM Sans",
        bodyFont: "DM Sans",
        bgHex: "#FFFFFF",
        accentHex: "#006838",
        polarity: "light",
        heroGeometry: "utility-workbench",
        sectionCount: 4,
        cardCount: 0,
        borderRadiusMedianPx: 6,
        perceptual: {
          meanLuminance: 0.96,
          heroMediaCoverage: 0,
          layoutBoxHash: "h(0)|t(0)|m(none)|c(0)",
          crudeSvgIllustrationCount: 0,
          chromeSilhouette: "compact-utility-bar",
          emptyDataShellCount: 2,
          repeatedSectionGridStreak: 3,
        },
        signatureHash: "abc",
      },
      journey: {
        primaryCtaFound: true,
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
    };

    const g1 = evaluateGate1(snap, "operate", "artifact-led");
    expect(g1.passed).toBe(false);
    expect(g1.issues.some((i) => i.id === "empty-data-shell")).toBe(true);

    const advisories = analyzeAdvisories(snap);
    expect(advisories.some((a) => a.kind === "section-rhythm-monotony")).toBe(true);
  });
});
