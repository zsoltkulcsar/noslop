import { createHash } from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import type {
  ArchetypeId,
  ChromeSilhouette,
  DesignFingerprint,
  DesignGenome,
  MotionGrammar,
  MotionIntensity,
  ProofClass,
  ScrollChoreography,
  ShapeLanguage,
  SlopDistanceResult,
  SurfaceMode,
} from "../types.js";

export interface LedgerEntry {
  brand?: string;
  briefHash: string;
  timestamp: string;
  fingerprint: DesignFingerprint;
  genomeSeed?: string;
}

export interface SampleGenomesOptions {
  brief: string;
  mode?: SurfaceMode;
  archetype?: ArchetypeId;
  proofClass?: Exclude<ProofClass, "auto">;
  style?: string;
  referenceHint?: string;
  count?: number;
  ledgerPath?: string;
  excludeLast?: boolean;
  seedOverride?: string;
}

export interface PopularStyleInfo {
  id: string;
  name: string;
  bestFor: string;
  polarity: DesignGenome["polarity"];
  motionGrammar: MotionGrammar;
  shapeLanguage: ShapeLanguage;
  scrollChoreography: ScrollChoreography;
}

interface TypographyOption {
  family: string;
  display: string;
  body: string;
  mono?: string;
  archetypes: ArchetypeId[];
  googleFontsUrl: string;
}

interface VisualWorldOption {
  id: string;
  styleId: string;
  name: string;
  bestFor: string;
  warmth: "warm" | "cool" | "neutral" | "dark";
  polarity: DesignGenome["polarity"];
  chromeSilhouette: ChromeSilhouette;
  macrostructure: string;
  motionGrammar: MotionGrammar;
  shapeLanguage: ShapeLanguage;
  scrollChoreography: ScrollChoreography;
  colorDirection: DesignGenome["colorDirection"];
  focalTemplate: Record<Exclude<ProofClass, "auto">, string>;
  signatureDetail: string;
}

