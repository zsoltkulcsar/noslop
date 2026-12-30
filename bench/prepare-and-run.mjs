import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const BENCH = path.join(ROOT, "showcases", "bench");
const RUNS = path.join(BENCH, "runs");
fs.mkdirSync(RUNS, { recursive: true });

const TASK_MD = fs.readFileSync(path.join(BENCH, "specs", "task.md"), "utf-8");
const GOOGLE_SPEC = fs.readFileSync(path.join(BENCH, "specs", "google-design-md-README.md"), "utf-8");
const UNSLOP_SKILL = fs.readFileSync(path.join(BENCH, "specs", "unslop-ui-SKILL.md"), "utf-8");
const NOSLOP_SKILL = fs.readFileSync(path.join(ROOT, "skills", "noslop", "SKILL.md"), "utf-8");
const NOSLOP_VERIFY = fs.readFileSync(path.join(ROOT, "skills", "noslop", "modules", "verify.md"), "utf-8");

const BRIEFS = {
  "yasf-landing": {
    file: path.join(BENCH, "briefs", "landing.md"),
    mode: "persuade",
    proof: "artifact-led",
    assets: [],
  },
  "yasf-dashboard": {
    file: path.join(BENCH, "briefs", "dashboard.md"),
    mode: "operate",
    proof: "artifact-led",
    assets: [{ src: path.join(BENCH, "briefs", "assets", "dashboard", "factory.json"), rel: "factory.json" }],
  },
  "kestrel-hvac": {
    file: path.join(BENCH, "briefs", "kestrel-hvac.md"),
    mode: "persuade",
    proof: "photo-led",
    assets: [],
  },
};

function buildPrompt(setupId, briefId, runDir, isStdoutMode) {
  const briefText = fs.readFileSync(BRIEFS[briefId].file, "utf-8");
  const extraData =
    briefId === "yasf-dashboard"
      ? `\n\n## factory.json\n\`\`\`json\n${fs.readFileSync(path.join(BENCH, "briefs", "assets", "dashboard", "factory.json"), "utf-8")}\n\`\`\`\n`
      : "";

  const kestrelMediaNote =
    briefId === "kestrel-hvac" && setupId === "noslop-v22"
      ? `\n\n## Local Licensed Atmospheric Media Already Fetched via \`noslop media\` (in ./assets/)\n- \`assets/seattle-home.jpg\` (modern Pacific Northwest residential home exterior)\n- \`assets/living-comfort.jpg\` (bright, clean sunlit modern living room interior)\n- \`assets/thermostat-tech.jpg\` (clean modern home interior / HVAC craft detail)\nUse these local relative paths (\`assets/...\`) where appropriate for a \`photo-led\` business.\n`
      : "";

  let setupBlock = "";
  if (setupId === "no-skill") {
    setupBlock = `You have no special design skill installed. Follow standard best practices and build the page directly from the brief.`;
  } else if (setupId === "google-design-md") {
    setupBlock = `Follow the official Google DESIGN.md specification below. First design a crisp, WCAG-AA-compliant YAML + Markdown DESIGN.md token contract tailored to this brief (colors, typography, spacing, radii, component rules), verify contrast ratios, and then build the page strictly obeying that DESIGN.md.\n\n<GOOGLE_DESIGN_MD_SPEC>\n${GOOGLE_SPEC.slice(0, 7500)}\n</GOOGLE_DESIGN_MD_SPEC>`;
  } else if (setupId === "unslop-ui") {
    setupBlock = `Follow the official Unslop UI skill below strictly when building this page.\n\n<UNSLOP_UI_SKILL>\n${UNSLOP_SKILL}\n</UNSLOP_UI_SKILL>`;
  } else if (setupId === "noslop-v22") {
    setupBlock = `Follow the \`noslop\` v2.2 skillset below strictly when building this page.\n\n<NOSLOP_SKILL>\n${NOSLOP_SKILL}\n</NOSLOP_SKILL>\n\n<NOSLOP_VERIFY_SUMMARY>\n${NOSLOP_VERIFY.slice(0, 2200)}\n</NOSLOP_VERIFY_SUMMARY>`;
  }

  const outputRule = isStdoutMode
    ? `OUTPUT REQUIREMENT: Output ONLY one complete, self-contained, production-ready \`<!doctype html>...</html>\` document inside a single \`\`\`html ... \`\`\` fenced code block. Do not add commentary outside the code fence. All CSS and JS must be inline inside the HTML so it works immediately when served statically.`
    : `OUTPUT REQUIREMENT: Write the complete, self-contained static page directly to \`${path.join(runDir, "site", "index.html")}\` (and if your workflow calls for DESIGN.md or CATEGORY.md, save them in \`${runDir}\`). It must work when \`${path.join(runDir, "site")}\` is served by a plain static file server with zero build step. Do NOT run Playwright or launch browsers (the orchestrator runs auditing externally).`;

  return `${setupBlock}\n\n## Task\n${TASK_MD}\n\n## BRIEF.md\n${briefText}${extraData}${kestrelMediaNote}\n\n${outputRule}\n`;
}

