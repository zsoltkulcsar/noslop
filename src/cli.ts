#!/usr/bin/env node
import { Command } from "commander";
import { runAuditCommand } from "./commands/audit.js";
import { runCompareCommand } from "./commands/compare.js";
import { runGenomeCommand } from "./commands/genome.js";
import { runInitCommand, type AgentTarget } from "./commands/init.js";
import { runInspireCommand } from "./commands/inspire.js";
import { runJudgeCommand } from "./commands/judge.js";
import { runLintCommand } from "./commands/lint.js";
import { runMediaCommand } from "./commands/media.js";
import type { ArchetypeId, ProofClass, SurfaceMode } from "./types.js";

const VALID_MODES = new Set<SurfaceMode>(["persuade", "operate", "read", "experience"]);
const VALID_PROOFS = new Set<ProofClass>(["auto", "photo-led", "artifact-led", "data-viz-led", "editorial-led"]);
const VALID_ARCHETYPES = new Set<ArchetypeId>(["story-brand", "local-commerce", "product-saas", "workspace-dashboard"]);

function parseMode(val: string): SurfaceMode {
  const normalized = val.toLowerCase() as SurfaceMode;
  if (!VALID_MODES.has(normalized)) {
    throw new Error(`Invalid --mode '${val}'. Use: persuade | operate | read | experience`);
  }
  return normalized;
}

function parseProof(val: string): ProofClass {
  const normalized = val.toLowerCase() as ProofClass;
  if (!VALID_PROOFS.has(normalized)) {
    throw new Error(`Invalid --proof '${val}'. Use: auto | photo-led | artifact-led | data-viz-led | editorial-led`);
  }
  return normalized;
}

function parseArchetype(val: string): ArchetypeId {
  const normalized = val.toLowerCase() as ArchetypeId;
  if (!VALID_ARCHETYPES.has(normalized)) {
    throw new Error(`Invalid --archetype '${val}'. Use: story-brand | local-commerce | product-saas | workspace-dashboard`);
  }
  return normalized;
}

const program = new Command();

program
  .name("noslop")
  .description(
    "Open-source AI Design Director skillset, Design Genome sampler, Design Slop Cop + axe-core Playwright verifier, and blinded cross-vendor visual judge."
  )
  .version("6.0.0");

program
  .command("init")
  .description("Install lean AGENTS.md directive + single-target portable SKILL.md (zero static template lock-in)")
  .option(
    "--agent <target>",
    "Target agent: auto | claude | cursor | codex | antigravity | canonical | none",
    "auto"
  )
  .option("--dir <path>", "Target project directory", process.cwd())
  .action((opts) => {
    runInitCommand({
      agent: opts.agent as AgentTarget,
      dir: opts.dir,
    });
  });

program
  .command("genome")
  .description("Sample 3 orthogonal Visual Worlds & Popular Style Presets from your brief, excluding past runs")
  .option("-b, --brief <text>", "Plain-English business outline")
  .option("-m, --mode <mode>", "Surface mode: persuade | operate | read | experience", parseMode, "persuade")
  .option("--archetype <id>", "Context archetype: story-brand | local-commerce | product-saas | workspace-dashboard", parseArchetype)
  .option("--proof <class>", "Visual proof class: photo-led | artifact-led | data-viz-led | editorial-led")
  .option("--style <preset>", "Popular style preset: human-care | warm-craft | sunlit-editorial | modern-enterprise | swiss-grid | split-cinema | dark-atelier | bold-zine")
  .option("--ref <pathOrUrl>", "Optional visual reference screenshot or inspiration URL to anchor spatial proportions")
  .option("--list-styles", "List all available popular style presets")
  .option("-c, --count <n>", "Number of orthogonal directions to sample", (v) => Number(v), 3)
  .option("--exclude-last", "Exclude last build's chrome silhouette and display font")
  .option("--seed <text>", "Optional seed salt for re-rolling directions")
  .option("--ledger <path>", "Custom ledger JSON path")
  .option("--json", "Print machine-readable JSON")
  .action((opts) => {
    try {
      runGenomeCommand(opts);
    } catch (err) {
      console.error(`noslop genome failed: ${err instanceof Error ? err.message : String(err)}`);
      process.exitCode = 1;
    }
  });

program
  .command("lint [file]")
  .description("Lint a DESIGN.md contract before coding: validates required YAML tokens, WCAG contrast ratios, and Wave-1/Wave-2 anti-slop guardrails")
  .option("--json", "Print machine-readable JSON")
  .action((file, opts) => {
    try {
      runLintCommand(file ?? "DESIGN.md", opts);
    } catch (err) {
      console.error(`noslop lint failed: ${err instanceof Error ? err.message : String(err)}`);
      process.exitCode = 1;
    }
  });

