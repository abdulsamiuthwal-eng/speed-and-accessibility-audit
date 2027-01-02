import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, "..");
const cfg = JSON.parse(
  fs.readFileSync(path.join(repoRoot, "config", "day09.docs.json"), "utf8")
);

const allFiles = [
  ...cfg.requiredDocs,
  ...cfg.requiredPatches,
  ...cfg.requiredReports,
];

let missing = 0;
let empty = 0;
const details = [];

for (const rel of allFiles) {
  const full = path.join(repoRoot, rel);
  if (!fs.existsSync(full)) {
    console.error(`[MISSING] ${rel}`);
    missing += 1;
    details.push({ file: rel, status: "MISSING", bytes: 0 });
    continue;
  }
  const stat = fs.statSync(full);
  if (stat.size === 0) {
    console.error(`[EMPTY] ${rel}`);
    empty += 1;
    details.push({ file: rel, status: "EMPTY", bytes: 0 });
    continue;
  }
  details.push({ file: rel, status: "OK", bytes: stat.size });
}

if (missing > 0 || empty > 0) {
  process.exit(1);
}
console.log(`All ${allFiles.length} Day 9 docs, patches, and report artifacts verified non-empty.`);
