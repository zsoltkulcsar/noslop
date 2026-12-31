import fs from "node:fs";
import path from "node:path";
import type { MediaAssetRecord } from "../types.js";

export interface MediaSearchOptions {
  query: string;
  count?: number;
  orientation?: "landscape" | "portrait" | "square";
  role?: "atmospheric" | "evidentiary";
  allowCommons?: boolean;
  outDir?: string;
  env?: NodeJS.ProcessEnv;
}

interface CandidatePhoto {
  id: string;
  provider: "pexels" | "unsplash" | "openverse" | "wikimedia";
  downloadUrl: string;
  sourceUrl: string;
  author: string;
  license: string;
  width: number;
  height: number;
  ext: string;
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 36) || "photo";
}

function matchesOrientation(
  w: number,
  h: number,
  orientation?: "landscape" | "portrait" | "square"
): boolean {
  if (!orientation || w <= 0 || h <= 0) return true;
  const ratio = w / h;
  if (orientation === "landscape") return ratio >= 1.15;
  if (orientation === "portrait") return ratio <= 0.92;
  return ratio > 0.8 && ratio < 1.25;
}

async function searchPexels(
  query: string,
  count: number,
  orientation: "landscape" | "portrait" | "square" | undefined,
  apiKey: string
): Promise<CandidatePhoto[]> {
  const url = new URL("https://api.pexels.com/v1/search");
  url.searchParams.set("query", query);
  url.searchParams.set("per_page", String(Math.max(count * 2, 6)));
  if (orientation) url.searchParams.set("orientation", orientation);

  const res = await fetch(url, {
    headers: { Authorization: apiKey, "User-Agent": "noslop-media/2.1" },
  });
  if (!res.ok) return [];
  const data = (await res.json()) as {
    photos?: Array<{
      id: number;
      width: number;
      height: number;
      url: string;
      photographer: string;
      src: { large2x?: string; large?: string; original?: string };
    }>;
  };

  return (data.photos ?? [])
    .filter((p) => p.width >= 1200 && p.height >= 800 && matchesOrientation(p.width, p.height, orientation))
    .slice(0, count)
    .map((p) => ({
      id: `pexels-${p.id}`,
      provider: "pexels" as const,
      downloadUrl: p.src.large2x || p.src.large || p.src.original || "",
      sourceUrl: p.url,
      author: p.photographer || "Pexels contributor",
      license: "Pexels License (Free commercial use)",
      width: p.width,
      height: p.height,
      ext: ".jpg",
    }))
    .filter((p) => Boolean(p.downloadUrl));
}

async function searchUnsplash(
  query: string,
  count: number,
  orientation: "landscape" | "portrait" | "square" | undefined,
  apiKey: string
): Promise<CandidatePhoto[]> {
  const url = new URL("https://api.unsplash.com/search/photos");
  url.searchParams.set("query", query);
  url.searchParams.set("per_page", String(Math.max(count * 2, 6)));
  if (orientation) {
    url.searchParams.set("orientation", orientation === "square" ? "squarish" : orientation);
  }

  const res = await fetch(url, {
    headers: { Authorization: `Client-ID ${apiKey}`, "User-Agent": "noslop-media/4.0" },
  });
  if (!res.ok) return [];
  const data = (await res.json()) as {
    results?: Array<{
      id: string;
      width: number;
      height: number;
      links?: { html?: string };
      user?: { name?: string };
      urls?: { regular?: string; full?: string };
    }>;
  };

  return (data.results ?? [])
    .filter((p) => p.width >= 1200 && p.height >= 800 && matchesOrientation(p.width, p.height, orientation))
    .slice(0, count)
    .map((p) => ({
      id: `unsplash-${p.id}`,
      provider: "unsplash" as const,
      downloadUrl: p.urls?.regular || p.urls?.full || "",
      sourceUrl: p.links?.html || "https://unsplash.com",
      author: p.user?.name || "Unsplash contributor",
      license: "Unsplash License (Free commercial use)",
      width: p.width,
      height: p.height,
      ext: ".jpg",
    }))
    .filter((p) => Boolean(p.downloadUrl));
}

