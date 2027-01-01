import { formatGenomeTable, listPopularStyles, sampleGenomes } from "../genome/sampler.js";
import type { ArchetypeId, ProofClass, SurfaceMode } from "../types.js";

export interface GenomeCommandOptions {
  brief?: string;
  mode?: SurfaceMode;
  archetype?: ArchetypeId;
  proof?: Exclude<ProofClass, "auto">;
  style?: string;
  ref?: string;
  listStyles?: boolean;
  count?: number;
  excludeLast?: boolean;
  seed?: string;
  ledger?: string;
  json?: boolean;
}

export function runGenomeCommand(options: GenomeCommandOptions): void {
  if (options.listStyles) {
    const styles = listPopularStyles();
    if (options.json) {
      console.log(JSON.stringify(styles, null, 2));
      return;
    }
    console.log("\nPopular Style Presets (use via `--style <id>` or `/noslop style <id>`):\n");
    for (const s of styles) {
      console.log(`  - ${s.id.padEnd(18)} ${s.name} (${s.motionGrammar}) — ${s.bestFor}`);
    }
    console.log("");
    return;
  }

  if (!options.brief) {
    throw new Error("Missing required option '--brief <text>' (or pass '--list-styles' to browse style presets).");
  }

  const genomes = sampleGenomes({
    brief: options.brief,
    mode: options.mode ?? "persuade",
    archetype: options.archetype,
    proofClass: options.proof,
    style: options.style,
    referenceHint: options.ref,
    count: options.count ?? 3,
    excludeLast: options.excludeLast ?? false,
    seedOverride: options.seed,
    ledgerPath: options.ledger,
  });

  if (options.json) {
    console.log(JSON.stringify(genomes, null, 2));
    return;
  }

  console.log("");
  console.log(formatGenomeTable(genomes));
  console.log("");
}
