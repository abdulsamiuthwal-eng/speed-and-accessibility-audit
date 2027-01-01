import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, "..");
const day08Dir = path.join(repoRoot, "reports", "day-08");

function readReport(label, preset) {
  const filePath = path.join(day08Dir, `lighthouse-${label}-${preset}.report.json`);
  const data = JSON.parse(fs.readFileSync(filePath, "utf8"));
  const cats = data.categories || {};
  const audits = data.audits || {};
  const scorePct = (key) => Math.round(((cats[key]?.score ?? 0) * 100));
  const metricMs = (key) => Math.round((audits[key]?.numericValue ?? 0) * 10) / 10;
  const cls = Math.round((audits["cumulative-layout-shift"]?.numericValue ?? 0) * 1000) / 1000;

  return {
    label,
    preset,
    lighthouseVersion: data.lighthouseVersion || "unknown",
    scores: {
      performance: scorePct("performance"),
      accessibility: scorePct("accessibility"),
      bestPractices: scorePct("best-practices"),
      seo: scorePct("seo"),
    },
    metrics: {
      fcpMs: metricMs("first-contentful-paint"),
      lcpMs: metricMs("largest-contentful-paint"),
      tbtMs: metricMs("total-blocking-time"),
      speedIndexMs: metricMs("speed-index"),
      cls,
    },
  };
}

const results = {
  desktop: {
    baseline: readReport("baseline", "desktop"),
    fixed: readReport("fixed", "desktop"),
  },
  mobile: {
    baseline: readReport("baseline", "mobile"),
    fixed: readReport("fixed", "mobile"),
  },
};

const outJson = {
  generatedAt: new Date().toISOString(),
  results,
};

fs.writeFileSync(
  path.join(day08Dir, "lighthouse-comparison.json"),
  JSON.stringify(outJson, null, 2) + "\n",
  "utf8"
);

function delta(a, b, unit = "") {
  const d = Math.round((b - a) * 100) / 100;
  return `${d >= 0 ? "+" : ""}${d}${unit}`;
}

const lines = [
  "# Day 8 Lighthouse Desktop & Mobile Comparison (`baseline` vs `fixed`)",
  "",
  `- **Generated:** \`${outJson.generatedAt}\``,
  `- **Lighthouse Version:** \`${results.desktop.fixed.lighthouseVersion}\``,
  "- **Scope:** Local reproducible harness (`harness/baseline/` vs `harness/fixed/`).",
  "",
  "## Desktop",
  "",
  "| Metric | Baseline | Fixed | Delta |",
  "| --- | ---: | ---: | ---: |",
  `| Performance Score | ${results.desktop.baseline.scores.performance} | **${results.desktop.fixed.scores.performance}** | ${delta(results.desktop.baseline.scores.performance, results.desktop.fixed.scores.performance)} |`,
  `| Accessibility Score | ${results.desktop.baseline.scores.accessibility} | **${results.desktop.fixed.scores.accessibility}** | ${delta(results.desktop.baseline.scores.accessibility, results.desktop.fixed.scores.accessibility)} |`,
  `| Best Practices Score | ${results.desktop.baseline.scores.bestPractices} | **${results.desktop.fixed.scores.bestPractices}** | ${delta(results.desktop.baseline.scores.bestPractices, results.desktop.fixed.scores.bestPractices)} |`,
  `| SEO Score | ${results.desktop.baseline.scores.seo} | **${results.desktop.fixed.scores.seo}** | ${delta(results.desktop.baseline.scores.seo, results.desktop.fixed.scores.seo)} |`,
  `| FCP (ms) | ${results.desktop.baseline.metrics.fcpMs} | **${results.desktop.fixed.metrics.fcpMs}** | ${delta(results.desktop.baseline.metrics.fcpMs, results.desktop.fixed.metrics.fcpMs, " ms")} |`,
  `| LCP (ms) | ${results.desktop.baseline.metrics.lcpMs} | **${results.desktop.fixed.metrics.lcpMs}** | ${delta(results.desktop.baseline.metrics.lcpMs, results.desktop.fixed.metrics.lcpMs, " ms")} |`,
  `| TBT (ms) | ${results.desktop.baseline.metrics.tbtMs} | **${results.desktop.fixed.metrics.tbtMs}** | ${delta(results.desktop.baseline.metrics.tbtMs, results.desktop.fixed.metrics.tbtMs, " ms")} |`,
  `| CLS | ${results.desktop.baseline.metrics.cls} | **${results.desktop.fixed.metrics.cls}** | ${delta(results.desktop.baseline.metrics.cls, results.desktop.fixed.metrics.cls)} |`,
  "",
  "## Mobile",
  "",
  "| Metric | Baseline | Fixed | Delta |",
  "| --- | ---: | ---: | ---: |",
  `| Performance Score | ${results.mobile.baseline.scores.performance} | **${results.mobile.fixed.scores.performance}** | ${delta(results.mobile.baseline.scores.performance, results.mobile.fixed.scores.performance)} |`,
  `| Accessibility Score | ${results.mobile.baseline.scores.accessibility} | **${results.mobile.fixed.scores.accessibility}** | ${delta(results.mobile.baseline.scores.accessibility, results.mobile.fixed.scores.accessibility)} |`,
  `| Best Practices Score | ${results.mobile.baseline.scores.bestPractices} | **${results.mobile.fixed.scores.bestPractices}** | ${delta(results.mobile.baseline.scores.bestPractices, results.mobile.fixed.scores.bestPractices)} |`,
  `| SEO Score | ${results.mobile.baseline.scores.seo} | **${results.mobile.fixed.scores.seo}** | ${delta(results.mobile.baseline.scores.seo, results.mobile.fixed.scores.seo)} |`,
  `| FCP (ms) | ${results.mobile.baseline.metrics.fcpMs} | **${results.mobile.fixed.metrics.fcpMs}** | ${delta(results.mobile.baseline.metrics.fcpMs, results.mobile.fixed.metrics.fcpMs, " ms")} |`,
  `| LCP (ms) | ${results.mobile.baseline.metrics.lcpMs} | **${results.mobile.fixed.metrics.lcpMs}** | ${delta(results.mobile.baseline.metrics.lcpMs, results.mobile.fixed.metrics.lcpMs, " ms")} |`,
  `| TBT (ms) | ${results.mobile.baseline.metrics.tbtMs} | **${results.mobile.fixed.metrics.tbtMs}** | ${delta(results.mobile.baseline.metrics.tbtMs, results.mobile.fixed.metrics.tbtMs, " ms")} |`,
  `| CLS | ${results.mobile.baseline.metrics.cls} | **${results.mobile.fixed.metrics.cls}** | ${delta(results.mobile.baseline.metrics.cls, results.mobile.fixed.metrics.cls)} |`,
  "",
];

fs.writeFileSync(path.join(day08Dir, "lighthouse-comparison.md"), lines.join("\n"), "utf8");
console.log(lines.join("\n"));
