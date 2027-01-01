import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, "..");
const day08Dir = path.join(repoRoot, "reports", "day-08");

const lh = JSON.parse(fs.readFileSync(path.join(day08Dir, "lighthouse-comparison.json"), "utf8"));
const gate = JSON.parse(fs.readFileSync(path.join(day08Dir, "regression-gate.json"), "utf8"));

const dB = lh.results.desktop.baseline;
const dF = lh.results.desktop.fixed;
const mB = lh.results.mobile.baseline;
const mF = lh.results.mobile.fixed;

const md = [
  "# Day 8 Consolidated Verification Summary",
  "",
  `- **Generated:** \`${new Date().toISOString()}\``,
  `- **Regression Gate:** \`${gate.total - gate.failed} / ${gate.total} PASS\``,
  "- **Scope:** Full Lighthouse Desktop + Mobile re-run on local reproducible harness (`harness/baseline/` vs `harness/fixed/`).",
  "",
  "| Preset | Category / Metric | Baseline | Fixed |",
  "| --- | --- | ---: | ---: |",
  `| Desktop | Performance | ${dB.scores.performance} | **${dF.scores.performance}** |`,
  `| Desktop | Accessibility | ${dB.scores.accessibility} | **${dF.scores.accessibility}** |`,
  `| Desktop | Best Practices | ${dB.scores.bestPractices} | **${dF.scores.bestPractices}** |`,
  `| Desktop | SEO | ${dB.scores.seo} | **${dF.scores.seo}** |`,
  `| Desktop | TBT (ms) | ${dB.metrics.tbtMs} | **${dF.metrics.tbtMs}** |`,
  `| Mobile | Performance | ${mB.scores.performance} | **${mF.scores.performance}** |`,
  `| Mobile | Accessibility | ${mB.scores.accessibility} | **${mF.scores.accessibility}** |`,
  `| Mobile | Best Practices | ${mB.scores.bestPractices} | **${mF.scores.bestPractices}** |`,
  `| Mobile | SEO | ${mB.scores.seo} | **${mF.scores.seo}** |`,
  `| Mobile | TBT (ms) | ${mB.metrics.tbtMs} | **${mF.metrics.tbtMs}** |`,
  "",
].join("\n");

fs.writeFileSync(path.join(day08Dir, "summary.md"), md, "utf8");
console.log(md);
