import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { inspectPage } from "../browser/inspect.js";
import type { SurfaceMode } from "../types.js";

export interface JudgeCommandOptions {
  mode?: SurfaceMode;
  brief?: string;
  out?: string;
  tablet?: boolean;
  exec?: "claude" | "codex";
}

/**
 * 100% tool-blind visual critique prompt.
 * Hard invariant: ZERO mention of noslop, hygieneScore, hygieneErrors, audit.json,
 * Gate 1, Slop Bench, skills/, modules/, or internal remediation filenames.
 */
export function buildBlindedVisualJudgePrompt(params: {
  brief?: string;
  desktopShot?: string;
  desktopFullShot?: string;
  mobileShot?: string;
  tabletShot?: string;
}): string {
  const lines: string[] = [
    "# Visual Design Critique (H, D1–D6)",
    "",
    "You are an independent senior design director evaluating rendered screenshots of a web page.",
    "Judge strictly from the visual evidence in the images below. Do not assume anything about the underlying code or tooling.",
    "",
    "## Screenshots to Inspect",
    `- Desktop Fold (1440x900): \`${params.desktopShot ?? "N/A"}\``,
    `- Desktop Full Page: \`${params.desktopFullShot ?? "N/A"}\``,
    `- Mobile Fold (390x844): \`${params.mobileShot ?? "N/A"}\``,
  ];

  if (params.tabletShot) {
    lines.push(`- Tablet (820x1180): \`${params.tabletShot}\``);
  }

  if (params.brief && params.brief.trim().length > 0) {
    lines.push("", "## Business Brief", params.brief.trim());
  }

  lines.push(
    "",
    "## Scoring Rubric (Whole Numbers 1–5)",
    "Score each dimension with 1 concise sentence grounded in specific pixels and regions you see:",
    "",
    "1. **H — Client-Ready (1–5):** Would you deliver this to a paying client today without revisions?",
    "2. **D1 — Hierarchy (1–5):** Does the eye move 1 → 2 → 3 toward the primary goal within 3 seconds?",
    "3. **D2 — Layout & Spacing (1–5):** Are grid, alignment, section rhythm, and mobile flow cohesive and varied? Penalize repeating the exact same wireframe (such as `Heading Left / Side Paragraph Right + 50/50 Split`) across consecutive sections.",
    "4. **D3 — Typography (1–5):** Are font pairing, scale contrast, weight, tracking, and reading measure craft-level? Penalize timid gray body copy or unnecessary monospace eyebrow spam.",
    "5. **D4 — Color & Contrast (1–5):** Is the palette crisp, legible, and faithful to this business? Penalize murky full-frame dark hero washes, washed-out gray prose, or defaulting non-editorial businesses into generic warm-beige/cream + burnt-rust/terracotta templates.",
    "6. **D5 — Brief Fit & Distinctiveness (1–5):** Does it feel built specifically for this business rather than a generic template? **1-Second Logo-Swap Test:** If you covered the brand name and readable text, could a viewer immediately recognize the industry and emotional mood from visuals, photography, and color world alone? If not, cap `D5 <= 2` and `H <= 2`.",
    "7. **D6 — Finish (1–5):** Are focal visuals, interactive controls, alignment, and micro-details genuinely polished?",
    "",
    "## Verdict",
    "- Return **SHIP** only if `H >= 4` and every `D1–D6 >= 4`.",
    "- Otherwise return **REVISE** and list the top 3 highest-leverage visual fixes ordered by impact.",
    ""
  );

  return lines.join("\n");
}

/**
 * 100% tool-blind A/B pairwise comparison prompt.
 * Hard invariant: ZERO mention of before/after, baseline, noslop, score, error, or internal modules.
 */
