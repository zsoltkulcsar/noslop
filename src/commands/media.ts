import { fetchMediaAssets } from "../media/pipeline.js";

export interface MediaCommandOptions {
  query: string;
  count?: number;
  orientation?: "landscape" | "portrait" | "square";
  role?: "atmospheric" | "evidentiary";
  allowCommons?: boolean;
  out?: string;
  json?: boolean;
}

export async function runMediaCommand(options: MediaCommandOptions): Promise<void> {
  const result = await fetchMediaAssets({
    query: options.query,
    count: options.count ?? 3,
    orientation: options.orientation ?? "landscape",
    role: options.role ?? "atmospheric",
    allowCommons: options.allowCommons ?? false,
    outDir: options.out ?? "assets",
  });

  if (options.json) {
    console.log(JSON.stringify(result, null, 2));
    return;
  }

  console.log("");
  if (result.status === "no-curated-provider") {
    console.log("noslop media: skipped uncurated stock fallback (Plywood Veto active).");
    console.log(`  ${result.recommendation}`);
    console.log("");
    return;
  }

  console.log(`Fetched ${result.assets.length} curated ${options.role ?? "atmospheric"} asset(s) for "${options.query}"`);
  for (const a of result.assets) {
    console.log(`  - ${a.localPath} (${a.width ?? "?"}x${a.height ?? "?"}, ${a.provider}: ${a.license} by ${a.author})`);
  }
  console.log(`Manifest saved: ${result.manifestPath}`);
  console.log("");
}
