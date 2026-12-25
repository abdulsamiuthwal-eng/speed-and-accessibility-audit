import fs from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const DEFAULT_CHROME_CANDIDATES = [
  process.env.CHROME_PATH,
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium'
].filter(Boolean);

function parseArgs(argv) {
  const presetArg = argv.find((arg) => arg.startsWith('--preset='));
  const preset = presetArg ? presetArg.split('=')[1] : 'desktop';
  if (preset !== 'desktop' && preset !== 'mobile') {
    throw new Error(`Invalid preset "${preset}". Use --preset=desktop or --preset=mobile.`);
  }
  return { preset };
}

function resolveChromePath() {
  for (const candidate of DEFAULT_CHROME_CANDIDATES) {
    if (existsSync(candidate)) {
      return candidate;
    }
  }
  return null;
}

async function main() {
  const { preset } = parseArgs(process.argv.slice(2));
  const routes = JSON.parse(await fs.readFile(path.resolve('config/routes.json'), 'utf8'));
  const outDir = path.resolve(routes.reportDir);
  await fs.mkdir(outDir, { recursive: true });

  const configPath = path.resolve(`config/lighthouse.${preset}.json`);
  const outputPath = path.join(outDir, `lighthouse-${preset}.report.json`);
  const targetUrl = routes.canonicalUrl;

  const chromePath = resolveChromePath();
  const env = { ...process.env };
  if (chromePath) {
    env.CHROME_PATH = chromePath;
  }

  const args = [
    '--yes',
    'lighthouse',
    targetUrl,
    `--config-path=${configPath}`,
    '--output=json',
    `--output-path=${outputPath}`,
    '--chrome-flags=--headless=new --no-sandbox --disable-dev-shm-usage',
    '--quiet'
  ];

  console.log(`Running Lighthouse (${preset}) on ${targetUrl}...`);
  if (chromePath) {
    console.log(`Using browser: ${chromePath}`);
  }

  const command = process.platform === 'win32' ? process.env.ComSpec || 'cmd.exe' : 'npx';
  const spawnArgs = process.platform === 'win32' ? ['/d', '/s', '/c', 'npx', ...args] : args;

  const result = spawnSync(command, spawnArgs, {
    stdio: 'inherit',
    env
  });

  if (result.status !== 0) {
    throw new Error(`Lighthouse (${preset}) exited with code ${result.status}`);
  }

  console.log(`Saved Lighthouse ${preset} report to ${path.relative(process.cwd(), outputPath)}`);
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
