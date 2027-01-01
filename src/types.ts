export type SurfaceMode = "persuade" | "operate" | "read" | "experience";
export type ProofClass = "auto" | "photo-led" | "artifact-led" | "data-viz-led" | "editorial-led";
export type ArchetypeId = "story-brand" | "local-commerce" | "product-saas" | "workspace-dashboard";
export type MotionIntensity = "minimal" | "subtle" | "choreographed" | "kinetic";
export type MotionGrammar = "calm-organic" | "tactile-physical" | "kinetic-precision";
export type ShapeLanguage = "organic-soft" | "architectural-crisp" | "editorial-framed";
export type ScrollChoreography =
  | "image-expand-scroll"
  | "sticky-overlap-reveal"
  | "hover-wave-gallery"
  | "horizontal-showcase-band"
  | "interactive-domain-widget";
export type ChromeSilhouette =
  | "transparent-overlay-nav"
  | "editorial-masthead"
  | "compact-utility-bar"
  | "split-rail-nav"
  | "minimal-inline-header";
export type Gate1Severity = "error" | "warn";
export type AxeImpact = "critical" | "serious" | "moderate" | "minor";
export type ViewportName = "desktop" | "tablet" | "mobile";

/** All 14 deterministic signals from AdrianKrebs/design-slop-cop (used by daily.dev/slop-bench). */
export type SlopCopPatternId =
  | "templated_fonts"
  | "hero_font_mix"
  | "purple_accent"
  | "gradients"
  | "accent_stripe"
  | "glassmorphism"
  | "colored_glow"
  | "emoji_nav"
  | "centered_inter"
  | "perma_dark"
  | "numbered_steps"
  | "stat_banner"
  | "headline_badge"
  | "faq";

export interface SlopCopSignal {
  id: SlopCopPatternId;
  flagged: boolean;
  detail: string;
  evidence?: string;
}

export interface SlopCopResult {
  /** Exact Slop Bench formula: Math.round((100 * flaggedCount) / 14). Lower is better (0 = zero tells). */
  slopScore: number;
  flaggedCount: number;
  totalPatterns: 14;
  severityTier: "none" | "low" | "medium" | "high";
  signals: SlopCopSignal[];
}

export interface RuntimeError {
  kind: "pageerror" | "console-error" | "broken-image" | "font-error";
  viewport: ViewportName;
  message: string;
  source?: string;
}

export interface AxeViolationSummary {
  id: string;
  impact: AxeImpact;
  help: string;
  helpUrl: string;
  nodesCount: number;
  sampleTargets: string[];
  viewports: ViewportName[];
}

export interface Gate1Issue {
  id: string;
  severity: Gate1Severity;
  source: "runtime" | "asset" | "layout" | "axe" | "journey" | "media";
  viewport?: ViewportName;
  title: string;
  detail: string;
  fix: string;
  evidence?: string;
}

export interface AdvisoryFinding {
  id: string;
  kind:
    | "ai-buzzwords"
    | "negation-cliche"
    | "generic-cta"
    | "fabricated-proof"
    | "emdash-spam"
    | "eyebrow-clutter"
    | "dotted-wireframe"
    | "untraced-numerals"
    | "simulated-form"
    | "crude-svg-placeholder"
    | "wave2-editorial-slop"
    | "section-rhythm-monotony"
    | "color-only-status"
    | "competing-primary-ctas"
    | "timid-h1-scale"
    | "missing-focus-visible"
    | "high-friction-form"
    | "hover-only-touch-trap"
    | "contract-drift"
    | "fold-overstuffed"
    | "nested-box-soup"
    | "cramped-section-padding"
    | "static-lifeless-page"
    | "photo-quality-mismatch"
    | "hairline-text-monotony"
    | "duplicate-photo-reuse"
    | "italic-heading-spam"
    | "dashboard-viz-missing";
  title: string;
  detail: string;
  fix: string;
  evidence?: string;
}

