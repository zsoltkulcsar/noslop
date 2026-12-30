import { fetchMediaAssets } from "../media/pipeline.js";

export interface MediaCommandOptions {
  query: string;
  count?: number;
  orientation?: "landscape" | "portrait" | "square";
  role?: "atmospheric" | "evidentiary";
  out?: string;
  json?: boolean;
}

export async function runMediaCommand(options: MediaCommandOptions): Promise<void> {
  const result = await fetchMediaAssets({
    query: options.query,
    count: options.count ?? 3,
    orientation: options.orientation ?? "landscape",
    role: options.role ?? "atmospheric",
    outDir: options.out ?? "assets",
  });

  if (options.json) {
    console.log(JSON.stringify(result, null, 2));
    return;
  }

  console.log("");
  console.log(`Fetched ${result.assets.length} licensed ${options.role ?? "atmospheric"} asset(s) for "${options.query}"`);
  for (const a of result.assets) {
    console.log(`  - ${a.localPath} (${a.width ?? "?"}x${a.height ?? "?"}, ${a.provider}: ${a.license} by ${a.author})`);
  }
  console.log(`Manifest saved: ${result.manifestPath}`);
  console.log("");
}
