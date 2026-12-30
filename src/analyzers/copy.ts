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

export function detectWave2EditorialSlop(snapshot: PageSnapshot): string[] {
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
  // Warm cream/beige canvas (high lightness, noticeably warmer R/G than B)
  const isWarmCream = br >= 228 && bgc >= 220 && bb >= 198 && br - bb >= 10 && bgc >= bb;
  // Burnt rust / terracotta accent (warm red-orange, moderate saturation)
  const isRustTerracotta = ar >= 140 && ar <= 235 && ag >= 50 && ag <= 135 && ab <= 75 && ar - ag >= 45 && ag > ab;
  const isSerif = /\b(?:serif|baskerville|fraunces|instrument serif|newsreader|playfair|spectral|georgia|garamond|merriweather|lora)\b/i.test(
    `${displayFont} ${snapshot.h1FontFamily}`
  );
  if (isWarmCream && isRustTerracotta && isSerif) {
    return [`Warm cream (${bgHex}) + rust/terracotta (${accentHex}) + serif (${displayFont || "serif"})`];
  }
  return [];
}

export function analyzeAdvisories(snapshot: PageSnapshot, brief?: string): AdvisoryFinding[] {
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
    "These claims need a source.", "Verify the numbers before publishing or remove them.");
  if (journey.hasForm && journey.formAppearsSimulated) {
    advise("simulated-form", ["Local submit handler"], "Form appears to simulate submission",
      "The handler appears to keep submissions local.", "Label the form as a demo or local-only before users enter data.");
  }
  const crudeSvgs = snapshot.fingerprint.perceptual?.crudeSvgIllustrationCount ?? 0;
  if (crudeSvgs > 0) {
    advise("crude-svg-placeholder", [String(crudeSvgs)], "Low-primitive SVG illustration detected",
      "Large basic SVG drawings can read as placeholder programmer art on physical or brand pages.",
      "Replace with real photography, bespoke artwork, or mark genuine technical diagrams/charts with data-chart or data-map.");
  }
  advise(
    "wave2-editorial-slop",
    detectWave2EditorialSlop(snapshot),
    "Wave-2 AI editorial palette cliché detected",
    "Warm beige/cream combined with burnt rust/terracotta and serif display headings is a common LLM default when avoiding purple SaaS.",
    "Use the business's authentic brand colors (e.g., pure white + cool slate + brand primary) unless warm editorial cream genuinely fits the domain."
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
  return findings;
}