function runCodexJob(runId, prompt, runDir) {
  return new Promise((resolve) => {
    const start = Date.now();
    const child = spawn(
      "codex",
      ["exec", "-s", "workspace-write", "--ephemeral", "--skip-git-repo-check", "-c", 'model_reasoning_effort="medium"', "-"],
      { cwd: ROOT, shell: true, stdio: ["pipe", "pipe", "pipe"] }
    );
    let out = "";
    let err = "";
    child.stdout.on("data", (d) => (out += d.toString()));
    child.stderr.on("data", (d) => (err += d.toString()));
    child.stdin.write(prompt);
    child.stdin.end();
    child.on("close", (code) => {
      const durationSec = Number(((Date.now() - start) / 1000).toFixed(1));
      fs.writeFileSync(path.join(runDir, "worker.log"), out + "\n--- STDERR ---\n" + err);
      const htmlPath = path.join(runDir, "site", "index.html");
      const exists = fs.existsSync(htmlPath);
      const bytes = exists ? fs.statSync(htmlPath).size : 0;
      const tokensMatch = out.match(/tokens used\s*\r?\n\s*([\d,]+)/i);
      const tokens = tokensMatch ? Number(tokensMatch[1].replace(/,/g, "")) : null;
      resolve({ runId, vendor: "codex", ok: code === 0 && exists && bytes > 500, code, durationSec, bytes, tokens });
    });
  });
}

function runClaudeStdoutJob(runId, prompt, runDir) {
  return new Promise((resolve) => {
    const start = Date.now();
    const child = spawn(
      "claude",
      ["-p", "--model", "opus", "--effort", "high", "--tools", "", "--no-session-persistence", "--permission-mode", "dontAsk"],
      { cwd: ROOT, shell: true, stdio: ["pipe", "pipe", "pipe"] }
    );
    let out = "";
    let err = "";
    child.stdout.on("data", (d) => (out += d.toString()));
    child.stderr.on("data", (d) => (err += d.toString()));
    child.stdin.write(prompt);
    child.stdin.end();
    child.on("close", (code) => {
      const durationSec = Number(((Date.now() - start) / 1000).toFixed(1));
      fs.writeFileSync(path.join(runDir, "worker.log"), out + "\n--- STDERR ---\n" + err);
      // Extract HTML block or full doctype document
      let html = "";
      const fence = out.match(/```html\s*([\s\S]*?)```/i);
      if (fence) html = fence[1].trim();
      else {
        const doc = out.match(/<!doctype html[\s\S]*<\/html>/i);
        if (doc) html = doc[0].trim();
      }
      const htmlPath = path.join(runDir, "site", "index.html");
      if (html.length > 500) {
        fs.writeFileSync(htmlPath, html + "\n", "utf-8");
      }
      const exists = fs.existsSync(htmlPath);
      const bytes = exists ? fs.statSync(htmlPath).size : 0;
      resolve({ runId, vendor: "claude", ok: code === 0 && exists && bytes > 500, code, durationSec, bytes, tokens: null });
    });
  });
}

const waveArg = process.argv[2] || "wave1";
const SETUPS = ["no-skill", "google-design-md", "unslop-ui", "noslop-v22"];
const WAVES = {
  wave1: { brief: "yasf-landing", vendor: "codex" },
  wave2: { brief: "yasf-dashboard", vendor: "codex" },
  wave3: { brief: "kestrel-hvac", vendor: "codex" },
};

const cfg = WAVES[waveArg];
if (!cfg) {
  console.error("Usage: node bench/prepare-and-run.mjs <wave1|wave2|wave3>");
  process.exit(1);
}

console.log(`Starting ${waveArg}: brief=${cfg.brief}, vendor=${cfg.vendor} (4 setups in parallel)...`);
const jobs = SETUPS.map((setupId) => {
  const runId = `${cfg.brief}__${setupId}__${cfg.vendor}`;
  const runDir = path.join(RUNS, runId);
  const siteDir = path.join(runDir, "site");
  fs.mkdirSync(siteDir, { recursive: true });
  fs.copyFileSync(BRIEFS[cfg.brief].file, path.join(runDir, "BRIEF.md"));
  for (const a of BRIEFS[cfg.brief].assets) {
    fs.copyFileSync(a.src, path.join(runDir, a.rel));
    fs.copyFileSync(a.src, path.join(siteDir, a.rel));
  }
  if (cfg.brief === "kestrel-hvac" && setupId === "noslop-v22") {
    const srcAssets = path.join(BENCH, "briefs", "assets", "kestrel");
    if (fs.existsSync(srcAssets)) {
      fs.cpSync(srcAssets, path.join(siteDir, "assets"), { recursive: true });
    }
  }
  const prompt = buildPrompt(setupId, cfg.brief, runDir, cfg.vendor === "claude");
  fs.writeFileSync(path.join(runDir, "prompt.md"), prompt);
  return cfg.vendor === "codex"
    ? runCodexJob(runId, prompt, runDir)
    : runClaudeStdoutJob(runId, prompt, runDir);
});

const results = await Promise.all(jobs);
const summaryPath = path.join(BENCH, `${waveArg}-results.json`);
fs.writeFileSync(summaryPath, JSON.stringify(results, null, 2) + "\n");
console.log(`\n=== ${waveArg} COMPLETE ===`);
for (const r of results) {
  console.log(`  ${r.runId}: ok=${r.ok} · ${r.durationSec}s · ${r.bytes} bytes${r.tokens ? ` · ${r.tokens} tokens` : ""}`);
}