// 8 curated, emotionally distinct Visual Worlds / Popular Style Presets (selectable via --style or /noslop style <id>).
const VISUAL_WORLDS: VisualWorldOption[] = [
  {
    id: "human-care-hospitality",
    styleId: "human-care",
    name: "Sunlit Human Care & Hospitality",
    bestFor: "Boutique hotels, clinics, physiotherapy, dental studios, spas, wellness retreats, dining",
    warmth: "warm",
    polarity: "human-care",
    chromeSilhouette: "minimal-inline-header",
    macrostructure: "organic-warm-split",
    motionGrammar: "calm-organic",
    shapeLanguage: "organic-soft",
    scrollChoreography: "image-expand-scroll",
    colorDirection: {
      name: "Sunlit Warm Alabaster + Deep Botanical Slate + Soft Sand Tonal Surface + Calm Terracotta/Teal Accent",
      heroBg: "#FCFBF8",
      heroInk: "#172622",
      bodyBg: "#FCFBF8",
      surface: "#F2EDE3",
      ink: "#172622",
      muted: "#4A5A54",
      accent: "#1C6B5A",
      accentInk: "#FFFFFF",
      deriveFromHeroPhoto: true,
    },
    focalTemplate: {
      "photo-led": "Inviting daylight hero framing warm human hospitality or lived atmosphere inside organic rounded frames (16-24px), clean icons, and tactile booking clarity",
      "artifact-led": "Warm daylight entry leading smoothly into an interactive booking, stay-matcher, or care planner on soft sand surfaces",
      "data-viz-led": "Calm sunlit operational workspace pairing clear KPI figures with soft-framed SVG/Canvas charts and scannable status pills",
      "editorial-led": "Approachable sunlit layout with organic curves, soft tonal band shifts, and calm scanning rhythm",
    },
    signatureDetail: "Organic rounded framing (16-24px), clean line icons, soft tonal surface shifts, and gentle image-expand-on-scroll",
  },
  {
    id: "warm-craft-atelier",
    styleId: "warm-craft",
    name: "Warm Craft Atelier",
    bestFor: "Cafes, bakeries, workshops, boutiques, studios, artisan food & drink, boutique inns",
    warmth: "warm",
    polarity: "warm-craft",
    chromeSilhouette: "minimal-inline-header",
    macrostructure: "warm-editorial-split",
    motionGrammar: "calm-organic",
    shapeLanguage: "organic-soft",
    scrollChoreography: "hover-wave-gallery",
    colorDirection: {
      name: "Unbleached Warm Linen + Espresso Charcoal + Roasted Terracotta/Brass",
      heroBg: "#F6F1E7",
      heroInk: "#1E1815",
      bodyBg: "#F6F1E7",
      surface: "#EDE5D8",
      ink: "#1E1815",
      muted: "#574B42",
      accent: "#A84422",
      accentInk: "#FFFFFF",
      deriveFromHeroPhoto: true,
    },
    focalTemplate: {
      "photo-led": "Airy warm linen opening pairing expressive serif headline + cohesive warm-lit photography or bespoke craft illustration",
      "artifact-led": "Warm editorial statement introducing a calm, tactile interactive tool framed on soft stone",
      "data-viz-led": "Warm paper operational console with high-contrast data plots, crisp tabular numbers, and tactile filter pills",
      "editorial-led": "Spacious book-like linen spread with generous margins, italic emphasis, and unhurried pacing",
    },
    signatureDetail: "Warm tonal surface steps (zero harsh black borders), subtle scroll choreography, and 1 bespoke tactile brand emblem",
  },
  {
    id: "sunlit-wellness-editorial",
    styleId: "sunlit-editorial",
    name: "Sunlit Botanical & Wellness Editorial",
    bestFor: "Physiotherapy, dental, clinics, wellness, retreats, healthcare, boutique hospitality",
    warmth: "warm",
    polarity: "sunlit-editorial",
    chromeSilhouette: "minimal-inline-header",
    macrostructure: "calm-sunlit-asymmetry",
    motionGrammar: "calm-organic",
    shapeLanguage: "editorial-framed",
    scrollChoreography: "sticky-overlap-reveal",
    colorDirection: {
      name: "Sunlit Chalk + Deep Pine Ink + Oat Stone + Calm Sage Accent",
      heroBg: "#FAF8F3",
      heroInk: "#172B22",
      bodyBg: "#FAF8F3",
      surface: "#EFECE3",
      ink: "#172B22",
      muted: "#4A5D54",
      accent: "#1F624C",
      accentInk: "#FFFFFF",
      deriveFromHeroPhoto: true,
    },
    focalTemplate: {
      "photo-led": "Luminous sunlit hero with generous breathing room, calm pine serif/humanist type, and warm daylight photography or anatomical line craft",
      "artifact-led": "Calm daylight clinical/wellness entry leading into a clean, reassuring interactive assessment",
      "data-viz-led": "Light editorial analytics view pairing calm botanical contrast with clean trend charts and drilldown tables",
      "editorial-led": "Quiet, airy editorial canvas with calm sage accents and effortless scanning rhythm",
    },
    signatureDetail: "Soft organic curves, generous 88px+ vertical section breathing room, and reassuring calm-organic reveals",
  },
  {
    id: "crisp-modern-enterprise",
    styleId: "modern-enterprise",
    name: "Crisp Modern Enterprise",
    bestFor: "B2B logistics, finance, SaaS, dispatch, operations, commercial services",
    warmth: "cool",
    polarity: "crisp-enterprise",
    chromeSilhouette: "minimal-inline-header",
    macrostructure: "asymmetric-framed-hero",
    motionGrammar: "kinetic-precision",
    shapeLanguage: "architectural-crisp",
    scrollChoreography: "interactive-domain-widget",
    colorDirection: {
      name: "Pure White + Cool Ice Surface + Deep Navy & Brand Primary",
      heroBg: "#FFFFFF",
      heroInk: "#0A1628",
      bodyBg: "#FFFFFF",
      surface: "#F4F7FA",
      ink: "#0B1320",
      muted: "#334155",
      accent: "#006838",
      accentInk: "#FFFFFF",
      deriveFromHeroPhoto: false,
    },
    focalTemplate: {
      "photo-led": "Bright asymmetric split pairing crisp high-contrast sans typography on pure white with a sharp, un-scrimmed framed photograph",
      "artifact-led": "Pure white opening statement leading directly into a live interactive product console framed in cool ice-slate",
      "data-viz-led": "High-clarity pure white operational dashboard with KPI strip, interactive multi-series charts, and live filterable table + detail drawer",
      "editorial-led": "High-clarity pure white opening spread with oversized sans headline and crisp hairline data dividers",
    },
    signatureDetail: "Bright un-scrimmed photography + alternating full-bleed navy proof bands and crisp white operational surfaces",
  },
  {
    id: "stark-swiss-grid",
    styleId: "swiss-grid",
    name: "Stark Swiss Architectural Grid",
    bestFor: "Architecture, engineering, industrial design, technical agencies, portfolios",
    warmth: "cool",
    polarity: "swiss-grid",
    chromeSilhouette: "editorial-masthead",
    macrostructure: "swiss-modular-grid",
    motionGrammar: "tactile-physical",
    shapeLanguage: "architectural-crisp",
    scrollChoreography: "horizontal-showcase-band",
    colorDirection: {
      name: "Stark Pure White + Jet Black Ink + Surgical Brand Accent",
      heroBg: "#FFFFFF",
      heroInk: "#09090B",
      bodyBg: "#FFFFFF",
      surface: "#F7F8FA",
      ink: "#09090B",
      muted: "#27272A",
      accent: "#0055A4",
      accentInk: "#FFFFFF",
      deriveFromHeroPhoto: false,
    },
    focalTemplate: {
      "photo-led": "Monumental black typographic headline band above a crisp, full-width un-scrimmed panoramic photograph with zero dark overlay",
      "artifact-led": "Strict 12-column exposed 1px hairline grid framing an interactive software artifact with zero decorative cards",
      "data-viz-led": "Surgical 12-column Swiss telemetry console with crisp SVG charts, tabular-nums ledger, and zero ornamental chrome",
      "editorial-led": "Asymmetric Swiss print proportions with monumental black type, 1px rules, and zero muted gray body text",
    },
    signatureDetail: "Strict 1px architectural hairlines, stark black-on-white typography, and varied column ratios on every band",
  },
  {
    id: "high-contrast-band-split",
    styleId: "split-cinema",
    name: "Full-Bleed Atmospheric Hero into Daylight",
    bestFor: "Flagship clinics, hotels, travel, automotive, high-trust consumer brands",
    warmth: "neutral",
    polarity: "split-contrast",
    chromeSilhouette: "transparent-overlay-nav",
    macrostructure: "hero-into-workbench",
    motionGrammar: "calm-organic",
    shapeLanguage: "editorial-framed",
    scrollChoreography: "image-expand-scroll",
    colorDirection: {
      name: "Deep Atmospheric Hero -> Crisp Daylight Canvas + Signature Accent",
      heroBg: "#0D1B2A",
      heroInk: "#FFFFFF",
      bodyBg: "#FFFFFF",
      surface: "#F3F6F9",
      ink: "#0F172A",
      muted: "#475569",
      accent: "#0F766E",
      accentInk: "#FFFFFF",
      deriveFromHeroPhoto: true,
    },
    focalTemplate: {
      "photo-led": "Immersive full-viewport atmospheric opening band transitioning smoothly into bright, calm daylight chapters below",
      "artifact-led": "Deep sapphire opening band snapping cleanly into a high-density pure-white interactive workbench",
      "data-viz-led": "High-contrast command summary header transitioning cleanly into a crisp daylight multi-chart operational workspace",
      "editorial-led": "High-contrast atmospheric manifesto opening directly into a spacious daylight narrative",
    },
    signatureDetail: "Cinematic dark-to-daylight horizon transition + transparent overlay header settling cleanly on scroll",
  },
  {
    id: "dark-material-atelier",
    styleId: "dark-atelier",
    name: "Dark Material Studio",
    bestFor: "Developer tools, AI products, hardware, audio, luxury watches, dark SaaS",
    warmth: "dark",
    polarity: "dark-material",
    chromeSilhouette: "split-rail-nav",
    macrostructure: "split-height-showcase",
    motionGrammar: "tactile-physical",
    shapeLanguage: "architectural-crisp",
    scrollChoreography: "sticky-overlap-reveal",
    colorDirection: {
      name: "Tinted Obsidian + Lighter Elevated Surfaces + Chalk Ink + Crisp Accent",
      heroBg: "#09090B",
      heroInk: "#FAFAFA",
      bodyBg: "#09090B",
      surface: "#18181B",
      ink: "#FAFAFA",
      muted: "#CBD5E1",
      accent: "#22C55E",
      accentInk: "#052E16",
      deriveFromHeroPhoto: true,
    },
    focalTemplate: {
      "photo-led": "Asymmetric dark studio showcase pairing moody macro photography with crisp elevated controls",
      "artifact-led": "High-contrast obsidian studio canvas spotlighting a live interactive artifact or CLI workbench",
      "data-viz-led": "High-contrast dark telemetry workspace (#09090B -> #18181B) with luminous crisp multi-series charts, tabular-nums KPIs, and live drilldown drawer",
      "editorial-led": "Crisp dark studio monograph with generous whitespace and lightness-stepped elevation",
    },
    signatureDetail: "Elevation via surface lightness (#09090B -> #18181B -> #27272A), tactile hover micro-motion, crisp 1px hairlines",
  },
  {
    id: "indie-editorial-zine",
    styleId: "bold-zine",
    name: "Indie Editorial Zine",
    bestFor: "Independent shops, events, cycling/skate/music culture, creative studios",
    warmth: "neutral",
    polarity: "bold-zine",
    chromeSilhouette: "minimal-inline-header",
    macrostructure: "poster-editorial-split",
    motionGrammar: "tactile-physical",
    shapeLanguage: "editorial-framed",
    scrollChoreography: "hover-wave-gallery",
    colorDirection: {
      name: "Poster Off-White + Pitch Ink + Punchy Editorial Accent",
      heroBg: "#FAFAF7",
      heroInk: "#0A0A0A",
      bodyBg: "#FAFAF7",
      surface: "#F1F1EC",
      ink: "#0A0A0A",
      muted: "#404040",
      accent: "#C8371D",
      accentInk: "#FFFFFF",
      deriveFromHeroPhoto: false,
    },
    focalTemplate: {
      "photo-led": "Oversized poster typography paired with crisp documentary photography and a tactile sticker/stamp accent",
      "artifact-led": "Bold poster statement anchoring a punchy, tactile interactive experience",
      "data-viz-led": "Bold editorial data-journalism dashboard with crisp oversized KPIs and high-contrast graphic plots",
      "editorial-led": "High-energy print zine layout with bold typographic contrast and rhythmic full-width ticker/rail breaks",
    },
    signatureDetail: "Monumental display scale, tactile sticker/seal badge, and crisp high-contrast horizontal journey rails",
  },
];