export interface ViewportMetrics {
  name: ViewportName;
  width: number;
  height: number;
  scrollWidth: number;
  clientWidth: number;
  hasHorizontalOverflow: boolean;
  headerWrapped: boolean;
  headerHeight: number;
  h1VisibleAboveFold: boolean;
  primaryCtaVisibleAboveFold: boolean;
  mainVisibleAboveFold: boolean;
  heroAnchorVisibleAboveFold: boolean;
  smallTouchTargets: number; // 24px - 43px
  tinyTouchTargets: number;  // < 24px (hard error on mobile)
  smallTouchTargetSamples: string[];
  stuckHiddenElements: number;
  screenshotPath?: string;
}

export interface JourneyProbeResult {
  primaryCtaFound: boolean;
  primaryCtaLabel?: string;
  clicksToPrimaryAction: number | null;
  interactiveControlsTested: number;
  domChangedOnInteraction: boolean;
  hasForm: boolean;
  formHasRealEndpoint: boolean;
  formAppearsSimulated: boolean;
}

export interface PerceptualMetrics {
  /** 0 (pure black) to 1 (pure white) estimated from rendered desktop fold. */
  meanLuminance: number;
  /** Fraction (0..1) of the 1440x900 desktop fold covered by real <img>/<picture>/<video>. */
  heroMediaCoverage: number;
  /** Compact structural hash of above-the-fold bounding-box layout (header, h1, primary media, CTA). */
  layoutBoxHash: string;
  /** Number of large non-chart low-primitive <svg> drawings pretending to be physical visuals. */
  crudeSvgIllustrationCount: number;
  /** Detected header chrome silhouette. */
  chromeSilhouette: ChromeSilhouette;
  /** Number of empty data tables or unpopulated app shells (catches silent fetch() failures on static pages). */
  emptyDataShellCount?: number;
  /** Longest consecutive streak of main sections sharing the exact same multi-column grid (e.g. 3-col -> 3-col -> 3-col). */
  repeatedSectionGridStreak?: number;
  /** Status dots/badges relying on color alone without text, aria-label, or icon (WCAG 1.4.1). */
  colorOnlyStatusCount?: number;
  /** Count of 900px vertical viewport bands containing >= 3 competing solid-accent primary CTAs. */
  competingPrimaryCtaBands?: number;
  /** Interactive elements tested via Tab key that lacked a visible :focus-visible outline or ring. */
  missingFocusVisibleCount?: number;
  /** Interactive controls hidden at opacity 0 at rest until hover (unreachable on touch devices). */
  hoverOnlyInteractiveCount?: number;
  /** Content sections/blocks stuck at opacity < 0.05 under prefers-reduced-motion: reduce. */
  reducedMotionHiddenCount?: number;
  /** Max number of visible required fields inside a single above-the-fold form. */
  aboveFoldFormRequiredFields?: number;
  /** Path to grayscale + slight-blur squint fold screenshot for color-independent hierarchy review. */
  squintScreenshotPath?: string;
  /** Path to mid-page scroll screenshot (45% scroll) showing flow, pacing, and revealed content. */
  midScrollScreenshotPath?: string;
  /** Path to post-hover screenshot on primary CTA / interactive card. */
  hoverScreenshotPath?: string;
  /** Fraction (0..1) of desktop fold covered by any intentional focal visual (<img>, <video>, <canvas>, or bespoke <svg>). */
  heroVisualRichness?: number;
  /** Visible prose words inside the 1440x900 desktop fold (excluding header/nav). */
  aboveFoldWordCount?: number;
  /** Distinct competing focal visual units in the initial fold. */
  foldVisualUnits?: number;
  /** Distinct visible image frames in the initial fold. */
  foldDistinctImageFrames?: number;
  /** Content sections with box-in-box-in-box nesting depth >= 3. */
  nestedBoxSoupSections?: number;
  /** Content sections where >= 4 bordered/shaded boxes cover > 70% of section area. */
  overBoxedSections?: number;
  /** Multi-block content sections with cramped vertical padding (< 48px top or bottom). */
  crampedPaddingSections?: number;
  /** Share (0..1) of visible interactive controls that define a non-zero CSS transition. */
  interactiveWithTransitionRatio?: number;
  /** Number of @keyframes rules found across accessible stylesheets. */
  cssKeyframeCount?: number;
  /** Concrete image craft defects (upscaling, aspect squashing, low-res hero < 1000px). */
  photoQualityIssues?: string[];
  /** Longest consecutive streak of main sections collapsing into flat hairline text lists with zero tonal shift or visual/icon contrast. */
  hairlineOnlySectionStreak?: number;
  /** Distinct surface background lightness bands across main > section elements. */
  tonalSurfaceVarietyCount?: number;
  /** Number of visible content photos whose exact src is repeated across >= 2 cards/slots. */
  duplicatePhotoSrcCount?: number;
  /** Sample filenames of duplicated visible content photos. */
  duplicatePhotoSamples?: string[];
  /** Count of visible h1/h2 headings using colored/italic display emphasis spans (catches Wave-3 italic spam when >= 4). */
  italicHeadingCount?: number;
  /** Count of real rendered data-visualization plots (non-empty <canvas> or multi-primitive <svg> charts). */
  dataVizElementCount?: number;
  /** Whether tabular-nums is applied on numeric tables, KPIs, or dashboard cells. */
  tabularNumsApplied?: boolean;
}

