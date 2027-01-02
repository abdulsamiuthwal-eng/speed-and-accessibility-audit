import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, "..");
const cfg = JSON.parse(
  fs.readFileSync(path.join(repoRoot, "config", "day09.docs.json"), "utf8")
);

const groups = [
  ["Documentation", cfg.requiredDocs],
  ["Drop-In Patches", cfg.requiredPatches],
  ["Verified Reports", cfg.requiredReports],
];

const entries = [];
for (const [group, files] of groups) {
  for (const rel of files) {
    const full = path.join(repoRoot, rel);
    const stat = fs.statSync(full);
    entries.push({ group, file: rel, bytes: stat.size });
  }
}

const outDir = path.join(repoRoot, "reports", "day-09");
fs.mkdirSync(outDir, { recursive: true });
const manifest = {
  generatedAt: new Date().toISOString(),
  totalArtifacts: entries.length,
  totalBytes: entries.reduce((acc, e) => acc + e.bytes, 0),
  entries,
};

fs.writeFileSync(
  path.join(outDir, "deliverables-manifest.json"),
  JSON.stringify(manifest, null, 2) + "\n",
  "utf8"
);

const md = [
  "# Day 9 Deliverables & Patch Guide Manifest",
  "",
  `- **Generated:** \`${manifest.generatedAt}\``,
  `- **Verified Artifacts:** \`${manifest.totalArtifacts}\` (\`${manifest.totalBytes}\` bytes total)`,
  "",
  "| Group | Artifact | Size (Bytes) |",
  "| --- | --- | ---: |",
  ...entries.map((e) => `| ${e.group} | \`${e.file}\` | ${e.bytes} |`),
  "",
].join("\n");

fs.writeFileSync(path.join(outDir, "deliverables-manifest.md"), md, "utf8");
console.log(md);
