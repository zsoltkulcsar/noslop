import type { ContractDriftItem, ContractDriftResult, PageSnapshot } from "../types.js";
import { lintDesignMarkdown, rgbDistance } from "./design-lint.js";

function normalizeFont(name: string): string {
  return name.toLowerCase().replace(/["']/g, "").trim();
}

function fontMatches(expected: string, actualList: string[]): boolean {
  const target = normalizeFont(expected);
  if (!target) return true;
  return actualList.some((candidate) => {
    const clean = normalizeFont(candidate);
    return clean.length > 0 && (clean.includes(target) || target.includes(clean));
  });
}

/**
 * Closed-loop Spec-to-DOM Contract Verification.
 * Compares the tokens approved in DESIGN.md against actual computed values in Playwright.
 */
export function verifyContractAgainstSnapshot(
  contractContent: string,
  snapshot: PageSnapshot,
  contractPath = "DESIGN.md"
): ContractDriftResult {
  const lint = lintDesignMarkdown(contractContent, contractPath);
  const { bg, accent, displayFont, bodyFont } = lint.extracted;
  const drifts: ContractDriftItem[] = [];

  if (bg && snapshot.fingerprint.bgHex) {
    const dist = rgbDistance(bg, snapshot.fingerprint.bgHex);
    if (dist !== null && dist > 45) {
      drifts.push({
        token: "bodyBg",
        expected: bg,
        actual: snapshot.fingerprint.bgHex,
        detail: `Rendered background (${snapshot.fingerprint.bgHex}) drifted from DESIGN.md bodyBg (${bg}) by RGB distance ${Math.round(dist)}.`,
      });
    }
  }

  if (accent && snapshot.fingerprint.accentHex) {
    const dist = rgbDistance(accent, snapshot.fingerprint.accentHex);
    if (dist !== null && dist > 60) {
      drifts.push({
        token: "accent",
        expected: accent,
        actual: snapshot.fingerprint.accentHex,
        detail: `Rendered primary accent (${snapshot.fingerprint.accentHex}) drifted from DESIGN.md accent (${accent}) by RGB distance ${Math.round(dist)}.`,
      });
    }
  }

  const displayCandidates = [
    snapshot.fingerprint.displayFont,
    snapshot.h1FontFamily,
    ...snapshot.loadedFontFamilies,
  ];
  if (displayFont && !fontMatches(displayFont, displayCandidates)) {
    drifts.push({
      token: "displayFont",
      expected: displayFont,
      actual: snapshot.fingerprint.displayFont || snapshot.h1FontFamily || "unknown",
      detail: `DESIGN.md display font '${displayFont}' was not detected in rendered H1 or loaded @font-face families.`,
    });
  }

  const bodyCandidates = [
    snapshot.fingerprint.bodyFont,
    snapshot.bodyFontFamily,
    ...snapshot.loadedFontFamilies,
  ];
  if (bodyFont && !fontMatches(bodyFont, bodyCandidates)) {
    drifts.push({
      token: "bodyFont",
      expected: bodyFont,
      actual: snapshot.fingerprint.bodyFont || snapshot.bodyFontFamily || "unknown",
      detail: `DESIGN.md body font '${bodyFont}' was not detected in rendered body or loaded @font-face families.`,
    });
  }

  return {
    contractPath,
    passed: drifts.length === 0,
    drifts,
  };
}