async function queryOpenverseOnce(
  query: string,
  count: number,
  orientation: "landscape" | "portrait" | "square" | undefined,
  strictFilters: boolean
): Promise<CandidatePhoto[]> {
  const url = new URL("https://api.openverse.org/v1/images/");
  url.searchParams.set("q", query);
  url.searchParams.set("page_size", String(Math.max(count * 4, 16)));
  url.searchParams.set("license_type", "commercial");
  if (strictFilters) {
    url.searchParams.set("category", "photograph");
    if (orientation === "landscape") url.searchParams.set("aspect_ratio", "wide");
    else if (orientation === "portrait") url.searchParams.set("aspect_ratio", "tall");
    else if (orientation === "square") url.searchParams.set("aspect_ratio", "square");
  }

  const res = await fetch(url, {
    headers: { "User-Agent": "noslop-media/2.1 (open-source)" },
  });
  if (!res.ok) return [];

  const data = (await res.json()) as {
    results?: Array<{
      id: string;
      url?: string;
      foreign_landing_url?: string;
      creator?: string;
      license?: string;
      license_version?: string;
      width?: number;
      height?: number;
      filetype?: string;
    }>;
  };

  const out: CandidatePhoto[] = [];
  for (const item of data.results ?? []) {
    const dlUrl = item.url || "";
    if (!dlUrl) continue;
    const ft = (item.filetype || "jpg").toLowerCase();
    if (ft.includes("svg") || ft.includes("gif")) continue;
    const w = item.width ?? 0;
    const h = item.height ?? 0;
    if (w > 0 && h > 0) {
      if (w < 640 || h < 400) continue;
      if (strictFilters && !matchesOrientation(w, h, orientation)) continue;
    }

    const ext = ft.includes("png") ? ".png" : ft.includes("webp") ? ".webp" : ".jpg";
    const lic = item.license
      ? `CC ${item.license.toUpperCase()}${item.license_version ? ` ${item.license_version}` : ""}`
      : "Openverse Commercial";

    out.push({
      id: `ov-${item.id.slice(0, 12)}`,
      provider: "openverse",
      downloadUrl: dlUrl,
      sourceUrl: item.foreign_landing_url || dlUrl,
      author: item.creator || "Openverse contributor",
      license: lic,
      width: w,
      height: h,
      ext,
    });
    if (out.length >= count) break;
  }
  return out;
}

async function searchOpenverse(
  query: string,
  count: number,
  orientation?: "landscape" | "portrait" | "square"
): Promise<CandidatePhoto[]> {
  const strict = await queryOpenverseOnce(query, count, orientation, true);
  if (strict.length >= count) return strict;
  const relaxed = await queryOpenverseOnce(query, count, orientation, false);
  const seen = new Set(strict.map((s) => s.id));
  return [...strict, ...relaxed.filter((r) => !seen.has(r.id))].slice(0, count);
}

async function searchWikimediaCommons(
  query: string,
  count: number,
  orientation?: "landscape" | "portrait" | "square"
): Promise<CandidatePhoto[]> {
  const url = new URL("https://commons.wikimedia.org/w/api.php");
  url.searchParams.set("action", "query");
  url.searchParams.set("format", "json");
  url.searchParams.set("generator", "search");
  url.searchParams.set("gsrnamespace", "6"); // File namespace
  url.searchParams.set("gsrlimit", String(Math.max(count * 6, 18)));
  url.searchParams.set("gsrsearch", `${query} filetype:bitmap`);
  url.searchParams.set("prop", "imageinfo");
  url.searchParams.set("iiprop", "url|size|mime|extmetadata");
  url.searchParams.set("iiurlwidth", "1600");

  const res = await fetch(url, {
    headers: { "User-Agent": "noslop-media/2.1 (https://github.com/noslop; open-source)" },
  });
  if (!res.ok) return [];

  const data = (await res.json()) as {
    query?: {
      pages?: Record<
        string,
        {
          pageid: number;
          title: string;
          imageinfo?: Array<{
            url?: string;
            thumburl?: string;
            descriptionurl?: string;
            width?: number;
            height?: number;
            mime?: string;
            extmetadata?: {
              Artist?: { value?: string };
              LicenseShortName?: { value?: string };
            };
          }>;
        }
      >;
    };
  };

  const pages = Object.values(data.query?.pages ?? {});
  const out: CandidatePhoto[] = [];

  for (const page of pages) {
    if (/(?:screenshot|diagram|map|logo|icon|sign|plaque|museum|exhibit|scan|crop|cutout)/i.test(page.title)) continue;
    const info = page.imageinfo?.[0];
    if (!info) continue;
    const mime = (info.mime ?? "").toLowerCase();
    if (!mime.includes("jpeg") && !mime.includes("png") && !mime.includes("webp")) continue;
    const w = info.width ?? 0;
    const h = info.height ?? 0;
    if (w < 1200 || h < 800) continue;
    if (!matchesOrientation(w, h, orientation)) continue;

    const license = info.extmetadata?.LicenseShortName?.value?.replace(/<[^>]+>/g, "").trim() ?? "";
    if (!/cc0|public domain|cc by/i.test(license)) continue;

    const author =
      info.extmetadata?.Artist?.value?.replace(/<[^>]+>/g, "").trim().slice(0, 80) ||
      "Wikimedia Commons contributor";
    const dlUrl = info.thumburl || info.url || "";
    if (!dlUrl) continue;

    out.push({
      id: `wm-${page.pageid}`,
      provider: "wikimedia",
      downloadUrl: dlUrl,
      sourceUrl: info.descriptionurl || dlUrl,
      author,
      license,
      width: w,
      height: h,
      ext: mime.includes("png") ? ".png" : mime.includes("webp") ? ".webp" : ".jpg",
    });
    if (out.length >= count) break;
  }

  return out;
}

