import type { AuditResult, CompareResult } from "../types.js";

const ANSI = {
  reset: "\x1b[0m",
  bold: "\x1b[1m",
  dim: "\x1b[2m",
  red: "\x1b[31m",
  green: "\x1b[32m",
  yellow: "\x1b[33m",
  cyan: "\x1b[36m",
};

function colorSlopScore(score: number): string {
  // Lower = better (exact Design Slop Cop / Slop Bench convention)
  if (score <= 7) return `${ANSI.green}${ANSI.bold}${score}/100${ANSI.reset}`;
  if (score <= 21) return `${ANSI.yellow}${ANSI.bold}${score}/100${ANSI.reset}`;
  return `${ANSI.red}${ANSI.bold}${score}/100${ANSI.reset}`;
}

export function formatAuditTerminal(result: AuditResult, reportDir?: string): string {
  const lines: string[] = [];
  const gateStatus = result.gate1.passed
    ? `${ANSI.green}${ANSI.bold}HYGIENE FLOOR CLEAR${ANSI.reset} ${ANSI.dim}(0 blockers — run Taste Hillclimb / Visual Judge next)${ANSI.reset}`
    : `${ANSI.red}${ANSI.bold}BLOCKED (${result.gate1.hardErrorCount} hard error(s))${ANSI.reset}`;

  lines.push("");
  lines.push(`${ANSI.bold}noslop v4.0 — Hygiene Floor, Contract, Feel & Taste Audit${ANSI.reset}`);
  lines.push(`${ANSI.dim}Target:${ANSI.reset}        ${result.target}`);
  lines.push(`${ANSI.dim}Surface Mode:${ANSI.reset}  ${result.mode} · Proof Class: ${result.proofClass ?? "auto"}`);
  lines.push(`${ANSI.dim}Gate 1 (A11y):${ANSI.reset} ${gateStatus} · ${result.gate1.warningCount} warning(s) · ${result.gate1.axeViolations.length} axe rule(s)`);
  if (result.contractCheck) {
    const contractStatus = result.contractCheck.passed
      ? `${ANSI.green}${ANSI.bold}MATCH${ANSI.reset}`
      : `${ANSI.yellow}${ANSI.bold}DRIFT (${result.contractCheck.drifts.length} token(s))${ANSI.reset}`;
    lines.push(`${ANSI.dim}Contract:${ANSI.reset}      ${contractStatus} (${result.contractCheck.contractPath})`);
  }
  lines.push(
    `${ANSI.dim}Design Slop Cop:${ANSI.reset} ${colorSlopScore(result.slopCop.slopScore)} (${result.slopCop.flaggedCount}/14 tells · lower is better · tier: ${result.slopCop.severityTier})`
  );
  lines.push(
    `${ANSI.dim}Slop Distance:${ANSI.reset}   ${ANSI.bold}${result.slopDistance.distanceFromGeneric.toFixed(2)}${ANSI.reset} (${result.slopDistance.summary})`
  );
  lines.push(
    `${ANSI.dim}UX Journey:${ANSI.reset}      CTA=${result.journey.primaryCtaFound ? `"${result.journey.primaryCtaLabel ?? "found"}" (${result.journey.clicksToPrimaryAction ?? "?"} click)` : "none"} · interactive DOM change=${result.journey.domChangedOnInteraction ? "yes" : "n/a"} · form=${result.journey.hasForm ? (result.journey.formAppearsSimulated ? "simulated" : "connected") : "none"}`
  );
  lines.push("");

  // Gate 1 issues
  if (result.gate1.issues.length === 0) {
    lines.push(`${ANSI.green}Gate 1 clean: zero runtime, asset, layout, or WCAG axe violations.${ANSI.reset}`);
  } else {
    lines.push(`${ANSI.bold}Gate 1 — Runtime, Layout & WCAG Axe Issues (${result.gate1.issues.length})${ANSI.reset}`);
    for (const issue of result.gate1.issues) {
      const badge =
        issue.severity === "error"
          ? `${ANSI.red}[ERROR]${ANSI.reset}`
          : `${ANSI.yellow}[WARN ]${ANSI.reset}`;
      lines.push(`  ${badge} ${ANSI.bold}${issue.title}${ANSI.reset} ${ANSI.dim}(${issue.source})${ANSI.reset}`);
      lines.push(`    ${ANSI.dim}Why:${ANSI.reset} ${issue.detail}`);
      lines.push(`    ${ANSI.cyan}Fix:${ANSI.reset} ${issue.fix}`);
      if (issue.evidence) {
        lines.push(`    ${ANSI.dim}Evidence: ${issue.evidence}${ANSI.reset}`);
      }
    }
  }

  // Flagged Design Slop Cop signals
  const flaggedSlop = result.slopCop.signals.filter((s) => s.flagged);
  if (flaggedSlop.length > 0) {
    lines.push("");
    lines.push(`${ANSI.bold}Design Slop Cop — Flagged Tells (${flaggedSlop.length}/14)${ANSI.reset}`);
    for (const sig of flaggedSlop) {
      lines.push(
        `  ${ANSI.yellow}[SLOP]${ANSI.reset} ${ANSI.bold}${sig.id}${ANSI.reset} — ${sig.detail}${sig.evidence ? ` ${ANSI.dim}(${sig.evidence})${ANSI.reset}` : ""}`
      );
    }
  }

  // Tier 2 Advisories
  if (result.advisories.length > 0) {
    lines.push("");
    lines.push(`${ANSI.bold}Tier 2 Advisories — Non-Blocking (${result.advisories.length})${ANSI.reset}`);
    for (const adv of result.advisories) {
      lines.push(`  ${ANSI.cyan}[NOTE]${ANSI.reset} ${ANSI.bold}${adv.title}${ANSI.reset}`);
      lines.push(`    ${ANSI.dim}${adv.fix}${ANSI.reset}`);
      if (adv.evidence) {
        lines.push(`    ${ANSI.dim}Evidence: ${adv.evidence}${ANSI.reset}`);
      }
    }
  }

  if (reportDir) {
    lines.push("");
    lines.push(`${ANSI.dim}Artifacts:${ANSI.reset}     ${reportDir}`);
    if (result.judgePromptPath) {
      lines.push(`${ANSI.dim}Blinded Judge:${ANSI.reset} ${result.judgePromptPath}`);
    }
    if (result.strangerPromptPath) {
      lines.push(`${ANSI.dim}5-Sec Stranger:${ANSI.reset} ${result.strangerPromptPath}`);
    }
  }
  lines.push("");
  return lines.join("\n");
}

