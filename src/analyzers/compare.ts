import type { AuditResult, CompareResult, SlopCopPatternId } from "../types.js";

export function buildCompareDiff(
  before: AuditResult,
  after: AuditResult,
  blindArtifacts: CompareResult["blindArtifacts"]
): CompareResult {
  const beforeErrorIds = new Set(
    before.gate1.issues.filter((i) => i.severity === "error").map((i) => i.id)
  );
  const afterErrorIds = new Set(
    after.gate1.issues.filter((i) => i.severity === "error").map((i) => i.id)
  );

  const beforeSlop = new Set<SlopCopPatternId>(
    before.slopCop.signals.filter((s) => s.flagged).map((s) => s.id)
  );
  const afterSlop = new Set<SlopCopPatternId>(
    after.slopCop.signals.filter((s) => s.flagged).map((s) => s.id)
  );

  const beforeAxe = new Set(before.gate1.axeViolations.map((v) => v.id));
  const afterAxe = new Set(after.gate1.axeViolations.map((v) => v.id));

  const beforeAdv = new Set(before.advisories.map((a) => a.id));
  const afterAdv = new Set(after.advisories.map((a) => a.id));

  return {
    version: "3.1.0",
    mode: after.mode,
    timestamp: new Date().toISOString(),
    before,
    after,
    gate1Diff: {
      beforeHardErrors: before.gate1.hardErrorCount,
      afterHardErrors: after.gate1.hardErrorCount,
      hardErrorDelta: after.gate1.hardErrorCount - before.gate1.hardErrorCount,
      resolvedErrorIds: Array.from(beforeErrorIds).filter((id) => !afterErrorIds.has(id)),
      remainingErrorIds: Array.from(beforeErrorIds).filter((id) => afterErrorIds.has(id)),
      newErrorIds: Array.from(afterErrorIds).filter((id) => !beforeErrorIds.has(id)),
    },
    slopCopDiff: {
      beforeScore: before.slopCop.slopScore,
      afterScore: after.slopCop.slopScore,
      scoreDelta: after.slopCop.slopScore - before.slopCop.slopScore,
      resolvedPatterns: Array.from(beforeSlop).filter((id) => !afterSlop.has(id)),
      remainingPatterns: Array.from(beforeSlop).filter((id) => afterSlop.has(id)),
      newPatterns: Array.from(afterSlop).filter((id) => !beforeSlop.has(id)),
    },
    axeDiff: {
      beforeCount: before.gate1.axeViolations.length,
      afterCount: after.gate1.axeViolations.length,
      resolvedRuleIds: Array.from(beforeAxe).filter((id) => !afterAxe.has(id)),
      remainingRuleIds: Array.from(beforeAxe).filter((id) => afterAxe.has(id)),
      newRuleIds: Array.from(afterAxe).filter((id) => !beforeAxe.has(id)),
    },
    advisoryDiff: {
      beforeCount: before.advisories.length,
      afterCount: after.advisories.length,
      resolvedIds: Array.from(beforeAdv).filter((id) => !afterAdv.has(id)),
      remainingIds: Array.from(beforeAdv).filter((id) => afterAdv.has(id)),
      newIds: Array.from(afterAdv).filter((id) => !beforeAdv.has(id)),
    },
    blindArtifacts,
  };
}
