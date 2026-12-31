import type { AuditResult, Gate1Issue, PageSnapshot, ProofClass, RuntimeError, SurfaceMode } from "../types.js";

const runtimeGuidance: Record<RuntimeError["kind"], [string, string]> = {
  pageerror: ["Uncaught page error", "Fix the exception and repeat the page load."],
  "console-error": ["Browser console error", "Check the console message and the failing request or script."],
  "broken-image": ["Image failed to load", "Check the image URL and serve a valid image."],
  "font-error": ["Font failed to load", "Check the font URL, file format and cross-origin permissions."],
};

export function evaluateGate1(
  snapshot: PageSnapshot,
  mode: SurfaceMode,
  proofClass: ProofClass = "auto"
): AuditResult["gate1"] {
  const { runtimeErrors, axeViolations, viewports, journey } = snapshot;
  const issues: Gate1Issue[] = [];

  for (const { kind, viewport, message, source } of runtimeErrors) {
    const [title, fix] = runtimeGuidance[kind];
    issues.push({
      id: kind + "-" + viewport, severity: "error", viewport,
      source: kind === "broken-image" || kind === "font-error" ? "asset" : "runtime",
      title, detail: message, fix, evidence: source,
    });
  }

  for (const vp of viewports) {
    const viewport = vp.name;
    function layout(id: string, severity: Gate1Issue["severity"], title: string, detail: string, fix: string, evidence?: string) {
      issues.push({ id: id + "-" + viewport, severity, source: "layout", viewport, title, detail, fix, evidence });
    }
    if (vp.hasHorizontalOverflow) {
      layout("horizontal-overflow", "error", "Page scrolls sideways",
        vp.scrollWidth + "px of content in a " + vp.clientWidth + "px viewport.",
        "Constrain wide elements and allow long text to wrap.");
    }
    if (vp.stuckHiddenElements > 0) {
      layout("stuck-hidden", "error", "Content stayed hidden after scrolling",
        vp.stuckHiddenElements + " content blocks remained transparent.",
        "Make content visible by default and check the scroll reveal handler.");
    }
    if (vp.headerWrapped) {
      layout("header-wrapped", "warn", "Header wraps onto another line",
        "Header height is " + vp.headerHeight + "px.", "Collapse the navigation before it wraps.");
    }
    if (viewport === "mobile") {
      const samples = vp.smallTouchTargetSamples.join(", ");
      if (vp.tinyTouchTargets > 0) {
        layout("tiny-touch-targets", "error", "Touch targets below 24px",
          vp.tinyTouchTargets + " targets are under 24px wide or tall.",
          "Increase the clickable area to at least 24px in both dimensions.", samples);
      }
      if (vp.smallTouchTargets > 0) {
        layout("small-touch-targets", "warn", "Small touch targets",
          vp.smallTouchTargets + " targets have a shortest side between 24px and 44px.",
          "Aim for a touch area of at least 44px by 44px.", samples);
      }
    }
  }

  for (const violation of axeViolations) {
    const { id, impact, help, helpUrl, nodesCount, sampleTargets, viewports } = violation;
    issues.push({
      id: "axe-" + id, severity: impact === "critical" || impact === "serious" ? "error" : "warn",
      source: "axe", viewport: viewports.length === 1 ? viewports[0] : undefined, title: help,
      detail: nodesCount + " affected nodes across " + viewports.join(", ") + " (" + impact + ").",
      fix: helpUrl, evidence: sampleTargets.join(", "),
    });
  }

  const desktop = viewports.find((vp) => vp.name === "desktop");
  if (desktop) {
    const alternative = (mode === "operate" && desktop.mainVisibleAboveFold) ||
      (mode === "experience" && desktop.heroAnchorVisibleAboveFold);
    if (!desktop.h1VisibleAboveFold && !alternative) {
      const anchor = mode === "operate" ? "H1 or main workspace" :
        mode === "experience" ? "H1 or hero visual" : "H1";
      issues.push({
        id: "primary-anchor-desktop", severity: "error", source: "layout", viewport: "desktop",
        title: "Missing primary anchor above the fold", detail: "The first desktop view needs a visible " + anchor + ".",
        fix: "Bring the " + anchor + " into the initial viewport.",
      });
    }
    if (mode === "persuade" && !desktop.primaryCtaVisibleAboveFold) {
      issues.push({
        id: "primary-cta-desktop", severity: "warn", source: "journey", viewport: "desktop",
        title: "Primary action missing above the fold", detail: "Visitors cannot see the next step on arrival.",
        fix: "Place a clear primary action near the headline.",
      });
    }
  }

  const mobile = viewports.find((vp) => vp.name === "mobile");
  if (mobile && mode === "persuade" && !mobile.primaryCtaVisibleAboveFold) {
    issues.push({
      id: "primary-cta-mobile", severity: "warn", source: "journey", viewport: "mobile",
      title: "Primary action missing above the mobile fold",
      detail: "First-time phone visitors cannot reach the main action without scrolling.",
      fix: "Keep the headline concise on 390px viewports and place the primary CTA above the fold.",
    });
  }

  const floor = mode === "operate" ? 12 : 14;
  if (snapshot.bodyFontSizePx < floor) {
    issues.push({
      id: "body-font-size", severity: "warn", source: "layout", title: "Small body text",
      detail: "The body font is " + snapshot.bodyFontSizePx + "px.",
      fix: "Set body text to at least " + floor + "px.",
    });
  }
  if (mode === "persuade" && journey.hasForm && !journey.formHasRealEndpoint) {
    issues.push({
      id: "form-endpoint", severity: "warn", source: "journey", title: "Unconfirmed form destination",
      detail: "No explicit submission endpoint was found.",
      fix: "Verify delivery or label the form clearly as a demo or local-only.",
    });
  }

  // Domain-driven visual proof & reduced-motion resilience checks
  const perceptual = snapshot.fingerprint.perceptual;
  if (perceptual && (perceptual.reducedMotionHiddenCount ?? 0) > 0) {
    issues.push({
      id: "reduced-motion-hidden",
      severity: "error",
      source: "layout",
      viewport: "desktop",
      title: `Content hidden under prefers-reduced-motion (${perceptual.reducedMotionHiddenCount} block(s))`,
      detail: "One or more sections stayed transparent when prefers-reduced-motion: reduce was emulated.",
      fix: "Keep content at opacity: 1 by default and disable entrance opacity hides inside @media (prefers-reduced-motion: reduce).",
    });
  }
  if (perceptual && (perceptual.emptyDataShellCount ?? 0) > 0) {
    issues.push({
      id: "empty-data-shell",
      severity: "error",
      source: "runtime",
      viewport: "desktop",
      title: `Empty data shell detected (${perceptual.emptyDataShellCount} unpopulated table/app region(s))`,
      detail: "One or more rendered tables or app sections loaded empty — often caused by a fetch() to a local JSON file failing without an inline fallback.",
      fix: "Embed the JSON fixture inline as a fallback when fetch() fails so the dashboard or table always renders populated data.",
    });
  }
  if (proofClass === "photo-led" && perceptual) {
    if (perceptual.heroMediaCoverage < 0.15) {
      issues.push({
        id: "photo-led-missing-hero-media",
        severity: "error",
        source: "media",
        viewport: "desktop",
        title: `Photo-led business missing hero photography (${Math.round(perceptual.heroMediaCoverage * 100)}% coverage; minimum 15%)`,
        detail: "This business was classified as photo-led in CATEGORY.md, yet the initial desktop fold has no substantial real photography or video.",
        fix: "Source cohesive real photography via 'npx noslop media' or bespoke art-directed plates covering >= 15% of the hero fold.",
      });
    }
    if (perceptual.crudeSvgIllustrationCount > 0) {
      issues.push({
        id: "photo-led-crude-svg",
        severity: "error",
        source: "media",
        viewport: "desktop",
        title: `${perceptual.crudeSvgIllustrationCount} crude low-primitive SVG drawing(s) used in place of real product/environment photography`,
        detail: "Simple geometric SVG illustrations standing in for physical goods or real spaces look synthetic and break buyer trust.",
        fix: "Replace crude SVG drawings with real photography or high-craft art-directed plates.",
      });
    }
  }

  const hardErrorCount = issues.filter((issue) => issue.severity === "error").length;
  return {
    passed: hardErrorCount === 0, hardErrorCount, warningCount: issues.length - hardErrorCount,
    axeViolations, runtimeErrors, issues,
  };
}
