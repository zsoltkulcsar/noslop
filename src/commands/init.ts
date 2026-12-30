import fs from "node:fs";
import path from "node:path";
import { getPackageRoot } from "../utils/paths.js";

export type AgentTarget =
  | "auto"
  | "claude"
  | "cursor"
  | "codex"
  | "antigravity"
  | "canonical"
  | "none";

export interface InitCommandOptions {
  agent?: AgentTarget;
  dir?: string;
}

export interface ResolvedAgentTarget {
  agent: Exclude<AgentTarget, "auto">;
  skillRelPath: string | null;
  detectedVia: string;
  otherDetectedDirs: string[];
}

const DIR_PRIORITY: Array<{
  dir: string;
  agent: Exclude<AgentTarget, "auto" | "none">;
  skillRelPath: string;
}> = [
  { dir: ".claude", agent: "claude", skillRelPath: ".claude/skills/noslop" },
  { dir: ".cursor", agent: "cursor", skillRelPath: ".cursor/skills/noslop" },
  { dir: ".codex", agent: "codex", skillRelPath: ".codex/skills/noslop" },
  { dir: ".agents", agent: "canonical", skillRelPath: ".agents/skills/noslop" },
  { dir: ".agent", agent: "antigravity", skillRelPath: ".agent/skills/noslop" },
];

const EXPLICIT_PATHS: Record<Exclude<AgentTarget, "auto">, string | null> = {
  claude: ".claude/skills/noslop",
  cursor: ".cursor/skills/noslop",
  codex: ".codex/skills/noslop",
  antigravity: ".agent/skills/noslop",
  canonical: ".agents/skills/noslop",
  none: null,
};

export function resolveAgentTarget(
  targetDir: string,
  requested: AgentTarget = "auto",
  env: NodeJS.ProcessEnv = process.env
): ResolvedAgentTarget {
  const existingDirs = DIR_PRIORITY.filter((entry) =>
    fs.existsSync(path.join(targetDir, entry.dir))
  );

  if (requested !== "auto") {
    return {
      agent: requested,
      skillRelPath: EXPLICIT_PATHS[requested],
      detectedVia: `explicit:${requested}`,
      otherDetectedDirs: existingDirs
        .filter((e) => e.agent !== requested)
        .map((e) => e.dir),
    };
  }

  // 1. Project directory priority
  if (existingDirs.length > 0) {
    const primary = existingDirs[0];
    return {
      agent: primary.agent,
      skillRelPath: primary.skillRelPath,
      detectedVia: `dir:${primary.dir}`,
      otherDetectedDirs: existingDirs.slice(1).map((e) => e.dir),
    };
  }

  // 2. Active runtime environment variables
  if (env.CLAUDECODE || env.CLAUDE_CODE_ENTRYPOINT || env.ANTHROPIC_CLAUDE_CODE) {
    return {
      agent: "claude",
      skillRelPath: EXPLICIT_PATHS.claude,
      detectedVia: "env:claude",
      otherDetectedDirs: [],
    };
  }
  if (env.CURSOR_TRACE_ID || env.CURSOR_AGENT || env.CURSOR_SESSION_ID) {
    return {
      agent: "cursor",
      skillRelPath: EXPLICIT_PATHS.cursor,
      detectedVia: "env:cursor",
      otherDetectedDirs: [],
    };
  }
  if (env.CODEX_CI || env.CODEX_SANDBOX || env.CODEX_THREAD_ID) {
    return {
      agent: "codex",
      skillRelPath: EXPLICIT_PATHS.codex,
      detectedVia: "env:codex",
      otherDetectedDirs: [],
    };
  }
  if (env.ANTIGRAVITY_AGENT || env.GEMINI_CLI) {
    return {
      agent: "antigravity",
      skillRelPath: EXPLICIT_PATHS.antigravity,
      detectedVia: "env:antigravity",
      otherDetectedDirs: [],
    };
  }

  // 3. Single canonical cross-agent path (no symlinks on Windows)
  return {
    agent: "canonical",
    skillRelPath: EXPLICIT_PATHS.canonical,
    detectedVia: "canonical",
    otherDetectedDirs: [],
  };
}

export function generateAgentsDirective(): string {
  return `<!-- noslop:start -->
## UI Design Rules (\`noslop\`)
- Avoid unnecessary secondary labels and descriptions. Let the layout do the explaining.
- Never invent testimonials, logos, user counts, ratings, or stats absent from the brief.
- Before emitting UI code, author a bespoke \`DESIGN.md\` (<= 28 lines) via \`npx noslop genome --brief "..."\` with role-locked hex tokens and non-default commercial-safe fonts.
- Verify rendered builds with \`npx noslop audit <url-or-file> --mode <persuade|operate|read|experience> --brief "..."\` (Gate 1 runtime/axe + Design Slop Cop + blinded visual judge).
<!-- noslop:end -->`;
}

