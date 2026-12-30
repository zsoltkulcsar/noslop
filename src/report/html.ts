import fs from "node:fs";
import path from "node:path";
import type { AuditResult, CompareResult } from "../types.js";

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function relativeImgSrc(reportHtmlPath: string, imagePath?: string): string | null {
  if (!imagePath || !fs.existsSync(imagePath)) return null;
  return path.relative(path.dirname(reportHtmlPath), imagePath).replace(/\\/g, "/");
}

export function renderAuditHtml(result: AuditResult, reportHtmlPath: string): string {
  const desktopVp = result.metrics.viewports.find((v) => v.name === "desktop");
  const mobileVp = result.metrics.viewports.find((v) => v.name === "mobile");
  const desktopImg = relativeImgSrc(reportHtmlPath, desktopVp?.screenshotPath);
  const mobileImg = relativeImgSrc(reportHtmlPath, mobileVp?.screenshotPath);

  const gateColor = result.gate1.passed ? "#0F766E" : "#B91C1C";
  const gateText = result.gate1.passed
    ? "GATE 1 PASS"
    : `GATE 1 FAIL (${result.gate1.hardErrorCount} errors)`;

  const gateIssuesHtml =
    result.gate1.issues.length === 0
      ? `<div class="ok-box">Zero runtime, broken-asset, layout, or WCAG axe violations.</div>`
      : result.gate1.issues
          .map(
            (i) => `
      <div class="item item-${i.severity}">
        <div class="item-head">
          <span class="tag">${i.severity.toUpperCase()}</span>
          <strong>${escapeHtml(i.title)}</strong>
          <span class="muted">${escapeHtml(i.source)}</span>
        </div>
        <p>${escapeHtml(i.detail)}</p>
        <p><strong>Fix:</strong> ${escapeHtml(i.fix)}</p>
        ${i.evidence ? `<p class="mono">${escapeHtml(i.evidence)}</p>` : ""}
      </div>`
          )
          .join("");

  const slopSignalsHtml = result.slopCop.signals
    .map(
      (s) => `
    <tr>
      <td class="mono">${escapeHtml(s.id)}</td>
      <td>${s.flagged ? '<span class="bad-chip">FLAGGED</span>' : '<span class="ok-chip">CLEAR</span>'}</td>
      <td>${escapeHtml(s.detail)}${s.evidence ? ` <span class="mono">(${escapeHtml(s.evidence)})</span>` : ""}</td>
    </tr>`
    )
    .join("");

  const advisoriesHtml =
    result.advisories.length === 0
      ? `<div class="ok-box">Zero non-blocking copy or structural advisories.</div>`
      : result.advisories
          .map(
            (a) => `
      <div class="item item-info">
        <div class="item-head">
          <span class="tag">ADVISORY</span>
          <strong>${escapeHtml(a.title)}</strong>
        </div>
        <p>${escapeHtml(a.detail)}</p>
        <p><strong>Suggestion:</strong> ${escapeHtml(a.fix)}</p>
        ${a.evidence ? `<p class="mono">${escapeHtml(a.evidence)}</p>` : ""}
      </div>`
          )
          .join("");

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>noslop v2 Audit — ${escapeHtml(result.mode)}</title>
<style>
  body { margin: 0; font-family: system-ui, -apple-system, sans-serif; background: #F7F8FA; color: #0F172A; line-height: 1.5; }
  .wrap { max-width: 1140px; margin: 0 auto; padding: 36px 24px 72px; }
  .top { display: flex; justify-content: space-between; align-items: flex-end; border-bottom: 1px solid #DCE1E8; padding-bottom: 20px; gap: 16px; flex-wrap: wrap; }
  h1 { margin: 0; font-size: 24px; letter-spacing: -0.02em; word-break: break-all; }
  .badge { display: inline-block; padding: 5px 12px; border-radius: 4px; color: #fff; font-size: 12px; font-weight: 700; background: ${gateColor}; }
  .kpis { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 14px; margin: 24px 0; }
  .kpi { background: #fff; border: 1px solid #DCE1E8; border-radius: 6px; padding: 14px 16px; }
  .kpi label { display: block; font-size: 12px; color: #64748B; margin-bottom: 4px; }
  .kpi strong { font-size: 22px; }
  .kpi small { display: block; color: #475569; margin-top: 4px; font-size: 12px; }
  .shots { display: grid; grid-template-columns: 2fr 1fr; gap: 20px; margin: 24px 0; }
  .shot { background: #fff; border: 1px solid #DCE1E8; border-radius: 6px; padding: 14px; }
  .shot h3 { margin: 0 0 10px; font-size: 13px; color: #475569; }
  .shot img { width: 100%; border: 1px solid #E2E8F0; border-radius: 4px; display: block; }
  h2 { margin: 32px 0 12px; font-size: 18px; }
  .item { background: #fff; border: 1px solid #DCE1E8; border-left: 4px solid #64748B; border-radius: 6px; padding: 14px 16px; margin-bottom: 10px; }
  .item-error { border-left-color: #B91C1C; }
  .item-warn { border-left-color: #B45309; }
  .item-info { border-left-color: #0284C7; }
  .item-head { display: flex; gap: 10px; align-items: center; flex-wrap: wrap; margin-bottom: 6px; }
  .tag { font-size: 11px; font-weight: 700; padding: 2px 6px; border-radius: 3px; background: #F1F5F9; color: #334155; }
  .item-error .tag { background: #FEF2F2; color: #991B1B; }
  .item-warn .tag { background: #FFFBEB; color: #92400E; }
  .item p { margin: 4px 0; font-size: 14px; }
  .mono { font-family: ui-monospace, monospace; font-size: 12px; color: #475569; }
  .muted { color: #64748B; font-size: 12px; margin-left: auto; }
  .ok-box { background: #ECFDF5; border: 1px solid #A7F3D0; color: #065F46; padding: 14px 16px; border-radius: 6px; font-size: 14px; font-weight: 500; }
  table { width: 100%; border-collapse: collapse; background: #fff; border: 1px solid #DCE1E8; border-radius: 6px; overflow: hidden; }
  th, td { text-align: left; padding: 10px 14px; border-bottom: 1px solid #E2E8F0; font-size: 13px; }
  th { background: #F1F5F9; }
  .bad-chip { background: #FEF2F2; color: #991B1B; padding: 2px 6px; border-radius: 3px; font-weight: 700; font-size: 11px; }
  .ok-chip { background: #ECFDF5; color: #065F46; padding: 2px 6px; border-radius: 3px; font-weight: 700; font-size: 11px; }
  @media (max-width: 780px) { .shots { grid-template-columns: 1fr; } }
</style>
</head>
<body>
<div class="wrap">
  <div class="top">
    <div>
      <div style="font-size:13px;color:#475569;margin-bottom:4px">noslop v2.0 Two-Tier Verification · Mode: <strong>${escapeHtml(result.mode)}</strong></div>
      <h1>${escapeHtml(result.target)}</h1>
    </div>
    <span class="badge">${gateText}</span>
  </div>

  <div class="kpis">
    <div class="kpi">
      <label>Design Slop Cop (lower is better)</label>
      <strong>${result.slopCop.slopScore} / 100</strong>
      <small>${result.slopCop.flaggedCount} of 14 tells flagged · tier: ${escapeHtml(result.slopCop.severityTier)}</small>
    </div>
    <div class="kpi">
      <label>Slop Distance (uniqueness)</label>
      <strong>${result.slopDistance.distanceFromGeneric.toFixed(2)}</strong>
      <small>Nearest cluster: ${escapeHtml(result.slopDistance.nearestCluster)}</small>
    </div>
    <div class="kpi">
      <label>WCAG Axe Violations</label>
      <strong>${result.gate1.axeViolations.length}</strong>
      <small>${result.gate1.runtimeErrors.length} runtime/asset error(s)</small>
    </div>
    <div class="kpi">
      <label>Visual Quality Grade</label>
      <strong>Blinded Judge</strong>
      <small>Evaluate via judge-prompt.md (H, D1–D6)</small>
    </div>
  </div>

  ${
    desktopImg || mobileImg
      ? `<div class="shots">
          ${desktopImg ? `<div class="shot"><h3>Desktop Fold (1440x900)</h3><img src="${desktopImg}" alt="Desktop screenshot" /></div>` : ""}
          ${mobileImg ? `<div class="shot"><h3>Mobile Fold (390x844)</h3><img src="${mobileImg}" alt="Mobile screenshot" /></div>` : ""}
        </div>`
      : ""
  }

  <h2>Gate 1 — Objective Runtime, Layout &amp; WCAG Axe</h2>
  ${gateIssuesHtml}

  <h2>Design Slop Cop — 14 Deterministic Signals</h2>
  <table>
    <thead><tr><th>Pattern</th><th>Status</th><th>Detail</th></tr></thead>
    <tbody>${slopSignalsHtml}</tbody>
  </table>

  <h2>Tier 2 — Non-Blocking Advisories (${result.advisories.length})</h2>
  ${advisoriesHtml}
</div>
</body>
</html>`;
}

export function renderCompareHtml(compare: CompareResult, compareHtmlPath: string): string {
  const beforeDesk = relativeImgSrc(
    compareHtmlPath,
    compare.before.metrics.viewports.find((v) => v.name === "desktop")?.screenshotPath
  );
  const afterDesk = relativeImgSrc(
    compareHtmlPath,
    compare.after.metrics.viewports.find((v) => v.name === "desktop")?.screenshotPath
  );

  const slopDelta = compare.slopCopDiff.scoreDelta;
  const errDelta = compare.gate1Diff.hardErrorDelta;

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>noslop v2 Comparison — ${escapeHtml(compare.mode)}</title>
<style>
  body { margin: 0; font-family: system-ui, -apple-system, sans-serif; background: #F7F8FA; color: #0F172A; line-height: 1.5; }
  .wrap { max-width: 1200px; margin: 0 auto; padding: 36px 24px 72px; }
  .header { display: flex; justify-content: space-between; align-items: flex-end; border-bottom: 1px solid #DCE1E8; padding-bottom: 18px; gap: 16px; flex-wrap: wrap; }
  h1 { margin: 0; font-size: 26px; }
  .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 22px; margin: 24px 0; }
  .card { background: #fff; border: 1px solid #DCE1E8; border-radius: 6px; padding: 14px; }
  .card-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px; font-size: 14px; }
  .card img { width: 100%; border: 1px solid #E2E8F0; border-radius: 4px; display: block; }
  table { width: 100%; border-collapse: collapse; background: #fff; border: 1px solid #DCE1E8; border-radius: 6px; overflow: hidden; margin: 20px 0; }
  th, td { text-align: left; padding: 12px 16px; border-bottom: 1px solid #E2E8F0; font-size: 14px; }
  th { background: #F1F5F9; }
  .good { color: #0F766E; font-weight: 700; }
  .bad { color: #B91C1C; font-weight: 700; }
  @media (max-width: 820px) { .grid { grid-template-columns: 1fr; } }
</style>
</head>
<body>
<div class="wrap">
  <div class="header">
    <div>
      <div style="font-size:13px;color:#475569;margin-bottom:4px">noslop v2.0 Comparison · Mode: <strong>${escapeHtml(compare.mode)}</strong></div>
      <h1>Before vs. After Verification Diff</h1>
    </div>
    <div class="${slopDelta <= 0 ? "good" : "bad"}" style="font-size:22px">Slop Score: ${slopDelta > 0 ? "+" : ""}${slopDelta}</div>
  </div>

  <div class="grid">
    <div class="card">
      <div class="card-head">
        <strong>Before</strong>
        <span>Gate 1: ${compare.before.gate1.hardErrorCount} err · Slop Cop: ${compare.before.slopCop.slopScore}/100</span>
      </div>
      ${beforeDesk ? `<img src="${beforeDesk}" alt="Before desktop" />` : "<p>No screenshot</p>"}
    </div>
    <div class="card">
      <div class="card-head">
        <strong>After</strong>
        <span>Gate 1: ${compare.after.gate1.hardErrorCount} err · Slop Cop: ${compare.after.slopCop.slopScore}/100</span>
      </div>
      ${afterDesk ? `<img src="${afterDesk}" alt="After desktop" />` : "<p>No screenshot</p>"}
    </div>
  </div>

  <table>
    <thead><tr><th>Metric</th><th>Before</th><th>After</th><th>Delta</th></tr></thead>
    <tbody>
      <tr><td>Gate 1 Hard Errors (lower is better)</td><td>${compare.gate1Diff.beforeHardErrors}</td><td>${compare.gate1Diff.afterHardErrors}</td><td class="${errDelta <= 0 ? "good" : "bad"}">${errDelta > 0 ? "+" : ""}${errDelta}</td></tr>
      <tr><td>Design Slop Cop Score (lower is better)</td><td>${compare.slopCopDiff.beforeScore}/100</td><td>${compare.slopCopDiff.afterScore}/100</td><td class="${slopDelta <= 0 ? "good" : "bad"}">${slopDelta > 0 ? "+" : ""}${slopDelta}</td></tr>
      <tr><td>WCAG Axe Rules Violated</td><td>${compare.axeDiff.beforeCount}</td><td>${compare.axeDiff.afterCount}</td><td>${compare.axeDiff.afterCount - compare.axeDiff.beforeCount}</td></tr>
      <tr><td>Non-Blocking Advisories</td><td>${compare.advisoryDiff.beforeCount}</td><td>${compare.advisoryDiff.afterCount}</td><td>${compare.advisoryDiff.afterCount - compare.advisoryDiff.beforeCount}</td></tr>
      <tr><td>Slop Distance (higher = more unique)</td><td>${compare.before.slopDistance.distanceFromGeneric.toFixed(2)}</td><td>${compare.after.slopDistance.distanceFromGeneric.toFixed(2)}</td><td class="good">${(compare.after.slopDistance.distanceFromGeneric - compare.before.slopDistance.distanceFromGeneric) >= 0 ? "+" : ""}${(compare.after.slopDistance.distanceFromGeneric - compare.before.slopDistance.distanceFromGeneric).toFixed(2)}</td></tr>
    </tbody>
  </table>
</div>
</body>
</html>`;
}
