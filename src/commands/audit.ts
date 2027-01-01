import fs from "node:fs";
import path from "node:path";
import { verifyContractAgainstSnapshot } from "../analyzers/contract.js";
import { analyzeAdvisories } from "../analyzers/copy.js";
import { evaluateGate1 } from "../analyzers/gate1.js";
import { evaluateSlopCop } from "../analyzers/slop-cop.js";
import { inspectPage } from "../browser/inspect.js";
import { computeSlopDistance } from "../genome/sampler.js";
import { renderAuditHtml } from "../report/html.js";
import { formatAuditTerminal } from "../report/terminal.js";
import type { AuditResult, ProofClass, SurfaceMode } from "../types.js";
import { buildBlindedVisualJudgePrompt, buildFiveSecondStrangerPrompt } from "./judge.js";

export interface AuditCommandOptions {
  mode?: SurfaceMode;
  proof?: ProofClass;
  brief?: string;
  contract?: string;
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
  proofClass: ProofClass = "auto",
  contract?: { path: string; content: string }
): AuditResult {
  const gate1 = evaluateGate1(snapshot, mode, proofClass);
  const slopCop = evaluateSlopCop(snapshot.slopCopRaw);
  const slopDistance = computeSlopDistance(snapshot.fingerprint, ledgerPath);
  const advisories = analyzeAdvisories(snapshot, brief, mode, proofClass);
  const contractCheck = contract
    ? verifyContractAgainstSnapshot(contract.content, snapshot, contract.path)
    : undefined;

  if (contractCheck && !contractCheck.passed) {
    advisories.push({
      id: "contract-drift",
      kind: "contract-drift",
      title: `Rendered page drifted from ${contractCheck.contractPath} (${contractCheck.drifts.length} token mismatch(es))`,
      detail: contractCheck.drifts.map((d) => d.detail).join(" "),
      fix: `Update the page CSS/fonts to obey ${contractCheck.contractPath}, or intentionally update ${contractCheck.contractPath} and re-run 'npx noslop lint'.`,
      evidence: contractCheck.drifts.map((d) => `${d.token}: expected ${d.expected}, got ${d.actual}`).join(" · "),
    });
  }

  const h1ToBodyRatio =
    snapshot.bodyFontSizePx > 0
      ? Number((snapshot.h1FontSizePx / snapshot.bodyFontSizePx).toFixed(2))
      : 0;

  return {
    version: "6.0.0",
    target: snapshot.url,
    mode,
    proofClass,
    timestamp: new Date().toISOString(),
    gate1,
    slopCop,
    slopDistance,
    advisories,
    contractCheck,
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
      squintScreenshotPath: snapshot.fingerprint.perceptual?.squintScreenshotPath,
      midScrollScreenshotPath: snapshot.fingerprint.perceptual?.midScrollScreenshotPath,
      hoverScreenshotPath: snapshot.fingerprint.perceptual?.hoverScreenshotPath,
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

  let contractArg: { path: string; content: string } | undefined;
  if (options.contract) {
    const resolvedContract = path.resolve(options.contract);
    if (!fs.existsSync(resolvedContract)) {
      throw new Error(`Contract file not found: ${resolvedContract}`);
    }
    contractArg = {
      path: options.contract,
      content: fs.readFileSync(resolvedContract, "utf-8"),
    };
  }

  const result = evaluateFullAudit(
    snapshot,
    mode,
    options.brief,
    options.ledger,
    options.proof ?? "auto",
    contractArg
  );

  fs.mkdirSync(outDir, { recursive: true });
  const desktopShot = snapshot.viewports.find((v) => v.name === "desktop")?.screenshotPath;
  const desktopFullCandidate = path.join(shotsDir, "desktop-full.png");
  const desktopFullShot = fs.existsSync(desktopFullCandidate) ? desktopFullCandidate : undefined;
  const squintShot = snapshot.fingerprint.perceptual?.squintScreenshotPath;
  const midScrollShot = snapshot.fingerprint.perceptual?.midScrollScreenshotPath;
  const hoverShot = snapshot.fingerprint.perceptual?.hoverScreenshotPath;
  const mobileShot = snapshot.viewports.find((v) => v.name === "mobile")?.screenshotPath;
  const tabletShot = snapshot.viewports.find((v) => v.name === "tablet")?.screenshotPath;

  const judgePromptPath = path.join(outDir, "judge-prompt.md");
  fs.writeFileSync(
    judgePromptPath,
    buildBlindedVisualJudgePrompt({
      brief: options.brief,
      desktopShot,
      desktopFullShot,
      midScrollShot,
      hoverShot,
      squintShot,
      mobileShot,
      tabletShot,
    }),
    "utf-8"
  );
  result.judgePromptPath = judgePromptPath;

  const strangerPromptPath = path.join(outDir, "stranger-prompt.md");
  fs.writeFileSync(
    strangerPromptPath,
    buildFiveSecondStrangerPrompt({
      desktopShot,
      mobileShot,
      squintShot,
    }),
    "utf-8"
  );
  result.strangerPromptPath = strangerPromptPath;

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
