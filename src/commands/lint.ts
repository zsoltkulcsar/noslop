import fs from "node:fs";
import path from "node:path";
import { lintDesignMarkdown, type DesignLintResult } from "../analyzers/design-lint.js";

export interface LintCommandOptions {
  json?: boolean;
}

export function runLintCommand(targetFile = "DESIGN.md", options: LintCommandOptions = {}): DesignLintResult {
  const resolved = path.resolve(targetFile);
  if (!fs.existsSync(resolved)) {
    throw new Error(`Design contract not found: ${resolved}`);
  }
  const content = fs.readFileSync(resolved, "utf-8");
  const result = lintDesignMarkdown(content, resolved);

  if (options.json) {
    console.log(JSON.stringify(result, null, 2));
  } else {
    const status = result.passed ? "PASS" : `FAIL (${result.errorCount} error(s))`;
    console.log("");
    console.log(`noslop v3.0 — DESIGN.md Pre-Code Contract Linter`);
    console.log(`File:     ${result.file} (${result.lineCount} lines)`);
    console.log(`Result:   ${status} · ${result.warningCount} warning(s)`);
    if (result.extracted.inkOnBgContrast !== undefined) {
      console.log(
        `Contrast: ink/bg=${result.extracted.inkOnBgContrast}:1` +
          (result.extracted.accentContrast !== undefined ? ` · accent=${result.extracted.accentContrast}:1` : "")
      );
    }
    if (result.issues.length === 0) {
      console.log("Clean: all required tokens, WCAG contrast ratios, and anti-slop guardrails passed.");
    } else {
      console.log("");
      for (const issue of result.issues) {
        const tag = issue.severity === "error" ? "[ERROR]" : "[WARN ]";
        console.log(`  ${tag} ${issue.message}`);
        console.log(`    Fix: ${issue.fix}`);
      }
    }
    console.log("");
  }

  if (!result.passed) {
    process.exitCode = 1;
  }
  return result;
}
