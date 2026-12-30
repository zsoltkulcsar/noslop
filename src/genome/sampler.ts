import { createHash } from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import type {
  ChromeSilhouette,
  DesignFingerprint,
  DesignGenome,
  MotionGrammar,
  ProofClass,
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
  proofClass?: Exclude<ProofClass, "auto">;
  count?: number;
  ledgerPath?: string;
  excludeLast?: boolean;
  seedOverride?: string;
}

interface TypographyOption {
  family: string;
  display: string;
  body: string;
  mono?: string;
  googleFontsUrl: string;
}

interface VisualWorldOption {
  id: string;
  name: string;
  polarity: DesignGenome["polarity"];
  chromeSilhouette: ChromeSilhouette;
  macrostructure: string;
  motionGrammar: MotionGrammar;
  colorDirection: DesignGenome["colorDirection"];
  focalTemplate: Record<Exclude<ProofClass, "auto">, string>;
  signatureDetail: string;
}

// 5 genuinely distinct Visual Worlds + Chrome Silhouettes — NO Wave-2 beige/rust bias, NO industry hardcoding!
const VISUAL_WORLDS: VisualWorldOption[] = [
  {
    id: "crisp-modern-enterprise",
    name: "Crisp Modern Enterprise",
    polarity: "crisp-enterprise",
    chromeSilhouette: "minimal-inline-header",
    macrostructure: "asymmetric-framed-hero",
    motionGrammar: "kinetic-precision",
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
      "editorial-led": "High-clarity pure white opening spread with oversized sans headline and crisp hairline data dividers",
    },
    signatureDetail: "Bright un-scrimmed photography + alternating full-bleed navy proof bands and crisp white operational surfaces",
  },
  {
    id: "stark-swiss-grid",
    name: "Stark Swiss Architectural Grid",
    polarity: "swiss-grid",
    chromeSilhouette: "editorial-masthead",
    macrostructure: "swiss-modular-grid",
    motionGrammar: "tactile-physical",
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
      "editorial-led": "Asymmetric Swiss print proportions with monumental black type, 1px rules, and zero muted gray body text",
    },
    signatureDetail: "Strict 1px architectural hairlines, stark black-on-white typography, and varied column ratios on every band",
  },
  {
    id: "high-contrast-band-split",
    name: "Deep Horizon Hero into Daylight Workbench",
    polarity: "split-contrast",
    chromeSilhouette: "transparent-overlay-nav",
    macrostructure: "hero-into-workbench",
    motionGrammar: "kinetic-precision",
    colorDirection: {
      name: "Deep Maritime Sapphire Hero -> Pure White Workbench + Signal Emerald",
      heroBg: "#081C30",
      heroInk: "#FFFFFF",
      bodyBg: "#FFFFFF",
      surface: "#F2F6FA",
      ink: "#0A1929",
      muted: "#334E68",
      accent: "#007A4D",
      accentInk: "#FFFFFF",
      deriveFromHeroPhoto: true,
    },
    focalTemplate: {
      "photo-led": "Panoramic maritime/architectural visual across a deep navy top band with an interactive operational strip docked cleanly to its base",
      "artifact-led": "Deep sapphire opening band snapping cleanly into a high-density pure-white interactive workbench",
      "editorial-led": "High-contrast navy opening manifesto snapping directly into a crisp bright ledger",
    },
    signatureDetail: "Sharp dark-to-white horizon transition + varied horizontal strips (never repeating identical 50/50 split headers)",
  },
  {
    id: "full-bleed-editorial",
    name: "Full-Bleed Photographic Editorial",
    polarity: "light-editorial",
    chromeSilhouette: "transparent-overlay-nav",
    macrostructure: "full-bleed-atmospheric-plate",
    motionGrammar: "calm-organic",
    colorDirection: {
      name: "Photo-Derived Atmospheric Hero + Clean Daylight Canvas",
      heroBg: "#1A2226",
      heroInk: "#FFFFFF",
      bodyBg: "#FAFAFA",
      surface: "#FFFFFF",
      ink: "#111827",
      muted: "#374151",
      accent: "#1D4ED8",
      accentInk: "#FFFFFF",
      deriveFromHeroPhoto: true,
    },
    focalTemplate: {
      "photo-led": "Edge-to-edge full-bleed atmospheric photography with clean transparent overlay nav and luminous daylight chapters below",
      "artifact-led": "Full-width atmospheric header anchoring a live interactive product proof directly beneath",
      "editorial-led": "Full-bleed tonal poster band with monumental display typography and calm reading rhythm",
    },
    signatureDetail: "650ms clip-path photo unveil + transparent overlay nav settling cleanly on scroll",
  },
  {
    id: "dark-material-atelier",
    name: "Dark Material Studio",
    polarity: "dark-material",
    chromeSilhouette: "split-rail-nav",
    macrostructure: "split-height-showcase",
    motionGrammar: "tactile-physical",
    colorDirection: {
      name: "Deep Obsidian Slate + Pure Chalk Ink + Crisp Signal Accent",
      heroBg: "#0D1117",
      heroInk: "#F8FAFC",
      bodyBg: "#0D1117",
      surface: "#161B22",
      ink: "#F8FAFC",
      muted: "#CBD5E1", // High-contrast cool chalk secondary (avoids perma_dark muted grey!)
      accent: "#22C55E",
      accentInk: "#052E16",
      deriveFromHeroPhoto: true,
    },
    focalTemplate: {
      "photo-led": "Asymmetric dark studio showcase pairing high-contrast macro photography with tactile controls",
      "artifact-led": "High-contrast obsidian studio canvas spotlighting a live interactive artifact or code/CLI workbench",
      "editorial-led": "Crisp dark studio monograph with generous whitespace and sculptural tonal stepping",
    },
    signatureDetail: "Tactile state crossfades, 1.03x masked media hover zoom, crisp 1px structural dividers",
  },
];

