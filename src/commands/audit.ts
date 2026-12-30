import fs from "node:fs";
import path from "node:path";
import { analyzeAdvisories } from "../analyzers/copy.js";
import { evaluateGate1 } from "../analyzers/gate1.js";
import { evaluateSlopCop } from "../analyzers/slop-cop.js";
import { inspectPage } from "../browser/inspect.js";
import { computeSlopDistance } from "../genome/sampler.js";
import { renderAuditHtml } from "../report/html.js";
import { formatAuditTerminal } from "../report/terminal.js";
import type { AuditResult, ProofClass, SurfaceMode } from "../types.js";
import { buildBlindedVisualJudgePrompt } from "./judge.js";

export interface AuditCommandOptions {
  mode?: SurfaceMode;
  proof?: ProofClass;
  brief?: string;
  out?: string;
  tablet?: boolean;
  json?: boolean;
  ledger?: string;
}

export function evaluateFullAudit(
  snapshot: Awaited<ReturnType<typeof inspectPage>>,
  mode: SurfaceMode,
  brief?: string,
  ledgerPath?: string,
  proofClass: ProofClass = "auto"
): AuditResult {
  const gate1 = evaluateGate1(snapshot, mode, proofClass);
  const slopCop = evaluateSlopCop(snapshot.slopCopRaw);
  const slopDistance = computeSlopDistance(snapshot.fingerprint, ledgerPath);
  const advisories = analyzeAdvisories(snapshot, brief);
  const h1ToBodyRatio =
    snapshot.bodyFontSizePx > 0
      ? Number((snapshot.h1FontSizePx / snapshot.bodyFontSizePx).toFixed(2))
      : 0;

  return {
    version: "3.0.0",
    target: snapshot.url,
    mode,
    proofClass,
    timestamp: new Date().toISOString(),
    gate1,
    slopCop,
    slopDistance,
    advisories,
    journey: snapshot.journey,
    fingerprint: snapshot.fingerprint,
    metrics: {
      h1ToBodyRatio,
      h1FontFamily: snapshot.h1FontFamily,
      bodyFontFamily: snapshot.bodyFontFamily,
      bodyFontSizePx: snapshot.bodyFontSizePx,
      heroMediaCoverage: snapshot.fingerprint.perceptual?.heroMediaCoverage ?? 0,
      meanLuminance: snapshot.fingerprint.perceptual?.meanLuminance ?? 0.5,
      loadedFontFamilies: snapshot.loadedFontFamilies,
      viewports: snapshot.viewports,
    },
  };
}

export async function runAuditCommand(
  target: string,
  options: AuditCommandOptions = {}
): Promise<AuditResult> {
  const mode: SurfaceMode = options.mode ?? "persuade";
  const outDir = path.resolve(options.out ?? ".noslop-report");
  const shotsDir = path.join(outDir, "screenshots");

  // Single Chromium pass: captures screenshots + Gate 1 + Design Slop Cop + Journey + Fingerprint
  const snapshot = await inspectPage({
    target,
    mode,
    screenshotDir: shotsDir,
    includeTablet: options.tablet ?? false,
    inspectionMode: "full",
  });

  const result = evaluateFullAudit(
    snapshot,
    mode,
    options.brief,
    options.ledger,
    options.proof ?? "auto"
  );

  fs.mkdirSync(outDir, { recursive: true });
  const desktopShot = snapshot.viewports.find((v) => v.name === "desktop")?.screenshotPath;
  const desktopFullCandidate = path.join(shotsDir, "desktop-full.png");
  const desktopFullShot = fs.existsSync(desktopFullCandidate) ? desktopFullCandidate : undefined;
  const mobileShot = snapshot.viewports.find((v) => v.name === "mobile")?.screenshotPath;
  const tabletShot = snapshot.viewports.find((v) => v.name === "tablet")?.screenshotPath;

  const judgePromptPath = path.join(outDir, "judge-prompt.md");
  fs.writeFileSync(
    judgePromptPath,
    buildBlindedVisualJudgePrompt({
      brief: options.brief,
      desktopShot,
      desktopFullShot,
      mobileShot,
      tabletShot,
    }),
    "utf-8"
  );
  result.judgePromptPath = judgePromptPath;

  const jsonPath = path.join(outDir, "audit.json");
  const htmlPath = path.join(outDir, "report.html");
  fs.writeFileSync(jsonPath, JSON.stringify(result, null, 2) + "\n", "utf-8");
  fs.writeFileSync(htmlPath, renderAuditHtml(result, htmlPath), "utf-8");

  if (options.json) {
    console.log(JSON.stringify(result, null, 2));
  } else {
    console.log(formatAuditTerminal(result, outDir));
  }

  if (!result.gate1.passed) {
    process.exitCode = 1;
  }

  return result;
}