export function listPopularStyles(): PopularStyleInfo[] {
  return VISUAL_WORLDS.map((w) => ({
    id: w.styleId,
    name: w.name,
    bestFor: w.bestFor,
    polarity: w.polarity,
    motionGrammar: w.motionGrammar,
    shapeLanguage: w.shapeLanguage,
    scrollChoreography: w.scrollChoreography,
  }));
}

// 14 commercial-safe OFL / Fontshare foundry typography pairings routed by context archetype — zero templated defaults!
const TYPOGRAPHY_OPTIONS: TypographyOption[] = [
  {
    family: "editorial-serif-grotesk",
    display: "Newsreader",
    body: "DM Sans",
    archetypes: ["story-brand", "local-commerce"],
    googleFontsUrl:
      "https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600&family=Newsreader:ital,opsz,wght@0,6..72,400;0,6..72,500;0,6..72,600;1,6..72,400&display=swap",
  },
  {
    family: "foundry-boska-switzer",
    display: "Boska",
    body: "Switzer",
    archetypes: ["story-brand"],
    googleFontsUrl:
      "https://api.fontshare.com/v2/css?f[]=boska@400,500,700&f[]=switzer@400,500,600&display=swap",
  },
  {
    family: "foundry-sentient-general",
    display: "Sentient",
    body: "General Sans",
    archetypes: ["story-brand", "local-commerce"],
    googleFontsUrl:
      "https://api.fontshare.com/v2/css?f[]=sentient@400,500,700&f[]=general-sans@400,500,600&display=swap",
  },
  {
    family: "foundry-cabinet-satoshi",
    display: "Cabinet Grotesk",
    body: "Satoshi",
    mono: "JetBrains Mono",
    archetypes: ["product-saas", "workspace-dashboard"],
    googleFontsUrl:
      "https://api.fontshare.com/v2/css?f[]=cabinet-grotesk@500,700,800&f[]=satoshi@400,500,700&display=swap",
  },
  {
    family: "foundry-clash-jakarta",
    display: "Clash Display",
    body: "Plus Jakarta Sans",
    archetypes: ["story-brand", "product-saas"],
    googleFontsUrl:
      "https://api.fontshare.com/v2/css?f[]=clash-display@500,600,700&f[]=plus-jakarta-sans@400,500,600&display=swap",
  },
  {
    family: "cormorant-jakarta",
    display: "Cormorant Garamond",
    body: "Plus Jakarta Sans",
    archetypes: ["story-brand", "local-commerce"],
    googleFontsUrl:
      "https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400&family=Plus+Jakarta+Sans:wght@400;500;600&display=swap",
  },
  {
    family: "instrument-serif-hanken",
    display: "Instrument Serif",
    body: "Hanken Grotesk",
    archetypes: ["story-brand", "local-commerce"],
    googleFontsUrl:
      "https://fonts.googleapis.com/css2?family=Hanken+Grotesk:wght@400;500;600&family=Instrument+Serif:ital@0;1&display=swap",
  },
  {
    family: "fraunces-dm-sans",
    display: "Fraunces",
    body: "DM Sans",
    archetypes: ["local-commerce", "story-brand"],
    googleFontsUrl:
      "https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600&family=Fraunces:ital,opsz,wght@0,9..144,400;0,9..144,600;1,9..144,400&display=swap",
  },
  {
    family: "neo-grotesk-humanist",
    display: "Outfit",
    body: "Manrope",
    mono: "JetBrains Mono",
    archetypes: ["product-saas", "workspace-dashboard", "local-commerce"],
    googleFontsUrl:
      "https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500&family=Manrope:wght@400;500;600&family=Outfit:wght@500;600;700&display=swap",
  },
  {
    family: "industrial-slab-sans",
    display: "Bitter",
    body: "IBM Plex Sans",
    mono: "JetBrains Mono",
    archetypes: ["product-saas", "workspace-dashboard", "local-commerce"],
    googleFontsUrl:
      "https://fonts.googleapis.com/css2?family=Bitter:wght@500;600;700&family=IBM+Plex+Sans:wght@400;500;600&family=JetBrains+Mono:wght@400;500&display=swap",
  },
  {
    family: "classic-serif-sans",
    display: "Libre Baskerville",
    body: "Work Sans",
    archetypes: ["story-brand", "local-commerce"],
    googleFontsUrl:
      "https://fonts.googleapis.com/css2?family=Libre+Baskerville:wght@400;700&family=Work+Sans:wght@400;500;600&display=swap",
  },
  {
    family: "architectural-display",
    display: "Sora",
    body: "Public Sans",
    mono: "IBM Plex Mono",
    archetypes: ["product-saas", "workspace-dashboard"],
    googleFontsUrl:
      "https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500&family=Public+Sans:wght@400;500;600&family=Sora:wght@500;600;700&display=swap",
  },
  {
    family: "literary-serif",
    display: "Spectral",
    body: "Karla",
    archetypes: ["story-brand", "local-commerce"],
    googleFontsUrl:
      "https://fonts.googleapis.com/css2?family=Karla:wght@400;500;600&family=Spectral:ital,wght@0,400;0,500;0,600;1,400&display=swap",
  },
  {
    family: "sharp-humanist",
    display: "Instrument Sans",
    body: "Source Sans 3",
    mono: "JetBrains Mono",
    archetypes: ["workspace-dashboard", "product-saas"],
    googleFontsUrl:
      "https://fonts.googleapis.com/css2?family=Instrument+Sans:wght@500;600;700&family=JetBrains+Mono:wght@400;500&family=Source+Sans+3:wght@400;500;600&display=swap",
  },
];

