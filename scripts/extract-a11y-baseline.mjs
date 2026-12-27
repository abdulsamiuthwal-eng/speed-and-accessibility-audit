import fs from 'node:fs/promises';
import path from 'node:path';

const INPUT_DIR = path.resolve('reports/day-01');
const OUTPUT_DIR = path.resolve('reports/day-03');
const PRESETS = ['desktop', 'mobile'];

function extractA11yCoverage(report) {
  const cat = report.categories?.accessibility ?? {};
  const audits = report.audits ?? {};
  const refs = cat.auditRefs ?? [];

  const passed = [];
  const failed = [];
  const manual = [];
  const notApplicable = [];

  for (const ref of refs) {
    const a = audits[ref.id];
    if (!a) continue;
    const entry = {
      id: ref.id,
      group: ref.group ?? 'other',
      weight: ref.weight ?? 0,
      title: a.title,
      score: a.score,
      scoreDisplayMode: a.scoreDisplayMode
    };
    if (a.scoreDisplayMode === 'manual') {
      manual.push(entry);
    } else if (a.scoreDisplayMode === 'notApplicable') {
      notApplicable.push(entry);
    } else if (typeof a.score === 'number' && a.score < 1) {
      failed.push(entry);
    } else if (a.score === 1) {
      passed.push(entry);
    }
  }

  return {
    formFactor: report.configSettings?.formFactor ?? 'unknown',
    finalUrl: report.finalDisplayedUrl ?? report.finalUrl,
    score: Math.round((cat.score ?? 0) * 100),
    counts: {
      totalRefs: refs.length,
      passed: passed.length,
      failed: failed.length,
      manual: manual.length,
      notApplicable: notApplicable.length
    },
    failed,
    manual,
    notApplicable,
    passedIds: passed.map((x) => x.id)
  };
}

function formatMarkdown(results) {
  const lines = [
    '# Day 3 — Lighthouse Automated Accessibility Coverage Gap (`nexlevr.app`)',
    '',
    'Automated Lighthouse scores (`100`) only evaluate a subset of WCAG 2.1 AA. This report extracts the **manual checks** and **not-applicable** audits from Day 1 Lighthouse `13.9.1` JSON reports so Day 3 manual/Playwright testing targets real blind spots.',
    ''
  ];

  for (const r of results) {
    lines.push(`## ${r.formFactor.toUpperCase()} — Automated Score: ${r.score}/100`);
    lines.push('');
    lines.push(`- **Passed automated audits:** ${r.counts.passed}`);
    lines.push(`- **Failed automated audits:** ${r.counts.failed}`);
    lines.push(`- **Manual checks (not automated):** ${r.counts.manual}`);
    lines.push(`- **Not applicable on homepage:** ${r.counts.notApplicable}`);
    lines.push('');
    lines.push('### Manual Checks Required Beyond Lighthouse');
    lines.push('');
    for (const item of r.manual) {
      lines.push(`- \`${item.id}\` — ${item.title}`);
    }
    lines.push('');
    if (r.failed.length) {
      lines.push('### Failed Automated Audits');
      lines.push('');
      for (const item of r.failed) {
        lines.push(`- \`${item.id}\` (weight ${item.weight}, score ${item.score}) — ${item.title}`);
      }
      lines.push('');
    }
  }

  return `${lines.join('\n')}\n`;
}

async function main() {
  await fs.mkdir(OUTPUT_DIR, { recursive: true });
  const results = [];
  for (const preset of PRESETS) {
    const raw = JSON.parse(await fs.readFile(path.join(INPUT_DIR, `lighthouse-${preset}.report.json`), 'utf8'));
    results.push(extractA11yCoverage(raw));
  }

  const jsonPath = path.join(OUTPUT_DIR, 'lighthouse-a11y-coverage.json');
  const mdPath = path.join(OUTPUT_DIR, 'lighthouse-a11y-coverage.md');
  await fs.writeFile(jsonPath, `${JSON.stringify({ generatedAt: new Date().toISOString(), sourceDir: 'reports/day-01', results }, null, 2)}\n`, 'utf8');
  await fs.writeFile(mdPath, formatMarkdown(results), 'utf8');
  console.log(`Saved ${path.relative(process.cwd(), jsonPath)}`);
  console.log(`Saved ${path.relative(process.cwd(), mdPath)}`);
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
