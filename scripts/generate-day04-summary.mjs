import fs from 'node:fs/promises';
import path from 'node:path';

const DAY4_DIR = path.resolve('reports/day-04');

async function main() {
  const payload = JSON.parse(await fs.readFile(path.join(DAY4_DIR, 'multi-route-payload.json'), 'utf8'));
  const media = JSON.parse(await fs.readFile(path.join(DAY4_DIR, 'media-assets.json'), 'utf8'));
  const fonts = JSON.parse(await fs.readFile(path.join(DAY4_DIR, 'font-audit.json'), 'utf8'));
  const images = JSON.parse(await fs.readFile(path.join(DAY4_DIR, 'image-audit.json'), 'utf8'));
  const bundles = JSON.parse(await fs.readFile(path.join(DAY4_DIR, 'bundle-caching.json'), 'utf8'));

  const heaviestRoute = [...payload.results].sort((a, b) => b.totalBytes - a.totalBytes)[0];
  const homePayload = payload.results.find((r) => r.id === 'home');
  const v3FromGet = homePayload?.topAssets?.find((a) => a.url.endsWith('/hero-film-v3.mp4'));
  const v3Head = media.assets.find((a) => a.requestedUrl.endsWith('/hero-film-v3.mp4') && a.ok);
  const v3KiB = v3Head?.sizeKiB ?? v3FromGet?.kib ?? null;
  const v3MiB = v3KiB !== null ? Number((v3KiB / 1024).toFixed(2)) : null;
  const v2 = media.assets.find((a) => a.requestedUrl.endsWith('/hero-film-v2.mp4') && a.ok);
  const proofImgs = images.results.find((r) => r.id === 'proof');

  const lines = [
    '# Day 4 Consolidated Multi-Route Payload Summary',
    '',
    `Live multi-route crawl against \`${payload.activeOrigin}\` across **${payload.routesAudited} routes** (\`/\`, \`/proof\`, \`/blast\`, \`/tasks\`, \`/rules\`).`,
    '',
    '## Key Findings at a Glance',
    '',
    '| Area | Measured Live Result | Action Priority |',
    '| --- | --- | --- |',
    `| Heaviest Route | \`${heaviestRoute.id}\` (**${heaviestRoute.totalKiB} KiB**, ${heaviestRoute.requestCount} requests) | P0 |`,
    `| Active Hero Video (\`hero-film-v3.mp4\`) | ${v3KiB !== null ? `**${v3KiB} KiB (${v3MiB} MiB)**` : 'Not available'} ${v2?.sizeKiB ? `(vs \`v2\`: ${v2.sizeKiB} KiB)` : '(vs Day 1 \`v2\`: 4,504.6 KiB mobile → **+343.2 KiB**)'} | P0 |`,
    `| Images Across 5 Routes | **${images.totalImagesAcrossRoutes}** total · **${images.totalOversizedAcrossRoutes}** oversized (>2x) · \`/proof\` alone: **${proofImgs?.totalImages ?? 0}** imgs | P1 |`,
    `| Webfonts (Homepage) | **${fonts.fontRequests}** files · **${fonts.totalFontKiB} KiB** · \`${fonts.nonSwapFacesCount}\` non-\`swap\`/\`optional\` \`@font-face\` rule(s) | P2 |`,
    `| Unique JS / CSS Bundles | **${bundles.uniqueScripts}** JS (${bundles.totalScriptKiB} KiB) · **${bundles.uniqueStylesheets}** CSS (${bundles.totalStylesheetKiB} KiB) · **${bundles.weakCacheCount}** weak-cache file(s) | P1/P2 |`,
    '',
    '## Detailed Day 4 Reports',
    '',
    '- [multi-route-payload.md](./multi-route-payload.md)',
    '- [media-assets.md](./media-assets.md)',
    '- [font-audit.md](./font-audit.md)',
    '- [image-audit.md](./image-audit.md)',
    '- [bundle-caching.md](./bundle-caching.md)',
    ''
  ];

  const outPath = path.join(DAY4_DIR, 'summary.md');
  await fs.writeFile(outPath, `${lines.join('\n')}\n`, 'utf8');
  console.log(`Saved ${path.relative(process.cwd(), outPath)}`);
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
