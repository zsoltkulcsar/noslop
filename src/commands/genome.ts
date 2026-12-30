import { formatGenomeTable, sampleGenomes } from "../genome/sampler.js";
import type { ProofClass, SurfaceMode } from "../types.js";

export interface GenomeCommandOptions {
  brief: string;
  mode?: SurfaceMode;
  proof?: Exclude<ProofClass, "auto">;
  count?: number;
  excludeLast?: boolean;
  seed?: string;
  ledger?: string;
  json?: boolean;
}

export function runGenomeCommand(options: GenomeCommandOptions): void {
  const genomes = sampleGenomes({
    brief: options.brief,
    mode: options.mode ?? "persuade",
    proofClass: options.proof,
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