export function formatCompareTerminal(compare: CompareResult, reportPath?: string): string {
  const slopDelta = compare.slopCopDiff.scoreDelta;
  const slopColor = slopDelta <= 0 ? ANSI.green : ANSI.red;
  const errDelta = compare.gate1Diff.hardErrorDelta;
  const errColor = errDelta <= 0 ? ANSI.green : ANSI.red;

  const lines: string[] = [
    "",
    `${ANSI.bold}noslop v4.0 — Before vs. After Comparison (${compare.mode})${ANSI.reset}`,
    `${ANSI.dim}Gate 1 Errors:${ANSI.reset}    ${compare.gate1Diff.beforeHardErrors} -> ${compare.gate1Diff.afterHardErrors} (${errColor}${errDelta > 0 ? "+" : ""}${errDelta}${ANSI.reset})`,
    `${ANSI.dim}Design Slop Cop:${ANSI.reset}  ${colorSlopScore(compare.slopCopDiff.beforeScore)} -> ${colorSlopScore(compare.slopCopDiff.afterScore)} (${slopColor}${slopDelta > 0 ? "+" : ""}${slopDelta}${ANSI.reset}, lower is better)`,
    `${ANSI.dim}WCAG Axe Rules:${ANSI.reset}   ${compare.axeDiff.beforeCount} -> ${compare.axeDiff.afterCount}`,
    `${ANSI.dim}Advisories:${ANSI.reset}       ${compare.advisoryDiff.beforeCount} -> ${compare.advisoryDiff.afterCount}`,
    `${ANSI.dim}Slop Distance:${ANSI.reset}    ${compare.before.slopDistance.distanceFromGeneric.toFixed(2)} -> ${compare.after.slopDistance.distanceFromGeneric.toFixed(2)} (higher = more unique)`,
    "",
    `${ANSI.green}Resolved Slop Cop tells (${compare.slopCopDiff.resolvedPatterns.length}):${ANSI.reset} ${
      compare.slopCopDiff.resolvedPatterns.length > 0
        ? compare.slopCopDiff.resolvedPatterns.join(", ")
        : "none"
    }`,
    `${ANSI.cyan}Blinded A/B Judge Prompt:${ANSI.reset} ${compare.blindArtifacts.pairwisePromptPath}`,
  ];

  if (reportPath) {
    lines.push(`${ANSI.dim}Visual comparison HTML:${ANSI.reset}   ${reportPath}`);
  }
  lines.push("");
  return lines.join("\n");
}
