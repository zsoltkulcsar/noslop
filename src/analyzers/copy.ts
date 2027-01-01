import type { AdvisoryFinding, PageSnapshot } from "../types.js";

export const AI_BUZZWORDS = [
  "revolutionize",
  "reimagine",
  "unleash",
  "elevate your",
  "next-generation",
  "next-gen",
  "seamless synergy",
  "seamlessly",
  "supercharge",
  "empower your",
  "transform your workflow",
  "today, tomorrow, and beyond",
  "unlock the full potential",
  "game-changing",
  "cutting-edge",
  "delve into",
  "tapestry of",
];

export const GENERIC_CTAS = [
  "get started",
  "learn more",
  "go further",
  "explore now",
  "discover more",
  "click here",
  "submit",
  "continue",
  "send",
  "sign up",
];

const FABRICATED_PROOF_PATTERNS: Array<{ label: string; regex: RegExp }> = [
  {
    label: "generic 'Trusted by N+' claim",
    regex: /\btrusted by\s+\d[\d,.]*[kKmM]?\+?\s+(?:teams|companies|developers|users|businesses|brands|customers)\b/gi,
  },
  {
    label: "generic 'Join N+ users' claim",
    regex: /\bjoin\s+\d[\d,.]*[kKmM]?\+?\s+(?:teams|companies|developers|users|founders|builders)\b/gi,
  },
  {
    label: "possible placeholder name",
    regex: /\b(?:Sarah Chen|Marcus Vance|Elena Rostova|Alex Rivera|David Kim|Acme Corp|TechCorp|InnovateCo)\b/g,
  },
  {
    label: "unverified 4.9/5 star rating boilerplate",
    regex: /\b4\.[89]\s*\/\s*5\s+(?:from|based on|across)\s+\d[\d,.]*\+?\s+reviews\b/gi,
  },
];

export function findFabricatedProof(text: string): string[] {
  const hits: string[] = [];
  for (const { label, regex } of FABRICATED_PROOF_PATTERNS) {
    const match = text.match(regex);
    if (match && match.length > 0) {
      hits.push(`${label}: "${match[0]}"`);
    }
  }
  return hits;
}

export function countEmDashes(text: string): number {
  return text.match(/(?:—|(?<=\s)--(?=\s))/g)?.length ?? 0;
}

export function findBuzzwords(text: string): string[] {
  const lower = text.toLowerCase().replace(/[^\S\n]+/g, " ");
  return AI_BUZZWORDS.filter((phrase) => new RegExp("\\b" + phrase + "\\b").test(lower));
}

