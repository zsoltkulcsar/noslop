import { TEMPLATED_DISPLAY_FONTS } from "./slop-cop.js";

export interface DesignLintIssue {
  id: string;
  severity: "error" | "warn";
  message: string;
  fix: string;
  evidence?: string;
}

export interface DesignLintResult {
  version: "4.0.0";
  file: string;
  passed: boolean;
  errorCount: number;
  warningCount: number;
  lineCount: number;
  extracted: {
    surfaceMode?: string;
    bg?: string;
    surface?: string;
    ink?: string;
    accent?: string;
    accentInk?: string;
    displayFont?: string;
    bodyFont?: string;
    inkOnBgContrast?: number;
    accentContrast?: number;
  };
  issues: DesignLintIssue[];
}

export function parseHexRgb(hex: string): [number, number, number] | null {
  const clean = hex.trim().replace(/^#/, "");
  if (!/^[0-9a-f]{6}$/i.test(clean)) return null;
  const n = parseInt(clean, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export function relLuminance([r, g, b]: [number, number, number]): number {
  const lin = (c: number) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

export function rgbDistance(hexA: string, hexB: string): number | null {
  const a = parseHexRgb(hexA);
  const b = parseHexRgb(hexB);
  if (!a || !b) return null;
  return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
}

export function contrastRatioHex(hexA: string, hexB: string): number | null {
  const a = parseHexRgb(hexA);
  const b = parseHexRgb(hexB);
  if (!a || !b) return null;
  const la = relLuminance(a);
  const lb = relLuminance(b);
  const hi = Math.max(la, lb);
  const lo = Math.min(la, lb);
  return Number(((hi + 0.05) / (lo + 0.05)).toFixed(2));
}

function isPurpleHex(hex: string): boolean {
  const rgb = parseHexRgb(hex);
  if (!rgb) return false;
  const [r, g, b] = rgb;
  return b >= 145 && r >= 80 && g <= Math.min(r, b) - 25 && b >= r - 20;
}

function isWarmCreamHex(hex: string): boolean {
  const rgb = parseHexRgb(hex);
  if (!rgb) return false;
  const [r, g, b] = rgb;
  return r >= 228 && g >= 220 && b >= 198 && r - b >= 10 && g >= b;
}

function isRustTerracottaHex(hex: string): boolean {
  const rgb = parseHexRgb(hex);
  if (!rgb) return false;
  const [r, g, b] = rgb;
  return r >= 140 && r <= 235 && g >= 50 && g <= 135 && b <= 75 && r - g >= 45 && g > b;
}

function extractField(content: string, keys: string[]): string | undefined {
  for (const key of keys) {
    // Match YAML key: "#hex" or key: "Value" or key: Value
    const re = new RegExp(`(?:^|[\\s,{])${key}\\s*:\\s*["']?([^"',}\\r\\n]+)["']?`, "im");
    const m = content.match(re);
    if (m && m[1].trim()) return m[1].trim();
  }
  return undefined;
}

export function lintDesignMarkdown(content: string, filePath = "DESIGN.md"): DesignLintResult {
  const issues: DesignLintIssue[] = [];
  const lineCount = content.split(/\r?\n/).filter((l) => l.trim().length > 0).length;

  const surfaceMode = extractField(content, ["surfaceMode", "mode"])?.toLowerCase();
  const bg = extractField(content, ["bodyBg", "bg", "background", "neutral", "canvas"]);
  const surface = extractField(content, ["surface", "cardBg", "panelBg", "elevatedBg"]);
  const ink = extractField(content, ["ink", "primary", "text", "foreground", "heroInk"]);
  const accent = extractField(content, ["accent", "tertiary", "cta", "brand"]);
  const accentInk = extractField(content, ["accentInk", "onAccent", "buttonText"]) ?? "#FFFFFF";
  const displayFont = extractField(content, ["display", "displayFont", "headingFont"]);
  const bodyFont = extractField(content, ["body", "bodyFont", "sansFont"]);
  const statusSuccess = extractField(content, ["success", "statusSuccess"]);
  const statusWarning = extractField(content, ["warning", "statusWarning"]);
  const statusDanger = extractField(content, ["danger", "error", "statusDanger", "statusError"]);

  // Validate required tokens
  const missingTokens: string[] = [];
  if (!bg || !parseHexRgb(bg)) missingTokens.push("bg/bodyBg (#hex)");
  if (!ink || !parseHexRgb(ink)) missingTokens.push("ink/primary (#hex)");
  if (!accent || !parseHexRgb(accent)) missingTokens.push("accent (#hex)");
  if (!displayFont) missingTokens.push("display font");
  if (!bodyFont) missingTokens.push("body font");

  if (missingTokens.length > 0) {
    issues.push({
      id: "missing-required-tokens",
      severity: "error",
      message: `DESIGN.md is missing required machine-readable tokens: ${missingTokens.join(", ")}.`,
      fix: "Include explicit YAML tokens for bodyBg, ink, accent (6-digit #hex), display, and body fonts before writing HTML.",
      evidence: missingTokens.join(", "),
    });
  }

  // WCAG contrast checks
  let inkOnBgContrast: number | undefined;
  if (bg && ink) {
    const ratio = contrastRatioHex(ink, bg);
    if (ratio !== null) {
      inkOnBgContrast = ratio;
      if (ratio < 4.5) {
        issues.push({
          id: "low-ink-contrast",
          severity: "error",
          message: `Primary ink (${ink}) on background (${bg}) fails WCAG AA contrast (${ratio}:1 < 4.5:1).`,
          fix: "Darken primary ink or lighten background until contrast is at least 7:1 (target >= 10:1 for crisp prose).",
          evidence: `${ratio}:1`,
        });
      } else if (ratio < 5.5) {
        issues.push({
          id: "timid-ink-contrast",
          severity: "warn",
          message: `Primary ink (${ink}) on background (${bg}) is readable (${ratio}:1) but low-margin; washed-out body text lowers perceived craft.`,
          fix: "Raise primary prose contrast to >= 7:1 for crisp legibility (warm espresso/charcoal ink works cleanly on warm linen).",
          evidence: `${ratio}:1`,
        });
      }
    }
  }

  let accentContrast: number | undefined;
  if (accent && accentInk) {
    const ratio = contrastRatioHex(accentInk, accent);
    if (ratio !== null) {
      accentContrast = ratio;
      if (ratio < 4.5) {
        issues.push({
          id: "low-accent-contrast",
          severity: "error",
          message: `Accent text (${accentInk}) on accent (${accent}) fails WCAG AA contrast (${ratio}:1 < 4.5:1).`,
          fix: "Darken the accent color or switch accentInk between #FFFFFF and #09090B until contrast >= 4.5:1.",
          evidence: `${ratio}:1`,
        });
      }
    }
  }

  // Anti-Wave-1 checks: templated fonts & unprompted purple
  const fontCandidates = [displayFont, bodyFont].filter((f): f is string => Boolean(f));
  const blockedFonts = [...TEMPLATED_DISPLAY_FONTS, "Inter", "Roboto"];
  const templatedHits = fontCandidates.filter((f) =>
    blockedFonts.some((t) => f.toLowerCase().includes(t.toLowerCase()))
  );
  if (templatedHits.length > 0) {
    issues.push({
      id: "templated-font-token",
      severity: "warn",
      message: `DESIGN.md selects a common AI-templated font: ${templatedHits.join(", ")}.`,
      fix: "Choose a more distinctive commercial-safe typeface (e.g., Instrument Sans, DM Sans, IBM Plex Sans, Public Sans, Newsreader, Spectral).",
      evidence: templatedHits.join(", "),
    });
  }

  if (accent && isPurpleHex(accent)) {
    issues.push({
      id: "wave1-purple-accent",
      severity: "warn",
      message: `Accent color (${accent}) falls in the generic AI-purple/indigo band.`,
      fix: "Derive the accent from the business's authentic brand or physical materials unless purple is explicitly requested.",
      evidence: accent,
    });
  }

  // Context-gated Wave-2 check: warm cream + rust + serif is authentic on warm craft/hospitality/wellness brands,
  // and only flags as AI slop when misapplied to B2B SaaS / software / operate consoles.
  const isSerif = Boolean(
    displayFont &&
      /\b(?:serif|baskerville|fraunces|instrument serif|newsreader|playfair|spectral|georgia|garamond|lora)\b/i.test(
        displayFont
      )
  );
  const looksLikeTechOrOperate =
    surfaceMode === "operate" ||
    /\b(?:saas|api|cloud|devops|analytics|crm|cybersecurity|kubernetes|fintech|dashboard|b2b software)\b/i.test(content);
  const looksWarmCraftDomain = /\b(?:warm-craft|sunlit|coffee|espresso|cafe|bakery|bike|bicycle|workshop|craft|clinic|physio|therapy|wellness|hotel|hospitality|restaurant|wine|studio|editorial)\b/i.test(
    content
  );
  if (bg && accent && isWarmCreamHex(bg) && isRustTerracottaHex(accent) && isSerif && looksLikeTechOrOperate && !looksWarmCraftDomain) {
    issues.push({
      id: "wave2-editorial-palette",
      severity: "warn",
      message: `Wave-2 AI editorial cliché detected on a software/operate spec: warm cream (${bg}) + rust (${accent}) + serif (${displayFont}).`,
      fix: "Warm editorial palettes fit craft/hospitality brands; for software/operate workspaces, derive crisp daylight or dark studio tokens from the product.",
      evidence: `${bg} + ${accent} + ${displayFont}`,
    });
  }

  // Dark-mode craft: avoid pure #000000 halation and require elevation by lightness (surface > bodyBg)
  const bgRgb = bg ? parseHexRgb(bg) : null;
  if (bg && bgRgb) {
    const bgLum = relLuminance(bgRgb);
    if (bgRgb[0] === 0 && bgRgb[1] === 0 && bgRgb[2] === 0) {
      issues.push({
        id: "dark-mode-pure-black",
        severity: "warn",
        message: `Pure black background (${bg}) causes text halation on OLED/high-DPI screens.`,
        fix: "Use a tinted near-black canvas (e.g., #09090B or #0B111A) instead of #000000.",
        evidence: bg,
      });
    }
    const surfaceRgb = surface ? parseHexRgb(surface) : null;
    if (bgLum < 0.12 && surface && surfaceRgb) {
      const surfaceLum = relLuminance(surfaceRgb);
      if (surfaceLum <= bgLum + 0.004) {
        issues.push({
          id: "dark-mode-flat-elevation",
          severity: "warn",
          message: `Dark-mode surface (${surface}) is not lighter than bodyBg (${bg}); drop shadows disappear on dark themes.`,
          fix: "Convey dark-mode elevation with lighter surface steps (e.g., #09090B base -> #18181B card -> #27272A raised panel).",
          evidence: `bodyBg=${bg}, surface=${surface}`,
        });
      }
    }
  }

  // Operate-mode semantic color-role separation: action color != status color (scoped to operate so green-brand persuade sites never false-positive)
  if (surfaceMode === "operate" && accent) {
    const statusTokens: Array<[string, string | undefined]> = [
      ["success", statusSuccess],
      ["warning", statusWarning],
      ["danger", statusDanger],
    ];
    for (const [role, hex] of statusTokens) {
      if (!hex) continue;
      const dist = rgbDistance(accent, hex);
      if (dist !== null && dist < 28) {
        issues.push({
          id: "action-status-color-collision",
          severity: "warn",
          message: `Operate-mode action accent (${accent}) collides with ${role} status color (${hex}).`,
          fix: "Give each color one job: separate interactive CTA accent hue from semantic status colors, and always pair status hues with words or icons.",
          evidence: `accent=${accent} vs ${role}=${hex}`,
        });
      }
    }
  }

  // Conciseness check (prevents bloated multi-page style specs that hurt Slop Bench scores)
  if (lineCount > 45) {
    issues.push({
      id: "design-md-too-long",
      severity: "warn",
      message: `DESIGN.md has ${lineCount} non-empty lines (recommended <= 45 lines).`,
      fix: "Keep DESIGN.md crisp and high-signal so coding agents obey every token without context dilution.",
      evidence: `${lineCount} lines`,
    });
  }

  const errorCount = issues.filter((i) => i.severity === "error").length;
  const warningCount = issues.length - errorCount;

  return {
    version: "4.0.0",
    file: filePath,
    passed: errorCount === 0,
    errorCount,
    warningCount,
    lineCount,
    extracted: {
      surfaceMode,
      bg,
      surface,
      ink,
      accent,
      accentInk,
      displayFont,
      bodyFont,
      inkOnBgContrast,
      accentContrast,
    },
    issues,
  };
}