program
  .command("media")
  .description("Fetch curated atmospheric photography (Pexels or Unsplash) locally with media.json provenance (Plywood Veto blocks uncurated Wikimedia unless --allow-commons)")
  .requiredOption("-q, --query <text>", "Descriptive photographic subject query")
  .option("-c, --count <n>", "Number of images to download (1-8)", (v) => Number(v), 3)
  .option("--orientation <dir>", "landscape | portrait | square", "landscape")
  .option("--role <role>", "atmospheric | evidentiary", "atmospheric")
  .option("--allow-commons", "Explicitly opt into Wikimedia Commons / Openverse fallback (requires manual visual vetting)")
  .option("-o, --out <dir>", "Output directory for downloaded assets and media.json", "assets")
  .option("--json", "Print machine-readable JSON")
  .action(async (opts) => {
    try {
      await runMediaCommand(opts);
    } catch (err) {
      console.error(`noslop media failed: ${err instanceof Error ? err.message : String(err)}`);
      process.exitCode = 1;
    }
  });

program
  .command("audit <target>")
  .description("Single-pass Playwright audit: Gate 1 (runtime + axe-core + mode/proof checks), Design Slop Cop, Perceptual Slop Distance, and tool-blind judge prompt")
  .option("-m, --mode <mode>", "Surface mode: persuade | operate | read | experience", parseMode, "persuade")
  .option("--proof <class>", "Visual proof class: auto | photo-led | artifact-led | data-viz-led | editorial-led", parseProof, "auto")
  .option("-b, --brief <text>", "Plain-English business outline (populates judge-prompt.md and numeral traceability)")
  .option("--contract <file>", "Verify rendered colors & fonts against a DESIGN.md contract (closed-loop spec-to-DOM check)")
  .option("-o, --out <dir>", "Output directory for audit.json, report.html, judge-prompt.md, stranger-prompt.md, screenshots", ".noslop-report")
  .option("--tablet", "Also capture and check tablet (820x1180) viewport")
  .option("--ledger <path>", "Custom ledger JSON path for Slop Distance calculation")
  .option("--json", "Print machine-readable JSON")
  .action(async (target, opts) => {
    try {
      await runAuditCommand(target, opts);
    } catch (err) {
      console.error(`noslop audit failed: ${err instanceof Error ? err.message : String(err)}`);
      process.exitCode = 1;
    }
  });

program
  .command("judge <target>")
  .description("Fast screenshot-only capture + 100% tool-blind visual critique prompt (optional --exec claude|codex cross-vendor runner)")
  .option("-m, --mode <mode>", "Surface mode: persuade | operate | read | experience", parseMode, "persuade")
  .option("-b, --brief <text>", "Plain-English business brief for Brief Fit (D5) judging")
  .option("-o, --out <dir>", "Output directory for screenshots and judge-prompt.md", ".noslop-report/judge")
  .option("--tablet", "Also capture tablet (820x1180) screenshot")
  .option("--stranger", "Run the brief-blind 5-Second Stranger Comprehension Test instead of the full brief-aware rubric")
  .option("--exec <provider>", "Execute blinded critique via local CLI: claude | codex")
  .action(async (target, opts) => {
    try {
      await runJudgeCommand(target, opts);
    } catch (err) {
      console.error(`noslop judge failed: ${err instanceof Error ? err.message : String(err)}`);
      process.exitCode = 1;
    }
  });

program
  .command("compare <before> <after>")
  .description("Audit two versions in one browser session, diff Gate 1 + Slop Cop + axe, and emit a randomized blinded A/B pairwise prompt")
  .option("-m, --mode <mode>", "Surface mode: persuade | operate | read | experience", parseMode, "persuade")
  .option("-b, --brief <text>", "Plain-English business brief")
  .option("-o, --out <dir>", "Output directory", ".noslop-report/compare")
  .option("--tablet", "Include tablet (820x1180) viewport")
  .option("--ledger <path>", "Custom ledger JSON path")
  .option("--json", "Print machine-readable JSON")
  .action(async (before, after, opts) => {
    try {
      await runCompareCommand(before, after, opts);
    } catch (err) {
      console.error(`noslop compare failed: ${err instanceof Error ? err.message : String(err)}`);
      process.exitCode = 1;
    }
  });

program
  .command("inspire")
  .description("Browse curated non-template web design, motion, typography, and mood-board inspiration resources")
  .option("-c, --category <cat>", "Filter: all | motion | landing | sections | commerce | typography | mood", "all")
  .option("--json", "Print machine-readable JSON")
  .action((opts) => {
    try {
      runInspireCommand(opts);
    } catch (err) {
      console.error(`noslop inspire failed: ${err instanceof Error ? err.message : String(err)}`);
      process.exitCode = 1;
    }
  });

program.parse();
