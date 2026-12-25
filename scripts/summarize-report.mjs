import fs from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';

const ROUTES_PATH = path.resolve('config/routes.json');

const CORE_METRICS = [
  ['first-contentful-paint', 'FCP'],
  ['largest-contentful-paint', 'LCP'],
  ['total-blocking-time', 'TBT'],
  ['cumulative-layout-shift', 'CLS'],
  ['speed-index', 'Speed Index'],
  ['server-response-time', 'TTFB']
];

function scorePct(score) {
  return typeof score === 'number' ? Math.round(score * 100) : 'N/A';
}

function extractSummary(report) {
  const categories = report.categories ?? {};
  const audits = report.audits ?? {};

  const scores = {
    performance: scorePct(categories.performance?.score),
    accessibility: scorePct(categories.accessibility?.score),
    bestPractices: scorePct(categories['best-practices']?.score),
    seo: scorePct(categories.seo?.score)
  };

  const metrics = CORE_METRICS.map(([id, label]) => ({
    id,
    label,
    displayValue: audits[id]?.displayValue ?? 'N/A',
    score: scorePct(audits[id]?.score)
  }));

  const a11yFailed = (categories.accessibility?.auditRefs ?? [])
    .map((ref) => ({ id: ref.id, weight: ref.weight, audit: audits[ref.id] }))
    .filter(({ weight, audit }) => weight > 0 && audit && typeof audit.score === 'number' && audit.score < 1)
    .map(({ id, weight, audit }) => ({
      id,
      weight,
      title: audit.title,
      score: scorePct(audit.score),
      displayValue: audit.displayValue ?? ''
    }))
    .sort((a, b) => b.weight - a.weight || a.score - b.score);

  const perfIssues = (categories.performance?.auditRefs ?? [])
    .map((ref) => ({ id: ref.id, group: ref.group, audit: audits[ref.id] }))
    .filter(({ audit }) => audit && typeof audit.score === 'number' && audit.score < 0.9)
    .filter(({ audit }) => !['notApplicable', 'informative', 'manual'].includes(audit.scoreDisplayMode))
    .map(({ id, audit }) => ({
      id,
      title: audit.title,
      score: scorePct(audit.score),
      displayValue: audit.displayValue ?? '',
      savingsMs: Math.round(audit.details?.overallSavingsMs ?? audit.metricSavings?.LCP ?? audit.metricSavings?.TBT ?? 0),
      savingsBytes: Math.round(audit.details?.overallSavingsBytes ?? 0)
    }))
    .filter((item) => !CORE_METRICS.some(([metricId]) => metricId === item.id))
    .sort((a, b) => a.score - b.score || b.savingsMs - a.savingsMs || b.savingsBytes - a.savingsBytes)
    .slice(0, 12);

  return {
    requestedUrl: report.requestedUrl,
    finalUrl: report.finalDisplayedUrl ?? report.finalUrl,
    fetchTime: report.fetchTime,
    lighthouseVersion: report.lighthouseVersion,
    formFactor: report.configSettings?.formFactor ?? 'unknown',
    scores,
    metrics,
    a11yFailed,
    perfIssues
  };
}

function formatIssueList(items, emptyText) {
  if (!items.length) return `- ${emptyText}\n`;
  return items
    .map((item) => {
      const details = [item.displayValue, item.savingsMs ? `~${item.savingsMs} ms savings` : '', item.savingsBytes ? `~${Math.round(item.savingsBytes / 1024)} KiB savings` : '']
        .filter(Boolean)
        .join(' · ');
      return `- **${item.title}** (\`${item.id}\`, score: ${item.score})${details ? ` — ${details}` : ''}`;
    })
    .join('\n') + '\n';
}

async function main() {
  const routes = JSON.parse(await fs.readFile(ROUTES_PATH, 'utf8'));
  const outDir = path.resolve(routes.reportDir);
  const presets = ['desktop', 'mobile'];
  const summaries = [];

  for (const preset of presets) {
    const filePath = path.join(outDir, `lighthouse-${preset}.report.json`);
    if (!existsSync(filePath)) {
      console.warn(`Skipping missing report: ${filePath}`);
      continue;
    }
    const raw = JSON.parse(await fs.readFile(filePath, 'utf8'));
    summaries.push(extractSummary(raw));
  }

  if (!summaries.length) {
    throw new Error(`No Lighthouse JSON reports found in ${outDir}`);
  }

  const lines = [
    '# Day 1 Lighthouse Baseline Summary — `nexlevr.app`',
    '',
    `- **Canonical URL:** \`${summaries[0].finalUrl}\``,
    `- **Lighthouse Version:** \`${summaries[0].lighthouseVersion}\``,
    `- **Captured:** ${summaries[0].fetchTime}`,
    '',
    '## Category Scores',
    '',
    '| Preset | Performance | Accessibility | Best Practices | SEO |',
    '| --- | ---: | ---: | ---: | ---: |',
    ...summaries.map(
      (s) => `| ${s.formFactor} | **${s.scores.performance}** | **${s.scores.accessibility}** | **${s.scores.bestPractices}** | **${s.scores.seo}** |`
    ),
    '',
    '## Core Web Vitals & Key Timings',
    '',
    '| Metric | ' + summaries.map((s) => `${s.formFactor} value`).join(' | ') + ' |',
    '| --- | ' + summaries.map(() => '---:').join(' | ') + ' |',
    ...CORE_METRICS.map(([id, label]) => {
      const cells = summaries.map((s) => {
        const m = s.metrics.find((entry) => entry.id === id);
        return m ? `${m.displayValue} (${m.score})` : 'N/A';
      });
      return `| ${label} | ${cells.join(' | ')} |`;
    }),
    ''
  ];

  for (const s of summaries) {
    lines.push(`## ${s.formFactor.toUpperCase()} — Failed Accessibility Audits`);
    lines.push('');
    lines.push(formatIssueList(s.a11yFailed, 'No weighted accessibility audits failed on this run.'));
    lines.push(`## ${s.formFactor.toUpperCase()} — Top Performance Opportunities & Diagnostics`);
    lines.push('');
    lines.push(formatIssueList(s.perfIssues, 'No significant performance issues reported below score 90.'));
  }

  const outPath = path.join(outDir, 'summary.md');
  await fs.writeFile(outPath, `${lines.join('\n')}\n`, 'utf8');
  console.log(`Saved summary to ${path.relative(process.cwd(), outPath)}`);
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
