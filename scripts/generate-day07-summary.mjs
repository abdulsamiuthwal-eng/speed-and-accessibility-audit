import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, "..");

const contrast = JSON.parse(
  fs.readFileSync(path.join(repoRoot, "reports", "day-07", "contrast-comparison.json"), "utf8")
);
const keyboard = JSON.parse(
  fs.readFileSync(path.join(repoRoot, "reports", "day-07", "keyboard-sweep.json"), "utf8")
);
const motion = JSON.parse(
  fs.readFileSync(path.join(repoRoot, "reports", "day-07", "motion-and-targets.json"), "utf8")
);

const cF = contrast.results.fixed;
const kF = keyboard.results.fixed;
const mF = motion.results.fixed;

const summary = [
  "# Day 7 Consolidated Accessibility Verification Summary",
  "",
  `- **Generated:** \`${new Date().toISOString()}\``,
  "- **Scope:** Local reproducible harness (`harness/baseline/` vs `harness/fixed/`), verifying fixes for `A11Y-02`..`A11Y-07`.",
  "",
  "| Check (Finding ID) | Baseline | Fixed | Budget |",
  "| --- | ---: | ---: | --- |",
  `| Hero Accent Contrast (\`A11Y-04\`) | ${contrast.results.baseline.accentContrast}:1 | **${cF.accentContrast}:1** | >= 3.0:1 (large) |`,
  `| Subtitle Contrast (\`A11Y-04\`) | ${contrast.results.baseline.subtitleContrast}:1 | **${cF.subtitleContrast}:1** | >= 4.5:1 (normal) |`,
  `| First Tab Stop Skip Link (\`A11Y-05\`) | ${keyboard.results.baseline.firstStopIsSkipLink} | **${kF.firstStopIsSkipLink}** | true |`,
  `| Min Focus Ring Width (\`A11Y-07\`) | ${keyboard.results.baseline.minFocusOutlinePx}px | **${kF.minFocusOutlinePx}px** | >= 2.0px |`,
  `| Keyboard Trap Detected (\`2.1.2\`) | ${keyboard.results.baseline.trapDetected} | **${kF.trapDetected}** | false |`,
  `| Video Paused Reduced Motion (\`A11Y-03\`) | ${motion.results.baseline.videoPausedUnderReducedMotion} | **${mF.videoPausedUnderReducedMotion}** | true |`,
  `| Unlabeled \`<nav>\` (\`A11Y-05\`) | ${motion.results.baseline.unlabeledNavs} | **${mF.unlabeledNavs}** | 0 |`,
  `| Unnamed Controls (\`A11Y-02\`) | ${motion.results.baseline.unnamedControls} | **${mF.unnamedControls}** | 0 |`,
  `| Unnamed \`role=img\` SVGs (\`A11Y-02\`) | ${motion.results.baseline.unnamedSvgs} | **${mF.unnamedSvgs}** | 0 |`,
  `| Sub-24px Targets (\`A11Y-06\`) | ${motion.results.baseline.smallTargets} | **${mF.smallTargets}** | 0 |`,
  "",
].join("\n");

const outPath = path.join(repoRoot, "reports", "day-07", "summary.md");
fs.writeFileSync(outPath, summary, "utf8");
console.log(summary);
