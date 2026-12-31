import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, "..");

const cfg = JSON.parse(fs.readFileSync(path.join(repoRoot, "config", "a11y.day07.json"), "utf8"));
const contrast = JSON.parse(
  fs.readFileSync(path.join(repoRoot, "reports", "day-07", "contrast-comparison.json"), "utf8")
);
const keyboard = JSON.parse(
  fs.readFileSync(path.join(repoRoot, "reports", "day-07", "keyboard-sweep.json"), "utf8")
);
const motion = JSON.parse(
  fs.readFileSync(path.join(repoRoot, "reports", "day-07", "motion-and-targets.json"), "utf8")
);

const b = cfg.budgets;
const cF = contrast.results.fixed;
const kF = keyboard.results.fixed;
const mF = motion.results.fixed;

const checks = [
  ["accentContrast >= minContrastLargeText", cF.accentContrast >= b.minContrastLargeText, `${cF.accentContrast} >= ${b.minContrastLargeText}`],
  ["subtitleContrast >= minContrastNormalText", cF.subtitleContrast >= b.minContrastNormalText, `${cF.subtitleContrast} >= ${b.minContrastNormalText}`],
  ["firstStopIsSkipLink === requireSkipLink", kF.firstStopIsSkipLink === b.requireSkipLink, `${kF.firstStopIsSkipLink} === ${b.requireSkipLink}`],
  ["minFocusOutlinePx >= minFocusOutlinePx", kF.minFocusOutlinePx >= b.minFocusOutlinePx, `${kF.minFocusOutlinePx} >= ${b.minFocusOutlinePx}`],
  ["trapDetected === false", kF.trapDetected === false, `${kF.trapDetected} === false`],
  ["videoPausedUnderReducedMotion === true", mF.videoPausedUnderReducedMotion === b.requireReducedMotionVideoPaused, `${mF.videoPausedUnderReducedMotion} === ${b.requireReducedMotionVideoPaused}`],
  ["unlabeledNavs <= maxUnlabeledNavs", mF.unlabeledNavs <= b.maxUnlabeledNavs, `${mF.unlabeledNavs} <= ${b.maxUnlabeledNavs}`],
  ["unnamedControls <= maxUnnamedControls", mF.unnamedControls <= b.maxUnnamedControls, `${mF.unnamedControls} <= ${b.maxUnnamedControls}`],
  ["unnamedSvgs <= maxUnnamedSvgs", mF.unnamedSvgs <= b.maxUnnamedSvgs, `${mF.unnamedSvgs} <= ${b.maxUnnamedSvgs}`],
  ["smallTargets <= maxSmallTargets", mF.smallTargets <= b.maxSmallTargets, `${mF.smallTargets} <= ${b.maxSmallTargets}`],
];

let failed = 0;
for (const [label, ok, detail] of checks) {
  console.log(`[${ok ? "PASS" : "FAIL"}] ${label} (${detail})`);
  if (!ok) failed += 1;
}

if (failed > 0) process.exit(1);
console.log(`All ${checks.length} Day 7 WCAG 2.1 AA budgets passed.`);