export function getDefaultLedgerPath(): string {
  return path.join(os.homedir(), ".noslop", "ledger.json");
}

export function loadLedger(ledgerPath = getDefaultLedgerPath()): LedgerEntry[] {
  if (!fs.existsSync(ledgerPath)) return [];
  try {
    const raw = fs.readFileSync(ledgerPath, "utf-8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as LedgerEntry[]) : [];
  } catch {
    return [];
  }
}

export function recordFingerprintInLedger(
  entry: LedgerEntry,
  ledgerPath = getDefaultLedgerPath()
): void {
  const existing = loadLedger(ledgerPath);
  const next = [...existing.slice(-49), entry];
  fs.mkdirSync(path.dirname(ledgerPath), { recursive: true });
  fs.writeFileSync(ledgerPath, JSON.stringify(next, null, 2) + "\n", "utf-8");
}

function hashToBytes(input: string): Buffer {
  return createHash("sha256").update(input).digest();
}

function densityForMode(mode: SurfaceMode): DesignGenome["density"] {
  if (mode === "operate") return "compact";
  if (mode === "read" || mode === "experience") return "airy";
  return "balanced";
}

export function inferArchetype(brief: string, mode: SurfaceMode): ArchetypeId {
  const lower = brief.toLowerCase();
  if (
    mode === "operate" ||
    /\b(?:dashboard|analytics|telemetry|console|workspace|admin|crm|erp|dispatch|monitor|monitoring|metrics|charts?|graphs?|portfolio tracker|treasury|ledger|grid ops|command center|pipeline|ops portal|control room)\b/.test(
      lower
    )
  ) {
    return "workspace-dashboard";
  }
  if (
    mode === "experience" ||
    /\b(?:hotel|resort|villa|retreat|architecture|architect|gallery|museum|portfolio|creative agency|design studio|luxury|fashion|editorial|vineyard|winery|watchmaker|brand film|flagship)\b/.test(
      lower
    )
  ) {
    return "story-brand";
  }
  if (
    /\b(?:saas|api|sdk|cli|developer|ai |platform|cloud|software|automation|workflow|startup|fintech|payments|cybersecurity|devtools|infrastructure)\b/.test(
      lower
    )
  ) {
    return "product-saas";
  }
  return "local-commerce";
}

function inferMotionIntensity(archetype: ArchetypeId, brief: string): MotionIntensity {
  const lower = brief.toLowerCase();
  if (/\b(?:minimal motion|no animation|static|print)\b/.test(lower)) return "minimal";
  if (/\b(?:animated|scroll animation|gsap|choreograph|cinematic|awwwards|interactive story)\b/.test(lower)) {
    return "choreographed";
  }
  switch (archetype) {
    case "workspace-dashboard":
      return "minimal";
    case "story-brand":
      return "choreographed";
    case "product-saas":
      return "kinetic";
    case "local-commerce":
      return "subtle";
  }
}

function inferProofClass(archetype: ArchetypeId, brief: string, mode: SurfaceMode): Exclude<ProofClass, "auto"> {
  const lower = brief.toLowerCase();
  if (
    archetype === "workspace-dashboard" &&
    /\b(?:chart|graph|analytics|telemetry|revenue|cohort|treasury|energy|grid|metrics|forecast|monitor|kpi|dashboard|finance|portfolio)\b/.test(
      lower
    )
  ) {
    return "data-viz-led";
  }
  if (archetype === "workspace-dashboard" || archetype === "product-saas" || mode === "operate") {
    return "artifact-led";
  }
  if (mode === "read") return "editorial-led";
  return "photo-led";
}

function deriveVizStrategy(archetype: ArchetypeId, proofClass: Exclude<ProofClass, "auto">): string {
  if (proofClass === "data-viz-led" || archetype === "workspace-dashboard") {
    return "Render real interactive SVG/Canvas data visualizations (multi-series trend line/area, segmented bar or breakdown chart, sparklines) with explicit axis ticks/units, hover tooltips, tabular-nums alignment, color+shape encoding, and live filter reactivity.";
  }
  if (archetype === "story-brand") {
    return "Use 1:1 unique art-directed photographs per slot (zero duplicate image reuse), mixed aspect ratios (3:4 portrait + 16:9 panoramic), monumental display scale (<= 2 italic accents total), 40% leaner copy, and a whisper-quiet action/booking bar.";
  }
  if (archetype === "product-saas") {
    return "Lead with a live, clickable product artifact or interactive workflow sandbox in the fold; skip stock office photos and use crisp vector/UI anatomy.";
  }
  return "Pair warm, human/tactile photography (1 unique photo per visual slot) with clean line icons, tonal surface shifts, and clear transparent pricing/hours/FAQ scaffolds.";
}

function deriveFavoriteFrameRule(brief: string, mode: SurfaceMode, proofClass: Exclude<ProofClass, "auto">): string {
  if (proofClass === "data-viz-led") {
    return "Open directly into the live operational workspace: top KPI summary bar with tabular-nums + primary interactive multi-series chart visible immediately above the fold (zero marketing hero bloat).";
  }
  if (mode === "operate" || proofClass === "artifact-led") {
    return "Show the real interactive workspace or live domain artifact immediately (zero abstract 3D blobs or stock office photos).";
  }
  const lower = brief.toLowerCase();
  if (/\b(?:hotel|resort|inn|villa|hospitality|retreat|spa|lodge|bed and breakfast)\b/.test(lower)) {
    return "Open with an atmospheric lived-in arrival or sunlit terrace/suite moment that sells the feeling and transformation of staying there (warm golden light, human hospitality cues — never sterile empty corridor stock).";
  }
  if (/\b(?:clinic|physio|therapy|dental|doctor|wellness|massage|pilates|yoga|salon|barber|coaching)\b/.test(lower)) {
    return "Show warm, natural-light human care in action (practitioner and guest/patient together) — never an empty treatment bed or sterile room furniture.";
  }
  if (/\b(?:coffee|espresso|bakery|cafe|restaurant|bistro|wine|food|kitchen|bike|workshop|craft|studio|shop)\b/.test(lower)) {
    return "Show hands-on craft, warm lighting, and tactile detail in motion (pouring, baking, tuning, making) rather than flat white-box cutouts.";
  }
  if (proofClass === "editorial-led") {
    return "Anchor on monumental typographic contrast and crisp focal framing with deliberate negative space (no forced filler photos).";
  }
  return "Lead with one unmistakable 'Favorite Frame' capturing the customer's real before->after transformation with clean negative space for the headline.";
}

function deriveBusinessScaffolds(brief: string, mode: SurfaceMode, archetype: ArchetypeId): string[] {
  if (archetype === "workspace-dashboard" || mode === "operate") {
    return [
      "Top KPI strip with tabular-nums deltas and explicit units/timeframes",
      "At least 2 real interactive data visualizations (e.g., multi-series time-series chart + category/distribution breakdown) with hover tooltips and legends",
      "Interactive filter controls (timeframe, region/segment, status) that dynamically recompute charts, KPIs, and table rows",
      "Filterable operational table with clickable row -> slide-over detail drawer and keyboard accessibility (zero marketing hero fluff)",
    ];
  }
  if (archetype === "product-saas") {
    return [
      "Live interactive product demo, workflow stepper, or code/API preview directly above or right after the fold",
      "Clear architecture/workflow breakdown showing real mechanics (not vague slogans)",
      "Transparent plans/tiers, integration compatibility, and technical FAQ (zero fabricated customer counts)",
    ];
  }
  const lower = brief.toLowerCase();
  if (/\b(?:hotel|resort|inn|villa|hospitality|retreat|lodge)\b/.test(lower)) {
    return [
      "Whisper-quiet floating or compact availability bar/drawer (avoid giant SaaS calculator forms taking over the page)",
      "Suite/room showcase with 1 unique photo per visible card (or single-frame interactive room switcher — never repeat the same photo)",
      "Atmospheric dining, wellness, or local experience highlights with concise editorial copy",
      "Practical stay details (check-in/out, transfers, address, concise FAQ — zero fabricated 4.9/5 hype)",
    ];
  }
  if (/\b(?:clinic|physio|therapy|dental|wellness|massage|pilates|yoga)\b/.test(lower)) {
    return [
      "Treatments/services with session durations and clear pricing or insurance notes",
      "Practitioner/team introductions so patients see who cares for them",
      "First-visit expectations & practical FAQ (referrals, parking, cancellations)",
      "Clinic hours, street address, phone, and calm booking flow",
    ];
  }
  if (/\b(?:coffee|espresso|bakery|cafe|restaurant|bistro|bike|workshop|shop|boutique)\b/.test(lower)) {
    return [
      "Clear menu, service tiers, or featured catalog with transparent prices",
      "Craft/story highlight showing what makes the place genuinely distinct",
      "Opening hours, neighborhood street address, walk-in vs. booking policy, and contact details",
    ];
  }
  return [
    "Clear offer/pricing tiers or transparent engagement scope",
    "Concrete process ('How it works' / 'What happens next')",
    "Practical contact details, operating hours/location, and buyer-objection FAQ (zero fabricated hype ratings)",
  ];
}

export function sampleGenomes(options: SampleGenomesOptions): DesignGenome[] {
  const mode: SurfaceMode = options.mode ?? "persuade";
  const archetype: ArchetypeId = options.archetype ?? inferArchetype(options.brief, mode);
  const proofClass: Exclude<ProofClass, "auto"> =
    options.proofClass ?? inferProofClass(archetype, options.brief, mode);
  const motionIntensity: MotionIntensity = inferMotionIntensity(archetype, options.brief);
  const count = Math.max(1, Math.min(5, options.count ?? 3));
  // v6.0 bug fix: include style + archetype in seed hash so different styles never collide onto identical font pairings!
  const seedBase = `${options.brief.trim().toLowerCase()}|${mode}|${archetype}|${proofClass}|${options.style ?? ""}|${options.seedOverride ?? ""}`;
  const digest = hashToBytes(seedBase);
  const seedHex = digest.subarray(0, 6).toString("hex");

  const ledger = loadLedger(options.ledgerPath);
  const recentEntries = options.excludeLast ? ledger.slice(-3) : ledger.slice(-1);
  const blockedDisplayFonts = new Set(
    recentEntries.map((e) => e.fingerprint.displayFont.toLowerCase())
  );
  const blockedChromes = new Set(
    recentEntries
      .map((e) => e.fingerprint.perceptual?.chromeSilhouette)
      .filter((c): c is ChromeSilhouette => Boolean(c))
  );

  const freshWorlds = VISUAL_WORLDS.filter((w) => !blockedChromes.has(w.chromeSilhouette));
  const worldPool = freshWorlds.length >= count ? freshWorlds : VISUAL_WORLDS;

  const lowerBrief = options.brief.toLowerCase();
  const wantsWarmWorld =
    archetype === "local-commerce" ||
    (archetype === "story-brand" &&
      /\b(?:hotel|resort|villa|retreat|wine|vineyard|coffee|bakery|cafe|spa|dining|craft)\b/.test(lowerBrief));
  const wantsPrecisionWorld = archetype === "workspace-dashboard" || archetype === "product-saas";

  const requestedStyle = options.style
    ? VISUAL_WORLDS.find(
        (w) => w.styleId === options.style!.toLowerCase() || w.id === options.style!.toLowerCase()
      )
    : undefined;
  if (options.style && !requestedStyle) {
    const valid = VISUAL_WORLDS.map((w) => w.styleId).join(", ");
    throw new Error(`Unknown --style '${options.style}'. Choose one of: ${valid}`);
  }

  const archetypeFonts = TYPOGRAPHY_OPTIONS.filter((t) => t.archetypes.includes(archetype));
  const baseFontPool = archetypeFonts.length >= count ? archetypeFonts : TYPOGRAPHY_OPTIONS;
  const freshFonts = baseFontPool.filter(
    (t) => !blockedDisplayFonts.has(t.display.toLowerCase())
  );
  const fontPool = freshFonts.length >= count ? freshFonts : baseFontPool;

  const usedWorldIds = new Set<string>();
  const usedPolarities = new Set<string>();
  const usedFonts = new Set<string>();

  const genomes: DesignGenome[] = [];

  for (let i = 0; i < count; i++) {
    const b0 = digest[(i * 3) % digest.length];
    const b1 = digest[(i * 3 + 1) % digest.length];

    let world: VisualWorldOption;
    if (i === 0 && requestedStyle) {
      world = requestedStyle;
    } else if (i === 0 && wantsPrecisionWorld) {
      const precisionCandidates = VISUAL_WORLDS.filter(
        (w) => ["modern-enterprise", "dark-atelier", "swiss-grid"].includes(w.styleId) && !blockedChromes.has(w.chromeSilhouette)
      );
      const pPool = precisionCandidates.length > 0
        ? precisionCandidates
        : VISUAL_WORLDS.filter((w) => ["modern-enterprise", "dark-atelier", "swiss-grid"].includes(w.styleId));
      world = pPool[b0 % pPool.length];
    } else if (i === 0 && wantsWarmWorld && mode !== "operate") {
      const warmCandidates = VISUAL_WORLDS.filter(
        (w) => (w.warmth === "warm" || w.styleId === "split-cinema") && !blockedChromes.has(w.chromeSilhouette)
      );
      const warmPool = warmCandidates.length > 0
        ? warmCandidates
        : VISUAL_WORLDS.filter((w) => w.warmth === "warm" || w.styleId === "split-cinema");
      world = warmPool[b0 % warmPool.length];
    } else {
      let candidates = worldPool.filter(
        (w) => !usedWorldIds.has(w.id) && !usedPolarities.has(w.polarity)
      );
      if (candidates.length === 0) {
        candidates = worldPool.filter((w) => !usedWorldIds.has(w.id));
      }
      if (candidates.length === 0) candidates = VISUAL_WORLDS;
      world = candidates[b0 % candidates.length];
    }
    usedWorldIds.add(world.id);
    usedPolarities.add(world.polarity);

    const fontCandidates = fontPool.filter((f) => !usedFonts.has(f.display));
    const typo = (fontCandidates.length > 0 ? fontCandidates : fontPool)[
      b1 % (fontCandidates.length > 0 ? fontCandidates.length : fontPool.length)
    ];
    usedFonts.add(typo.display);

    const effectiveChoreography: ScrollChoreography =
      archetype === "workspace-dashboard" ? "interactive-domain-widget" : world.scrollChoreography;

    const effectiveColorDirection =
      archetype === "workspace-dashboard" && world.styleId === "dark-atelier"
        ? {
            ...world.colorDirection,
            name: "Tinted Obsidian + Lighter Elevated Surfaces + Chalk Ink + Crisp Telemetry Cyan",
            accent: "#38BDF8",
            accentInk: "#082F49",
          }
        : world.colorDirection;

    genomes.push({
      seed: `${seedHex}-${String.fromCharCode(65 + i)}`,
      styleId: world.styleId,
      archetype,
      motionIntensity,
      mode,
      proofClass,
      visualWorld: world.name,
      chromeSilhouette: archetype === "workspace-dashboard" ? "compact-utility-bar" : world.chromeSilhouette,
      macrostructure: archetype === "workspace-dashboard" ? "multi-pane-telemetry-console" : world.macrostructure,
      polarity: world.polarity,
      shapeLanguage: archetype === "workspace-dashboard" ? "architectural-crisp" : world.shapeLanguage,
      scrollChoreography: effectiveChoreography,
      favoriteFrameRule: deriveFavoriteFrameRule(options.brief, mode, proofClass),
      vizStrategy: deriveVizStrategy(archetype, proofClass),
      businessScaffolds: deriveBusinessScaffolds(options.brief, mode, archetype),
      typographySystem: {
        family: typo.family,
        display: typo.display,
        body: typo.body,
        ...(typo.mono ? { mono: typo.mono } : {}),
        googleFontsUrl: typo.googleFontsUrl,
      },
      colorDirection: effectiveColorDirection,
      motionGrammar: archetype === "workspace-dashboard" ? "kinetic-precision" : world.motionGrammar,
      density: archetype === "workspace-dashboard" ? "compact" : densityForMode(mode),
      focalAnchor: options.referenceHint
        ? `${world.focalTemplate[proofClass]} (Reference anchor: ${options.referenceHint})`
        : world.focalTemplate[proofClass],
      signatureDetail: world.signatureDetail,
    });
  }

  return genomes;
}

export function formatGenomeTable(genomes: DesignGenome[]): string {
  const letters = ["A", "B", "C", "D", "E"];
  const selected = genomes[0];
  const rows = genomes.map(
    (g, idx) =>
      `| ${letters[idx] ?? idx + 1} | ${g.visualWorld} (\`${g.styleId}\`) | ${g.shapeLanguage ?? "editorial-framed"} / ${g.scrollChoreography ?? "image-expand-scroll"} | ${g.typographySystem.display} + ${g.typographySystem.body} | ${g.motionIntensity ?? "subtle"} (${g.motionGrammar}) |`
  );

  return [
    `# Design Contract (Seeded via \`noslop genome\` v6.0)`,
    `Archetype: \`${selected.archetype ?? "local-commerce"}\` | Mode: \`${selected.mode}\` | Proof Class: \`${selected.proofClass}\` | Motion Intensity: \`${selected.motionIntensity ?? "subtle"}\` | Seed: \`${selected.seed}\``,
    "",
    "| Dir | Visual World & Style Preset | Shape & Choreography | Typography | Motion |",
    "| :--- | :--- | :--- | :--- | :--- |",
    ...rows,
    "",
    `Selected default: **A** (\`${selected.visualWorld}\`) — pick A, B, or C based on \`CATEGORY.md\` buyer fit.`,
    "```yaml",
    `archetype: "${selected.archetype ?? "local-commerce"}"`,
    `colors: { heroBg: "${selected.colorDirection.heroBg}", heroInk: "${selected.colorDirection.heroInk}", bodyBg: "${selected.colorDirection.bodyBg}", surface: "${selected.colorDirection.surface}", ink: "${selected.colorDirection.ink}", accent: "${selected.colorDirection.accent}", deriveFromHeroPhoto: ${selected.colorDirection.deriveFromHeroPhoto} }`,
    `fonts: { display: "${selected.typographySystem.display}", body: "${selected.typographySystem.body}"${selected.typographySystem.mono ? `, mono: "${selected.typographySystem.mono}"` : ""} }`,
    `googleFonts: "${selected.typographySystem.googleFontsUrl}"`,
    `shape: "${selected.shapeLanguage ?? "editorial-framed"}"`,
    `motion: { intensity: "${selected.motionIntensity ?? "subtle"}", grammar: "${selected.motionGrammar}", choreography: "${selected.scrollChoreography ?? "image-expand-scroll"}" }`,
    `favoriteFrame: "${selected.favoriteFrameRule ?? selected.focalAnchor}"`,
    `vizStrategy: "${selected.vizStrategy ?? ""}"`,
    "```",
    "",
    `Context-Native Business Scaffolds (include editable realistic operational data; list placeholders in chat handoff — never print 'Local demo' in the UI; never invent fake hype ratings):`,
    ...(selected.businessScaffolds ?? []).map((s) => `- ${s}`),
  ].join("\n");
}

// --- Perceptual Pixel-First Slop Distance (Font name capped at 0.05 weight!) ---

interface GenericCentroid {
  name: string;
  meanLuminance: number;
  heroMediaCoverage: number;
  bgHex: string;
  accentHex: string;
  polarity: DesignFingerprint["polarity"];
  heroGeometry: DesignFingerprint["heroGeometry"];
  displayFonts: string[];
}

const GENERIC_AI_CENTROIDS: GenericCentroid[] = [
  {
    name: "Wave-1 Purple SaaS",
    meanLuminance: 0.06,
    heroMediaCoverage: 0.0,
    bgHex: "#09090B",
    accentHex: "#6366F1",
    polarity: "dark",
    heroGeometry: "centered",
    displayFonts: ["inter", "roboto", "arial"],
  },
  {
    name: "Wave-2 Editorial Cream/Rust",
    meanLuminance: 0.92,
    heroMediaCoverage: 0.05,
    bgHex: "#F4F1EA",
    accentHex: "#C84B1F",
    polarity: "light",
    heroGeometry: "asymmetric-split",
    displayFonts: ["fraunces", "instrument serif"],
  },
  {
    name: "Wave-6 Sterile Off-White Wireframe",
    meanLuminance: 0.94,
    heroMediaCoverage: 0.0,
    bgHex: "#F6F7F8",
    accentHex: "#1E3A8A",
    polarity: "light",
    heroGeometry: "asymmetric-split",
    displayFonts: ["inter", "bitter", "outfit", "newsreader"],
  },
  {
    name: "Wave-5 Dark Luxury Serif",
    meanLuminance: 0.08,
    heroMediaCoverage: 0.0,
    bgHex: "#0D0C0B",
    accentHex: "#D9A45B",
    polarity: "dark",
    heroGeometry: "asymmetric-split",
    displayFonts: ["cormorant garamond", "playfair display"],
  },
];

function parseHexRgb(hex: string): [number, number, number] | null {
  const clean = hex.trim().replace(/^#/, "");
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) return null;
  return [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16),
  ];
}