export function buildBlindedPairwisePrompt(params: {
  brief?: string;
  candidateAShots: Record<string, string>;
  candidateBShots: Record<string, string>;
}): string {
  const formatShots = (shots: Record<string, string>): string[] =>
    Object.entries(shots).map(([label, filePath]) => `- ${label}: \`${filePath}\``);

  const lines: string[] = [
    "# Blinded A/B Visual Design Comparison",
    "",
    "You are an independent senior design director comparing two rendered versions of a web page: **Candidate A** and **Candidate B**.",
    "Judge strictly from visual evidence. Do not guess which version was created first or with what process.",
    "",
    "## Screenshots to Inspect",
    "### Candidate A",
    ...formatShots(params.candidateAShots),
    "",
    "### Candidate B",
    ...formatShots(params.candidateBShots),
  ];

  if (params.brief && params.brief.trim().length > 0) {
    lines.push("", "## Business Brief", params.brief.trim());
  }

  lines.push(
    "",
    "## Compare on 7 Dimensions (Pick A, B, or Tie + 1-sentence visual reason)",
    "1. **H — Client-Ready**",
    "2. **D1 — Hierarchy**",
    "3. **D2 — Layout & Spacing**",
    "4. **D3 — Typography**",
    "5. **D4 — Color & Contrast**",
    "6. **D5 — Brief Fit & Distinctiveness**",
    "7. **D6 — Finish**",
    "",
    "## Overall Winner",
    "State **Winner: A | B | Tie**, confidence (`low | medium | high`), and the single biggest visual difference driving your decision.",
    ""
  );

  return lines.join("\n");
}

export function executeExternalJudge(
  provider: "claude" | "codex",
  promptText: string,
  imagePaths: string[]
): { ok: boolean; output: string } {
  const existingImages = imagePaths.filter((p) => p && fs.existsSync(p));

  if (provider === "codex") {
    const args = [
      "exec",
      "-s",
      "read-only",
      "--ephemeral",
      "--skip-git-repo-check",
      "-c",
      'model_reasoning_effort="high"',
    ];
    for (const img of existingImages) {
      args.push("-i", img);
    }
    args.push("-");
    const res = spawnSync("codex", args, {
      input: promptText,
      encoding: "utf-8",
      timeout: 180000,
    });
    return {
      ok: res.status === 0,
      output: (res.stdout || res.stderr || "").trim(),
    };
  }

  // Claude Code CLI (non-interactive, read-only, isolated session)
  const args = [
    "-p",
    "--model",
    "opus",
    "--effort",
    "high",
    "--tools",
    "Read",
    "--no-session-persistence",
    "--permission-mode",
    "dontAsk",
  ];
  const res = spawnSync("claude", args, {
    input: promptText,
    encoding: "utf-8",
    timeout: 180000,
  });
  return {
    ok: res.status === 0,
    output: (res.stdout || res.stderr || "").trim(),
  };
}

export async function runJudgeCommand(
  target: string,
  options: JudgeCommandOptions = {}
): Promise<{ promptPath: string; externalVerdictPath?: string }> {
  const outDir = path.resolve(options.out ?? ".noslop-report/judge");
  const shotsDir = path.join(outDir, "screenshots");

  // Fast screenshot-only pass (skips axe-core & DOM extraction)
  const snapshot = await inspectPage({
    target,
    mode: options.mode ?? "persuade",
    screenshotDir: shotsDir,
    includeTablet: options.tablet ?? false,
    inspectionMode: "screenshots-only",
  });

  const desktopShot = snapshot.viewports.find((v) => v.name === "desktop")?.screenshotPath;
  const desktopFullCandidate = path.join(shotsDir, "desktop-full.png");
  const desktopFullShot = fs.existsSync(desktopFullCandidate) ? desktopFullCandidate : undefined;
  const mobileShot = snapshot.viewports.find((v) => v.name === "mobile")?.screenshotPath;
  const tabletShot = snapshot.viewports.find((v) => v.name === "tablet")?.screenshotPath;

  const prompt = buildBlindedVisualJudgePrompt({
    brief: options.brief,
    desktopShot,
    desktopFullShot,
    mobileShot,
    tabletShot,
  });

  fs.mkdirSync(outDir, { recursive: true });
  const promptPath = path.join(outDir, "judge-prompt.md");
  fs.writeFileSync(promptPath, prompt, "utf-8");

  let externalVerdictPath: string | undefined;
  if (options.exec) {
    console.log(`Running blinded visual critique via external provider '${options.exec}'...`);
    const images = [desktopShot, desktopFullShot, mobileShot, tabletShot].filter(
      (p): p is string => Boolean(p)
    );
    const execResult = executeExternalJudge(options.exec, prompt, images);
    externalVerdictPath = path.join(outDir, `verdict-${options.exec}.md`);
    fs.writeFileSync(externalVerdictPath, execResult.output + "\n", "utf-8");
    console.log("");
    console.log(execResult.output);
    console.log("");
    console.log(`Saved external critique to: ${externalVerdictPath}`);
    if (!execResult.ok) {
      process.exitCode = 1;
    }
  } else {
    console.log(prompt);
    console.log(`Saved 100% tool-blind visual judge prompt to: ${promptPath}`);
  }

  return { promptPath, externalVerdictPath };
}
