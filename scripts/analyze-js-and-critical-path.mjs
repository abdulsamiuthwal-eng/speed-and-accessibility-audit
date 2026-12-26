import fs from 'node:fs/promises';
import path from 'node:path';

const INPUT_DIR = path.resolve('reports/day-01');
const OUTPUT_DIR = path.resolve('reports/day-02');
const PRESETS = ['desktop', 'mobile'];

function toKiB(bytes) {
  return Number(((bytes ?? 0) / 1024).toFixed(1));
}

function extractCriticalPath(report) {
  const audits = report.audits ?? {};

  const unusedJs = (audits['unused-javascript']?.details?.items ?? []).map((item) => ({
    url: item.url,
    totalBytes: item.totalBytes ?? 0,
    totalKiB: toKiB(item.totalBytes),
    wastedBytes: item.wastedBytes ?? 0,
    wastedKiB: toKiB(item.wastedBytes),
    wastedPercent: Number((item.wastedPercent ?? 0).toFixed(1))
  }));

  const legacyJs = (audits['legacy-javascript-insight']?.details?.items ?? []).map((item) => ({
    url: item.url,
    wastedBytes: item.wastedBytes ?? 0,
    wastedKiB: toKiB(item.wastedBytes),
    signals: (item.subItems?.items ?? []).map((sub) => sub.signal).filter(Boolean)
  }));

  const renderBlocking = (audits['render-blocking-insight']?.details?.items ?? []).map((item) => ({
    url: item.url,
    totalBytes: item.totalBytes ?? 0,
    totalKiB: toKiB(item.totalBytes),
    wastedMs: Math.round(item.wastedMs ?? 0)
  }));

  const lcpBreakdown = audits['lcp-breakdown-insight']?.details?.items ?? [];
  const lcpDiscovery = audits['lcp-discovery-insight']?.details?.items ?? [];
  const networkTree = audits['network-dependency-tree-insight']?.details?.items ?? [];

  return {
    formFactor: report.configSettings?.formFactor ?? 'unknown',
    finalUrl: report.finalDisplayedUrl ?? report.finalUrl,
    unusedJsDisplay: audits['unused-javascript']?.displayValue ?? 'None',
    unusedJsTotalWastedKiB: toKiB(unusedJs.reduce((sum, x) => sum + x.wastedBytes, 0)),
    unusedJs,
    legacyJsDisplay: audits['legacy-javascript-insight']?.displayValue ?? 'None',
    legacyJs,
    renderBlocking,
    lcpBreakdown,
    lcpDiscovery,
    networkTreeSummary: networkTree.map((item) => ({
      type: item.type,
      title: item.title ?? item.value?.type ?? 'item'
    }))
  };
}

function formatMarkdown(results) {
  const lines = [
    '# Day 2 — Unused JS, Legacy Polyfills & Render-Blocking Analysis (`nexlevr.app`)',
    '',
    'Generated directly from real Day 1 Lighthouse `13.9.1` JSON reports (`reports/day-01/`).',
    ''
  ];

  for (const r of results) {
    lines.push(`## ${r.formFactor.toUpperCase()}`);
    lines.push('');
    lines.push(`### Unused JavaScript (${r.unusedJsDisplay})`);
    lines.push('');
    if (!r.unusedJs.length) {
      lines.push('- No unused JavaScript reported.');
    } else {
      lines.push('| Script URL | Total (KiB) | Wasted (KiB) | Wasted (%) |');
      lines.push('| --- | ---: | ---: | ---: |');
      for (const item of r.unusedJs) {
        lines.push(`| \`${item.url}\` | ${item.totalKiB} | ${item.wastedKiB} | ${item.wastedPercent}% |`);
      }
    }
    lines.push('');
    lines.push(`### Legacy JavaScript Polyfills (${r.legacyJsDisplay})`);
    lines.push('');
    if (!r.legacyJs.length) {
      lines.push('- No legacy JavaScript polyfills reported.');
    } else {
      for (const item of r.legacyJs) {
        lines.push(`- **\`${item.url}\`** — ${item.wastedKiB} KiB wasted`);
        if (item.signals.length) {
          lines.push(`  - Polyfills: ${item.signals.map((s) => `\`${s}\``).join(', ')}`);
        }
      }
    }
    lines.push('');
    lines.push('### Render-Blocking Requests');
    lines.push('');
    if (!r.renderBlocking.length) {
      lines.push('- No render-blocking requests reported.');
    } else {
      lines.push('| URL | Size (KiB) | Wasted (ms) |');
      lines.push('| --- | ---: | ---: |');
      for (const item of r.renderBlocking) {
        lines.push(`| \`${item.url}\` | ${item.totalKiB} | ${item.wastedMs} |`);
      }
    }
    lines.push('');
  }

  return `${lines.join('\n')}\n`;
}

async function main() {
  await fs.mkdir(OUTPUT_DIR, { recursive: true });
  const results = [];

  for (const preset of PRESETS) {
    const raw = JSON.parse(await fs.readFile(path.join(INPUT_DIR, `lighthouse-${preset}.report.json`), 'utf8'));
    results.push(extractCriticalPath(raw));
  }

  const jsonOut = path.join(OUTPUT_DIR, 'js-and-critical-path.json');
  const mdOut = path.join(OUTPUT_DIR, 'js-and-critical-path.md');

  await fs.writeFile(jsonOut, `${JSON.stringify({ generatedAt: new Date().toISOString(), sourceDir: 'reports/day-01', results }, null, 2)}\n`, 'utf8');
  await fs.writeFile(mdOut, formatMarkdown(results), 'utf8');

  console.log(`Saved ${path.relative(process.cwd(), jsonOut)}`);
  console.log(`Saved ${path.relative(process.cwd(), mdOut)}`);
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
