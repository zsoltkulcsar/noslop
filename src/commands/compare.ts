import { randomInt } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { buildCompareDiff } from "../analyzers/compare.js";
import { inspectPage, launchBrowser } from "../browser/inspect.js";
import { renderCompareHtml } from "../report/html.js";
import { formatCompareTerminal } from "../report/terminal.js";
import type { CompareResult, SurfaceMode } from "../types.js";
import { evaluateFullAudit } from "./audit.js";
import { buildBlindedPairwisePrompt } from "./judge.js";

export interface CompareCommandOptions {
  mode?: SurfaceMode;
  brief?: string;
  out?: string;
  tablet?: boolean;
  json?: boolean;
  ledger?: string;
}

function copyBlindShots(
  srcDir: string,
  blindDir: string,
  candidatePrefix: "candidate-a" | "candidate-b"
): Record<string, string> {
  const result: Record<string, string> = {};
  const candidates: Array<{ src: string; label: string; suffix: string }> = [
    { src: "desktop.png", label: "Desktop Fold (1440x900)", suffix: "desktop.png" },
    { src: "desktop-full.png", label: "Desktop Full Page", suffix: "desktop-full.png" },
    { src: "mobile.png", label: "Mobile Fold (390x844)", suffix: "mobile.png" },
    { src: "tablet.png", label: "Tablet (820x1180)", suffix: "tablet.png" },
  ];
  fs.mkdirSync(blindDir, { recursive: true });
  for (const item of candidates) {
    const srcPath = path.join(srcDir, item.src);
    if (fs.existsSync(srcPath)) {
      const destPath = path.join(blindDir, `${candidatePrefix}-${item.suffix}`);
      fs.copyFileSync(srcPath, destPath);
      result[item.label] = destPath;
    }
  }
  return result;
}

export async function runCompareCommand(
  beforeTarget: string,
  afterTarget: string,
  options: CompareCommandOptions = {}
): Promise<CompareResult> {
  const mode: SurfaceMode = options.mode ?? "persuade";
  const outDir = path.resolve(options.out ?? ".noslop-report/compare");
  const beforeDir = path.join(outDir, "before");
  const afterDir = path.join(outDir, "after");
  const blindDir = path.join(outDir, "blind");

  // Reuse ONE Chromium browser instance across both targets
  const browser = await launchBrowser();
  try {
    const beforeSnap = await inspectPage({
      target: beforeTarget,
      mode,
      screenshotDir: beforeDir,
      includeTablet: options.tablet ?? false,
      inspectionMode: "full",
      browser,
    });
    const afterSnap = await inspectPage({
      target: afterTarget,
      mode,
      screenshotDir: afterDir,
      includeTablet: options.tablet ?? false,
      inspectionMode: "full",
      browser,
    });

    const beforeAudit = evaluateFullAudit(beforeSnap, mode, options.brief, options.ledger);
    const afterAudit = evaluateFullAudit(afterSnap, mode, options.brief, options.ledger);

    // Cryptographic coin flip so Candidate A / B assignment is genuinely randomized
    const swapOrder = randomInt(0, 2) === 1;
    const candidateASource = swapOrder ? "after" : "before";
    const candidateBSource = swapOrder ? "before" : "after";
    const candidateAShots = copyBlindShots(
      swapOrder ? afterDir : beforeDir,
      blindDir,
      "candidate-a"
    );
    const candidateBShots = copyBlindShots(
      swapOrder ? beforeDir : afterDir,
      blindDir,
      "candidate-b"
    );

    fs.mkdirSync(outDir, { recursive: true });
    const mappingPath = path.join(outDir, "compare-mapping.json");
    fs.writeFileSync(
      mappingPath,
      JSON.stringify(
        {
          candidateA: candidateASource,
          candidateB: candidateBSource,
          beforeTarget: beforeAudit.target,
          afterTarget: afterAudit.target,
          createdAt: new Date().toISOString(),
        },
        null,
        2
      ) + "\n",
      "utf-8"
    );

    const pairwisePromptPath = path.join(outDir, "pairwise-judge-prompt.md");
    fs.writeFileSync(
      pairwisePromptPath,
      buildBlindedPairwisePrompt({
        brief: options.brief,
        candidateAShots,
        candidateBShots,
      }),
      "utf-8"
    );

    const comparison = buildCompareDiff(beforeAudit, afterAudit, {
      mappingPath,
      pairwisePromptPath,
      candidateAShots,
      candidateBShots,
    });

    const jsonPath = path.join(outDir, "compare.json");
    const htmlPath = path.join(outDir, "compare.html");
    fs.writeFileSync(jsonPath, JSON.stringify(comparison, null, 2) + "\n", "utf-8");
    fs.writeFileSync(htmlPath, renderCompareHtml(comparison, htmlPath), "utf-8");

    if (options.json) {
      console.log(JSON.stringify(comparison, null, 2));
    } else {
      console.log(formatCompareTerminal(comparison, htmlPath));
    }

    return comparison;
  } finally {
    await browser.close();
  }
}
