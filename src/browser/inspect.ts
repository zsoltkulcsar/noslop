import { createHash } from "node:crypto";
import { existsSync, mkdirSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { createServer, type Server } from "node:http";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { chromium, type Browser, type Page } from "playwright";
import { TEMPLATED_DISPLAY_FONTS } from "../analyzers/slop-cop.js";
import type {
  AxeViolationSummary, DesignFingerprint, JourneyProbeResult, PageSnapshot, RawSlopCopExtract,
  RuntimeError, SurfaceMode, ViewportMetrics, ViewportName,
} from "../types.js";

interface InspectOptions {
  target: string;
  mode?: SurfaceMode;
  screenshotDir?: string;
  includeTablet?: boolean;
  inspectionMode?: "full" | "screenshots-only";
  browser?: Browser;
}

const VIEWPORTS = [
  { name: "desktop", width: 1440, height: 900 },
  { name: "tablet", width: 820, height: 1180 },
  { name: "mobile", width: 390, height: 844 },
] as const;

export async function launchBrowser(): Promise<Browser> {
  const failures: unknown[] = [];
  for (const channel of [undefined, "chrome", "msedge"]) {
    try {
      return await chromium.launch({
        headless: true,
        channel,
        args: ["--allow-file-access-from-files"],
      });
    } catch (error) {
      failures.push(error);
    }
  }
  throw new AggregateError(failures, 'Could not launch Chromium, Chrome or Edge. Try "npx playwright install chromium".');
}

export function resolveTargetUrl(target: string): string {
  if (/^(?:https?|file):\/\//i.test(target)) return target;
  const file = path.resolve(target);
  if (!existsSync(file)) throw new Error("Target file not found: " + file);
  return pathToFileURL(file).href;
}

const MIME_TYPES: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".htm": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".woff2": "font/woff2",
  ".woff": "font/woff",
  ".ttf": "font/ttf",
  ".otf": "font/otf",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".avif": "image/avif",
  ".gif": "image/gif",
  ".ico": "image/x-icon",
  ".mp4": "video/mp4",
  ".webm": "video/webm",
};

// Serve local HTML targets over ephemeral 127.0.0.1 HTTP so self-hosted @font-face
// .woff2 files and ES modules never hit file:// null-origin CORS blocks in Chromium.
async function startLocalStaticServer(fileUrl: string): Promise<{ url: string; close: () => Promise<void> }> {
  const filePath = fileURLToPath(fileUrl);
  const rootDir = path.dirname(filePath);
  const entryName = encodeURIComponent(path.basename(filePath));
  const server: Server = createServer(async (req, res) => {
    try {
      const reqUrl = new URL(req.url ?? "/", "http://127.0.0.1");
      const rel = decodeURIComponent(reqUrl.pathname).replace(/^\/+/, "");
      const resolved = path.resolve(rootDir, rel);
      const safeRel = path.relative(rootDir, resolved);
      if (safeRel.startsWith("..") || path.isAbsolute(safeRel)) {
        res.writeHead(403);
        res.end("Forbidden");
        return;
      }
      const data = await readFile(resolved);
      const ext = path.extname(resolved).toLowerCase();
      res.writeHead(200, {
        "Content-Type": MIME_TYPES[ext] ?? "application/octet-stream",
        "Access-Control-Allow-Origin": "*",
        "Cache-Control": "no-store",
      });
      res.end(data);
    } catch {
      res.writeHead(404);
      res.end("Not found");
    }
  });
  await new Promise<void>((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", () => resolve());
  });
  const address = server.address();
  const port = typeof address === "object" && address ? address.port : 0;
  return {
    url: `http://127.0.0.1:${port}/${entryName}`,
    close: () => new Promise<void>((resolve) => server.close(() => resolve())),
  };
}

// The judge consumes only the title, URL and screenshot paths. Keep unmeasured
// fields neutral so callers still receive a complete, type-safe PageSnapshot.
function emptySnapshot(url: string): PageSnapshot {
  return {
    url, title: "", proseText: "", ctaTexts: [], h1Text: "", h1FontFamily: "", h1FontSizePx: 0,
    bodyFontFamily: "", bodyFontSizePx: 0, loadedFontFamilies: [], runtimeErrors: [], axeViolations: [],
    viewports: [],
    slopCopRaw: {
      templatedFontsFound: [], accentStripeCount: 0, glassmorphismCount: 0, coloredGlowCount: 0,
      emojiNavSamples: [], centeredInterMatch: false, permaDarkMatch: false, numberedStepsCount: 0,
      statBannerCount: 0, faqAccordionCount: 0, dottedWireframeCount: 0, eyebrowLabelCount: 0,
    },
    fingerprint: {
      displayFont: "", bodyFont: "", bgHex: "", accentHex: "", polarity: "light", heroGeometry: "centered",
      sectionCount: 0, cardCount: 0, borderRadiusMedianPx: 0, signatureHash: "",
    },
    journey: {
      primaryCtaFound: false, clicksToPrimaryAction: null, interactiveControlsTested: 0,
      domChangedOnInteraction: false, hasForm: false, formHasRealEndpoint: false, formAppearsSimulated: false,
    },
  };
}

function observeErrors(page: Page, viewport: ViewportName, errors: RuntimeError[]) {
  const seen = new Set<string>();
  const pushUnique = (entry: RuntimeError) => {
    const key = `${entry.kind}|${entry.viewport}|${entry.message}|${entry.source ?? ""}`;
    if (seen.has(key)) return;
    seen.add(key);
    errors.push(entry);
  };
  page.on("pageerror", (error) => {
    pushUnique({ kind: "pageerror", viewport, message: error.message, source: error.stack });
  });
  page.on("console", (message) => {
    if (message.type() === "error") {
      pushUnique({ kind: "console-error", viewport, message: message.text(), source: message.location().url });
    }
  });
}

async function scanAccessibility(page: Page, viewport: ViewportName, summaries: AxeViolationSummary[]) {
  const { AxeBuilder } = await import("@axe-core/playwright");
  const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
  for (const { id, impact, help, helpUrl, nodes } of violations) {
    if (!impact) continue;
    let summary = summaries.find((v) => v.id === id && v.impact === impact);
    if (!summary) {
      summary = { id, impact, help, helpUrl, nodesCount: 0, sampleTargets: [], viewports: [] };
      summaries.push(summary);
    }
    summary.nodesCount += nodes.length;
    if (!summary.viewports.includes(viewport)) summary.viewports.push(viewport);
    for (const node of nodes) {
      if (summary.sampleTargets.length >= 5) break;
      const target = node.target.flat().join(" > ");
      if (!summary.sampleTargets.includes(target)) summary.sampleTargets.push(target);
    }
  }
}

// These callbacks run in the page. Keep them independent of Node and module state.
function measureLayout() {
  const { visible, inFold, label } = {
    visible(el: Element) {
      const r = el.getBoundingClientRect();
      return r.width > 0 && r.height > 0 && el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true });
    },
    inFold(el: Element) {
      const r = el.getBoundingClientRect();
      return visible(el) && r.top >= 0 && r.bottom <= innerHeight && r.left < innerWidth && r.right > 0;
    },
    label(el: Element) {
      return (el.getAttribute("aria-label") || (el instanceof HTMLInputElement ? el.value : el.textContent) ||
        el.getAttribute("title") || "").trim().replace(/\s+/g, " ");
    },
  };
  const root = document.documentElement;
  const header = Array.from(document.querySelectorAll("header, [role=banner]")).find(visible);
  const links = Array.from(header?.querySelectorAll("a, button, [role=link]") ?? []).filter(visible);
  const rows = links.map((el) => el.getBoundingClientRect());
  const headerWrapped = rows.some((r) => r.top >= rows[0].bottom || r.bottom <= rows[0].top);
  const targets = Array.from(document.querySelectorAll(
    'button, a[href], input:not([type=hidden]), select, textarea, summary, [role=button], [role=tab], [data-cta], [data-primary-cta]'
  )).filter((el) => !el.matches(":disabled, [aria-disabled=true]") && !el.closest("[inert]") && visible(el));
  let smallTouchTargets = 0;
  let tinyTouchTargets = 0;
  const smallTouchTargetSamples: string[] = [];
  for (const el of targets) {
    const cs = getComputedStyle(el);
    const { width, height } = el.getBoundingClientRect();
    // Ignore standard WCAG visually-hidden (.sr-only / skip-to-content) links that expand on :focus
    const isSrOnly = (width <= 2 && height <= 2) || cs.clip === "rect(0px, 0px, 0px, 0px)" || /inset\(\s*50%/.test(cs.clipPath);
    if (isSrOnly) continue;
    if (el.matches("a") && el.closest("p, blockquote, figcaption, td, dd") && cs.display === "inline") continue;
    const size = Math.min(width, height);
    if (size >= 44) continue;
    if (size < 24) tinyTouchTargets++;
    else smallTouchTargets++;
    if (smallTouchTargetSamples.length < 6) {
      smallTouchTargetSamples.push((label(el) || el.localName).slice(0, 40) + " (" + Math.round(width) + "×" + Math.round(height) + "px)");
    }
  }

  const marked = '[data-primary-cta], [data-cta], .cta, .btn, [class*="button"], [class*="primary"]';
  const actions = targets.filter((el) => {
    if (el.closest("pre, code, kbd, samp, [role=tablist], [role=tab], [data-filter], [data-segment], .filters, .tabs, .segmented")) return false;
    if (el.matches("[aria-expanded], [aria-pressed], [data-cta=false], [data-tab]")) return false;
    if (el.matches(marked)) return true;
    if (el.closest("nav, header, footer, aside, [role=navigation]")) return false;
    return el.matches('button, [role=button], input[type=submit], input[type=button]') ||
      (el.matches("a[href]") && !el.closest("p, li, article, table, blockquote"));
  });
  const primary = actions.find((el) => el.matches('[data-primary-cta], [data-cta=primary], .primary, .btn-primary, .cta-primary')) ??
    actions.find((el) => el.matches("[data-cta], .cta")) ??
    actions.find((el) => el.closest(".hero, [data-hero], #hero")) ??
    actions.find((el) => el.matches(marked)) ?? actions[0];
  const primaryCtaVisibleAboveFold = !!primary && inFold(primary);
  const mainVisibleAboveFold = Array.from(document.querySelectorAll('main, [role=main]')).some((el) => {
    const r = el.getBoundingClientRect();
    return visible(el) && r.top < innerHeight && r.bottom > 0 && r.left < innerWidth && r.right > 0;
  });
  const heroAnchorVisibleAboveFold = Array.from(document.querySelectorAll(
    '[data-hero], [data-hero-anchor], .hero, #hero, canvas, video, picture, img, svg, [role=img]'
  )).some((el) => {
    const r = el.getBoundingClientRect();
    return visible(el) && r.top < innerHeight && r.bottom > 0 && r.left < innerWidth && r.right > 0 &&
      (el.matches("[data-hero-anchor], [data-hero], .hero, #hero") || (r.width >= 160 && r.height >= 100));
  });
  return {
    metrics: {
      scrollWidth: root.scrollWidth, clientWidth: root.clientWidth,
      hasHorizontalOverflow: root.scrollWidth > root.clientWidth,
      headerHeight: Math.round(header?.getBoundingClientRect().height ?? 0), headerWrapped,
      h1VisibleAboveFold: Array.from(document.querySelectorAll("h1")).some(inFold),
      primaryCtaVisibleAboveFold, mainVisibleAboveFold, heroAnchorVisibleAboveFold,
      smallTouchTargets, tinyTouchTargets, smallTouchTargetSamples,
    },
    ctaTexts: [...new Set(actions.map(label).filter(Boolean))],
    primaryAction: {
      primaryCtaFound: !!primary,
      primaryCtaLabel: primary ? label(primary) : undefined,
      clicksToPrimaryAction: !primary ? null : primaryCtaVisibleAboveFold ? 1 : 2,
    },
  };
}