export interface ContractDriftItem {
  token: "bodyBg" | "accent" | "displayFont" | "bodyFont";
  expected: string;
  actual: string;
  detail: string;
}

export interface ContractDriftResult {
  contractPath: string;
  passed: boolean;
  drifts: ContractDriftItem[];
}

export interface DesignFingerprint {
  displayFont: string;
  bodyFont: string;
  bgHex: string;
  accentHex: string;
  polarity: "light" | "dark" | "color-blocked";
  heroGeometry: "centered" | "asymmetric-split" | "full-bleed" | "utility-workbench" | "editorial-ledger";
  sectionCount: number;
  cardCount: number;
  borderRadiusMedianPx: number;
  perceptual?: PerceptualMetrics;
  signatureHash: string;
}

export interface SlopDistanceResult {
  /** 0.0 (identical to generic AI cluster / past build) to 1.0 (maximally perceptually distinct). */
  distanceFromGeneric: number;
  nearestCluster: string;
  nearestClusterDistance: number;
  nearestPastBuild?: {
    brand: string;
    distance: number;
  };
  summary: string;
}

export interface DesignGenome {
  seed: string;
  mode: SurfaceMode;
  proofClass: Exclude<ProofClass, "auto">;
  visualWorld: string;
  chromeSilhouette: ChromeSilhouette;
  /** Number of empty data tables or unpopulated app shells (catches silent fetch() failures on static pages). */
  emptyDataShellCount?: number;
  /** Longest consecutive streak of main sections sharing the exact same multi-column grid (e.g. 3-col -> 3-col -> 3-col). */
  repeatedSectionGridStreak?: number;
  macrostructure: string;
  polarity:
    | "human-care"
    | "warm-craft"
    | "sunlit-editorial"
    | "crisp-enterprise"
    | "swiss-grid"
    | "split-contrast"
    | "light-editorial"
    | "dark-material"
    | "bold-zine";
  styleId?: string;
  archetype?: ArchetypeId;
  motionIntensity?: MotionIntensity;
  shapeLanguage?: ShapeLanguage;
  scrollChoreography?: ScrollChoreography;
  favoriteFrameRule?: string;
  vizStrategy?: string;
  businessScaffolds?: string[];
  typographySystem: {
    family: string;
    display: string;
    body: string;
    mono?: string;
    googleFontsUrl: string;
  };
  colorDirection: {
    name: string;
    heroBg: string;
    heroInk: string;
    bodyBg: string;
    surface: string;
    ink: string;
    muted: string;
    accent: string;
    accentInk: string;
    deriveFromHeroPhoto: boolean;
  };
  motionGrammar: MotionGrammar;
  density: "airy" | "balanced" | "compact";
  focalAnchor: string;
  signatureDetail: string;
}

