import fs from 'node:fs/promises';
import path from 'node:path';

const DAY2_DIR = path.resolve('reports/day-02');

async function main() {
  const payload = JSON.parse(await fs.readFile(path.join(DAY2_DIR, 'payload-breakdown.json'), 'utf8'));
  const mainthread = JSON.parse(await fs.readFile(path.join(DAY2_DIR, 'mainthread-analysis.json'), 'utf8'));
  const jsCrit = JSON.parse(await fs.readFile(path.join(DAY2_DIR, 'js-and-critical-path.json'), 'utf8'));

  const pMob = payload.results.find((r) => r.formFactor === 'mobile');
  const pDesk = payload.results.find((r) => r.formFactor === 'desktop');
  const mMob = mainthread.results.find((r) => r.formFactor === 'mobile');
  const mDesk = mainthread.results.find((r) => r.formFactor === 'desktop');
  const jMob = jsCrit.results.find((r) => r.formFactor === 'mobile');
  const jDesk = jsCrit.results.find((r) => r.formFactor === 'desktop');

  const topMediaMob = pMob.largestAssets[0];
  const topUnusedMob = jMob.unusedJs[0];
  const legacyMob = jMob.legacyJs[0];
  const topLongTaskMob = mMob.longTasks[0];

  const lines = [
    '# Day 2 Consolidated CWV Deep-Dive Summary — `nexlevr.app`',
    '',
    'All figures below are computed directly from the real Day 1 Lighthouse `13.9.1` JSON reports.',
    '',
    '## Key Findings at a Glance',
    '',
    '| Area | Desktop | Mobile | Primary Evidence |',
    '| --- | ---: | ---: | --- |',
    `| Total Payload | **${pDesk.totalKiB} KiB** (${pDesk.totalRequests} req) | **${pMob.totalKiB} KiB** (${pMob.totalRequests} req) | Largest file: \`${topMediaMob.url}\` (**${topMediaMob.totalKiB} KiB**, ${topMediaMob.sharePercent}% mobile) |`,
    `| Total Blocking Time | **${mDesk.tbtDisplay}** (score ${mDesk.tbtScore}) | **${mMob.tbtDisplay}** (score ${mMob.tbtScore}) | ${mMob.longTaskCount} mobile long tasks; longest: **${topLongTaskMob.durationMs} ms** (\`${topLongTaskMob.url}\`) |`,
    `| Main-Thread Work | ${mDesk.totalMainThreadMs} ms | **${mMob.totalMainThreadMs} ms** | Bootup: ${mMob.bootupDisplay} mobile / ${mDesk.bootupDisplay} desktop |`,
    `| Unused JavaScript | **${jDesk.unusedJsTotalWastedKiB} KiB** (${jDesk.unusedJs.length} chunks) | **${jMob.unusedJsTotalWastedKiB} KiB** (${jMob.unusedJs.length} chunks) | Top mobile waste: \`${topUnusedMob ? topUnusedMob.url : 'N/A'}\` (${topUnusedMob ? `${topUnusedMob.wastedPercent}%` : 'N/A'}) |`,
    `| Legacy Polyfills | ${jDesk.legacyJsDisplay} | ${jMob.legacyJsDisplay} | \`${legacyMob ? legacyMob.url : 'N/A'}\` (${legacyMob ? legacyMob.signals.length : 0} ES features) |`,
    `| Render-Blocking | ${jDesk.renderBlocking.length} files | ${jMob.renderBlocking.length} files | CSS stylesheets blocking initial render |`,
    '',
    '## Actionable Fix Targets for Days 5–7',
    '',
    `1. **Hero Video Weight (\`PERF-02\`):** \`hero-film-v2.mp4\` accounts for **${topMediaMob.sharePercent}%** of total mobile transfer (${topMediaMob.totalKiB} KiB) with \`preload="auto"\`. Replace/defer with adaptive streaming, tighter H.264/VP9/AV1 compression, or \`preload="none"\` + responsive poster.`,
    '2. **Main-Thread Contention (\`PERF-01\`):** Profile the top unattributable mobile long task (`' + topLongTaskMob.durationMs + ' ms`) in Chrome DevTools Performance panel, and defer non-critical hydration/animations so TBT drops below `200 ms`.',
    `3. **Unused & Legacy JS (\`PERF-03\`):** Code-split/lazy-load unused chunks (${jDesk.unusedJsTotalWastedKiB} KiB desktop / ${jMob.unusedJsTotalWastedKiB} KiB mobile) and update Next.js/Browserslist target to drop ${legacyMob ? legacyMob.wastedKiB : 0} KiB of redundant polyfills.`,
    '4. **Responsive Images (\`PERF-05\`):** Fix oversized `hero-film-v2-poster.jpg` and navbar `nexlevr-mark.png` (`sizes` + exact target widths) to eliminate image waste.',
    '5. **Critical CSS (\`PERF-04\`):** Inspect the render-blocking stylesheets (`render-blocking-insight`) and inline minimal above-the-fold styles / avoid chained blocking requests.',
    ''
  ];

  const outPath = path.join(DAY2_DIR, 'summary.md');
  await fs.writeFile(outPath, `${lines.join('\n')}\n`, 'utf8');
  console.log(`Saved ${path.relative(process.cwd(), outPath)}`);
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
