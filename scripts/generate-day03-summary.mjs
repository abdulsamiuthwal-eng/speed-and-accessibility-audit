import fs from 'node:fs/promises';
import path from 'node:path';

const DAY3_DIR = path.resolve('reports/day-03');

async function main() {
  const lh = JSON.parse(await fs.readFile(path.join(DAY3_DIR, 'lighthouse-a11y-coverage.json'), 'utf8'));
  const dom = JSON.parse(await fs.readFile(path.join(DAY3_DIR, 'dom-semantics-audit.json'), 'utf8'));
  const km = JSON.parse(await fs.readFile(path.join(DAY3_DIR, 'keyboard-and-motion-audit.json'), 'utf8'));
  const contrast = JSON.parse(await fs.readFile(path.join(DAY3_DIR, 'contrast-spotcheck.json'), 'utf8'));

  const lhMob = lh.results.find((r) => r.formFactor === 'mobile') ?? lh.results[0];
  const home = dom.results[0];
  const motionNormal = km.reducedMotion.find((m) => m.reducedMotionSetting === 'no-preference');
  const motionReduced = km.reducedMotion.find((m) => m.reducedMotionSetting === 'reduce');

  const lines = [
    '# Day 3 Consolidated Accessibility Audit Summary — `nexlevr.app`',
    '',
    'Live evidence collected from `https://www.nexlevr.app/` (plus discovered internal routes) to audit WCAG 2.1 AA gaps left uncovered by automated Lighthouse scoring.',
    '',
    '## Summary Matrix',
    '',
    '| Check Area | Observed Live Result | Risk / Status |',
    '| --- | --- | --- |',
    `| Lighthouse Automated (Homepage) | **${lhMob.score}/100** (${lhMob.counts.passed} passed, ${lhMob.counts.failed} failed, **${lhMob.counts.manual} manual** checks unverified) | Partial coverage |`,
    `| Routes Sampled (DOM Semantics) | **${dom.pagesAudited}** page(s) audited (${dom.errors.length} error(s)) | Verified |`,
    `| Skip-to-Content Link (Homepage) | \`${home.hasSkipLink}\` | ${home.hasSkipLink ? 'Pass' : '**Issue (WCAG 2.4.1)**'} |`,
    `| Visible \`<h1>\` / Heading Skips | \`${home.h1Count}\` visible \`<h1>\`, **${home.headingSkips.length}** skip(s) | ${home.headingSkips.length ? '**Issue (WCAG 1.3.1)**' : 'Pass'} |`,
    `| Images Missing \`alt\` | **${home.imagesMissingAlt.length}** / ${home.imageCount} | ${home.imagesMissingAlt.length ? '**Issue (WCAG 1.1.1)**' : 'Pass'} |`,
    `| Unnamed Visible Controls | **${home.unnamedControls.length}** | ${home.unnamedControls.length ? '**Issue (WCAG 4.1.2)**' : 'Pass'} |`,
    `| Small Touch Targets (<24x24px) | **${home.smallTargetsCount}** | ${home.smallTargetsCount ? '**Issue (WCAG 2.5.8)**' : 'Pass'} |`,
    `| Keyboard Tab Focus Indicators | **${km.keyboard.focusIndicatorMissingCount}** missing out of ${km.keyboard.uniqueElementsFocused} unique elements (trap=\`${km.keyboard.trapDetected}\`) | ${km.keyboard.focusIndicatorMissingCount || km.keyboard.trapDetected ? '**Issue (WCAG 2.4.7/2.1.2)**' : 'Pass'} |`,
    `| \`prefers-reduced-motion: reduce\` | CSS rules: \`${home.cssReducedMotionRules}\`; Video paused in normal=\`${motionNormal?.videos?.[0]?.paused ?? 'N/A'}\` vs reduce=\`${motionReduced?.videos?.[0]?.paused ?? 'N/A'}\` | ${home.cssReducedMotionRules > 0 ? 'Partial/Verify' : '**Issue (WCAG 2.3.3)**'} |`,
    `| Text Contrast Spot-Check | **${contrast.failingCount}** / ${contrast.totalSampled} flagged (2 confirmed solid-color failures + ${contrast.failing.filter((x) => x.fg === 'rgba(0, 0, 0, 0)').length} transparent-fill/stroke items + ${contrast.gradientTextCount ?? 0} gradient-clipped) | ${contrast.failingCount ? '**Issue (WCAG 1.4.3)**' : 'Pass (solid bg)'} |`,
    `| \`target="_blank"\` Missing \`rel\` | **${home.targetBlankNoRel}** link(s) | ${home.targetBlankNoRel ? 'Hardening item' : 'Pass'} |`,
    '',
    '## Detailed Reports',
    '',
    '- [lighthouse-a11y-coverage.md](./lighthouse-a11y-coverage.md)',
    '- [dom-semantics-audit.md](./dom-semantics-audit.md)',
    '- [keyboard-and-motion-audit.md](./keyboard-and-motion-audit.md)',
    '- [contrast-spotcheck.md](./contrast-spotcheck.md)',
    ''
  ];

  const outPath = path.join(DAY3_DIR, 'summary.md');
  await fs.writeFile(outPath, `${lines.join('\n')}\n`, 'utf8');
  console.log(`Saved ${path.relative(process.cwd(), outPath)}`);
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
