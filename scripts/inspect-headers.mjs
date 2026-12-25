import fs from 'node:fs/promises';
import path from 'node:path';

const ROUTES_PATH = path.resolve('config/routes.json');
const MAX_HOPS = 10;

async function inspectUrl(startUrl) {
  const hops = [];
  let currentUrl = startUrl;

  for (let i = 0; i < MAX_HOPS; i += 1) {
    const started = performance.now();
    const res = await fetch(currentUrl, {
      method: 'GET',
      redirect: 'manual',
      headers: {
        'user-agent': 'NexlevrQuest2Audit/0.1 (+https://github.com/abdulsamiuthwal-eng/speed-and-accessibility-audit)'
      }
    });
    const elapsedMs = Math.round(performance.now() - started);

    const headers = {};
    for (const [key, value] of res.headers.entries()) {
      headers[key] = value;
    }

    const bodyText = res.status >= 200 && res.status < 300 ? await res.text() : '';
    const htmlBytes = bodyText ? Buffer.byteLength(bodyText, 'utf8') : 0;

    hops.push({
      hop: i + 1,
      url: currentUrl,
      status: res.status,
      statusText: res.statusText,
      ttfbMs: elapsedMs,
      htmlBytes,
      location: headers.location ?? null,
      headers
    });

    if (res.status >= 300 && res.status < 400 && headers.location) {
      currentUrl = new URL(headers.location, currentUrl).toString();
      continue;
    }

    return {
      startUrl,
      finalUrl: currentUrl,
      redirectCount: Math.max(0, hops.length - 1),
      hops,
      securityHeaderAudit: evaluateSecurityHeaders(headers)
    };
  }

  throw new Error(`Exceeded maximum redirect hops (${MAX_HOPS}) starting from ${startUrl}`);
}

function evaluateSecurityHeaders(headers) {
  const expected = [
    'strict-transport-security',
    'x-content-type-options',
    'x-frame-options',
    'referrer-policy',
    'permissions-policy',
    'content-security-policy'
  ];

  const results = {};
  for (const name of expected) {
    results[name] = {
      present: Boolean(headers[name]),
      value: headers[name] ?? null
    };
  }
  return results;
}

async function main() {
  const routes = JSON.parse(await fs.readFile(ROUTES_PATH, 'utf8'));
  const outDir = path.resolve(routes.reportDir);
  await fs.mkdir(outDir, { recursive: true });

  const report = {
    generatedAt: new Date().toISOString(),
    entryUrl: routes.entryUrl,
    canonicalUrl: routes.canonicalUrl,
    result: await inspectUrl(routes.entryUrl)
  };

  const outPath = path.join(outDir, 'headers-and-redirects.json');
  await fs.writeFile(outPath, `${JSON.stringify(report, null, 2)}\n`, 'utf8');

  console.log(`Saved redirect and header report to ${path.relative(process.cwd(), outPath)}`);
  console.log(`Final URL: ${report.result.finalUrl} (${report.result.redirectCount} redirect(s))`);
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