async function sweepPage() {
  const root = document.documentElement;
  const revealed = new Set<Element>();
  const blocks = "main, section, article, main > div, [data-reveal], .reveal, .fade-in, [data-aos]";
  for (const fraction of [0, 0.25, 0.5, 0.75, 1]) {
    window.scrollTo({ top: (root.scrollHeight - innerHeight) * fraction, behavior: "instant" });
    await new Promise((resolve) => setTimeout(resolve, fraction === 1 ? 300 : 120));
    for (const el of document.querySelectorAll(blocks)) {
      if (parseFloat(getComputedStyle(el).opacity) >= 0.05) revealed.add(el);
    }
  }
  await document.fonts.ready;
  const stuckHiddenElements = Array.from(document.querySelectorAll(blocks)).filter((el) => {
    if (revealed.has(el) || el.closest('[hidden], [aria-hidden=true], [inert], [role=tabpanel]:not([aria-hidden=false]), dialog:not([open])')) return false;
    const r = el.getBoundingClientRect();
    const style = getComputedStyle(el);
    return r.width > 0 && r.height >= 60 && style.visibility === "visible" && parseFloat(style.opacity) < 0.05;
  }).length;
  const brokenImages = Array.from(document.images)
    .filter((img) => img.complete && img.naturalWidth === 0)
    .map((img) => img.currentSrc || img.getAttribute("src") || "<img> without a source");
  const failedFonts: string[] = [];
  const loadedFonts = new Set<string>();
  document.fonts.forEach((face) => {
    const family = face.family.replace(/["']/g, "");
    if (face.status === "error") failedFonts.push(family);
    if (face.status === "loaded") loadedFonts.add(family);
  });
  window.scrollTo({ top: 0, behavior: "instant" });
  return { stuckHiddenElements, brokenImages, failedFonts, loadedFonts: [...loadedFonts] };
}

function extractDesign({ fonts, mode }: { fonts: readonly string[]; mode: SurfaceMode }) {
  const body = document.body;
  const copy = body.cloneNode(true) as HTMLElement;
  for (const el of copy.querySelectorAll("pre, code, kbd, samp, script, style, noscript, svg, template, [hidden]")) {
    el.replaceWith(" ");
  }
  for (const el of copy.querySelectorAll(
    "address, article, aside, blockquote, br, button, dd, div, dl, dt, fieldset, figcaption, figure, footer, form, " +
    "h1, h2, h3, h4, h5, h6, header, hr, li, main, nav, ol, p, section, summary, table, td, th, tr, ul"
  )) {
    el.before("\n");
    el.after("\n");
  }
  const proseText = (copy.textContent ?? "").split(/\n+/).map((line) => line.trim().replace(/\s+/g, " ")).filter(Boolean).join("\n");

  const { visible, text, family, color, gradientColors } = {
    visible(el: Element) {
      return el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true }) && el.getClientRects().length > 0;
    },
    text(el: Element) {
      return (el.textContent ?? "").trim().replace(/\s+/g, " ");
    },
    family(value: string) {
      return value.split(",")[0].replace(/["']/g, "").trim();
    },
    color(value: string) {
      const match = value.match(/^rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)$/);
      let r: number, g: number, b: number, alpha: number;
      if (match) {
        r = +match[1]; g = +match[2]; b = +match[3]; alpha = Number(match[4] ?? 1);
      } else {
        // Chromium preserves modern color spaces such as oklch() in computed styles.
        const ctx = document.createElement("canvas").getContext("2d")!;
        ctx.fillStyle = value;
        ctx.fillRect(0, 0, 1, 1);
        const data = ctx.getImageData(0, 0, 1, 1).data;
        r = data[0]; g = data[1]; b = data[2]; alpha = data[3] / 255;
      }
      const max = Math.max(r, g, b);
      const min = Math.min(r, g, b);
      const delta = max - min;
      const sector = !delta ? 0 : max === r ? (g - b) / delta : max === g ? 2 + (b - r) / delta : 4 + (r - g) / delta;
      return {
        hex: "#" + [r, g, b].map((n) => n.toString(16).padStart(2, "0")).join("").toUpperCase(),
        hue: (sector * 60 + 360) % 360, saturation: delta ? delta / (255 - Math.abs(max + min - 255)) : 0,
        brightness: 0.2126 * r + 0.7152 * g + 0.0722 * b, delta, alpha,
      };
    },
    gradientColors(value: string) {
      return (value.match(/(?:rgba?|oklch|oklab|lch|lab|color)\([^)]+\)/g) ?? []).map(color);
    },
  };
  const h1 = Array.from(document.querySelectorAll("h1")).find(visible);
  const hero = h1?.closest(".hero, #hero, [data-hero], section, header") ?? h1?.parentElement ??
    document.querySelector(".hero, #hero, [data-hero], main") ?? body;
  const bodyStyle = getComputedStyle(body);
  const heading = h1 && getComputedStyle(h1);
  const bodyFont = family(bodyStyle.fontFamily);
  const displayFont = heading ? family(heading.fontFamily) : bodyFont;
  const centered = !!heading && /center/.test(heading.textAlign);
  const rootStyle = getComputedStyle(document.documentElement);
  const bg = [bodyStyle, rootStyle].flatMap((s) => [
    ...gradientColors(s.backgroundImage), color(s.backgroundColor),
  ]).find((c) => c.alpha >= 0.5) ?? color("rgb(255, 255, 255)");
  const dark = bg.brightness < 75;
  const raw: RawSlopCopExtract = {
    templatedFontsFound: fonts.filter((font) => [displayFont, bodyFont].some((f) => f.toLowerCase() === font)),
    accentStripeCount: 0, glassmorphismCount: 0, coloredGlowCount: 0, emojiNavSamples: [],
    centeredInterMatch: centered && /^(?:inter|arial|helvetica(?: neue)?|system-ui|sans-serif|ui-sans-serif|-apple-system)$/i.test(displayFont),
    permaDarkMatch: false, numberedStepsCount: 0, statBannerCount: 0, faqAccordionCount: 0,
    dottedWireframeCount: 0, eyebrowLabelCount: 0,
  };

  if (h1 && heading) {
    for (const span of h1.querySelectorAll("span, em, i")) {
      if (!visible(span) || !text(span) || text(span) === text(h1)) continue;
      const style = getComputedStyle(span);
      // v4.0: Allow expressive same-family editorial italics (e.g., <em>Slow</em> pours);
      // only flag contrasting font-family mixes or neon gradient text fills inside H1!
      const diffFamily = family(style.fontFamily).toLowerCase() !== family(heading.fontFamily).toLowerCase();
      const gradientFill = style.backgroundImage.includes("gradient(") && style.webkitBackgroundClip === "text";
      if (diffFamily || gradientFill) {
        raw.heroFontMixEvidence = text(span).slice(0, 80) + " (" + family(style.fontFamily) + ", " + style.fontStyle + ")";
        break;
      }
    }
    const top = h1.getBoundingClientRect().top;
    for (const el of hero.querySelectorAll("span, a, p, div, small, [class*=badge], [class*=pill]")) {
      const r = el.getBoundingClientRect();
      if (!visible(el) || r.bottom > top + 2 || top - r.bottom > 120 || r.height > 54 || el.closest("nav")) continue;
      const style = getComputedStyle(el);
      const pill = parseFloat(style.borderTopLeftRadius) >= 8 &&
        (parseFloat(style.borderTopWidth) > 0 || color(style.backgroundColor).alpha > 0);
      if ((pill || el.matches('[class*=badge], [class*=pill]')) && text(el).length <= 80 && text(el)) {
        raw.headlineBadgeText = text(el);
      }
    }
  }

  const links = Array.from(body.querySelectorAll("a[href], button, [role=button], [data-cta], input[type=submit]")).filter(visible);
  let accent: ReturnType<typeof color> | undefined;
  let priority = -1;
  for (const el of links) {
    const style = getComputedStyle(el);
    const colors = [color(style.backgroundColor), ...gradientColors(style.backgroundImage), color(style.color)];
    if (parseFloat(style.borderTopWidth) > 0) colors.push(color(style.borderTopColor));
    for (const c of colors) {
      if (c.alpha < 0.3 || c.delta < 30 || c.saturation < 0.3) continue;
      const rank = el.matches("[data-cta], [data-primary-cta], [class*=primary]") ? 3 :
        el.matches("button, .btn, .cta, [role=button]") ? 2 : 1;
      if (rank > priority) {
        accent = c;
        priority = rank;
      }
      if (!raw.purpleAccentEvidence && c.hue >= 250 && c.hue <= 280) {
        raw.purpleAccentEvidence = c.hex + " on " + (text(el).slice(0, 60) || el.localName);
      }
    }
  }

  const heroHasMedia = Boolean(
    hero.querySelector("img, picture, video") || getComputedStyle(hero).backgroundImage.includes("url(")
  );
  const isLegibilityScrim = (el: Element, bgImg: string): boolean => {
    if (!heroHasMedia) return false;
    if (el.matches("[data-scrim], .scrim, .hero-scrim")) return true;
    const stops = gradientColors(bgImg);
    if (stops.length < 2) return false;
    const hasTransparentStop = /transparent|rgba\([^)]*,\s*0(?:\.0+)?\s*\)/i.test(bgImg) || stops.some((s) => s.alpha <= 0.1);
    const allNeutralDark = stops.every((s) => s.alpha <= 0.1 || (s.saturation < 0.25 && s.brightness < 60));
    return hasTransparentStop && allNeutralDark;
  };
  const radii: number[] = [];
  let sectionCount = 0;
  let cardCount = 0;
  const mutedColors = [color(bodyStyle.color)];
  const stepGroups = new Map<Element, number[]>();
  const statGroups = new Map<Element, Set<Element>>();
  const stepSequence = /\b0?1\s*[·•/|→-]\s*0?2\s*[·•/|→-]\s*0?3\b/;
  if (stepSequence.test(proseText)) raw.numberedStepsCount = 3;
  const stat = /(?:[$€£]\s*)?\d[\d,.]*\s*(?:[kmb]?\+|%|[kmb]\b|[×x★]|\/\s*5\b|users\b|customers\b|teams\b|years\b)/i;
  for (const el of [document.documentElement, body, ...body.querySelectorAll("*")]) {
    if (!visible(el) || el.closest("pre, code, kbd, samp, svg, script, style, noscript")) continue;
    const style = getComputedStyle(el);
    const rect = el.getBoundingClientRect();
    const card = el.matches('article, .card, [data-card], [class$="-card"], [class*="-card "]') ||
      (el.matches("div, li, section") && rect.width >= 120 && rect.height >= 60 && parseFloat(style.paddingTop) > 0 &&
        (parseFloat(style.borderTopLeftRadius) > 0 || style.boxShadow !== "none" || parseFloat(style.borderLeftWidth) > 0 || parseFloat(style.borderTopWidth) > 0));
    if (el.matches("section, [role=region]")) sectionCount++;
    if (card) {
      cardCount++;
      const left = parseFloat(style.borderLeftWidth);
      const top = parseFloat(style.borderTopWidth);
      const stripe = [
        { width: left, paint: style.borderLeftColor, opposite: style.borderRight, edge: style.borderLeft },
        { width: top, paint: style.borderTopColor, opposite: style.borderBottom, edge: style.borderTop },
      ].some(({ width, paint, opposite, edge }) => {
        if (width <= 0 || width > 4 || edge === opposite) return false;
        const c = color(paint);
        return c.alpha >= 0.3 && c.saturation >= 0.35 && c.delta >= 35;
      });
      if (stripe) raw.accentStripeCount++;
    }
    if (card || el.matches("button, .btn, .cta, input, [role=button]")) {
      radii.push(parseFloat(style.borderTopLeftRadius) || 0);
    }
    const isSubtleTonalWash = (bgImg: string): boolean => {
      const stops = gradientColors(bgImg);
      if (stops.length < 2) return false;
      return stops.every((s) => s.alpha <= 0.12 || s.saturation < 0.32);
    };
    if (!raw.gradientHeroEvidence && style.backgroundImage.includes("gradient(") &&
        !isLegibilityScrim(el, style.backgroundImage) &&
        !isSubtleTonalWash(style.backgroundImage) &&
        (el === body || el === document.documentElement || el === hero || el.closest("h1") ||
          rect.width >= innerWidth * 0.45 && rect.height >= 120)) {
      raw.gradientHeroEvidence = style.backgroundImage.slice(0, 160);
    }
    if (/blur\((?!0px)/.test(style.backdropFilter) && color(style.backgroundColor).alpha < 1) raw.glassmorphismCount++;
    if (style.boxShadow !== "none" && style.boxShadow.split(/,(?![^(]*\))/).some((shadow) => {
      const paint = gradientColors(shadow)[0];
      const lengths = shadow.match(/-?[\d.]+px/g);
      return paint && paint.saturation >= 0.4 && paint.delta >= 40 && paint.alpha >= 0.12 &&
        parseFloat(lengths?.[2] ?? "0") >= 4 && !shadow.includes("inset");
    })) raw.coloredGlowCount++;
    if (dark && el.matches("p, main, [role=main]")) mutedColors.push(color(style.color));
    if (el.matches("details") && el.querySelector("summary") ||
        el.matches('button[aria-expanded], [role=button][aria-expanded], .accordion-item, [data-accordion-item]') &&
        !el.closest("nav, details") && !el.querySelector("[aria-expanded]") &&
        (el.closest('[class*=faq i], [id*=faq i], [class*=accordion i], [data-accordion-item]') || text(el).endsWith("?"))) {
      raw.faqAccordionCount++;
    }
    if (/dashed|dotted/.test(style.borderTopStyle) && rect.width >= 150 && rect.height >= 70 &&
        (style.backgroundImage.includes("radial-gradient") || el.matches('[class*=wireframe], [class*=placeholder], [data-placeholder]') ||
          style.borderTopStyle === "dotted")) raw.dottedWireframeCount++;

    if (el.childElementCount > 5 || el === body || el === document.documentElement) continue;
    const value = text(el);
    if (!value || value.length > 120) continue;
    if (el.closest("nav, aside, [role=navigation], .sidebar") && el.matches("a, button, li, [role=menuitem]") &&
        /^\p{Extended_Pictographic}/u.test(value) && !/^[©®™✔]/.test(value) &&
        raw.emojiNavSamples.length < 5 && !raw.emojiNavSamples.includes(value)) raw.emojiNavSamples.push(value);
    if (!el.closest("header, footer, nav, table, button, a") && value.length <= 40 &&
        (el.matches(".eyebrow, .kicker, [data-eyebrow]") ||
          (!el.children.length && parseFloat(style.fontSize) <= 14 && parseFloat(style.letterSpacing) >= 0.6 &&
            (style.textTransform === "uppercase" || value === value.toUpperCase()) && /[a-z]{3}/i.test(value)))) {
      raw.eyebrowLabelCount++;
    }

    const step = value.match(/^(?:step\s*)?0?([123])(?:[):/ -]|\.(?!\d)|$)/i);
    const parent = el.parentElement;
    if (!parent || el.closest("nav, table, footer")) continue;
    if (step && !el.children.length) {
      for (const group of [parent, parent.parentElement]) {
        if (!group) continue;
        const numbers = stepGroups.get(group) ?? [];
        numbers.push(+step[1]);
        stepGroups.set(group, numbers);
      }
    }
    const statContainer = el.closest('[class*=stats], [class*=metrics], [data-stats]');
    if (statContainer && !el.children.length && value.split(/[·•|]/).filter((part) => stat.test(part)).length >= 3) {
      raw.statBannerCount++;
    }
    if (stat.test(value) && (el.matches("strong, b, dt, h2, h3, h4, [class*=stat], [class*=metric]") ||
        parseFloat(style.fontSize) >= 22 || statContainer)) {
      for (const group of [parent, parent.parentElement]) {
        if (!group || group === body) continue;
        const items = statGroups.get(group) ?? new Set<Element>();
        items.add(group === parent ? el : parent);
        statGroups.set(group, items);
      }
    }
  }
  raw.permaDarkMatch = dark && mutedColors.some((c) =>
    c.delta <= 40 && c.brightness >= 85 && c.brightness <= 200 && c.alpha > 0.4);
  if ([...stepGroups.values()].some((numbers) => numbers.join("").includes("123"))) raw.numberedStepsCount = 3;
  for (const items of statGroups.values()) {
    if (items.size < 3) continue;
    const tops = [...items].map((el) => el.getBoundingClientRect().top).sort((a, b) => a - b);
    if (tops.some((top, i) => i >= 2 && top - tops[i - 2] <= 30)) raw.statBannerCount++;
  }

  radii.sort((a, b) => a - b);
  const mid = Math.floor(radii.length / 2);
  const median = radii.length === 0 ? 0 : radii.length % 2 ? radii[mid] : (radii[mid - 1] + radii[mid]) / 2;
  const visual = hero.querySelector("picture, img, video, canvas, svg");
  const fullBleed = hero.getBoundingClientRect().width >= innerWidth * 0.95 &&
    (getComputedStyle(hero).backgroundImage.includes("url(") || (visual?.getBoundingClientRect().width ?? 0) >= innerWidth * 0.9);
  const heroGeometry: DesignFingerprint["heroGeometry"] =
    mode === "operate" ? "utility-workbench" : mode === "read" ? "editorial-ledger" :
    fullBleed || (mode === "experience" && !h1) ? "full-bleed" : centered ? "centered" : "asymmetric-split";
  // Perceptual visual metrics for real pixel-level Slop Distance & photo-led verification
  const foldArea = Math.max(1, innerWidth * innerHeight);
  let mediaOverlapArea = 0;
  for (const mediaEl of document.querySelectorAll("img, video, [data-hero-media]")) {
    if (!visible(mediaEl)) continue;
    const r = mediaEl.getBoundingClientRect();
    const x1 = Math.max(0, r.left);
    const y1 = Math.max(0, r.top);
    const x2 = Math.min(innerWidth, r.right);
    const y2 = Math.min(innerHeight, r.bottom);
    if (x2 > x1 && y2 > y1) {
      mediaOverlapArea += (x2 - x1) * (y2 - y1);
    }
  }
  if (mediaOverlapArea === 0 && getComputedStyle(hero).backgroundImage.includes("url(")) {
    const r = hero.getBoundingClientRect();
    const x1 = Math.max(0, r.left);
    const y1 = Math.max(0, r.top);
    const x2 = Math.min(innerWidth, r.right);
    const y2 = Math.min(innerHeight, r.bottom);
    if (x2 > x1 && y2 > y1) mediaOverlapArea += (x2 - x1) * (y2 - y1);
  }
  const heroMediaCoverage = Number(Math.min(1, mediaOverlapArea / foldArea).toFixed(2));

  // v4.0 heroVisualRichness: counts intentional bespoke <svg> illustrations & <canvas> alongside <img>/<video>
  let visualRichnessArea = mediaOverlapArea;
  for (const visEl of document.querySelectorAll("svg, canvas")) {
    if (!visible(visEl) || visEl.closest("header, nav, footer")) continue;
    const r = visEl.getBoundingClientRect();
    if (r.width < 120 || r.height < 120) continue;
    const x1 = Math.max(0, r.left);
    const y1 = Math.max(0, r.top);
    const x2 = Math.min(innerWidth, r.right);
    const y2 = Math.min(innerHeight, r.bottom);
    if (x2 > x1 && y2 > y1) {
      visualRichnessArea += (x2 - x1) * (y2 - y1);
    }
  }
  const heroVisualRichness = Number(Math.min(1, visualRichnessArea / foldArea).toFixed(2));

  // v4.0: Exempt bespoke curved/illustrated <svg> craft; flag ONLY unstyled wireframe placeholder boxes
  let crudeSvgIllustrationCount = 0;
  for (const svgEl of document.querySelectorAll("svg")) {
    if (!visible(svgEl) || svgEl.closest("[data-chart], [data-map], [data-icon], [data-illustration], .logo, header, nav, footer")) continue;
    const r = svgEl.getBoundingClientRect();
    if (r.width >= 180 && r.height >= 80) {
      const primitives = svgEl.querySelectorAll("path, rect, circle, ellipse, polygon, polyline, line").length;
      const hasCurvesOrGradients =
        Boolean(svgEl.querySelector("linearGradient, radialGradient")) ||
        Array.from(svgEl.querySelectorAll("path")).some((p) => /[CQSAcqsa]/.test(p.getAttribute("d") ?? ""));
      if (!hasCurvesOrGradients && primitives >= 2 && primitives <= 5) {
        crudeSvgIllustrationCount++;
      }
    }
  }

  // Detect header chrome silhouette
  const headerEl = document.querySelector("header");
  const headerStyle = headerEl ? getComputedStyle(headerEl) : null;
  const headerBg = headerStyle ? color(headerStyle.backgroundColor) : null;
  const hasAsideRail = Boolean(document.querySelector("aside"));
  let chromeSilhouette: NonNullable<DesignFingerprint["perceptual"]>["chromeSilhouette"] = "minimal-inline-header";
  if (headerStyle && (headerStyle.position === "absolute" || headerStyle.position === "fixed") && (!headerBg || headerBg.alpha < 0.35)) {
    chromeSilhouette = "transparent-overlay-nav";
  } else if (hasAsideRail && mode !== "operate") {
    chromeSilhouette = "split-rail-nav";
  } else if (mode === "operate") {
    chromeSilhouette = "compact-utility-bar";
  } else if (headerStyle && /center/.test(headerStyle.justifyContent)) {
    chromeSilhouette = "editorial-masthead";
  }

  // Weighted hero + body mean luminance (0..1)
  const heroBgColor = color(getComputedStyle(hero).backgroundColor);
  const effectiveHeroLum = heroBgColor.alpha >= 0.4 ? heroBgColor.brightness / 255 : bg.brightness / 255;
  const effectiveBodyLum = bg.brightness / 255;
  const meanLuminance = Number(((effectiveHeroLum * 0.6 + effectiveBodyLum * 0.4)).toFixed(2));

  // Quantized above-the-fold layout box hash (header, h1, first media, primary CTA)
  const quant = (el: Element | null | undefined): string => {
    if (!el || !visible(el)) return "none";
    const r = el.getBoundingClientRect();
    return [
      Math.round(r.left / 120),
      Math.round(r.top / 90),
      Math.round(r.width / 120),
      Math.round(r.height / 90),
    ].join(":");
  };
  const firstMedia = hero.querySelector("img, picture, video");
  const primaryCta = body.querySelector("[data-cta], [data-primary-cta], .btn-primary, button");
  const layoutBoxHash = `h(${quant(headerEl)})|t(${quant(h1)})|m(${quant(firstMedia)})|c(${quant(primaryCta)})`;

  // Detect silent empty data shells (e.g., failed fetch() leaving empty tables or blank app panels)
  let emptyDataShellCount = 0;
  for (const tb of document.querySelectorAll("tbody")) {
    if (visible(tb.closest("table") ?? tb) && tb.querySelectorAll("tr").length === 0) {
      emptyDataShellCount++;
    }
  }
  const mainEl = document.querySelector("main") ?? body;
  const mainWords = (mainEl.textContent ?? "").trim().split(/\s+/).filter(Boolean).length;
  if (mode === "operate" && mainWords < 15 && mainEl.querySelectorAll("section, article, table, [class*=card], [class*=panel]").length >= 2) {
    emptyDataShellCount++;
  }

  // Detect monotonous repeated multi-column section grids (e.g., 3-col -> 3-col -> 3-col)
  const mainSections = Array.from(document.querySelectorAll("main > section")).filter(visible);
  let repeatedSectionGridStreak = 0;
  let curStreak = 0;
  let prevCols = 0;
  for (const sec of mainSections) {
    let secCols = 0;
    for (const grid of sec.querySelectorAll("*")) {
      const st = getComputedStyle(grid);
      if (st.display !== "grid") continue;
      const tracks = st.gridTemplateColumns.trim().split(/\s+/).filter((t) => t && t !== "none");
      if (tracks.length >= 2 && tracks.length <= 4 && grid.children.length >= tracks.length) {
        secCols = tracks.length;
        break;
      }
    }
    if (secCols >= 2 && secCols === prevCols) {
      curStreak++;
    } else if (secCols >= 2) {
      curStreak = 1;
      prevCols = secCols;
    } else {
      curStreak = 0;
      prevCols = 0;
    }
    if (curStreak > repeatedSectionGridStreak) repeatedSectionGridStreak = curStreak;
  }

  // v3.1 WCAG 1.4.1 color-only status indicators (dot/badge with colored fill/border and no text, aria-label, or SVG icon)
  let colorOnlyStatusCount = 0;
  for (const el of body.querySelectorAll('[role="status"], [class*="status"], [class*="badge"], [class*="dot"]')) {
    if (!visible(el) || el.closest("pre, code, svg")) continue;
    const st = getComputedStyle(el);
    const r = el.getBoundingClientRect();
    if (r.width > 40 || r.height > 40 || (r.width < 4 && r.height < 4)) continue;
    const hasText = text(el).length > 0;
    const hasA11y = Boolean(el.getAttribute("aria-label") || el.getAttribute("title") || el.getAttribute("aria-labelledby"));
    const hasIcon = Boolean(el.querySelector("svg, img"));
    const parentHasText = Boolean(el.parentElement && text(el.parentElement).length > 0 && el.parentElement.getBoundingClientRect().height <= 44);
    const c = color(st.backgroundColor);
    if (!hasText && !hasA11y && !hasIcon && !parentHasText && c.alpha >= 0.4 && c.saturation >= 0.3) {
      colorOnlyStatusCount++;
    }
  }

  // v3.1 Competing solid-accent primary CTAs per 900px vertical band (excluding pricing tables, toolbars, nav/header/footer)
  const ctaBandCounts = new Map<number, number>();
  for (const el of links) {
    if (el.closest("nav, header, footer, [role=navigation], [role=toolbar], [class*=pricing], [class*=plan], table")) continue;
    const r = el.getBoundingClientRect();
    if (r.height < 32 || r.width < 64) continue;
    const st = getComputedStyle(el);
    const bgc = color(st.backgroundColor);
    if (bgc.alpha >= 0.7 && bgc.saturation >= 0.35 && bgc.delta >= 35) {
      const band = Math.floor((r.top + window.scrollY) / 900);
      ctaBandCounts.set(band, (ctaBandCounts.get(band) ?? 0) + 1);
    }
  }
  const competingPrimaryCtaBands = [...ctaBandCounts.values()].filter((count) => count >= 3).length;

  // v3.1 Hover-only interactive touch traps (buttons/links inside visible cards sitting at opacity < 0.05 at rest)
  let hoverOnlyInteractiveCount = 0;
  for (const el of body.querySelectorAll("button, a[href], [role=button]")) {
    if (el.closest("nav, header, [hidden], [aria-hidden=true], dialog:not([open]), [role=menu], [role=listbox], .dropdown, .sr-only")) continue;
    const r = el.getBoundingClientRect();
    if (r.width < 20 || r.height < 20) continue;
    const st = getComputedStyle(el);
    const parent = el.parentElement;
    if (st.visibility === "visible" && parseFloat(st.opacity) < 0.05 && parent && visible(parent)) {
      hoverOnlyInteractiveCount++;
    }
  }

  // v3.1 Above-the-fold high-friction form required field count
  let aboveFoldFormRequiredFields = 0;
  for (const form of Array.from(document.forms)) {
    if (!visible(form)) continue;
    const r = form.getBoundingClientRect();
    if (r.top < innerHeight) {
      const reqCount = Array.from(form.querySelectorAll("input:not([type=hidden]):not([type=submit]):not([type=button]), select, textarea"))
        .filter((f) => visible(f) && (f.hasAttribute("required") || f.getAttribute("aria-required") === "true")).length;
      if (reqCount > aboveFoldFormRequiredFields) aboveFoldFormRequiredFields = reqCount;
    }
  }

  // v4.0 Fold Stuffing, Section Breathing Room, Motion Vitality & Photo Craft Quality
  let aboveFoldWordCount = 0;
  const foldWordParts: string[] = [];
  for (const el of body.querySelectorAll("h1, h2, h3, p, li, dt, dd, button, a")) {
    if (!visible(el) || el.closest("header, nav, footer, [role=banner], [role=navigation], pre, code, script, style, svg")) continue;
    if (el.querySelector("h1, h2, h3, p, li")) continue;
    const r = el.getBoundingClientRect();
    if (r.top < innerHeight && r.bottom > 0) {
      const t = text(el);
      if (t) foldWordParts.push(t);
    }
  }
  aboveFoldWordCount = foldWordParts.join(" ").split(/\s+/).filter(Boolean).length;

  let foldDistinctImageFrames = 0;
  for (const imgEl of document.querySelectorAll("img, video")) {
    if (!visible(imgEl) || imgEl.closest("header, nav, footer")) continue;
    const r = imgEl.getBoundingClientRect();
    if (r.top < innerHeight && r.bottom > 0 && r.width >= 80 && r.height >= 80) {
      foldDistinctImageFrames++;
    }
  }

  let foldSubCards = 0;
  for (const el of body.querySelectorAll("article, .card, [data-card], form, hr")) {
    if (!visible(el) || el.closest("header, nav, footer")) continue;
    const r = el.getBoundingClientRect();
    if (r.top < innerHeight && r.bottom > 0 && (el.matches("hr") || (r.width >= 120 && r.height >= 50))) {
      foldSubCards++;
    }
  }
  const foldVisualUnits = Math.min(20, (h1 ? 1 : 0) + foldDistinctImageFrames + foldSubCards);

  const isChromedBox = (el: Element): boolean => {
    const r = el.getBoundingClientRect();
    if (r.width < 120 || r.height < 56 || el.matches("button, a, input, select, textarea, img, video, svg")) return false;
    const st = getComputedStyle(el);
    const hasBorder = parseFloat(st.borderTopWidth) >= 1 && color(st.borderTopColor).alpha >= 0.15;
    const hasShadow = st.boxShadow !== "none";
    const bgC = color(st.backgroundColor);
    const parentBg = el.parentElement ? color(getComputedStyle(el.parentElement).backgroundColor) : bg;
    const distinctBg = bgC.alpha >= 0.5 && Math.abs(bgC.brightness - parentBg.brightness) >= 12;
    return hasBorder || hasShadow || distinctBg;
  };

  let nestedBoxSoupSections = 0;
  let overBoxedSections = 0;
  let crampedPaddingSections = 0;
  for (const sec of mainSections) {
    const secRect = sec.getBoundingClientRect();
    if (secRect.height < 200) continue;
    const st = getComputedStyle(sec);
    const hasFullMedia = Array.from(sec.querySelectorAll("img, video")).some((m) => {
      const mr = m.getBoundingClientRect();
      return visible(m) && mr.width >= secRect.width * 0.7 && mr.height >= secRect.height * 0.7;
    });
    const innerBlocks = sec.querySelectorAll(":scope > div, :scope > article, :scope > ul, :scope > ol").length;
    if (!hasFullMedia && innerBlocks >= 2 && (parseFloat(st.paddingTop) < 48 || parseFloat(st.paddingBottom) < 48)) {
      crampedPaddingSections++;
    }

    let maxDepth = 0;
    const leafBoxes: Element[] = [];
    for (const child of sec.querySelectorAll("div, article, li, aside, form")) {
      if (!visible(child) || !isChromedBox(child)) continue;
      let depth = 1;
      let cur = child.parentElement;
      while (cur && cur !== sec) {
        if (isChromedBox(cur)) depth++;
        cur = cur.parentElement;
      }
      if (depth > maxDepth) maxDepth = depth;
      if (!Array.from(child.querySelectorAll("div, article, li")).some((sub) => visible(sub) && isChromedBox(sub))) {
        leafBoxes.push(child);
      }
    }
    if (maxDepth >= 3) nestedBoxSoupSections++;
    if (leafBoxes.length >= 4) {
      const boxedArea = leafBoxes.reduce((acc, el) => {
        const rr = el.getBoundingClientRect();
        return acc + rr.width * rr.height;
      }, 0);
      if (boxedArea / Math.max(1, secRect.width * secRect.height) > 0.7) {
        overBoxedSections++;
      }
    }
  }

  // v5.0 L.I.F.T. Rhythm & Surface Variety check: catch dry 1px hairline text-list monotony
  let hairlineOnlySectionStreak = 0;
  let curHairlineStreak = 0;
  const distinctSurfaceBuckets = new Set<number>();
  for (const sec of mainSections) {
    const secRect = sec.getBoundingClientRect();
    if (secRect.height < 160) continue;
    const secBg = color(getComputedStyle(sec).backgroundColor);
    const effectiveBg = secBg.alpha >= 0.4 ? secBg : bg;
    distinctSurfaceBuckets.add(Math.round(effectiveBg.brightness / 18));

    const hasMedia = Array.from(sec.querySelectorAll("img, video, picture, canvas")).some((m) => {
      const mr = m.getBoundingClientRect();
      return visible(m) && mr.width >= 100 && mr.height >= 80;
    });
    const hasIcon = Array.from(sec.querySelectorAll("svg")).some((s) => {
      const sr = s.getBoundingClientRect();
      return visible(s) && sr.width >= 16 && sr.height >= 16;
    });
    const hasTonalCard = Array.from(sec.querySelectorAll("article, div, li")).some((child) => {
      if (!visible(child)) return false;
      const cr = child.getBoundingClientRect();
      if (cr.width < 120 || cr.height < 60) return false;
      const cbg = color(getComputedStyle(child).backgroundColor);
      return cbg.alpha >= 0.45 && Math.abs(cbg.brightness - effectiveBg.brightness) >= 8;
    });
    const isSameBaseBg = Math.abs(effectiveBg.brightness - bg.brightness) < 10;
    if (isSameBaseBg && !hasMedia && !hasIcon && !hasTonalCard) {
      curHairlineStreak++;
      if (curHairlineStreak > hairlineOnlySectionStreak) hairlineOnlySectionStreak = curHairlineStreak;
    } else {
      curHairlineStreak = 0;
    }
  }
  const tonalSurfaceVarietyCount = distinctSurfaceBuckets.size;

  // Motion vitality check
  const interactives = Array.from(body.querySelectorAll("a[href], button, [role=button], .card, article")).filter(visible).slice(0, 40);
  let transitionedCount = 0;
  for (const el of interactives) {
    const st = getComputedStyle(el);
    if (st.transitionProperty !== "none" && st.transitionDuration.split(",").some((d) => parseFloat(d) > 0)) {
      transitionedCount++;
    }
  }
  const interactiveWithTransitionRatio = interactives.length > 0
    ? Number((transitionedCount / interactives.length).toFixed(2))
    : 1;

  let cssKeyframeCount = 0;
  for (const sheet of Array.from(document.styleSheets)) {
    try {
      for (const rule of Array.from(sheet.cssRules)) {
        if (rule.type === CSSRule.KEYFRAMES_RULE) cssKeyframeCount++;
      }
    } catch {
      // Cross-origin stylesheets (e.g. Google Fonts) cannot be inspected
    }
  }

  // Image craft & resolution check (Plywood Effect detector)
  const photoQualityIssues: string[] = [];
  for (const img of Array.from(document.images)) {
    if (!visible(img) || img.naturalWidth === 0 || img.naturalHeight === 0) continue;
    const r = img.getBoundingClientRect();
    if (r.width < 160 || r.height < 100) continue;
    const srcLabel = (img.getAttribute("src") || img.currentSrc || "image").split("/").pop()?.slice(0, 40) ?? "image";
    if (r.width > img.naturalWidth * 1.25) {
      photoQualityIssues.push(`${srcLabel} upscaled (${Math.round(r.width)}px rendered vs ${img.naturalWidth}px natural)`);
    }
    if (r.width >= 500 && img.naturalWidth < 900) {
      photoQualityIssues.push(`${srcLabel} low-res hero (${img.naturalWidth}x${img.naturalHeight})`);
    }
    const fit = getComputedStyle(img).objectFit;
    if (fit !== "cover" && fit !== "contain" && fit !== "scale-down") {
      const natAR = img.naturalWidth / img.naturalHeight;
      const renAR = r.width / r.height;
      if (Math.abs(renAR - natAR) / natAR > 0.18) {
        photoQualityIssues.push(`${srcLabel} distorted aspect ratio without object-fit: cover`);
      }
    }
  }

  // v6.0 Wave-3 Slop & Data-Viz Craft metrics
  const photoCounts = new Map<string, number>();
  for (const img of Array.from(document.images)) {
    if (!visible(img) || img.closest("header, nav, footer")) continue;
    const r = img.getBoundingClientRect();
    if (r.width < 140 || r.height < 100) continue;
    const key = (img.currentSrc || img.getAttribute("src") || "").split("?")[0].trim();
    if (!key) continue;
    photoCounts.set(key, (photoCounts.get(key) ?? 0) + 1);
  }
  const duplicatePhotoSamples = [...photoCounts.entries()]
    .filter(([, count]) => count >= 2)
    .map(([src, count]) => `${src.split("/").pop() ?? src} (×${count})`);
  const duplicatePhotoSrcCount = duplicatePhotoSamples.length;

  let italicHeadingCount = 0;
  for (const hd of body.querySelectorAll("h1, h2")) {
    if (!visible(hd)) continue;
    const hasItalicSpan = Array.from(hd.querySelectorAll("em, i, span")).some((el) => {
      if (!visible(el) || !text(el) || text(el) === text(hd)) return false;
      return getComputedStyle(el).fontStyle === "italic";
    });
    if (hasItalicSpan) italicHeadingCount++;
  }

  let dataVizElementCount = 0;
  for (const cv of document.querySelectorAll("canvas")) {
    if (!visible(cv)) continue;
    const r = cv.getBoundingClientRect();
    if (r.width >= 180 && r.height >= 100) dataVizElementCount++;
  }
  for (const svgEl of document.querySelectorAll("svg")) {
    if (!visible(svgEl) || svgEl.closest("header, nav, footer, button")) continue;
    const r = svgEl.getBoundingClientRect();
    if (r.width < 180 || r.height < 100) continue;
    const primitives = svgEl.querySelectorAll("path, rect, circle, polyline, polygon, line").length;
    if (svgEl.matches("[data-chart], [role=img]") || primitives >= 5) {
      dataVizElementCount++;
    }
  }
  const tabularNumsApplied = Array.from(body.querySelectorAll("body, table, td, th, [class*=kpi], [class*=metric], [class*=stat], [data-kpi]"))
    .some((el) => /tabular-nums/i.test(getComputedStyle(el).fontVariantNumeric));

  const heroDark = effectiveHeroLum < 0.3;
  const polarity: DesignFingerprint["polarity"] =
    heroDark && !dark ? "color-blocked" : dark ? "dark" : "light";

  const design: Omit<DesignFingerprint, "signatureHash"> = {
    displayFont, bodyFont, bgHex: bg.hex, accentHex: (accent ?? color(bodyStyle.color)).hex,
    polarity, heroGeometry, sectionCount, cardCount, borderRadiusMedianPx: median,
    perceptual: {
      meanLuminance,
      heroMediaCoverage,
      heroVisualRichness,
      layoutBoxHash,
      crudeSvgIllustrationCount,
      chromeSilhouette,
      emptyDataShellCount,
      repeatedSectionGridStreak,
      colorOnlyStatusCount,
      competingPrimaryCtaBands,
      hoverOnlyInteractiveCount,
      aboveFoldFormRequiredFields,
      aboveFoldWordCount,
      foldVisualUnits,
      foldDistinctImageFrames,
      nestedBoxSoupSections,
      overBoxedSections,
      crampedPaddingSections,
      interactiveWithTransitionRatio,
      cssKeyframeCount,
      photoQualityIssues,
      hairlineOnlySectionStreak,
      tonalSurfaceVarietyCount,
      duplicatePhotoSrcCount,
      duplicatePhotoSamples,
      italicHeadingCount,
      dataVizElementCount,
      tabularNumsApplied,
    },
  };
  return {
    proseText, h1Text: h1 ? text(h1) : "", h1FontFamily: heading?.fontFamily ?? "",
    h1FontSizePx: parseFloat(heading?.fontSize ?? "0"), bodyFontFamily: bodyStyle.fontFamily,
    bodyFontSizePx: parseFloat(bodyStyle.fontSize), slopCopRaw: raw, design,
  };
}

