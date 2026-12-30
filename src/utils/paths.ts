import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export function getPackageRoot(): string {
  let current = __dirname;
  for (let i = 0; i < 6; i++) {
    if (
      fs.existsSync(path.join(current, "skills", "noslop", "SKILL.md")) &&
      fs.existsSync(path.join(current, "package.json"))
    ) {
      return current;
    }
    const parent = path.dirname(current);
    if (parent === current) break;
    current = parent;
  }
  throw new Error(
    "Could not locate noslop package root (expected skills/noslop/SKILL.md and package.json)."
  );
}
