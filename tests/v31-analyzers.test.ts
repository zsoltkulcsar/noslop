import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { verifyContractAgainstSnapshot } from "../src/analyzers/contract.js";
import { analyzeAdvisories, findGenericCtas } from "../src/analyzers/copy.js";
import { lintDesignMarkdown } from "../src/analyzers/design-lint.js";
import { evaluateGate1 } from "../src/analyzers/gate1.js";
import { evaluateFullAudit } from "../src/commands/audit.js";
import { buildBlindedVisualJudgePrompt, buildFiveSecondStrangerPrompt } from "../src/commands/judge.js";
import type { PageSnapshot } from "../src/types.js";

function makeCleanSnapshot(overrides: Partial<PageSnapshot> = {}): PageSnapshot {
  return {
    url: "https://example.test",
    title: "Test Page",
    proseText: "Clear plain-English freight clearance for U.S. importers.",
    ctaTexts: ["Check my shipment"],
    h1Text: "Clear U.S. Customs without port delays.",
    h1FontFamily: '"Bricolage Grotesque", sans-serif',
    h1FontSizePx: 52,
    bodyFontFamily: '"DM Sans", sans-serif',
    bodyFontSizePx: 16,
    loadedFontFamilies: ["Bricolage Grotesque", "DM Sans"],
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
      displayFont: "Bricolage Grotesque",
      bodyFont: "DM Sans",
      bgHex: "#FFFFFF",
      accentHex: "#006838",
      polarity: "light",
      heroGeometry: "asymmetric-split",
      sectionCount: 5,
      cardCount: 3,
      borderRadiusMedianPx: 8,
      perceptual: {
        meanLuminance: 0.92,
        heroMediaCoverage: 0.38,
        layoutBoxHash: "h(0:0:12:1)|t(1:2:5:2)|m(7:2:5:4)|c(1:5:2:1)",
        crudeSvgIllustrationCount: 0,
        chromeSilhouette: "minimal-inline-header",
        emptyDataShellCount: 0,
        repeatedSectionGridStreak: 1,
        colorOnlyStatusCount: 0,
        competingPrimaryCtaBands: 0,
        missingFocusVisibleCount: 0,
        hoverOnlyInteractiveCount: 0,
        reducedMotionHiddenCount: 0,
        aboveFoldFormRequiredFields: 2,
        squintScreenshotPath: "/tmp/squint.png",
      },
      signatureHash: "test-hash",
    },
    journey: {
      primaryCtaFound: true,
      primaryCtaLabel: "Check my shipment",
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

describe("v3.1.0 Design Lint — Dark-Mode Elevation & Operate Action/Status Separation", () => {
  it("flags pure #000000 halation and flat dark-mode surface elevation", () => {
    const md = `---
surfaceMode: operate
bodyBg: "#000000"
surface: "#000000"
ink: "#FAFAFA"
accent: "#2563EB"
display: "Bricolage Grotesque"
body: "DM Sans"
---`;
    const res = lintDesignMarkdown(md);
    const ids = res.issues.map((i) => i.id);
    expect(ids).toContain("dark-mode-pure-black");
    expect(ids).toContain("dark-mode-flat-elevation");
  });

  it("passes elevated dark-mode palette with lighter surface step", () => {
    const md = `---
surfaceMode: operate
bodyBg: "#09090B"
surface: "#18181B"
ink: "#FAFAFA"
accent: "#2563EB"
success: "#15803D"
display: "Bricolage Grotesque"
body: "DM Sans"
---`;
    const res = lintDesignMarkdown(md);
    expect(res.passed).toBe(true);
    expect(res.issues.map((i) => i.id)).not.toContain("dark-mode-flat-elevation");
    expect(res.issues.map((i) => i.id)).not.toContain("action-status-color-collision");
  });

  it("flags action-vs-status collision on operate specs while sparing green-brand persuade sites", () => {
    const operateMd = `---
surfaceMode: operate
bodyBg: "#FFFFFF"
ink: "#0B192C"
accent: "#15803D"
success: "#16823F"
display: "Bricolage Grotesque"
body: "DM Sans"
---`;
    const persuadeMd = `---
surfaceMode: persuade
bodyBg: "#FFFFFF"
ink: "#0B192C"
accent: "#006838"
success: "#006838"
display: "Bricolage Grotesque"
body: "DM Sans"
---`;
    expect(lintDesignMarkdown(operateMd).issues.map((i) => i.id)).toContain("action-status-color-collision");
    expect(lintDesignMarkdown(persuadeMd).issues.map((i) => i.id)).not.toContain("action-status-color-collision");
  });
});

describe("v3.1.0 Closed-Loop Spec-to-DOM Contract Verification (a1)", () => {
  const validContract = `---
bodyBg: "#FFFFFF"
ink: "#0B192C"
accent: "#006838"
display: "Bricolage Grotesque"
body: "DM Sans"
---`;

  it("passes when rendered snapshot matches DESIGN.md colors and loaded fonts", () => {
    const res = verifyContractAgainstSnapshot(validContract, makeCleanSnapshot(), "DESIGN.md");
    expect(res.passed).toBe(true);
    expect(res.drifts).toHaveLength(0);
  });

  it("detects palette and typography drift when rendered page ignores DESIGN.md", () => {
    const drifted = makeCleanSnapshot({
      h1FontFamily: '"Arial", sans-serif',
      bodyFontFamily: '"Arial", sans-serif',
      loadedFontFamilies: ["Arial"],
      fingerprint: {
        ...makeCleanSnapshot().fingerprint,
        bgHex: "#F4EFE6",
        accentHex: "#C84B1F",
        displayFont: "Arial",
        bodyFont: "Arial",
      },
    });
    const audit = evaluateFullAudit(drifted, "persuade", undefined, undefined, "auto", {
      path: "DESIGN.md",
      content: validContract,
    });
    expect(audit.contractCheck?.passed).toBe(false);
    expect(audit.contractCheck?.drifts.map((d) => d.token)).toEqual(
      expect.arrayContaining(["accent", "displayFont", "bodyFont"])
    );
    expect(audit.advisories.map((a) => a.kind)).toContain("contract-drift");
  });
});

describe("v3.1.0 Behavioral Assertions a2–a5 (Reduced Motion, Mobile CTA, WCAG 1.4.1, Craft, Friction)", () => {
  it("a2 + a3: fails Gate 1 on reduced-motion hidden content and warns on missing mobile fold CTA", () => {
    const base = makeCleanSnapshot();
    const broken = makeCleanSnapshot({
      fingerprint: {
        ...base.fingerprint,
        perceptual: { ...base.fingerprint.perceptual!, reducedMotionHiddenCount: 2 },
      },
      viewports: base.viewports.map((v) =>
        v.name === "mobile" ? { ...v, primaryCtaVisibleAboveFold: false } : v
      ),
    });
    const gate = evaluateGate1(broken, "persuade", "auto");
    expect(gate.passed).toBe(false);
    expect(gate.issues.map((i) => i.id)).toContain("reduced-motion-hidden");
    expect(gate.issues.map((i) => i.id)).toContain("primary-cta-mobile");
  });

  it("a4 + a5 + T2/R4/T3: flags color-only status, competing CTAs, timid H1 scale, focus-visible, hover traps, and high-friction forms", () => {
    const base = makeCleanSnapshot();
    const noisy = makeCleanSnapshot({
      ctaTexts: ["Submit", "Continue"],
      h1FontSizePx: 24,
      bodyFontSizePx: 16, // 1.5x < 2.0x persuade floor
      fingerprint: {
        ...base.fingerprint,
        perceptual: {
          ...base.fingerprint.perceptual!,
          colorOnlyStatusCount: 2,
          competingPrimaryCtaBands: 1,
          missingFocusVisibleCount: 2,
          hoverOnlyInteractiveCount: 1,
          aboveFoldFormRequiredFields: 7,
        },
      },
    });
    expect(findGenericCtas(noisy.ctaTexts)).toEqual(["Submit", "Continue"]);
    const advKinds = analyzeAdvisories(noisy, undefined, "persuade").map((a) => a.kind);
    expect(advKinds).toEqual(
      expect.arrayContaining([
        "generic-cta",
        "color-only-status",
        "competing-primary-ctas",
        "timid-h1-scale",
        "missing-focus-visible",
        "hover-only-touch-trap",
        "high-friction-form",
      ])
    );
  });

  it("does not false-positive on a clean v3.1 snapshot or valid operate H1 ratio (1.5x)", () => {
    const clean = makeCleanSnapshot({ h1FontSizePx: 24, bodyFontSizePx: 16 });
    const operateAdvisories = analyzeAdvisories(clean, undefined, "operate");
    expect(operateAdvisories).toHaveLength(0);
  });
});

describe("v3.1.0 5-Second Stranger Test & W1 Routing Evals (a6)", () => {
  it("a6: 5-Second Stranger prompt is 100% tool-blind AND brief-blind, and includes squint screenshot", () => {
    const prompt = buildFiveSecondStrangerPrompt({
      desktopShot: "/shots/desktop.png",
      mobileShot: "/shots/mobile.png",
      squintShot: "/shots/squint.png",
    });
    expect(prompt).toContain("squint.png");
    expect(prompt).not.toMatch(/noslop|audit\.json|Gate 1|Slop Bench|DESIGN\.md/i);

    const judgePrompt = buildBlindedVisualJudgePrompt({
      brief: "Secret Freight Brief",
      desktopShot: "/shots/desktop.png",
      squintShot: "/shots/squint.png",
    });
    expect(judgePrompt).toContain("squint.png");
    expect(judgePrompt).toContain("grayscale/squint");
  });

  it("W1: evals/routing.json matches actual lean skill budget and module boundaries", () => {
    const root = path.resolve(import.meta.dirname, "..");
    const routing = JSON.parse(fs.readFileSync(path.join(root, "evals/routing.json"), "utf-8"));
    const skillLines = fs
      .readFileSync(path.join(root, "skills/noslop/SKILL.md"), "utf-8")
      .split(/\r?\n/).length;
    const moduleFiles = fs.readdirSync(path.join(root, "skills/noslop/modules")).sort();

    expect(skillLines).toBeLessThanOrEqual(routing.skillBudget.maxSkillLines);
    expect(skillLines).toBeLessThanOrEqual(routing.skillBudget.targetSkillLines);
    expect(moduleFiles).toEqual([...routing.skillBudget.allowedModules].sort());
    expect(routing.binaryAssertions).toHaveLength(6);
  });
});