// Inspect submission code without dispatching a submit event or entering any data.
function inspectForms(): Pick<JourneyProbeResult, "hasForm" | "formHasRealEndpoint" | "formAppearsSimulated"> {
  const forms = Array.from(document.forms);
  const scripts = Array.from(document.scripts, (s) => s.textContent ?? "")
    .filter((source) => /(?:addEventListener\s*\(\s*["']submit["']|\.onsubmit\s*=)/i.test(source));
  let formHasRealEndpoint = false;
  let formAppearsSimulated = false;
  for (const form of forms) {
    const action = form.getAttribute("action")?.trim() ?? "";
    // Resolve relative actions against an HTTP base even when previewing a local file.
    const endpoint = action && !/^[#?]/.test(action) ? URL.parse(action, "https://preview.invalid/") : null;
    if (endpoint && /^https?:$/.test(endpoint.protocol)) {
      formHasRealEndpoint = true;
      continue;
    }
    const handler = form.getAttribute("onsubmit") ?? form.onsubmit?.toString();
    const sources = handler ? [handler] : scripts;
    if (sources.some((source) => /\bpreventDefault\s*\(|\breturn\s+false\b/.test(source) &&
        !/\b(?:fetch\s*\(|XMLHttpRequest\b|axios\b|sendBeacon\s*\()/.test(source))) {
      formAppearsSimulated = true;
    }
  }
  return { hasForm: forms.length > 0, formHasRealEndpoint, formAppearsSimulated };
}

async function probeControls(): Promise<Pick<JourneyProbeResult, "interactiveControlsTested" | "domChangedOnInteraction">> {
  const candidates = Array.from(document.querySelectorAll<HTMLElement>(
    '[role=tab], [role=tablist] button, button[data-filter], button[data-segment], button[data-tab], ' +
    '.filters button, .filter button, button.filter, .segmented button, [class*=segmented-] button, .tabs button'
  ));
  // Only test local selectors. Never activate links, submitters, or arbitrary primary actions.
  const { safe } = {
    safe(el: HTMLElement) {
      return el.isConnected && el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true }) &&
        el.getBoundingClientRect().width > 0 && !el.closest("a, form, [inert], [contenteditable], [aria-disabled=true]") &&
        !el.matches(':disabled, [form], [formaction], [type=submit], [type=reset], [aria-selected=true], [aria-pressed=true], [data-href], [data-url]') &&
        !el.querySelector("a, input, select") &&
        !/\b(?:delete|remove|buy|purchase|order|pay|send|submit|save|reset|logout|sign out|unsubscribe|confirm|cancel)\b/i.test(
          (el.textContent ?? "") + " " + (el.getAttribute("aria-label") ?? "")
        ) && !/location|window\.open|submit\(/i.test(el.getAttribute("onclick") ?? "");
    },
  };
  let interactiveControlsTested = 0;
  let domChangedOnInteraction = false;
  for (const el of candidates) {
    if (interactiveControlsTested === 2) break;
    if (!safe(el)) continue;
    const before = document.body.innerHTML;
    el.click();
    interactiveControlsTested++;
    await new Promise((resolve) => setTimeout(resolve, 120));
    if (before !== document.body.innerHTML) domChangedOnInteraction = true;
  }
  return { interactiveControlsTested, domChangedOnInteraction };
}

async function inspectViewport(page: Page, metrics: ViewportMetrics, snapshot: PageSnapshot, mode: SurfaceMode) {
  const viewport = metrics.name;
  const layout = await page.evaluate(measureLayout);
  Object.assign(metrics, layout.metrics);
  if (viewport === "desktop") {
    const { design, ...content } = await page.evaluate(extractDesign, { fonts: TEMPLATED_DISPLAY_FONTS, mode });
    Object.assign(snapshot, content);
    snapshot.fingerprint = { ...design, signatureHash: createHash("sha256").update(JSON.stringify(design)).digest("hex") };
    snapshot.ctaTexts = layout.ctaTexts;
    Object.assign(snapshot.journey, layout.primaryAction, await page.evaluate(inspectForms));
  }
  if (viewport !== "tablet") await scanAccessibility(page, viewport, snapshot.axeViolations);
  const sweep = await page.evaluate(sweepPage);
  metrics.stuckHiddenElements = sweep.stuckHiddenElements;
  for (const source of sweep.brokenImages) {
    snapshot.runtimeErrors.push({ kind: "broken-image", viewport, message: "Failed to load image " + source, source });
  }
  for (const source of sweep.failedFonts) {
    snapshot.runtimeErrors.push({ kind: "font-error", viewport, message: "Failed to load font " + source, source });
  }

  if (viewport === "desktop") {
    snapshot.loadedFontFamilies = sweep.loadedFonts;

    // v3.1 prefers-reduced-motion: reduce resilience sweep
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.waitForTimeout(80);
    const reducedMotionHiddenCount = await page.evaluate(() => {
      const blocks = "main, section, article, main > div, [data-reveal], .reveal, .fade-in, [data-aos]";
      return Array.from(document.querySelectorAll(blocks)).filter((el) => {
        if (el.closest('[hidden], [aria-hidden=true], [inert], [role=tabpanel]:not([aria-hidden=false]), dialog:not([open])')) return false;
        const r = el.getBoundingClientRect();
        const st = getComputedStyle(el);
        return r.width > 0 && r.height >= 60 && st.visibility === "visible" && parseFloat(st.opacity) < 0.05;
      }).length;
    });
    await page.emulateMedia({ reducedMotion: null });

    // v3.1 Keyboard Tab :focus-visible probe (tests up to 3 interactive elements)
    let missingFocusVisibleCount = 0;
    for (let i = 0; i < 3; i++) {
      await page.keyboard.press("Tab");
      const hasVisibleFocus = await page.evaluate(() => {
        const active = document.activeElement as HTMLElement | null;
        if (!active || active === document.body || active === document.documentElement) return null;
        const r = active.getBoundingClientRect();
        if (r.width <= 2 && r.height <= 2) return null; // skip sr-only
        const st = getComputedStyle(active);
        const outlineVisible = st.outlineStyle !== "none" && parseFloat(st.outlineWidth) > 0;
        const shadowVisible = st.boxShadow !== "none" && st.boxShadow.trim().length > 0;
        return outlineVisible || shadowVisible;
      });
      if (hasVisibleFocus === false) missingFocusVisibleCount++;
    }

    if (snapshot.fingerprint.perceptual) {
      snapshot.fingerprint.perceptual.reducedMotionHiddenCount = reducedMotionHiddenCount;
      snapshot.fingerprint.perceptual.missingFocusVisibleCount = missingFocusVisibleCount;
    }

    // This context is disposable. Block outgoing requests and navigations before interacting.
    await page.context().setOffline(true);
    await page.context().route("**/*", (route) => route.abort());
    Object.assign(snapshot.journey, await page.evaluate(probeControls));
  }
}

export async function inspectPage(options: InspectOptions): Promise<PageSnapshot> {
  const url = resolveTargetUrl(options.target);
  const snapshot = emptySnapshot(url);
  const { screenshotDir, mode = "persuade" } = options;
  const screenshotsOnly = options.inspectionMode === "screenshots-only";
  if (screenshotDir) mkdirSync(screenshotDir, { recursive: true });
  let localServer: { url: string; close: () => Promise<void> } | null = null;
  if (url.startsWith("file://")) {
    try {
      localServer = await startLocalStaticServer(url);
    } catch {
      localServer = null;
    }
  }
  let navigationUrl = localServer ? localServer.url : url;
  const browser = options.browser ?? await launchBrowser();
  try {
    for (const vp of VIEWPORTS) {
      if (vp.name === "tablet" && options.includeTablet !== true) continue;
      const context = await browser.newContext({
        viewport: { width: vp.width, height: vp.height },
        deviceScaleFactor: vp.name === "mobile" ? 2 : 1,
        serviceWorkers: "block",
      });
      try {
        let page = await context.newPage();
        observeErrors(page, vp.name, snapshot.runtimeErrors);
        try {
          await page.goto(navigationUrl, { waitUntil: "load", timeout: 30_000 });
        } catch (err) {
          if (localServer && navigationUrl !== url && /ERR_NETWORK_ACCESS_DENIED|ERR_CONNECTION_REFUSED|EPERM/i.test(String(err))) {
            navigationUrl = url;
            await page.close().catch(() => {});
            page = await context.newPage();
            snapshot.runtimeErrors.length = 0;
            observeErrors(page, vp.name, snapshot.runtimeErrors);
            await page.goto(navigationUrl, { waitUntil: "load", timeout: 30_000 });
          } else {
            throw err;
          }
        }
        if (vp.name === "desktop") snapshot.title = await page.title();
        const metrics: ViewportMetrics = {
          ...vp, scrollWidth: vp.width, clientWidth: vp.width, hasHorizontalOverflow: false,
          headerWrapped: false, headerHeight: 0, h1VisibleAboveFold: false, primaryCtaVisibleAboveFold: false,
          mainVisibleAboveFold: false, heroAnchorVisibleAboveFold: false, smallTouchTargets: 0, tinyTouchTargets: 0,
          smallTouchTargetSamples: [], stuckHiddenElements: 0,
        };
        if (!screenshotsOnly) {
          await page.evaluate(async () => { await document.fonts.ready; });
          await page.waitForTimeout(250);
        }
        let squintShotPath: string | undefined;
        let midScrollShotPath: string | undefined;
        let hoverShotPath: string | undefined;
        if (screenshotDir) {
          metrics.screenshotPath = path.join(screenshotDir, vp.name + ".png");
          await page.screenshot({ path: metrics.screenshotPath, animations: "disabled" });
          if (vp.name === "desktop") {
            await page.screenshot({ path: path.join(screenshotDir, "desktop-full.png"), fullPage: true, animations: "disabled" });
            // v3.1 Grayscale + Blur Squint Fold Render (exposes color-crutch hierarchy cheaply)
            squintShotPath = path.join(screenshotDir, "squint.png");
            await page.evaluate(() => {
              document.documentElement.dataset.prevFilter = document.documentElement.style.filter;
              document.documentElement.style.filter = "grayscale(1) blur(2px)";
            });
            await page.screenshot({ path: squintShotPath, animations: "disabled" });
            await page.evaluate(() => {
              document.documentElement.style.filter = document.documentElement.dataset.prevFilter ?? "";
              delete document.documentElement.dataset.prevFilter;
            });

            // v4.0 Multi-state living captures: mid-scroll (45%) + primary CTA hover
            const docHeight = await page.evaluate(() => document.documentElement.scrollHeight);
            if (docHeight > 1200) {
              midScrollShotPath = path.join(screenshotDir, "desktop-mid.png");
              await page.evaluate((y) => window.scrollTo({ top: y, behavior: "instant" }), Math.round((docHeight - 900) * 0.45));
              await page.waitForTimeout(220);
              await page.screenshot({ path: midScrollShotPath, animations: "disabled" });
              await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
              await page.waitForTimeout(80);
            }
            const ctaLoc = page.locator('[data-primary-cta], [data-cta], .btn-primary, main button, main a[href]').first();
            if (await ctaLoc.count() > 0 && await ctaLoc.isVisible().catch(() => false)) {
              hoverShotPath = path.join(screenshotDir, "desktop-hover.png");
              await ctaLoc.hover({ timeout: 1500 }).catch(() => {});
              await page.waitForTimeout(180);
              await page.screenshot({ path: hoverShotPath });
              await page.mouse.move(0, 0).catch(() => {});
            }
          }
        }
        if (!screenshotsOnly) await inspectViewport(page, metrics, snapshot, mode);
        if (vp.name === "desktop" && (squintShotPath || midScrollShotPath || hoverShotPath)) {
          if (!snapshot.fingerprint.perceptual) {
            snapshot.fingerprint.perceptual = {
              meanLuminance: 0.5,
              heroMediaCoverage: 0,
              layoutBoxHash: "",
              crudeSvgIllustrationCount: 0,
              chromeSilhouette: "minimal-inline-header",
            };
          }
          snapshot.fingerprint.perceptual.squintScreenshotPath = squintShotPath;
          snapshot.fingerprint.perceptual.midScrollScreenshotPath = midScrollShotPath;
          snapshot.fingerprint.perceptual.hoverScreenshotPath = hoverShotPath;
        }
        snapshot.viewports.push(metrics);
      } finally {
        await context.close();
      }
    }
    return snapshot;
  } finally {
    if (!options.browser) await browser.close();
    if (localServer) await localServer.close();
  }
}
