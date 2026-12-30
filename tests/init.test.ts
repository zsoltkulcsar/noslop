import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { runInitCommand, resolveAgentTarget } from "../src/commands/init.js";
import {
  computeSlopDistance,
  formatGenomeTable,
  recordFingerprintInLedger,
  sampleGenomes,
} from "../src/genome/sampler.js";
import { getPackageRoot } from "../src/utils/paths.js";

const tempDirs: string[] = [];

function makeTempDir(): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "noslop-test-"));
  tempDirs.push(dir);
  return dir;
}

afterEach(() => {
  for (const dir of tempDirs.splice(0)) {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

describe("paths & init --agent auto", () => {
  it("resolves package root via skills/noslop/SKILL.md and package.json", () => {
    const root = getPackageRoot();
    expect(fs.existsSync(path.join(root, "skills", "noslop", "SKILL.md"))).toBe(true);
    expect(fs.existsSync(path.join(root, "package.json"))).toBe(true);
  });

  it("prioritizes project agent directories, then env vars, then canonical .agents/skills/noslop", () => {
    const dir = makeTempDir();
    expect(resolveAgentTarget(dir, "auto", {}).skillRelPath).toBe(".agents/skills/noslop");
    expect(resolveAgentTarget(dir, "auto", { CLAUDECODE: "1" }).skillRelPath).toBe(".claude/skills/noslop");

    fs.mkdirSync(path.join(dir, ".cursor"));
    expect(resolveAgentTarget(dir, "auto", { CLAUDECODE: "1" }).skillRelPath).toBe(".cursor/skills/noslop");

    fs.mkdirSync(path.join(dir, ".claude"));
    const detected = resolveAgentTarget(dir, "auto", {});
    expect(detected.skillRelPath).toBe(".claude/skills/noslop");
    expect(detected.otherDetectedDirs).toEqual([".cursor"]);
  });

  it("installs single skill target + AGENTS.md without pre-locking DESIGN.md or .noslop/lock.json", () => {
    const dir = makeTempDir();
    const res = runInitCommand({ dir, agent: "canonical" });

    expect(fs.existsSync(res.agentsMdPath)).toBe(true);
    expect(res.claudeMdPath).toBeNull();
    expect(fs.existsSync(path.join(dir, "DESIGN.md"))).toBe(false);
    expect(fs.existsSync(path.join(dir, ".noslop", "lock.json"))).toBe(false);
    expect(fs.existsSync(path.join(dir, ".agents", "skills", "noslop", "SKILL.md"))).toBe(true);

    // Claude explicit target writes @AGENTS.md import instead of duplicating rules
    const claudeDir = makeTempDir();
    const claudeRes = runInitCommand({ dir: claudeDir, agent: "claude" });
    expect(claudeRes.claudeMdPath).not.toBeNull();
    expect(fs.readFileSync(claudeRes.claudeMdPath!, "utf-8").trim()).toBe("@AGENTS.md");
  });
});

describe("Seeded Visual World Genome sampler & Perceptual Slop Distance ledger", () => {
  it("samples 3 strictly orthogonal visual worlds & chrome silhouettes with zero templated slop fonts", () => {
    const ledgerPath = path.join(makeTempDir(), "ledger.json");
    const genomes = sampleGenomes({
      brief: "Regional cold-chain logistics operator",
      mode: "persuade",
      proofClass: "photo-led",
      count: 3,
      ledgerPath,
    });

    expect(genomes).toHaveLength(3);
    expect(new Set(genomes.map((g) => g.visualWorld)).size).toBe(3);
    expect(new Set(genomes.map((g) => g.typographySystem.display)).size).toBe(3);
    expect(new Set(genomes.map((g) => g.polarity)).size).toBe(3);

    const table = formatGenomeTable(genomes);
    expect(table).toContain("| A |");
    expect(table).toContain("| B |");
    expect(table).toContain("| C |");
  });

  it("excludes past display fonts & chrome silhouettes and scores perceptual Slop Distance (font swaps cannot game it)", () => {
    const ledgerPath = path.join(makeTempDir(), "ledger.json");
    const first = sampleGenomes({ brief: "Independent architecture studio", mode: "persuade", ledgerPath })[0];

    recordFingerprintInLedger(
      {
        brand: "Studio One",
        briefHash: "h1",
        timestamp: new Date().toISOString(),
        fingerprint: {
          displayFont: first.typographySystem.display,
          bodyFont: first.typographySystem.body,
          bgHex: first.colorDirection.bodyBg,
          accentHex: first.colorDirection.accent,
          polarity: "light",
          heroGeometry: "asymmetric-split",
          sectionCount: 4,
          cardCount: 0,
          borderRadiusMedianPx: 6,
          perceptual: {
            meanLuminance: 0.94,
            heroMediaCoverage: 0,
            layoutBoxHash: "h(0:0:10:1)|t(1:2:4:2)|m(none)|c(1:5:2:1)",
            crudeSvgIllustrationCount: 0,
            chromeSilhouette: first.chromeSilhouette,
          },
          signatureHash: "sig-1",
        },
      },
      ledgerPath
    );

    const remixed = sampleGenomes({
      brief: "Independent architecture studio",
      mode: "persuade",
      excludeLast: true,
      ledgerPath,
    });
    expect(remixed[0].typographySystem.display).not.toBe(first.typographySystem.display);

    // A sterile off-white wireframe with 0% photography should score LOW perceptual distance even with a custom font!
    const sterileWireframe = computeSlopDistance(
      {
        displayFont: "Sora",
        bodyFont: "Public Sans",
        bgHex: "#F6F7F8",
        accentHex: "#1E3A8A",
        polarity: "light",
        heroGeometry: "asymmetric-split",
        sectionCount: 4,
        cardCount: 1,
        borderRadiusMedianPx: 6,
        perceptual: {
          meanLuminance: 0.94,
          heroMediaCoverage: 0,
          layoutBoxHash: "h(0:0:10:1)|t(1:2:4:2)|m(none)|c(1:5:2:1)",
          crudeSvgIllustrationCount: 0,
          chromeSilhouette: "minimal-inline-header",
        },
        signatureHash: "sterile-1",
      },
      ledgerPath
    );
    expect(sterileWireframe.distanceFromGeneric).toBeLessThan(0.15);
    expect(sterileWireframe.nearestCluster).toBe("Wave-6 Sterile Off-White Wireframe");
  });
});
