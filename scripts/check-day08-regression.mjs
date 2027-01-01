import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, "..");

const cfg = JSON.parse(
  fs.readFileSync(path.join(repoRoot, "config", "day08.verification.json"), "utf8")
);
const lh = JSON.parse(
  fs.readFileSync(path.join(repoRoot, "reports", "day-08", "lighthouse-comparison.json"), "utf8")
);
const perf = JSON.parse(
  fs.readFileSync(path.join(repoRoot, "reports", "day-06", "perf-comparison.json"), "utf8")
);
const contrast = JSON.parse(
  fs.readFileSync(path.join(repoRoot, "reports", "day-07", "contrast-comparison.json"), "utf8")
);
const keyboard = JSON.parse(
  fs.readFileSync(path.join(repoRoot, "reports", "day-07", "keyboard-sweep.json"), "utf8")
);
const motion = JSON.parse(
  fs.readFileSync(path.join(repoRoot, "reports", "day-07", "motion-and-targets.json"), "utf8")
);

const min = cfg.minFixedScores;
const dF = lh.results.desktop.fixed.scores;
const mF = lh.results.mobile.fixed.scores;

const checks = [
  ["Desktop Lighthouse Perf >= 95", dF.performance >= min.performance, `${dF.performance} >= ${min.performance}`],
  ["Desktop Lighthouse A11y >= 95", dF.accessibility >= min.accessibility, `${dF.accessibility} >= ${min.accessibility}`],
  ["Desktop Lighthouse BP >= 95", dF.bestPractices >= min.bestPractices, `${dF.bestPractices} >= ${min.bestPractices}`],
  ["Desktop Lighthouse SEO >= 90", dF.seo >= min.seo, `${dF.seo} >= ${min.seo}`],
  ["Mobile Lighthouse Perf >= 95", mF.performance >= min.performance, `${mF.performance} >= ${min.performance}`],
  ["Mobile Lighthouse A11y >= 95", mF.accessibility >= min.accessibility, `${mF.accessibility} >= ${min.accessibility}`],
  ["Mobile Lighthouse BP >= 95", mF.bestPractices >= min.bestPractices, `${mF.bestPractices} >= ${min.bestPractices}`],
  ["Mobile Lighthouse SEO >= 90", mF.seo >= min.seo, `${mF.seo} >= ${min.seo}`],
  ["Day 6 Long Tasks == 0", perf.results.fixed.longTaskCount === 0, `${perf.results.fixed.longTaskCount} === 0`],
  ["Day 7 Contrast Normal >= 4.5:1", contrast.results.fixed.subtitleContrast >= 4.5, `${contrast.results.fixed.subtitleContrast} >= 4.5`],
  ["Day 7 Focus Ring >= 2px", keyboard.results.fixed.minFocusOutlinePx >= 2, `${keyboard.results.fixed.minFocusOutlinePx} >= 2`],
  ["Day 7 Sub-24px Targets == 0", motion.results.fixed.smallTargets === 0, `${motion.results.fixed.smallTargets} === 0`],
];

let failed = 0;
const rows = [];
for (const [label, ok, detail] of checks) {
  console.log(`[${ok ? "PASS" : "FAIL"}] ${label} (${detail})`);
  rows.push({ label, pass: ok, detail });
  if (!ok) failed += 1;
}

const outDir = path.join(repoRoot, "reports", "day-08");
fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(
  path.join(outDir, "regression-gate.json"),
  JSON.stringify({ generatedAt: new Date().toISOString(), total: checks.length, failed, checks: rows }, null, 2) + "\n",
  "utf8"
);

const md = [
  "# Day 8 Regression Gate Report",
  "",
  `- **Result:** \`${checks.length - failed} / ${checks.length} PASS\``,
  "",
  "| Gate Check | Status | Detail |",
  "| --- | :---: | --- |",
  ...rows.map((r) => `| ${r.label} | ${r.pass ? "PASS" : "FAIL"} | \`${r.detail}\` |`),
  "",
].join("\n");
fs.writeFileSync(path.join(outDir, "regression-gate.md"), md, "utf8");

if (failed > 0) process.exit(1);