function normalizedColorDist(hexA: string, hexB: string): number {
  const a = parseHexRgb(hexA);
  const b = parseHexRgb(hexB);
  if (!a || !b) return 0.5;
  const maxDist = Math.sqrt(255 * 255 * 3);
  const dist = Math.sqrt(
    Math.pow(a[0] - b[0], 2) + Math.pow(a[1] - b[1], 2) + Math.pow(a[2] - b[2], 2)
  );
  return Math.min(1, dist / maxDist);
}

function estimateLumFromHex(hex: string, polarity: DesignFingerprint["polarity"]): number {
  const rgb = parseHexRgb(hex);
  if (!rgb) return polarity === "dark" ? 0.1 : 0.92;
  return (0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2]) / 255;
}

function perceptualDistanceToCentroid(fp: DesignFingerprint, c: GenericCentroid): number {
  const lum = fp.perceptual?.meanLuminance ?? estimateLumFromHex(fp.bgHex, fp.polarity);
  const mediaCov = fp.perceptual?.heroVisualRichness ?? fp.perceptual?.heroMediaCoverage ?? 0;

  const lumDist = Math.min(1, Math.abs(lum - c.meanLuminance) * 1.4);
  const mediaDist = Math.min(1, Math.abs(mediaCov - c.heroMediaCoverage) * 2.2);
  const bgDist = normalizedColorDist(fp.bgHex, c.bgHex);
  const accentDist = normalizedColorDist(fp.accentHex, c.accentHex);
  const geoDist = fp.heroGeometry === c.heroGeometry ? 0 : 1;
  const fontDist = c.displayFonts.some((f) => fp.displayFont.toLowerCase().includes(f)) ? 0 : 1;

  // Perceptual pixels dominate (80%); font name capped at 5%!
  const weighted =
    lumDist * 0.25 +
    mediaDist * 0.28 +
    geoDist * 0.2 +
    bgDist * 0.12 +
    accentDist * 0.1 +
    fontDist * 0.05;

  return Number(Math.max(0, Math.min(1, weighted)).toFixed(2));
}

