import fs from 'node:fs/promises';
import path from 'node:path';

const INPUT_DIR = path.resolve('reports/day-01');
const OUTPUT_DIR = path.resolve('reports/day-02');
const PRESETS = ['desktop', 'mobile'];

function roundMs(ms) {
  return Math.round(ms ?? 0);
}

function pct(part, total) {
  if (!total) return 0;
  return Number(((part / total) * 100).toFixed(1));
}

function extractMainThread(report) {
  const audits = report.audits ?? {};
  const workItems = audits['mainthread-work-breakdown']?.details?.items ?? [];
  const totalWorkMs = workItems.reduce((sum, item) => sum + (item.duration ?? 0), 0);

  const workBreakdown = workItems
    .map((item) => ({
      group: item.group,
      label: item.groupLabel,
      durationMs: roundMs(item.duration),
      sharePercent: pct(item.duration ?? 0, totalWorkMs)
    }))
    .sort((a, b) => b.durationMs - a.durationMs);

  const bootupItems = (audits['bootup-time']?.details?.items ?? []).map((item) => ({
    url: item.url,
    totalMs: roundMs(item.total),
    scriptingMs: roundMs(item.scripting),
    parseCompileMs: roundMs(item.scriptParseCompile)
  }));

  const longTaskItems = (audits['long-tasks']?.details?.items ?? [])
    .map((item) => ({
      url: item.url,
      startTimeMs: roundMs(item.startTime),
      durationMs: roundMs(item.duration),
      blockingContributionMs: Math.max(0, roundMs((item.duration ?? 0) - 50))
    }))
    .sort((a, b) => b.durationMs - a.durationMs);

  return {
    formFactor: report.configSettings?.formFactor ?? 'unknown',
    finalUrl: report.finalDisplayedUrl ?? report.finalUrl,
    tbtDisplay: audits['total-blocking-time']?.displayValue ?? 'N/A',
    tbtScore: Math.round((audits['total-blocking-time']?.score ?? 0) * 100),
    maxPotentialFidDisplay: audits['max-potential-fid']?.displayValue ?? 'N/A',
    totalMainThreadMs: roundMs(totalWorkMs),
    bootupDisplay: audits['bootup-time']?.displayValue ?? 'N/A',
    longTaskCount: longTaskItems.length,
    workBreakdown,
    bootupTime: bootupItems,
    longTasks: longTaskItems
  };
}

function formatMarkdown(results) {
  const lines = [
    '# Day 2 — Main-Thread, Long-Tasks & JS Bootup Analysis (`nexlevr.app`)',
    '',
    'Generated directly from real Day 1 Lighthouse `13.9.1` JSON reports (`reports/day-01/`).',
    '',
    '> **Note on `Unattributable`:** Lighthouse assigns work outside a single JS script URL (e.g. browser rendering/compositing, video decoding, GC, or cross-script tasks) to `Unattributable`. Confirming the exact subsystem requires a Chrome DevTools Performance trace.',
    ''
  ];

  for (const r of results) {
    lines.push(`## ${r.formFactor.toUpperCase()} — TBT: ${r.tbtDisplay} (score ${r.tbtScore}) · Total Main-Thread: ${r.totalMainThreadMs} ms`);
    lines.push('');
    lines.push(`- **Max Potential FID:** ${r.maxPotentialFidDisplay}`);
    lines.push(`- **JS Bootup Time:** ${r.bootupDisplay}`);
    lines.push(`- **Long Tasks (>50 ms):** ${r.longTaskCount}`);
    lines.push('');
    lines.push('### Main-Thread Work Breakdown');
    lines.push('');
    lines.push('| Category | Duration (ms) | Share (%) |');
    lines.push('| --- | ---: | ---: |');
    for (const row of r.workBreakdown) {
      lines.push(`| ${row.label} | ${row.durationMs} | ${row.sharePercent}% |`);
    }
    lines.push('');
    lines.push('### JavaScript Bootup Time by URL');
    lines.push('');
    lines.push('| URL | Total (ms) | Scripting (ms) | Parse/Compile (ms) |');
    lines.push('| --- | ---: | ---: | ---: |');
    for (const row of r.bootupTime) {
      lines.push(`| \`${row.url}\` | ${row.totalMs} | ${row.scriptingMs} | ${row.parseCompileMs} |`);
    }
    lines.push('');
    lines.push('### Long Tasks (Sorted by Duration)');
    lines.push('');
    lines.push('| # | URL | Start (ms) | Duration (ms) | Blocking >50 ms (ms) |');
    lines.push('| ---: | --- | ---: | ---: | ---: |');
    r.longTasks.forEach((task, idx) => {
      lines.push(`| ${idx + 1} | \`${task.url}\` | ${task.startTimeMs} | ${task.durationMs} | ${task.blockingContributionMs} |`);
    });
    lines.push('');
  }

  return `${lines.join('\n')}\n`;
}

async function main() {
  await fs.mkdir(OUTPUT_DIR, { recursive: true });
  const results = [];

  for (const preset of PRESETS) {
    const raw = JSON.parse(await fs.readFile(path.join(INPUT_DIR, `lighthouse-${preset}.report.json`), 'utf8'));
    results.push(extractMainThread(raw));
  }

  const jsonOut = path.join(OUTPUT_DIR, 'mainthread-analysis.json');
  const mdOut = path.join(OUTPUT_DIR, 'mainthread-analysis.md');

  await fs.writeFile(jsonOut, `${JSON.stringify({ generatedAt: new Date().toISOString(), sourceDir: 'reports/day-01', results }, null, 2)}\n`, 'utf8');
  await fs.writeFile(mdOut, formatMarkdown(results), 'utf8');

  console.log(`Saved ${path.relative(process.cwd(), jsonOut)}`);
  console.log(`Saved ${path.relative(process.cwd(), mdOut)}`);
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
