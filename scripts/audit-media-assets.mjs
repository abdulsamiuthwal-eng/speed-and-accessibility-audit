import fs from 'node:fs/promises';
import path from 'node:path';

const CONFIG_PATH = path.resolve('config/routes.day04.json');

function toKiB(bytes) {
  return bytes === null || Number.isNaN(bytes) ? null : Number((bytes / 1024).toFixed(1));
}

function toMiB(bytes) {
  return bytes === null || Number.isNaN(bytes) ? null : Number((bytes / (1024 * 1024)).toFixed(2));
}

async function probeAsset(url) {
  const started = performance.now();
  const res = await fetch(url, {
    method: 'HEAD',
    redirect: 'follow',
    headers: {
      'user-agent': 'NexlevrQuest2Audit/0.4 (+https://github.com/abdulsamiuthwal-eng/speed-and-accessibility-audit)'
    }
  });
  const elapsedMs = Math.round(performance.now() - started);
  const cl = res.headers.get('content-length');
  const sizeBytes = cl && /^\d+$/.test(cl) ? Number(cl) : null;

  return {
    requestedUrl: url,
    finalUrl: res.url,
    status: res.status,
    ok: res.ok,
    ttfbMs: elapsedMs,
    contentType: res.headers.get('content-type') ?? '',
    contentLengthBytes: sizeBytes,
    sizeKiB: toKiB(sizeBytes),
    sizeMiB: toMiB(sizeBytes),
    contentEncoding: res.headers.get('content-encoding') ?? 'none',
    acceptRanges: res.headers.get('accept-ranges') ?? 'none',
    cacheControl: res.headers.get('cache-control') ?? '',
    etag: res.headers.get('etag') ?? ''
  };
}

function formatMarkdown(assets) {
  const lines = [
    '# Day 4 — Hero Media & Key Asset Byte Comparison',
    '',
    'Live `HEAD` measurements against active origin `https://nexlevr.janeeshp.com/` compared with Day 1 Lighthouse baseline (`hero-film-v2.mp4`: `4,504.6 KiB` mobile / `3,993.4 KiB` desktop).',
    '',
    '| Asset URL | Status | Size (KiB) | Size (MiB) | Content-Type | Cache-Control | Accept-Ranges |',
    '| --- | ---: | ---: | ---: | --- | --- | --- |'
  ];

  for (const a of assets) {
    const kib = a.sizeKiB !== null ? `**${a.sizeKiB}**` : 'n/a';
    const mib = a.sizeMiB !== null ? `${a.sizeMiB}` : 'n/a';
    lines.push(
      `| \`${a.requestedUrl}\` | ${a.status} | ${kib} | ${mib} | \`${a.contentType}\` | \`${a.cacheControl || 'missing'}\` | \`${a.acceptRanges}\` |`
    );
  }

  lines.push('');
  const v3 = assets.find((a) => a.requestedUrl.endsWith('/hero-film-v3.mp4') && a.ok);
  const v2 = assets.find((a) => a.requestedUrl.endsWith('/hero-film-v2.mp4') && a.ok);
  if (v3 && v3.sizeKiB !== null) {
    lines.push('## Hero Video Budget Note');
    lines.push('');
    lines.push(`- Active \`hero-film-v3.mp4\` full file size: **${v3.sizeKiB} KiB (${v3.sizeMiB} MiB)**.`);
    if (v2 && v2.sizeKiB !== null) {
      const delta = Number((v3.sizeKiB - v2.sizeKiB).toFixed(1));
      const sign = delta > 0 ? '+' : '';
      lines.push(`- Compared to \`hero-film-v2.mp4\` (${v2.sizeKiB} KiB): **${sign}${delta} KiB**.`);
    } else {
      lines.push('- Day 1 baseline `hero-film-v2.mp4` is no longer served at this URL (or returned non-200).');
    }
    lines.push('');
  }

  return `${lines.join('\n')}\n`;
}

async function main() {
  const cfg = JSON.parse(await fs.readFile(CONFIG_PATH, 'utf8'));
  const outDir = path.resolve(cfg.reportDir);
  await fs.mkdir(outDir, { recursive: true });

  const assets = [];
  for (const url of cfg.mediaAssets) {
    try {
      assets.push(await probeAsset(url));
    } catch (err) {
      assets.push({ requestedUrl: url, status: 0, ok: false, error: String(err) });
    }
  }

  const jsonPath = path.join(outDir, 'media-assets.json');
  const mdPath = path.join(outDir, 'media-assets.md');
  await fs.writeFile(jsonPath, `${JSON.stringify({ generatedAt: new Date().toISOString(), assets }, null, 2)}\n`, 'utf8');
  await fs.writeFile(mdPath, formatMarkdown(assets), 'utf8');
  console.log(`Saved ${path.relative(process.cwd(), jsonPath)} (${assets.length} asset(s))`);
  console.log(`Saved ${path.relative(process.cwd(), mdPath)}`);
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
