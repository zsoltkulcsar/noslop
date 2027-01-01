import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { getPackageRoot } from "../src/utils/paths.js";

describe("noslop v2.1.0 lean domain-agnostic skillset structure", () => {
  it("keeps root SKILL.md strictly <= 65 lines, domain-agnostic (zero hardcoded test businesses), and encodes v2.1 pillars", () => {
    const rootSkill = path.join(getPackageRoot(), "skills", "noslop", "SKILL.md");
    expect(fs.existsSync(rootSkill)).toBe(true);
    const content = fs.readFileSync(rootSkill, "utf-8");
    const lineCount = content.split(/\r?\n/).length;

    expect(lineCount).toBeLessThanOrEqual(65);
    expect(content).toContain("Avoid unnecessary secondary labels and descriptions. Let the layout do the explaining.");
    expect(content).toContain("Never invent testimonials, logos, user counts, ratings, or stats.");
    expect(content).toContain("CATEGORY.md");
    expect(content).toContain("photo-led");
    expect(content).toContain("artifact-led");
    expect(content).toContain("editorial-led");
    expect(content).toContain("npx noslop media");
    expect(content).toContain("Moment of Certainty");
    expect(content).toContain("What would your customer still hesitate about?");
    // Anti-overfitting guard: zero hardcoded showcase brand names in the skill!
    expect(content.toLowerCase()).not.toContain("nordline");
    expect(content.toLowerCase()).not.toContain("kint");
    expect(content.toLowerCase()).not.toContain("alder");
  });

  it("contains strictly the 3 conditional progressive-disclosure modules (archetypes.md, remix.md, verify.md)", () => {
    const modulesDir = path.join(getPackageRoot(), "skills", "noslop", "modules");
    const files = fs.readdirSync(modulesDir).sort();
    expect(files).toEqual(["archetypes.md", "remix.md", "verify.md"]);

    const archetypes = fs.readFileSync(path.join(modulesDir, "archetypes.md"), "utf-8");
    expect(archetypes).toContain("workspace-dashboard");
    expect(archetypes).toContain("story-brand");
    expect(archetypes).toContain("product-saas");
    expect(archetypes).toContain("local-commerce");

    const verify = fs.readFileSync(path.join(modulesDir, "verify.md"), "utf-8");
    expect(verify).toContain("Tier 1");
    expect(verify).toContain("UNVERIFIED_SELF_GRADE");
    expect(verify).toContain("Tier 3");

    const remix = fs.readFileSync(path.join(modulesDir, "remix.md"), "utf-8");
    expect(remix).toContain("--exclude-last");
    expect(remix).toContain("diverge.html");
    expect(remix).toContain("/noslop bolder");
  });
});
