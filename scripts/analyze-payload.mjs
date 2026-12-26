import fs from 'node:fs/promises';
import path from 'node:path';

const INPUT_DIR = path.resolve('reports/day-01');
const OUTPUT_DIR = path.resolve('reports/day-02');
const PRESETS = ['desktop', 'mobile'];

function toKiB(bytes) {
  return Number(((bytes ?? 0) / 1024).toFixed(1));
}

function pct(part, total) {
  if (!total) return 0;
  return Number(((part / total) * 100).toFixed(1));
}

function extractPayload(report) {
  const resourceItems = report.audits['resource-summary']?.details?.items ?? [];
  const totalEntry = resourceItems.find((item) => item.resourceType === 'total');
  const totalBytes = totalEntry?.transferSize ?? 0;

  const byType = resourceItems
    .filter((item) => !['total', 'third-party'].includes(item.resourceType))
    .map((item) => ({
      resourceType: item.resourceType,
      label: item.label,
      requestCount: item.requestCount,
      transferBytes: item.transferSize,
      transferKiB: toKiB(item.transferSize),
      sharePercent: pct(item.transferSize, totalBytes)
    }))
    .sort((a, b) => b.transferBytes - a.transferBytes);

  const thirdPartyEntry = resourceItems.find((item) => item.resourceType === 'third-party');
  const thirdParty = thirdPartyEntry
    ? {
        requestCount: thirdPartyEntry.requestCount,
        transferBytes: thirdPartyEntry.transferSize,
        transferKiB: toKiB(thirdPartyEntry.transferSize),
        sharePercent: pct(thirdPartyEntry.transferSize, totalBytes)
      }
    : { requestCount: 0, transferBytes: 0, transferKiB: 0, sharePercent: 0 };

  const largestAssets = (report.audits['total-byte-weight']?.details?.items ?? []).map((item) => ({
    url: item.url,
    totalBytes: item.totalBytes,
    totalKiB: toKiB(item.totalBytes),
    sharePercent: pct(item.totalBytes, totalBytes)
  }));

  const imageOpportunities = (report.audits['image-delivery-insight']?.details?.items ?? []).map((item) => ({
    url: item.url,
    totalBytes: item.totalBytes ?? 0,
    totalKiB: toKiB(item.totalBytes),
    wastedBytes: item.wastedBytes ?? 0,
    wastedKiB: toKiB(item.wastedBytes),
    wastedPercent: pct(item.wastedBytes ?? 0, item.totalBytes ?? 0),
    reasons: (item.subItems?.items ?? []).map((sub) => sub.reason).filter(Boolean),
    selector: item.node?.selector ?? null,
    snippet: item.node?.snippet ?? null
  }));

  return {
    formFactor: report.configSettings?.formFactor ?? 'unknown',
    finalUrl: report.finalDisplayedUrl ?? report.finalUrl,
    totalRequests: totalEntry?.requestCount ?? 0,
    totalBytes,
    totalKiB: toKiB(totalBytes),
    thirdParty,
    byType,
    largestAssets,
    imageOpportunities
  };
}

function formatMarkdown(results) {
  const lines = [
    '# Day 2 — Network Payload & Asset Breakdown (`nexlevr.app`)',
    '',
    'Generated directly from real Day 1 Lighthouse `13.9.1` JSON reports (`reports/day-01/`).',
    ''
  ];

  for (const r of results) {
    lines.push(`## ${r.formFactor.toUpperCase()} — Total: ${r.totalKiB} KiB (${r.totalRequests} requests)`);
    lines.push('');
    lines.push(`- **Third-party requests:** ${r.thirdParty.requestCount} (${r.thirdParty.transferKiB} KiB, ${r.thirdParty.sharePercent}% of total)`);
    lines.push('');
    lines.push('### Transfer Size by Resource Type');
    lines.push('');
    lines.push('| Resource Type | Requests | Size (KiB) | Share (%) |');
    lines.push('| --- | ---: | ---: | ---: |');
    for (const row of r.byType) {
      lines.push(`| ${row.label} | ${row.requestCount} | ${row.transferKiB} | ${row.sharePercent}% |`);
    }
    lines.push('');
    lines.push('### Top 10 Largest Assets');
    lines.push('');
    lines.push('| URL | Size (KiB) | Share (%) |');
    lines.push('| --- | ---: | ---: |');
    for (const asset of r.largestAssets) {
      lines.push(`| \`${asset.url}\` | ${asset.totalKiB} | ${asset.sharePercent}% |`);
    }
    lines.push('');
    if (r.imageOpportunities.length) {
      lines.push('### Image Delivery Opportunities');
      lines.push('');
      for (const img of r.imageOpportunities) {
        const reasonText = img.reasons.length ? ` — ${img.reasons.join(' ')}` : '';
        lines.push(`- **\`${img.url}\`**: ${img.totalKiB} KiB total, **${img.wastedKiB} KiB wasted (${img.wastedPercent}%)**${reasonText}`);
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
    results.push(extractPayload(raw));
  }

  const jsonOut = path.join(OUTPUT_DIR, 'payload-breakdown.json');
  const mdOut = path.join(OUTPUT_DIR, 'payload-breakdown.md');

  await fs.writeFile(jsonOut, `${JSON.stringify({ generatedAt: new Date().toISOString(), sourceDir: 'reports/day-01', results }, null, 2)}\n`, 'utf8');
  await fs.writeFile(mdOut, formatMarkdown(results), 'utf8');

  console.log(`Saved ${path.relative(process.cwd(), jsonOut)}`);
  console.log(`Saved ${path.relative(process.cwd(), mdOut)}`);
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
