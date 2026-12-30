import { spawn, spawnSync } from "node:child_process";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, "..");
const outDir = path.join(repoRoot, "reports", "day-06");
const PORT = 4176;
const BASE = `http://127.0.0.1:${PORT}`;

function healthCheck() {
  return new Promise((resolve) => {
    http
      .get(`${BASE}/health`, (res) => resolve(res.statusCode === 200))
      .on("error", () => resolve(false));
  });
}

async function waitForServer(timeoutMs = 8000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    if (await healthCheck()) return;
    await new Promise((r) => setTimeout(r, 150));
  }
  throw new Error("Harness server did not start for Lighthouse run.");
}

async function main() {
  fs.mkdirSync(outDir, { recursive: true });
  const proc = spawn(process.execPath, [path.join(repoRoot, "scripts", "serve-harness.mjs")], {
    env: { ...process.env, PORT: String(PORT) },
    stdio: "ignore",
  });

  try {
    await waitForServer();
    for (const [name, route] of [
      ["baseline", "/baseline/"],
      ["fixed", "/fixed/"],
    ]) {
      const outFile = path.join(outDir, `lighthouse-${name}.json`);
      const res = spawnSync(
        "npx",
        [
          "--yes",
          "lighthouse",
          `${BASE}${route}`,
          "--output=json",
          `--output-path=${outFile}`,
          "--only-categories=performance,accessibility,best-practices,seo",
          "--chrome-flags=--headless=new --no-sandbox",
          "--quiet",
        ],
        { shell: process.platform === "win32", stdio: "inherit" }
      );
      if (res.status !== 0) {
        console.error(`Lighthouse failed for ${name} (exit ${res.status}).`);
        process.exitCode = res.status || 1;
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