function perceptualDistanceToPast(a: DesignFingerprint, b: DesignFingerprint): number {
  const lumA = a.perceptual?.meanLuminance ?? estimateLumFromHex(a.bgHex, a.polarity);
  const lumB = b.perceptual?.meanLuminance ?? estimateLumFromHex(b.bgHex, b.polarity);
  const covA = a.perceptual?.heroMediaCoverage ?? 0;
  const covB = b.perceptual?.heroMediaCoverage ?? 0;

  const lumDist = Math.min(1, Math.abs(lumA - lumB) * 1.5);
  const mediaDist = Math.min(1, Math.abs(covA - covB) * 2.2);
  const boxDist =
    a.perceptual?.layoutBoxHash && b.perceptual?.layoutBoxHash
      ? a.perceptual.layoutBoxHash === b.perceptual.layoutBoxHash
        ? 0
        : 1
      : a.heroGeometry === b.heroGeometry
        ? 0
        : 1;
  const chromeDist =
    a.perceptual?.chromeSilhouette && b.perceptual?.chromeSilhouette
      ? a.perceptual.chromeSilhouette === b.perceptual.chromeSilhouette
        ? 0
        : 1
      : 0.5;
  const colorDist = (normalizedColorDist(a.bgHex, b.bgHex) + normalizedColorDist(a.accentHex, b.accentHex)) / 2;
  const fontDist = a.displayFont.toLowerCase() === b.displayFont.toLowerCase() ? 0 : 1;

  const weighted =
    lumDist * 0.24 +
    mediaDist * 0.24 +
    boxDist * 0.2 +
    chromeDist * 0.14 +
    colorDist * 0.13 +
    fontDist * 0.05;

  return Number(Math.max(0, Math.min(1, weighted)).toFixed(2));
}