export interface MediaAssetRecord {
  id: string;
  role: "atmospheric" | "evidentiary";
  query: string;
  provider: "pexels" | "unsplash" | "openverse" | "wikimedia" | "user" | "generated";
  localPath: string;
  sourceUrl: string;
  author: string;
  license: string;
  width?: number;
  height?: number;
}

export interface RawSlopCopExtract {
  templatedFontsFound: string[];
  heroFontMixEvidence?: string;
  purpleAccentEvidence?: string;
  gradientHeroEvidence?: string;
  accentStripeCount: number;
  glassmorphismCount: number;
  coloredGlowCount: number;
  emojiNavSamples: string[];
  centeredInterMatch: boolean;
  permaDarkMatch: boolean;
  numberedStepsCount: number;
  statBannerCount: number;
  headlineBadgeText?: string;
  faqAccordionCount: number;
  dottedWireframeCount: number;
  eyebrowLabelCount: number;
}

export interface PageSnapshot {
  url: string;
  title: string;
  proseText: string; // Stripped of pre, code, kbd, samp, script, style, svg
  ctaTexts: string[];
  h1Text: string;
  h1FontFamily: string;
  h1FontSizePx: number;
  bodyFontFamily: string;
  bodyFontSizePx: number;
  loadedFontFamilies: string[];
  runtimeErrors: RuntimeError[];
  axeViolations: AxeViolationSummary[];
  slopCopRaw: RawSlopCopExtract;
  fingerprint: DesignFingerprint;
  journey: JourneyProbeResult;
  viewports: ViewportMetrics[];
}

export interface AuditResult {
  version: "6.0.0";
  target: string;
  mode: SurfaceMode;
  proofClass: ProofClass;
  timestamp: string;
  gate1: {
    passed: boolean;
    hardErrorCount: number;
    warningCount: number;
    axeViolations: AxeViolationSummary[];
    runtimeErrors: RuntimeError[];
    issues: Gate1Issue[];
  };
  slopCop: SlopCopResult;
  slopDistance: SlopDistanceResult;
  advisories: AdvisoryFinding[];
  contractCheck?: ContractDriftResult;
  journey: JourneyProbeResult;
  fingerprint: DesignFingerprint;
  metrics: {
    h1ToBodyRatio: number;
    h1FontFamily: string;
    bodyFontFamily: string;
    bodyFontSizePx: number;
    heroMediaCoverage: number;
    meanLuminance: number;
    loadedFontFamilies: string[];
    viewports: ViewportMetrics[];
    squintScreenshotPath?: string;
    midScrollScreenshotPath?: string;
    hoverScreenshotPath?: string;
  };
  judgePromptPath?: string;
  strangerPromptPath?: string;
}

export interface CompareResult {
  version: "6.0.0";
  mode: SurfaceMode;
  timestamp: string;
  before: AuditResult;
  after: AuditResult;
  gate1Diff: {
    beforeHardErrors: number;
    afterHardErrors: number;
    hardErrorDelta: number;
    resolvedErrorIds: string[];
    remainingErrorIds: string[];
    newErrorIds: string[];
  };
  slopCopDiff: {
    beforeScore: number;
    afterScore: number;
    scoreDelta: number;
    resolvedPatterns: SlopCopPatternId[];
    remainingPatterns: SlopCopPatternId[];
    newPatterns: SlopCopPatternId[];
  };
  axeDiff: {
    beforeCount: number;
    afterCount: number;
    resolvedRuleIds: string[];
    remainingRuleIds: string[];
    newRuleIds: string[];
  };
  advisoryDiff: {
    beforeCount: number;
    afterCount: number;
    resolvedIds: string[];
    remainingIds: string[];
    newIds: string[];
  };
  blindArtifacts: {
    mappingPath: string;
    pairwisePromptPath: string;
    candidateAShots: Record<string, string>;
    candidateBShots: Record<string, string>;
  };
}