function upsertDirectiveBlock(filePath: string, block: string): void {
  if (!fs.existsSync(filePath)) {
    fs.writeFileSync(filePath, block + "\n", "utf-8");
    return;
  }
  const existing = fs.readFileSync(filePath, "utf-8");
  const pattern = /<!-- noslop:start -->[\s\S]*?<!-- noslop:end -->/;
  const updated = pattern.test(existing)
    ? existing.replace(pattern, block)
    : `${existing.trimEnd()}\n\n${block}\n`;
  fs.writeFileSync(filePath, updated, "utf-8");
}

function syncClaudeImport(claudeMdPath: string): void {
  if (!fs.existsSync(claudeMdPath)) {
    fs.writeFileSync(claudeMdPath, "@AGENTS.md\n", "utf-8");
    return;
  }
  let content = fs.readFileSync(claudeMdPath, "utf-8");
  // Remove legacy v0.1 duplicated noslop block if present
  content = content
    .replace(/\n*<!-- noslop:start -->[\s\S]*?<!-- noslop:end -->\n*/g, "\n")
    .trim();
  const hasImport = /^\s*@AGENTS\.md\s*$/m.test(content);
  const finalContent = hasImport
    ? `${content}\n`
    : content.length > 0
      ? `${content}\n\n@AGENTS.md\n`
      : "@AGENTS.md\n";
  fs.writeFileSync(claudeMdPath, finalContent, "utf-8");
}

function copyDirRecursive(src: string, dest: string): void {
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      copyDirRecursive(srcPath, destPath);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

export function runInitCommand(options: InitCommandOptions = {}): {
  agentsMdPath: string;
  claudeMdPath: string | null;
  installedSkillDir: string | null;
  resolved: ResolvedAgentTarget;
} {
  const targetDir = path.resolve(options.dir ?? process.cwd());
  fs.mkdirSync(targetDir, { recursive: true });

  const resolved = resolveAgentTarget(targetDir, options.agent ?? "auto");

  // 1. Upsert lean Slop-Bench directive into AGENTS.md (never pre-lock DESIGN.md or .noslop/lock.json!)
  const agentsMdPath = path.join(targetDir, "AGENTS.md");
  upsertDirectiveBlock(agentsMdPath, generateAgentsDirective());

  // 2. Touch CLAUDE.md ONLY when Claude is detected/selected or CLAUDE.md already exists (using @AGENTS.md import)
  const claudeCandidate = path.join(targetDir, "CLAUDE.md");
  let claudeMdPath: string | null = null;
  if (resolved.agent === "claude" || fs.existsSync(claudeCandidate)) {
    syncClaudeImport(claudeCandidate);
    claudeMdPath = claudeCandidate;
  }

  // 3. Copy portable skill directory to ONE target path (zero symlinks, zero 4-way drift)
  let installedSkillDir: string | null = null;
  if (resolved.skillRelPath) {
    const pkgSkillDir = path.join(getPackageRoot(), "skills", "noslop");
    if (!fs.existsSync(pkgSkillDir)) {
      throw new Error(`Package skill directory missing at ${pkgSkillDir}`);
    }
    const dest = path.join(targetDir, resolved.skillRelPath);
    copyDirRecursive(pkgSkillDir, dest);
    installedSkillDir = dest;
  }

  console.log("");
  console.log(`Initialized noslop v2 (${resolved.detectedVia}) — zero static template lock-in`);
  console.log(`  - Lean directive: ${agentsMdPath}`);
  if (claudeMdPath) {
    console.log(`  - Claude import:  ${claudeMdPath} (@AGENTS.md)`);
  }
  if (installedSkillDir) {
    console.log(`  - Skill installed: ${installedSkillDir}`);
  }
  if (resolved.otherDetectedDirs.length > 0) {
    console.log(
      `  - Note: Also detected ${resolved.otherDetectedDirs.join(", ")}; kept single install at ${resolved.skillRelPath} to prevent drift.`
    );
  }
  console.log("");
  console.log(`Next: run "npx noslop genome --brief \\"your business outline\\"" or paste your outline directly to your coding agent.`);
  console.log("");

  return { agentsMdPath, claudeMdPath, installedSkillDir, resolved };
}
