import { spawn, spawnSync } from "node:child_process";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, "..");
const cfg = JSON.parse(
  fs.readFileSync(path.join(repoRoot, "config", "day08.verification.json"), "utf8")
);
const outDir = path.join(repoRoot, "reports", "day-08");
const PORT = cfg.server.port;
const BASE = `http://${cfg.server.host}:${PORT}`;

const CHROME_CANDIDATES = [
  process.env.CHROME_PATH,
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
].filter(Boolean);

function resolveChromePath() {
  return CHROME_CANDIDATES.find((c) => fs.existsSync(c)) || null;
}

function healthCheck() {
  return new Promise((resolve) => {
    http
      .get(`${BASE}/health`, (res) => resolve(res.statusCode === 200))
      .on("error", () => resolve(false));
  });
}

async function waitForServer(timeoutMs = 10000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    if (await healthCheck()) return;
    await new Promise((r) => setTimeout(r, 150));
  }
  throw new Error("Harness server failed to start for Day 8 Lighthouse run.");
}

async function main() {
  fs.mkdirSync(outDir, { recursive: true });
  const proc = spawn(process.execPath, [path.join(repoRoot, "scripts", "serve-harness.mjs")], {
    env: { ...process.env, PORT: String(PORT) },
    stdio: "ignore",
  });

  const chromePath = resolveChromePath();
  const env = { ...process.env };
  if (chromePath) env.CHROME_PATH = chromePath;

  try {
    await waitForServer();
    for (const preset of cfg.presets) {
      const lhConfigPath = path.join(repoRoot, "config", `lighthouse.${preset}.json`);
      for (const [label, route] of Object.entries(cfg.routes)) {
        const outFile = path.join(outDir, `lighthouse-${label}-${preset}.report.json`);
        const args = [
          "--yes",
          "lighthouse",
          `${BASE}${route}`,
          `--config-path=${lhConfigPath}`,
          "--output=json",
          `--output-path=${outFile}`,
          "--chrome-flags=--headless=new --no-sandbox --disable-dev-shm-usage",
          "--quiet",
        ];
        console.log(`Running Lighthouse (${preset}) on ${label} (${BASE}${route})...`);
        const cmd = process.platform === "win32" ? process.env.ComSpec || "cmd.exe" : "npx";
        const spawnArgs = process.platform === "win32" ? ["/d", "/s", "/c", "npx", ...args] : args;
        const res = spawnSync(cmd, spawnArgs, { env, stdio: "inherit" });
        if (res.status !== 0) {
          throw new Error(`Lighthouse failed for ${label} (${preset}) with exit ${res.status}`);
        }
      }
    }
  } finally {
    proc.kill();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