// Commercial-safe OFL typography pairings — NO Design Slop Cop templated fonts, NO mandatory IBM Plex Mono on every brand!
const TYPOGRAPHY_OPTIONS: TypographyOption[] = [
  {
    family: "editorial-serif-grotesk",
    display: "Newsreader",
    body: "DM Sans",
    googleFontsUrl:
      "https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600&family=Newsreader:opsz,wght@6..72,400;6..72,500;6..72,600&display=swap",
  },
  {
    family: "neo-grotesk-humanist",
    display: "Outfit",
    body: "Manrope",
    googleFontsUrl:
      "https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600&family=Outfit:wght@500;600;700&display=swap",
  },
  {
    family: "industrial-slab-sans",
    display: "Bitter",
    body: "IBM Plex Sans",
    mono: "JetBrains Mono",
    googleFontsUrl:
      "https://fonts.googleapis.com/css2?family=Bitter:wght@500;600;700&family=IBM+Plex+Sans:wght@400;500;600&family=JetBrains+Mono:wght@400;500&display=swap",
  },
  {
    family: "classic-serif-sans",
    display: "Libre Baskerville",
    body: "Work Sans",
    googleFontsUrl:
      "https://fonts.googleapis.com/css2?family=Libre+Baskerville:wght@400;700&family=Work+Sans:wght@400;500;600&display=swap",
  },
  {
    family: "architectural-display",
    display: "Sora",
    body: "Public Sans",
    mono: "IBM Plex Mono",
    googleFontsUrl:
      "https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500&family=Public+Sans:wght@400;500;600&family=Sora:wght@500;600;700&display=swap",
  },
  {
    family: "literary-serif",
    display: "Spectral",
    body: "Karla",
    googleFontsUrl:
      "https://fonts.googleapis.com/css2?family=Karla:wght@400;500;600&family=Spectral:wght@400;500;600&display=swap",
  },
  {
    family: "sharp-humanist",
    display: "Instrument Sans",
    body: "Source Sans 3",
    mono: "JetBrains Mono",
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

export function sampleGenomes(options: SampleGenomesOptions): DesignGenome[] {
  const mode: SurfaceMode = options.mode ?? "persuade";
  const proofClass: Exclude<ProofClass, "auto"> =
    options.proofClass ?? (mode === "operate" ? "artifact-led" : mode === "read" ? "editorial-led" : "photo-led");
  const count = Math.max(1, Math.min(5, options.count ?? 3));
  const seedBase = `${options.brief.trim().toLowerCase()}|${mode}|${proofClass}|${options.seedOverride ?? ""}`;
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

  const freshFonts = TYPOGRAPHY_OPTIONS.filter(
    (t) => !blockedDisplayFonts.has(t.display.toLowerCase())
  );
  const fontPool = freshFonts.length >= count ? freshFonts : TYPOGRAPHY_OPTIONS;

  const usedWorldIds = new Set<string>();
  const usedPolarities = new Set<string>();
  const usedFonts = new Set<string>();

  const genomes: DesignGenome[] = [];

  for (let i = 0; i < count; i++) {
    const b0 = digest[(i * 3) % digest.length];
    const b1 = digest[(i * 3 + 1) % digest.length];

    let candidates = worldPool.filter(
      (w) => !usedWorldIds.has(w.id) && !usedPolarities.has(w.polarity)
    );
    if (candidates.length === 0) {
      candidates = worldPool.filter((w) => !usedWorldIds.has(w.id));
    }
    if (candidates.length === 0) candidates = VISUAL_WORLDS;

    const world = candidates[b0 % candidates.length];
    usedWorldIds.add(world.id);
    usedPolarities.add(world.polarity);

    const fontCandidates = fontPool.filter((f) => !usedFonts.has(f.display));
    const typo = (fontCandidates.length > 0 ? fontCandidates : fontPool)[
      b1 % (fontCandidates.length > 0 ? fontCandidates.length : fontPool.length)
    ];
    usedFonts.add(typo.display);

    genomes.push({
      seed: `${seedHex}-${String.fromCharCode(65 + i)}`,
      mode,
      proofClass,
      visualWorld: world.name,
      chromeSilhouette: world.chromeSilhouette,
      macrostructure: world.macrostructure,
      polarity: world.polarity,
      typographySystem: typo,
      colorDirection: world.colorDirection,
      motionGrammar: world.motionGrammar,
      density: densityForMode(mode),
      focalAnchor: world.focalTemplate[proofClass],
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
      `| ${letters[idx] ?? idx + 1} | ${g.visualWorld} (${g.polarity}) | ${g.chromeSilhouette} / ${g.macrostructure} | ${g.typographySystem.display} + ${g.typographySystem.body} | ${g.motionGrammar} |`
  );

  return [
    `# Design Contract (Seeded via \`noslop genome\`)`,
    `Mode: \`${selected.mode}\` | Proof Class: \`${selected.proofClass}\` | Seed: \`${selected.seed}\``,
    "",
    "| Dir | Visual World & Polarity | Chrome & Macrostructure | Typography | Motion Grammar |",
    "| :--- | :--- | :--- | :--- | :--- |",
    ...rows,
    "",
    `Selected default: **A** (\`${selected.visualWorld}\`) — pick A, B, or C based on \`CATEGORY.md\` buyer fit.`,
    "```yaml",
    `colors: { heroBg: "${selected.colorDirection.heroBg}", heroInk: "${selected.colorDirection.heroInk}", bodyBg: "${selected.colorDirection.bodyBg}", surface: "${selected.colorDirection.surface}", ink: "${selected.colorDirection.ink}", accent: "${selected.colorDirection.accent}", deriveFromHeroPhoto: ${selected.colorDirection.deriveFromHeroPhoto} }`,
    `fonts: { display: "${selected.typographySystem.display}", body: "${selected.typographySystem.body}"${selected.typographySystem.mono ? `, mono: "${selected.typographySystem.mono}"` : ""} }`,
    `googleFonts: "${selected.typographySystem.googleFontsUrl}"`,
    `motion: { grammar: "${selected.motionGrammar}", signature: "${selected.signatureDetail}" }`,
    "```",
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
  const mediaCov = fp.perceptual?.heroMediaCoverage ?? 0;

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