export function computeSlopDistance(
  fingerprint: DesignFingerprint,
  ledgerPath = getDefaultLedgerPath()
): SlopDistanceResult {
  let nearestCluster = GENERIC_AI_CENTROIDS[0].name;
  let nearestClusterDistance = 1;

  for (const centroid of GENERIC_AI_CENTROIDS) {
    const d = perceptualDistanceToCentroid(fingerprint, centroid);
    if (d < nearestClusterDistance) {
      nearestClusterDistance = d;
      nearestCluster = centroid.name;
    }
  }

  let nearestPastBuild: SlopDistanceResult["nearestPastBuild"];
  const past = loadLedger(ledgerPath);
  for (const entry of past) {
    if (entry.fingerprint.signatureHash === fingerprint.signatureHash) continue;
    const d = perceptualDistanceToPast(fingerprint, entry.fingerprint);
    if (!nearestPastBuild || d < nearestPastBuild.distance) {
      nearestPastBuild = {
        brand: entry.brand ?? entry.briefHash.slice(0, 8),
        distance: d,
      };
    }
  }

  const effectiveDistance = nearestPastBuild
    ? Math.min(nearestClusterDistance, nearestPastBuild.distance)
    : nearestClusterDistance;

  const summary =
    nearestPastBuild && nearestPastBuild.distance < nearestClusterDistance
      ? `Perceptual distance ${effectiveDistance.toFixed(2)} — nearest past build: "${nearestPastBuild.brand}" (${nearestPastBuild.distance.toFixed(2)}); nearest generic cluster: "${nearestCluster}" (${nearestClusterDistance.toFixed(2)}).`
      : `Perceptual distance ${effectiveDistance.toFixed(2)} — nearest generic cluster: "${nearestCluster}" (${nearestClusterDistance.toFixed(2)}).`;

  return {
    distanceFromGeneric: Number(effectiveDistance.toFixed(2)),
    nearestCluster,
    nearestClusterDistance,
    nearestPastBuild,
    summary,
  };
}
