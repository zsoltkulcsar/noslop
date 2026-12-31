import { describe, expect, it } from "vitest";
import { buildCompareDiff } from "../src/analyzers/compare.js";
import {
  buildBlindedPairwisePrompt,
  buildBlindedVisualJudgePrompt,
} from "../src/commands/judge.js";
import type { AuditResult } from "../src/types.js";

const FORBIDDEN_BLIND_TOKENS = [
  "noslop",
  "hygieneScore",
  "hygieneErrors",
  "audit.json",
  "Gate 1",
  "Slop Bench",
  "skills/",
  "modules/",
  "verify.md",
  "elevate.md",
  "simplify.md",
  "remix.md",
];

describe("100% tool-blind visual judge prompts", () => {
  it("contains zero tool, linter, or module leakage in judge-prompt.md", () => {
    const prompt = buildBlindedVisualJudgePrompt({
      brief: "Architectural lighting studio in Copenhagen",
      desktopShot: "/tmp/desktop.png",
      desktopFullShot: "/tmp/desktop-full.png",
      mobileShot: "/tmp/mobile.png",
    });

    expect(prompt).toContain("H — Client-Ready");
    expect(prompt).toContain("Cold Human Read (0–10)");
    expect(prompt).toContain("Plywood Veto");
    expect(prompt).toContain("Copy & Logo-Swap Test");
    expect(prompt).toContain("Architectural lighting studio in Copenhagen");

    for (const token of FORBIDDEN_BLIND_TOKENS) {
      expect(prompt.toLowerCase()).not.toContain(token.toLowerCase());
    }
  });

  it("contains zero before/after or tool leakage in pairwise-judge-prompt.md", () => {
    const prompt = buildBlindedPairwisePrompt({
      brief: "Freight invoice reconciliation SaaS",
      candidateAShots: { "Desktop Fold": "/tmp/blind/candidate-a-desktop.png" },
      candidateBShots: { "Desktop Fold": "/tmp/blind/candidate-b-desktop.png" },
    });

    expect(prompt).toContain("Candidate A");
    expect(prompt).toContain("Candidate B");
    for (const token of [...FORBIDDEN_BLIND_TOKENS, "before", "after", "baseline"]) {
      expect(prompt.toLowerCase()).not.toContain(token.toLowerCase());
    }
  });

  it("computes Gate 1, Design Slop Cop, axe, and advisory diffs accurately", () => {
    const baseAudit = (slopScore: number, hardErrs: number): AuditResult => ({
      version: "2.1.0",
      target: "file:///test.html",
      mode: "persuade",
      proofClass: "auto",
      timestamp: new Date().toISOString(),
      gate1: {
        passed: hardErrs === 0,
        hardErrorCount: hardErrs,
        warningCount: 0,
        axeViolations: [],
        runtimeErrors: [],
        issues:
          hardErrs > 0
            ? [
                {
                  id: "overflow-mobile",
                  severity: "error",
                  source: "layout",
                  title: "Overflow",
                  detail: "Overflow",
                  fix: "Fix",
                },
              ]
            : [],
      },
      slopCop: {
        slopScore,
        flaggedCount: slopScore > 0 ? 2 : 0,
        totalPatterns: 14,
        severityTier: slopScore > 0 ? "low" : "none",
        signals: [
          { id: "purple_accent", flagged: slopScore > 0, detail: "Purple accent" },
          { id: "headline_badge", flagged: slopScore > 0, detail: "Headline badge" },
        ],
      },
      slopDistance: {
        distanceFromGeneric: slopScore > 0 ? 0.15 : 0.78,
        nearestCluster: "Wave-1 Purple SaaS",
        nearestClusterDistance: slopScore > 0 ? 0.15 : 0.78,
        summary: "test",
      },
      advisories: [],
      journey: {
        primaryCtaFound: true,
        clicksToPrimaryAction: 1,
        interactiveControlsTested: 0,
        domChangedOnInteraction: false,
        hasForm: false,
        formHasRealEndpoint: false,
        formAppearsSimulated: false,
      },
      fingerprint: {
        displayFont: "Instrument Sans",
        bodyFont: "Source Sans 3",
        bgHex: "#FFFFFF",
        accentHex: "#1D4ED8",
        polarity: "light",
        heroGeometry: "asymmetric-split",
        sectionCount: 3,
        cardCount: 0,
        borderRadiusMedianPx: 6,
        signatureHash: "h",
      },
      metrics: {
        h1ToBodyRatio: 2.8,
        h1FontFamily: "Instrument Sans",
        bodyFontFamily: "Source Sans 3",
        bodyFontSizePx: 17,
        heroMediaCoverage: 0.45,
        meanLuminance: 0.62,
        loadedFontFamilies: [],
        viewports: [],
      },
    });

    const diff = buildCompareDiff(baseAudit(14, 1), baseAudit(0, 0), {
      mappingPath: "compare-mapping.json",
      pairwisePromptPath: "pairwise-judge-prompt.md",
      candidateAShots: {},
      candidateBShots: {},
    });
    expect(diff.gate1Diff.hardErrorDelta).toBe(-1);
    expect(diff.slopCopDiff.scoreDelta).toBe(-14);
    expect(diff.slopCopDiff.resolvedPatterns).toEqual(["purple_accent", "headline_badge"]);
  });
});