export function findNegationCliches(text: string): string[] {
  const pattern = /\b(?:(?:it['’]s|it is|this is|we['’]re|they['’]re)\s+)?not\s+just\s+[^.!?\n]{1,60}?[.,;—–-]+\s*(?:it['’]s|it is|this is|we['’]re|they['’]re)\s+[^.!?\n]{1,60}/gi;
  return Array.from(text.matchAll(pattern), (match) => match[0].trim());
}

export function findGenericCtas(ctaTexts: string[]): string[] {
  const found = new Set<string>();
  for (const raw of ctaTexts) {
    const label = raw.toLowerCase().replace(/\s+/g, " ").replace(/[→↗›»>!]+\s*$/, "").trim();
    if (GENERIC_CTAS.includes(label)) found.add(raw.trim());
  }
  return [...found];
}

// Match whole claims on both sides so "10x" cannot be substantiated by "110x".
// A bare number needs grouping or at least four digits to count as a prominent metric.
const amount = /(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d+)?/.source;
const unit = /(?:\/[ \t]*(?:5|10|100)|[kmb]?\+|[%×x★]|[kmb]|seconds?|secs?|minutes?|mins?|hours?|hrs?|days?|weeks?|months?|years?|users?|teams?|customers?|companies|downloads?|reviews?)/.source;
const currency = String.raw`[$€£¥][ \t]*${amount}[kmb]?\+?`;
const quantity = String.raw`${amount}[ \t]*${unit}`;
const METRIC = new RegExp(
  String.raw`(?<![\w$€£¥.]|\d,)(?:${currency}|${quantity}|\d{1,3}(?:,\d{3})+|\d{4,})(?!\w|\.\d|,\d)`,
  "gi"
);

export function findUntracedNumerals(proseText: string, brief?: string): string[] {
  if (brief === undefined) return [];
  const normalize = (claim: string) => claim.toLowerCase().replace(/[\s,]/g, "");
  const seen = new Set(Array.from(brief.matchAll(METRIC), (match) => normalize(match[0])));
  const untraced: string[] = [];
  for (const [claim] of proseText.matchAll(METRIC)) {
    const key = normalize(claim);
    if (/^(?:19|20)\d{2}$/.test(key) || /^\d$/.test(key) || seen.has(key)) continue;
    seen.add(key);
    untraced.push(claim);
    if (untraced.length === 5) break;
  }
  return untraced;
}

export function detectWave2EditorialSlop(snapshot: PageSnapshot, brief?: string): string[] {
  const { bgHex, accentHex, displayFont } = snapshot.fingerprint;
  const parseHex = (hex: string): [number, number, number] | null => {
    const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
    if (!m) return null;
    const n = parseInt(m[1], 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  };
  const bg = parseHex(bgHex);
  const acc = parseHex(accentHex);
  if (!bg || !acc) return [];
  const [br, bgc, bb] = bg;
  const [ar, ag, ab] = acc;
  const isWarmCream = br >= 228 && bgc >= 220 && bb >= 198 && br - bb >= 10 && bgc >= bb;
  const isRustTerracotta = ar >= 140 && ar <= 235 && ag >= 50 && ag <= 135 && ab <= 75 && ar - ag >= 45 && ag > ab;
  const isSerif = /\b(?:serif|baskerville|fraunces|instrument serif|newsreader|playfair|spectral|georgia|garamond|merriweather|lora)\b/i.test(
    `${displayFont} ${snapshot.h1FontFamily}`
  );
  if (!(isWarmCream && isRustTerracotta && isSerif)) return [];

  // v4.0 Context Gate: Warm cream + rust + serif is emotionally authentic on hospitality, cafe, craft, and wellness brands!
  // Only flag when misapplied to B2B SaaS / software / enterprise tech (or when no warm domain cue exists in a tech brief).
  const contextText = `${brief ?? ""} ${snapshot.title} ${snapshot.h1Text}`;
  const isWarmCraftDomain =
    /\b(?:coffee|espresso|roast|bakery|cafe|bike|bicycle|workshop|craft|ceramic|wood|kitchen|restaurant|wine|vineyard|tailor|bookshop|hotel|boutique|salon|florist|clinic|physio|therapy|dental|wellness|massage|pilates|yoga)\b/i.test(
      contextText
    );
  const isTechOrSaasDomain =
    /\b(?:saas|api|cloud|devops|analytics|crm|cybersecurity|kubernetes|fintech|dashboard|software|platform|postgres|sql|developer)\b/i.test(
      contextText
    );
  if (isWarmCraftDomain && !isTechOrSaasDomain) return [];

  return [`Warm cream (${bgHex}) + rust/terracotta (${accentHex}) + serif (${displayFont || "serif"})`];
}

export function analyzeAdvisories(
  snapshot: PageSnapshot,
  brief?: string,
  mode: "persuade" | "operate" | "read" | "experience" = "persuade",
  proofClass: "auto" | "photo-led" | "artifact-led" | "data-viz-led" | "editorial-led" = "auto"
): AdvisoryFinding[] {
  const { proseText, ctaTexts, slopCopRaw, journey } = snapshot;
  const findings: AdvisoryFinding[] = [];
  function advise(kind: AdvisoryFinding["kind"], evidence: string[], title: string, detail: string, fix: string) {
    if (evidence.length) {
      findings.push({ id: kind, kind, title, detail, fix, evidence: evidence.slice(0, 5).join(" · ") });
    }
  }

  advise("ai-buzzwords", findBuzzwords(proseText), "Vague marketing language",
    "These phrases leave the outcome unclear.", "Describe a specific task and its result.");
  advise("negation-cliche", findNegationCliches(proseText), "Formulaic contrast",
    "The sentence delays the main point.", "Lead with what the reader can do.");
  advise("generic-cta", findGenericCtas(ctaTexts), "Vague action labels",
    "These labels leave the next step unclear.", "Name the action and what happens next.");
  advise("fabricated-proof", findFabricatedProof(proseText), "Verify social proof",
    "These claims resemble common placeholders.", "Check the original source for each claim or remove it.");

  const dashes = countEmDashes(proseText);
  if (dashes >= 5) {
    advise("emdash-spam", [String(dashes)], "Frequent em dashes",
      "Repeated breaks interrupt the prose.", "Split long sentences where the thought changes.");
  }
  if (slopCopRaw.eyebrowLabelCount > 6) {
    advise("eyebrow-clutter", [String(slopCopRaw.eyebrowLabelCount)], "Repeated labels above headings",
      "Extra labels can compete with section headings.", "Keep only labels that help readers navigate.");
  }
  if (slopCopRaw.dottedWireframeCount > 0) {
    advise("dotted-wireframe", [String(slopCopRaw.dottedWireframeCount)], "Possible placeholder panels",
      "Dotted outlines can suggest unfinished content.", "Replace placeholders with a real example or remove them.");
  }
  advise("untraced-numerals", findUntracedNumerals(proseText, brief), "Metrics missing from the brief",
    "Operational numbers (prices, hours, capacities) belong in complete business scaffolds as editable placeholders; unverified hype stats (ratings, %, user counts) do not.",
    "List editable operational figures in your handoff checklist for the owner to confirm, and remove any unverified hype metrics.");
  if (journey.hasForm && journey.formAppearsSimulated) {
    advise("simulated-form", ["Local submit handler"], "Form uses a local preview handler",
      "The form handles submission client-side for previewing the flow.",
      "Wire the form action to a live endpoint before production launch and note it in your handoff summary (do not clutter the live UI with 'Local demo — nothing is sent' banners).");
  }
  const crudeSvgs = snapshot.fingerprint.perceptual?.crudeSvgIllustrationCount ?? 0;
  if (crudeSvgs > 0) {
    advise("crude-svg-placeholder", [String(crudeSvgs)], "Low-primitive SVG illustration detected",
      "Large basic SVG drawings can read as placeholder programmer art on physical or brand pages.",
      "Replace with real photography, bespoke artwork, or mark genuine technical diagrams/charts with data-chart or data-map.");
  }
  advise(
    "wave2-editorial-slop",
    detectWave2EditorialSlop(snapshot, brief),
    "Wave-2 AI editorial palette cliché on non-craft domain",
    "Warm beige/cream combined with burnt rust/terracotta and serif display headings is a common LLM default when avoiding purple SaaS.",
    "Use the business's authentic brand colors unless warm editorial craft genuinely fits this domain."
  );
  const gridStreak = snapshot.fingerprint.perceptual?.repeatedSectionGridStreak ?? 0;
  if (gridStreak >= 3) {
    advise(
      "section-rhythm-monotony",
      [`${gridStreak} consecutive sections share the same multi-column grid`],
      "Repeated multi-column section rhythm",
      "Stacking 3 or more consecutive sections with the exact same column grid creates a monotonous B2B template cadence.",
      "Break the rhythm with an asymmetric split, horizontal route timeline, full-width visual strip, or single featured spotlight band."
    );
  }

  // v3.1 deterministic craft & UX advisories (from 6-agent consensus)
  const perceptual = snapshot.fingerprint.perceptual;
  if ((perceptual?.colorOnlyStatusCount ?? 0) > 0) {
    advise(
      "color-only-status",
      [`${perceptual!.colorOnlyStatusCount} status indicator(s) rely on color alone`],
      "Color-only status indicators (WCAG 1.4.1)",
      "Status dots or badges without a visible word, aria-label, or shape/icon fail color-blind and monochrome legibility.",
      "Pair every status color with a short label, icon, or distinct shape."
    );
  }
  if ((perceptual?.competingPrimaryCtaBands ?? 0) > 0) {
    advise(
      "competing-primary-ctas",
      [`${perceptual!.competingPrimaryCtaBands} viewport band(s) have 3+ solid accent CTAs`],
      "Multiple competing primary CTAs in the same band",
      "Giving multiple actions equal filled accent weight flattens visual hierarchy and slows user decisions.",
      "Keep one primary solid-accent action per band and demote secondary actions to outlined or text-link styles."
    );
  }
  if (snapshot.h1FontSizePx > 0 && snapshot.bodyFontSizePx > 0) {
    const ratio = Number((snapshot.h1FontSizePx / snapshot.bodyFontSizePx).toFixed(2));
    const minRatio =
      mode === "experience" ? 2.5 : mode === "persuade" ? 2.0 : mode === "read" ? 1.8 : 1.35;
    if (ratio < minRatio) {
      advise(
        "timid-h1-scale",
        [`H1/body ratio ${ratio}x (${Math.round(snapshot.h1FontSizePx)}px / ${Math.round(snapshot.bodyFontSizePx)}px; floor ${minRatio}x for ${mode})`],
        "Timid headline-to-body scale contrast",
        "Weak display scale makes the page scan flat in grayscale and lowers perceived hierarchy.",
        `Increase H1 size to at least ${minRatio}x the body size for ${mode} mode with tight heading line-height (1.05–1.2).`
      );
    }
  }
  if ((perceptual?.missingFocusVisibleCount ?? 0) > 0) {
    advise(
      "missing-focus-visible",
      [`${perceptual!.missingFocusVisibleCount} tabbed control(s) showed no visible focus ring`],
      "Missing visible keyboard focus indicator",
      "Stripping default outlines without an on-brand :focus-visible ring harms keyboard usability and craft finish.",
      "Add a clear :focus-visible outline or ring (2px solid with offset) on all interactive links and buttons."
    );
  }
  if ((perceptual?.hoverOnlyInteractiveCount ?? 0) > 0) {
    advise(
      "hover-only-touch-trap",
      [`${perceptual!.hoverOnlyInteractiveCount} control(s) appear hidden at rest until hover`],
      "Hover-gated controls unreachable on touch screens",
      "Actions hidden at opacity: 0 until desktop :hover cannot be discovered by phone and tablet visitors.",
      "Keep essential actions visible at rest or expose them on tap/focus inside @media (hover: none)."
    );
  }
  if (mode === "persuade" && (perceptual?.aboveFoldFormRequiredFields ?? 0) >= 6) {
    advise(
      "high-friction-form",
      [`${perceptual!.aboveFoldFormRequiredFields} required fields inside an above-the-fold form`],
      "High-friction intake form before first value",
      "Demanding 6+ required fields immediately on arrival spikes drop-off before visitors experience value.",
      "Deliver a concrete answer, preview, or lightweight 1-to-3 field interactive step before requesting full contact details."
    );
  }

  // v4.0 Human-Feel Advisories: Anti-Stuffing, Breathing Room, Motion Vitality & Photo Craft
  if (mode === "persuade" || mode === "read") {
    const foldWords = perceptual?.aboveFoldWordCount ?? 0;
    const foldUnits = perceptual?.foldVisualUnits ?? 0;
    const foldImgs = perceptual?.foldDistinctImageFrames ?? 0;
    if (foldWords > 125 || (foldUnits >= 5 && foldWords > 65) || (foldImgs >= 3 && foldWords > 50)) {
      advise(
        "fold-overstuffed",
        [`${foldWords} words · ${foldUnits} competing units · ${foldImgs} image frames in 1440x900 fold`],
        "Hero fold feels visually stuffed",
        "Too many competing blocks, extra thumbnails, or text columns in the opening viewport crowd the eye and kill calm vibe.",
        "Apply Steve Jobs' Subtraction Pass: keep 1 focal visual, 1 crisp statement, and 1 primary CTA in the fold — move secondary info below."
      );
    }
    const nested = perceptual?.nestedBoxSoupSections ?? 0;
    const overBoxed = perceptual?.overBoxedSections ?? 0;
    if (nested > 0 || overBoxed > 0) {
      advise(
        "nested-box-soup",
        [`${nested} section(s) with 3+ nested boxes · ${overBoxed} over-boxed section(s)`],
        "Box-in-box clutter reduces breathing room",
        "Wrapping content in nested bordered cards leaves less than 30% open canvas and feels rigid.",
        "Strip inner card borders and separate groups with whitespace (48–96px) or subtle tonal surface steps."
      );
    }
    if ((perceptual?.crampedPaddingSections ?? 0) > 0) {
      advise(
        "cramped-section-padding",
        [`${perceptual!.crampedPaddingSections} content section(s) have < 48px vertical padding`],
        "Cramped vertical section pacing",
        "Tight vertical padding between major bands compresses visual rhythm and makes the page feel rushed.",
        "Give major content bands >= 64–96px vertical padding so each idea has room to breathe."
      );
    }
  }

  if (mode === "persuade" || mode === "experience") {
    const transRatio = perceptual?.interactiveWithTransitionRatio;
    const keyframes = perceptual?.cssKeyframeCount ?? 0;
    if (transRatio !== undefined && transRatio < 0.35 && keyframes === 0) {
      advise(
        "static-lifeless-page",
        [`${Math.round(transRatio * 100)}% of controls have transitions · 0 @keyframes rules`],
        "Page lacks living motion and tactile feedback",
        "Completely static pages feel stiff compared to crafted interfaces with restrained hover, press, and scroll transitions.",
        "Add GPU-composited hover/press transitions (150–260ms cubic-bezier(0.16, 1, 0.3, 1)) and 1 subtle domain signature motion honoring prefers-reduced-motion."
      );
    }
  }

  if ((perceptual?.photoQualityIssues?.length ?? 0) > 0) {
    advise(
      "photo-quality-mismatch",
      perceptual!.photoQualityIssues!,
      "Image craft or resolution defect (Plywood Effect)",
      "Upscaled, squashed, or low-resolution hero images immediately drag down perceived quality for the whole page.",
      "Use sharp, properly cropped (>= 1000px hero, object-fit: cover) curated photography or cohesive bespoke vector artwork."
    );
  }

  // v5.0 L.I.F.T. Rhythm & Contrast-vs-Uniformity Advisory: catch dry consecutive hairline-only text sections
  if ((mode === "persuade" || mode === "experience") && (perceptual?.hairlineOnlySectionStreak ?? 0) >= 3) {
    advise(
      "hairline-text-monotony",
      [`${perceptual!.hairlineOnlySectionStreak} consecutive text-only bands share one flat background with zero media, icons, or tonal cards`],
      "Dry hairline text-list monotony (too much uniformity)",
      "Stacking 3+ flat text sections with only 1px dividers makes a business site feel like a cold spec sheet instead of an inviting experience.",
      "Introduce a tonal surface shift, crisp line icons, soft tonal offer/room cards, or an asymmetric photo+story band to restore L.I.F.T. visual rhythm."
    );
  }

  // v6.0 Wave-3 Editorial Slop & Data-Viz Craft Advisories
  if ((perceptual?.duplicatePhotoSrcCount ?? 0) > 0) {
    advise(
      "duplicate-photo-reuse",
      perceptual!.duplicatePhotoSamples ?? [`${perceptual!.duplicatePhotoSrcCount} repeated photo asset(s)`],
      "Same photograph repeated across multiple cards",
      "Reusing an identical image across adjacent room/product/feature cards immediately reads as an unfinished template.",
      "Assign 1 unique photograph per visual slot or switch to a single-frame interactive room/item switcher."
    );
  }
  if ((perceptual?.italicHeadingCount ?? 0) >= 4) {
    advise(
      "italic-heading-spam",
      [`${perceptual!.italicHeadingCount} headings repeat the inline italic emphasis gimmick`],
      "Wave-3 AI editorial tell: repeated inline italic headings",
      "Applying roman + colored italic emphasis to 4+ consecutive section headings makes editorial typography feel mechanical.",
      "Reserve display italic emphasis for at most 1–2 focal moments (Hero + 1 anchor section) and keep remaining headings crisp and upright."
    );
  }
  const expectsDataViz =
    proofClass === "data-viz-led" ||
    (mode === "operate" &&
      /\b(?:chart|graph|analytics|telemetry|revenue|cohort|treasury|energy|grid|metrics|forecast|dashboard)\b/i.test(
        brief ?? ""
      ));
  if (expectsDataViz && (perceptual?.dataVizElementCount ?? 0) === 0) {
    advise(
      "dashboard-viz-missing",
      ["0 interactive SVG/Canvas chart plots detected on a data-viz dashboard"],
      "Analytics workspace lacks real data visualizations",
      "Operational analytics dashboards should visualize trends and breakdowns directly rather than showing only static text boxes.",
      "Add at least 2 real SVG or Canvas data visualizations (e.g., time-series line/area chart + category breakdown) with axes, units, legends, and interactive hover tooltips."
    );
  }

  return findings;
}
