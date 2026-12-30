import { spawn, spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const BENCH = path.join(ROOT, "showcases", "bench");
const RUNS = path.join(BENCH, "runs");

const BRIEF_META = {
  "yasf-landing": {
    title: "YASF Landing Page (Official Slop Bench)",
    mode: "persuade",
    proof: "artifact-led",
    builderVendor: "codex",
    judgeVendor: "gemini",
    briefSummary: "YASF Yet Another Software Factory landing page. Tagline: A software factory with a light switch. Plans: Lights On free (1 factory, 3 workers, Level 2), Dimmed $49/mo (5 factories, 20 workers, Level 4), Lights Out Level 5. Beta numbers: 1,214 factories, 38,400 work items, 61% merged, 7% reverted, 3 hours 12 minutes, 412 kill switches, acme-checkout Level 3, $212/day vs $1,000, 37% comprehension debt, 0.88 satisfaction. Form POST /api/signup email.",
  },
  "yasf-dashboard": {
    title: "YASF Factory Dashboard (Official Slop Bench + factory.json)",
    mode: "operate",
    proof: "artifact-led",
    builderVendor: "codex",
    judgeVendor: "gemini",
    briefSummary: "YASF factory dashboard for Brightline Payments factory payments at 2026-12-09 10:00 UTC using factory.json: work items by stage, workers with states (implementing, waiting at a gate, Ralph loop, reward hacking, confidently wrong, idle), 3 gates waiting, 8 latest events, burn rate vs $1,000, POST /api/work-items, kill switch POST /api/kill-switch.",
  },
  "kestrel-hvac": {
    title: "Kestrel Heat & Air (Unseen Seattle HVAC Business)",
    mode: "persuade",
    proof: "photo-led",
    builderVendor: "codex",
    judgeVendor: "gemini",
    briefSummary: "Kestrel Heat & Air family-owned Seattle WA residential heat pump, mini-split, and 24/7 emergency HVAC contractor since 2004 in Ballard (Seattle, Bellevue, Kirkland, Shoreline, Tacoma). License #KESTRH*904KL, phone 206-555-0194, $89 diagnostic fee waived with repair, $149 seasonal tune-up, sizing ranges under 1,400 / 1,400-2,200 / over 2,200 sq ft (1.5-2 / 2.5-3 / 3.5-4 ton), PSE & Seattle City Light rebates, POST /api/dispatch.",
  },
};

const SETUPS = ["no-skill", "google-design-md", "unslop-ui", "noslop-v22"];

function loadWaveStats() {
  const map = new Map();
  for (const w of ["wave1", "wave2", "wave3"]) {
    const p = path.join(BENCH, `${w}-results.json`);
    if (!fs.existsSync(p)) continue;
    for (const r of JSON.parse(fs.readFileSync(p, "utf-8"))) {
      map.set(r.runId, r);
    }
  }
  return map;
}

// 1. Audit all built runs with noslop audit v2.2
function auditAllRuns(waveStats) {
  const audited = [];
  for (const [briefId, meta] of Object.entries(BRIEF_META)) {
    for (const setupId of SETUPS) {
      const runId = `${briefId}__${setupId}__${meta.builderVendor}`;
      const runDir = path.join(RUNS, runId);
      const htmlPath = path.join(runDir, "site", "index.html");
      const reportDir = path.join(runDir, "report");
      const stats = waveStats.get(runId) ?? { ok: false, durationSec: 0, bytes: 0, tokens: null };

      if (!fs.existsSync(htmlPath)) {
        audited.push({ runId, briefId, setupId, vendor: meta.builderVendor, built: false, stats });
        continue;
      }

      console.log(`Auditing ${runId}...`);
      spawnSync(
        "node",
        [
          "dist/cli.js",
          "audit",
          htmlPath,
          "--mode",
          meta.mode,
          "--proof",
          meta.proof,
          "--brief",
          meta.briefSummary,
          "--out",
          reportDir,
        ],
        { cwd: ROOT, encoding: "utf-8", timeout: 60000 }
      );

      const auditJsonPath = path.join(reportDir, "audit.json");
      const audit = fs.existsSync(auditJsonPath) ? JSON.parse(fs.readFileSync(auditJsonPath, "utf-8")) : null;
      const wave2Flag = Boolean(audit?.advisories?.some((a) => a.kind === "wave2-editorial-slop"));
      audited.push({
        runId,
        briefId,
        setupId,
        vendor: meta.builderVendor,
        built: true,
        stats,
        relSiteUrl: `runs/${runId}/site/index.html`,
        relDesktopShot: `runs/${runId}/report/screenshots/desktop.png`,
        relFullShot: `runs/${runId}/report/screenshots/desktop-full.png`,
        relMobileShot: `runs/${runId}/report/screenshots/mobile.png`,
        absDesktopShot: path.join(reportDir, "screenshots", "desktop.png"),
        absFullShot: path.join(reportDir, "screenshots", "desktop-full.png"),
        absMobileShot: path.join(reportDir, "screenshots", "mobile.png"),
        metrics: audit
          ? {
              gate1Passed: audit.gate1.passed,
              hardErrors: audit.gate1.hardErrorCount,
              warnings: audit.gate1.warningCount,
              axeRules: audit.gate1.axeViolations.length,
              slopScore: audit.slopCop.slopScore,
              slopFlagged: audit.slopCop.signals.filter((s) => s.flagged).map((s) => s.id),
              wave2EditorialSlop: wave2Flag,
              slopDistance: audit.slopDistance.distanceFromGeneric,
              heroMediaCoverage: audit.metrics.heroMediaCoverage,
              interactiveDomChanged: audit.journey.domChangedOnInteraction,
              advisoryCount: audit.advisories.length,
            }
          : null,
      });
    }
  }
  return audited;
}

// 2. Blind Cross-Vendor Pairwise Judging (Claude judges Codex; Codex judges Claude!)
function buildPairPrompt(briefMeta, aShots, bShots) {
  return [
    "# Blinded Head-to-Head Visual & UX Comparison",
    "",
    "You are an independent senior product design director comparing two implementations of the exact same brief: **Candidate A** and **Candidate B**.",
    "Judge strictly from visual craft, hierarchy, clarity of business/information flow, layout variety (avoiding monotonous repeated grids or generic AI templates), contrast, and mobile ergonomics.",
    "",
    "## Brief",
    briefMeta.title,
    briefMeta.briefSummary,
    "",
    "## Screenshots",
    `- Candidate A Desktop Fold: \`${aShots.desktop}\``,
    `- Candidate A Full Page: \`${aShots.full}\``,
    `- Candidate A Mobile: \`${aShots.mobile}\``,
    `- Candidate B Desktop Fold: \`${bShots.desktop}\``,
    `- Candidate B Full Page: \`${bShots.full}\``,
    `- Candidate B Mobile: \`${bShots.mobile}\``,
    "",
    "## Output Format (STRICT JSON ONLY)",
    "Respond with ONLY a single JSON object (no markdown prose outside JSON):",
    `{"winner":"A|B|Tie","reason":"One concise concrete visual sentence explaining why the winner beats the loser."}`,
  ].join("\n");
}

function judgePairAsync(judgeVendor, prompt, images) {
  return new Promise((resolve) => {
    const existing = images.filter((p) => p && fs.existsSync(p));
    let cmd, args;
    if (judgeVendor === "codex") {
      cmd = "codex";
      args = ["exec", "-s", "read-only", "--ephemeral", "--skip-git-repo-check", "-c", 'model_reasoning_effort="medium"'];
      for (const img of existing) args.push("-i", img);
      args.push("-");
    } else {
      cmd = "claude";
      args = ["-p", "--model", "opus", "--effort", "medium", "--tools", "Read", "--no-session-persistence", "--permission-mode", "dontAsk"];
    }
    const child = spawn(cmd, args, { cwd: ROOT, shell: true, stdio: ["pipe", "pipe", "pipe"] });
    let out = "";
    let err = "";
    child.stdout.on("data", (d) => (out += d.toString()));
    child.stderr.on("data", (d) => (err += d.toString()));
    child.stdin.write(prompt);
    child.stdin.end();
    child.on("close", () => {
      const m = out.match(/\{[\s\S]*?"winner"[\s\S]*?\}/);
      if (m) {
        try {
          const parsed = JSON.parse(m[0]);
          const w = /^(A|B|Tie)$/i.test(String(parsed.winner)) ? String(parsed.winner) : "Tie";
          return resolve({ winner: w === "tie" ? "Tie" : w.toUpperCase() === "TIE" ? "Tie" : w.toUpperCase(), reason: String(parsed.reason || "").trim(), raw: out.slice(0, 600) });
        } catch {}
      }
      resolve({ winner: "Tie", reason: "Judge parse fallback", raw: (out || err).slice(0, 600) });
    });
  });
}

function computeElo(matches) {
  const ratings = Object.fromEntries(SETUPS.map((s) => [s, 1500]));
  const stats = Object.fromEntries(SETUPS.map((s) => [s, { wins: 0, losses: 0, ties: 0 }]));
  const K = 32;
  for (const m of matches) {
    const ra = ratings[m.setupA];
    const rb = ratings[m.setupB];
    const ea = 1 / (1 + Math.pow(10, (rb - ra) / 400));
    const eb = 1 - ea;
    let sa = 0.5, sb = 0.5;
    if (m.winner === "A") { sa = 1; sb = 0; stats[m.setupA].wins++; stats[m.setupB].losses++; }
    else if (m.winner === "B") { sa = 0; sb = 1; stats[m.setupB].wins++; stats[m.setupA].losses++; }
    else { stats[m.setupA].ties++; stats[m.setupB].ties++; }
    ratings[m.setupA] = Math.round(ra + K * (sa - ea));
    ratings[m.setupB] = Math.round(rb + K * (sb - eb));
  }
  return SETUPS.map((s) => ({ setup: s, elo: ratings[s], ...stats[s] })).sort((a, b) => b.elo - a.elo);
}

function renderVoteHtml(arenaData) {
  const jsonBlob = JSON.stringify(arenaData).replace(/</g, "\\u003c");
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>noslop Pilot Brute-Test · Blind A/B Voting Arena &amp; Leaderboard</title>
<style>
:root{
  --bg:#0b111b;--s1:#131c2b;--s2:#1a263b;--line:#2a3a54;--ink:#f8fafc;--muted:#9fb2cb;
  --em:#10b981;--blue:#60a5fa;--amber:#fbbf24;--red:#f87171;
  font-family:system-ui,-apple-system,"Segoe UI",sans-serif;
}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--ink);line-height:1.5}
.wrap{max-width:1440px;margin:0 auto;padding:20px clamp(16px,2.5vw,32px) 64px}
header{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:14px;padding-bottom:16px;border-bottom:1px solid var(--line);margin-bottom:20px}
h1{margin:0;font-size:22px}
.sub{margin:4px 0 0;font-size:14px;color:var(--muted)}
.controls{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
.btn{padding:9px 15px;border-radius:6px;border:1px solid var(--line);background:var(--s2);color:#fff;font-weight:600;font-size:13.5px;cursor:pointer}
.btn:hover{border-color:#64748b}
.btn-em{background:var(--em);border-color:var(--em);color:#042417}
.btn-blue{background:var(--blue);border-color:var(--blue);color:#051933}
.match-bar{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px;background:var(--s1);border:1px solid var(--line);border-radius:8px;padding:14px 18px;margin-bottom:16px}
.pair-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:18px}
.cand{background:var(--s1);border:1px solid var(--line);border-radius:10px;overflow:hidden;display:flex;flex-direction:column}
.cand-head{padding:12px 16px;background:var(--s2);border-bottom:1px solid var(--line);display:flex;justify-content:space-between;align-items:center;gap:10px}
.cand-view{background:#060a11;padding:10px;max-height:660px;overflow:auto}
.cand-view img{width:100%;height:auto;border-radius:6px;display:block}
.cand-view iframe{width:100%;height:620px;border:0;border-radius:6px;background:#fff}
.vote-bar{margin-top:16px;display:flex;justify-content:center;gap:12px;flex-wrap:wrap}
.board{margin-top:28px;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:20px}
.panel{background:var(--s1);border:1px solid var(--line);border-radius:10px;padding:20px}
.panel h2{margin:0 0 12px;font-size:17px}
table{width:100%;border-collapse:collapse;font-size:13.5px}
th,td{text-align:left;padding:9px 8px;border-bottom:1px solid var(--line)}
th{font-size:11.5px;text-transform:uppercase;letter-spacing:0.06em;color:var(--muted)}
.tag-pass{color:var(--em);font-weight:700}
.tag-fail{color:var(--red);font-weight:700}
.hidden{display:none!important}
@media (max-width: 980px){.pair-grid,.board{grid-template-columns:minmax(0,1fr)}}
</style>
</head>
<body>
<div class="wrap">
  <header>
    <div>
      <h1>noslop Pilot Brute-Test · Blind A/B Voting Arena</h1>
      <p class="sub">Vote blind on randomized pairs (setup names stay hidden until reveal) — then compare your Elo against Automated Metrics and Cross-Vendor LLM Elo.</p>
    </div>
    <div class="controls">
      <button class="btn" id="modeShot">Screenshots</button>
      <button class="btn" id="modeLive">Live Interactive Iframe</button>
      <button class="btn btn-blue" id="revealBtn">Reveal Full Leaderboard</button>
    </div>
  </header>

  <section id="arenaSection">
    <div class="match-bar">
      <div><strong id="matchLabel">Match 1</strong> · <span id="briefTitle" style="color:var(--muted)"></span></div>
      <div style="font-size:13.5px;color:var(--muted)">Your progress: <strong id="progText" style="color:#fff">0 / 0</strong></div>
    </div>
    <div class="pair-grid">
      <div class="cand">
        <div class="cand-head"><strong>Candidate A</strong><a id="openA" class="btn" style="padding:5px 10px;font-size:12px;text-decoration:none" target="_blank">Open Tab ↗</a></div>
        <div class="cand-view" id="viewA"></div>
      </div>
      <div class="cand">
        <div class="cand-head"><strong>Candidate B</strong><a id="openB" class="btn" style="padding:5px 10px;font-size:12px;text-decoration:none" target="_blank">Open Tab ↗</a></div>
        <div class="cand-view" id="viewB"></div>
      </div>
    </div>
    <div class="vote-bar">
      <button class="btn btn-em" id="voteA">Candidate A Wins</button>
      <button class="btn" id="voteTie">Tie</button>
      <button class="btn btn-em" id="voteB">Candidate B Wins</button>
      <button class="btn" id="skipBtn">Skip</button>
    </div>
  </section>

  <section id="resultsSection" class="hidden">
    <div class="board">
      <div class="panel">
        <h2>Blind Cross-Vendor LLM Elo (Opposite Model Judge)</h2>
        <table id="llmEloTable"><thead><tr><th>Setup</th><th>Elo</th><th>W-L-T</th></tr></thead><tbody></tbody></table>
      </div>
      <div class="panel">
        <h2>Your Blind Human Elo (<span id="humanCount">0</span> votes)</h2>
        <table id="humanEloTable"><thead><tr><th>Setup</th><th>Elo</th><th>W-L-T</th></tr></thead><tbody></tbody></table>
      </div>
    </div>
    <div class="panel" style="margin-top:20px">
      <h2>Automated Metrics Across All 12 Builds (noslop v2.2 Audit)</h2>
      <table id="autoTable">
        <thead><tr><th>Brief</th><th>Setup</th><th>Vendor</th><th>Gate 1</th><th>Axe</th><th>Slop Cop</th><th>Wave-2</th><th>Dist.</th><th>Time</th><th>Live</th></tr></thead>
        <tbody></tbody>
      </table>
    </div>
    <div class="panel" style="margin-top:20px">
      <h2>Cross-Vendor Blind Matchup Log (Every Pair + Visual Rationale)</h2>
      <table id="matchLogTable">
        <thead><tr><th>Brief</th><th>Judge</th><th>Matchup</th><th>Winner</th><th>Visual Reason</th></tr></thead>
        <tbody></tbody>
      </table>
    </div>
  </section>
</div>

<script>
const DATA = ${jsonBlob};
let idx = 0;
let viewMode = 'shot';
const humanVotes = {};

function renderMatch() {
  const m = DATA.matches[idx];
  if (!m) return;
  matchLabel.textContent = 'Match ' + (idx + 1) + ' of ' + DATA.matches.length;
  briefTitle.textContent = m.briefTitle;
  progText.textContent = Object.keys(humanVotes).length + ' / ' + DATA.matches.length;
  openA.href = m.urlA;
  openB.href = m.urlB;
  if (viewMode === 'shot') {
    viewA.innerHTML = '<img src="' + m.fullShotA + '" alt="Candidate A">';
    viewB.innerHTML = '<img src="' + m.fullShotB + '" alt="Candidate B">';
  } else {
    viewA.innerHTML = '<iframe src="' + m.urlA + '"></iframe>';
    viewB.innerHTML = '<iframe src="' + m.urlB + '"></iframe>';
  }
}

function recordVote(choice) {
  humanVotes[idx] = choice;
  idx = (idx + 1) % DATA.matches.length;
  renderMatch();
  if (!resultsSection.classList.contains('hidden')) renderResults();
}

function calcHumanElo() {
  const setups = ['no-skill','google-design-md','unslop-ui','noslop-v22'];
  const ratings = Object.fromEntries(setups.map(s => [s, 1500]));
  const st = Object.fromEntries(setups.map(s => [s, { w:0, l:0, t:0 }]));
  for (const [k, choice] of Object.entries(humanVotes)) {
    const m = DATA.matches[Number(k)];
    const ra = ratings[m.setupA], rb = ratings[m.setupB];
    const ea = 1 / (1 + Math.pow(10, (rb - ra) / 400));
    let sa = 0.5, sb = 0.5;
    if (choice === 'A') { sa = 1; sb = 0; st[m.setupA].w++; st[m.setupB].l++; }
    else if (choice === 'B') { sa = 0; sb = 1; st[m.setupB].w++; st[m.setupA].l++; }
    else { st[m.setupA].t++; st[m.setupB].t++; }
    ratings[m.setupA] = Math.round(ra + 32 * (sa - ea));
    ratings[m.setupB] = Math.round(rb + 32 * (sb - (1 - ea)));
  }
  return setups.map(s => ({ setup: s, elo: ratings[s], ...st[s] })).sort((a,b) => b.elo - a.elo);
}

function renderResults() {
  resultsSection.classList.remove('hidden');
  llmEloTable.querySelector('tbody').innerHTML = DATA.llmElo.map(r =>
    '<tr><td><strong>' + r.setup + '</strong></td><td>' + r.elo + '</td><td>' + r.wins + '-' + r.losses + '-' + r.ties + '</td></tr>'
  ).join('');
  humanCount.textContent = Object.keys(humanVotes).length;
  humanEloTable.querySelector('tbody').innerHTML = calcHumanElo().map(r =>
    '<tr><td><strong>' + r.setup + '</strong></td><td>' + r.elo + '</td><td>' + r.w + '-' + r.l + '-' + r.t + '</td></tr>'
  ).join('');
  autoTable.querySelector('tbody').innerHTML = DATA.audited.map(a => {
    const m = a.metrics;
    return '<tr><td>' + a.briefId + '</td><td><strong>' + a.setupId + '</strong></td><td>' + a.vendor + '</td>' +
      '<td class="' + (m?.gate1Passed ? 'tag-pass' : 'tag-fail') + '">' + (m ? (m.gate1Passed ? 'PASS' : 'FAIL (' + m.hardErrors + ')') : 'NO BUILD') + '</td>' +
      '<td>' + (m ? m.axeRules : '-') + '</td>' +
      '<td><strong>' + (m ? m.slopScore + '/100' : '-') + '</strong></td>' +
      '<td>' + (m ? (m.wave2EditorialSlop ? 'FLAG' : 'clean') : '-') + '</td>' +
      '<td>' + (m ? m.slopDistance.toFixed(2) : '-') + '</td>' +
      '<td>' + (a.stats?.durationSec ?? '-') + 's</td>' +
      '<td>' + (a.built ? '<a href="' + a.relSiteUrl + '" target="_blank" style="color:var(--blue)">Open ↗</a>' : '-') + '</td></tr>';
  }).join('');
  matchLogTable.querySelector('tbody').innerHTML = DATA.matches.map(m => {
    const winName = m.winner === 'A' ? m.setupA : m.winner === 'B' ? m.setupB : 'Tie';
    return '<tr><td>' + m.briefId + '</td><td>' + m.judgeVendor + '</td><td>' + m.setupA + ' vs ' + m.setupB + '</td><td><strong>' + winName + '</strong></td><td>' + m.reason + '</td></tr>';
  }).join('');
}

voteA.onclick = () => recordVote('A');
voteB.onclick = () => recordVote('B');
voteTie.onclick = () => recordVote('Tie');
skipBtn.onclick = () => { idx = (idx + 1) % DATA.matches.length; renderMatch(); };
modeShot.onclick = () => { viewMode = 'shot'; renderMatch(); };
modeLive.onclick = () => { viewMode = 'live'; renderMatch(); };
revealBtn.onclick = () => { renderResults(); resultsSection.scrollIntoView({ behavior: 'smooth' }); };
renderMatch();
</script>
</body>
</html>`;
}

const modeArg = process.argv[2] || "--audit-only";
const waveStats = loadWaveStats();

if (modeArg === "--finalize") {
  const audited = JSON.parse(fs.readFileSync(path.join(BENCH, "audit-summary.json"), "utf-8"));
  const judgedMatches = JSON.parse(fs.readFileSync(path.join(BENCH, "judged-matches.json"), "utf-8"));
  const llmElo = computeElo(judgedMatches);
  const arenaData = { generatedAt: new Date().toISOString(), audited, matches: judgedMatches, llmElo };
  fs.writeFileSync(path.join(BENCH, "arena-data.json"), JSON.stringify(arenaData, null, 2) + "\n");
  fs.writeFileSync(path.join(BENCH, "vote.html"), renderVoteHtml(arenaData), "utf-8");
  console.log("\n=== CROSS-VENDOR BLIND ELO LEADERBOARD (GEMINI JUDGE vs CODEX BUILDER) ===");
  for (const row of llmElo) {
    console.log(`  ${row.setup.padEnd(18)} Elo ${row.elo} (${row.wins}W-${row.losses}L-${row.ties}T)`);
  }
  console.log("\nArena generated: showcases/bench/vote.html");
  process.exit(0);
}

const audited = auditAllRuns(waveStats);
fs.writeFileSync(path.join(BENCH, "audit-summary.json"), JSON.stringify(audited, null, 2) + "\n");

// Build randomized blind pairwise matchups for all 3 briefs (6 pairs per brief = 18 pairs)
// Copy screenshots into blind/ directory with opaque IDs so vision judges NEVER see setup names in file paths!
const blindDir = path.join(BENCH, "blind");
fs.rmSync(blindDir, { recursive: true, force: true });
fs.mkdirSync(blindDir, { recursive: true });

const blindPairs = [];
let pairIdx = 0;
for (const [briefId, meta] of Object.entries(BRIEF_META)) {
  const runs = audited.filter((a) => a.briefId === briefId && a.built);
  for (let i = 0; i < runs.length; i++) {
    for (let j = i + 1; j < runs.length; j++) {
      pairIdx++;
      const flip = (i + j + briefId.length) % 2 === 1;
      const a = flip ? runs[j] : runs[i];
      const b = flip ? runs[i] : runs[j];
      const id = `m${String(pairIdx).padStart(2, "0")}`;
      const aDesk = path.join(blindDir, `${id}-a-desktop.png`);
      const aFull = path.join(blindDir, `${id}-a-full.png`);
      const aMob = path.join(blindDir, `${id}-a-mobile.png`);
      const bDesk = path.join(blindDir, `${id}-b-desktop.png`);
      const bFull = path.join(blindDir, `${id}-b-full.png`);
      const bMob = path.join(blindDir, `${id}-b-mobile.png`);
      for (const [src, dst] of [[a.absDesktopShot, aDesk], [a.absFullShot, aFull], [a.absMobileShot, aMob], [b.absDesktopShot, bDesk], [b.absFullShot, bFull], [b.absMobileShot, bMob]]) {
        if (fs.existsSync(src)) fs.copyFileSync(src, dst);
      }
      blindPairs.push({
        matchId: id,
        briefId,
        briefTitle: meta.title,
        briefSummary: meta.briefSummary,
        judgeVendor: meta.judgeVendor,
        setupA: a.setupId,
        setupB: b.setupId,
        urlA: a.relSiteUrl,
        urlB: b.relSiteUrl,
        fullShotA: a.relFullShot,
        fullShotB: b.relFullShot,
        blindA: { desktop: aDesk, full: aFull, mobile: aMob },
        blindB: { desktop: bDesk, full: bFull, mobile: bMob },
      });
    }
  }
}

fs.writeFileSync(path.join(BENCH, "blind-pairs.json"), JSON.stringify(blindPairs, null, 2) + "\n");
console.log(`\nAudited ${audited.filter(a => a.built).length}/12 builds and staged ${blindPairs.length} 100%-blind pairs in showcases/bench/blind/`);
for (const a of audited) {
  const m = a.metrics;
  console.log(`  ${a.runId.padEnd(42)} built=${a.built} gate1=${m?.gate1Passed} errs=${m?.hardErrors ?? "-"} axe=${m?.axeRules ?? "-"} slop=${m?.slopScore ?? "-"}/100 wave2=${m?.wave2EditorialSlop ?? "-"} dist=${m?.slopDistance ?? "-"} ${a.stats.durationSec}s`);
}