export async function fetchMediaAssets(options: MediaSearchOptions): Promise<{
  status: "ok" | "no-curated-provider";
  recommendation?: string;
  assets: MediaAssetRecord[];
  manifestPath: string;
}> {
  const count = Math.max(1, Math.min(8, options.count ?? 3));
  const outDir = path.resolve(options.outDir ?? "assets");
  const role = options.role ?? "atmospheric";
  const env = options.env ?? process.env;

  if (role === "evidentiary") {
    throw new Error(
      "Evidentiary photos (real team, premises, or client results) cannot be auto-fetched from stock APIs. Supply client assets or render an explicit <figure data-slot=\"supply-photo\">."
    );
  }

  // v4.0 Visual Asset Quality Rule (Steve Jobs Plywood Veto):
  // Never silently dump amateur Openverse/Wikimedia snapshots when no curated provider key is set!
  const hasCuratedKey = Boolean(env.PEXELS_API_KEY || env.UNSPLASH_API_KEY);
  if (!hasCuratedKey && !options.allowCommons) {
    return {
      status: "no-curated-provider",
      recommendation:
        "No PEXELS_API_KEY or UNSPLASH_API_KEY configured. Avoid amateur Wikimedia snapshots — use client-supplied photography, bespoke AI art plates matched to DESIGN.md, or cohesive custom SVG/editorial artwork (or pass --allow-commons to explicitly opt into vetted Wikimedia/Openverse).",
      assets: [],
      manifestPath: path.join(outDir, "media.json"),
    };
  }

  let candidates: CandidatePhoto[] = [];
  if (env.PEXELS_API_KEY) {
    candidates = await searchPexels(options.query, count, options.orientation, env.PEXELS_API_KEY);
  }
  if (candidates.length < count && env.UNSPLASH_API_KEY) {
    const un = await searchUnsplash(
      options.query,
      count - candidates.length,
      options.orientation,
      env.UNSPLASH_API_KEY
    );
    candidates = [...candidates, ...un];
  }
  if (candidates.length < count && options.allowCommons) {
    const ov = await searchOpenverse(
      options.query,
      count - candidates.length,
      options.orientation
    );
    candidates = [...candidates, ...ov];
  }
  if (candidates.length < count && options.allowCommons) {
    const wm = await searchWikimediaCommons(
      options.query,
      count - candidates.length,
      options.orientation
    );
    candidates = [...candidates, ...wm];
  }

  fs.mkdirSync(outDir, { recursive: true });
  const slug = slugify(options.query);
  const assets: MediaAssetRecord[] = [];

  for (let i = 0; i < candidates.length; i++) {
    const c = candidates[i];
    const filename = `${slug}-${i + 1}${c.ext}`;
    const localPath = path.join(outDir, filename);

    const imgRes = await fetch(c.downloadUrl, {
      headers: { "User-Agent": "noslop-media/2.1" },
    });
    if (!imgRes.ok) continue;
    const buf = Buffer.from(await imgRes.arrayBuffer());
    if (buf.length < 4096) continue;
    fs.writeFileSync(localPath, buf);

    assets.push({
      id: c.id,
      role,
      query: options.query,
      provider: c.provider,
      localPath,
      sourceUrl: c.sourceUrl,
      author: c.author,
      license: c.license,
      width: c.width,
      height: c.height,
    });
  }

  const manifestPath = path.join(outDir, "media.json");
  let existing: MediaAssetRecord[] = [];
  if (fs.existsSync(manifestPath)) {
    try {
      const parsed = JSON.parse(fs.readFileSync(manifestPath, "utf-8"));
      if (Array.isArray(parsed)) existing = parsed as MediaAssetRecord[];
    } catch {
      existing = [];
    }
  }
  const merged = [...existing.filter((e) => !assets.some((a) => a.localPath === e.localPath)), ...assets];
  fs.writeFileSync(manifestPath, JSON.stringify(merged, null, 2) + "\n", "utf-8");

  return { status: "ok", assets, manifestPath };
}
