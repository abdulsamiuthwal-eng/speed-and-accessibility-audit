import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, "..");

const config = JSON.parse(
  fs.readFileSync(path.join(repoRoot, "config", "perf.day06.json"), "utf8")
);
const reportPath = path.join(repoRoot, "reports", "day-06", "perf-comparison.json");

if (!fs.existsSync(reportPath)) {
  console.error("Missing reports/day-06/perf-comparison.json — run npm run perf:measure first.");
  process.exit(1);
}

const report = JSON.parse(fs.readFileSync(reportPath, "utf8"));
const fixed = report.results.fixed;
const b = config.budgets;

const assertions = [
  ["longTaskCount <= maxLongTasks", fixed.longTaskCount <= b.maxLongTasks, `${fixed.longTaskCount} <= ${b.maxLongTasks}`],
  ["totalBlockingMs <= maxBlockingMs", fixed.totalBlockingMs <= b.maxBlockingMs, `${fixed.totalBlockingMs} <= ${b.maxBlockingMs}`],
  ["preloadFonts <= maxPreloadedFonts", fixed.preloadFonts <= b.maxPreloadedFonts, `${fixed.preloadFonts} <= ${b.maxPreloadedFonts}`],
  ["renderBlockingStylesheets <= maxRenderBlockingStylesheets", fixed.renderBlockingStylesheets <= b.maxRenderBlockingStylesheets, `${fixed.renderBlockingStylesheets} <= ${b.maxRenderBlockingStylesheets}`],
  ["missingDims <= maxMissingImageDimensions", fixed.missingDims <= b.maxMissingImageDimensions, `${fixed.missingDims} <= ${b.maxMissingImageDimensions}`],
  ["htmlDecodedBytes <= maxInitialHtmlBytes", fixed.htmlDecodedBytes <= b.maxInitialHtmlBytes, `${fixed.htmlDecodedBytes} <= ${b.maxInitialHtmlBytes}`],
  ["cspReportOnly === requireCspReportOnly", fixed.cspReportOnly === b.requireCspReportOnly, `${fixed.cspReportOnly} === ${b.requireCspReportOnly}`],
];

let failed = 0;
for (const [label, ok, detail] of assertions) {
  const badge = ok ? "PASS" : "FAIL";
  console.log(`[${badge}] ${label} (${detail})`);
  if (!ok) failed += 1;
}

if (failed > 0) {
  process.exit(1);
}
console.log(`All ${assertions.length} Day 6 performance budgets passed.`);
