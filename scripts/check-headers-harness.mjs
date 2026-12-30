import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, "..");
const outJson = path.join(repoRoot, "reports", "day-06", "headers-and-compression.json");
const outMd = path.join(repoRoot, "reports", "day-06", "headers-and-compression.md");

const PORT = 4174;
const BASE = `http://127.0.0.1:${PORT}`;

function fetchUrl(urlPath, headers = {}) {
  return new Promise((resolve, reject) => {
    const req = http.get(`${BASE}${urlPath}`, { headers }, (res) => {
      const chunks = [];
      res.on("data", (c) => chunks.push(c));
      res.on("end", () => {
        const buf = Buffer.concat(chunks);
        resolve({
          path: urlPath,
          status: res.statusCode,
          transferBytes: buf.length,
          contentEncoding: res.headers["content-encoding"] || "none",
          vary: res.headers["vary"] || "none",
          cacheControl: res.headers["cache-control"] || "none",
          cspReportOnly: Boolean(res.headers["content-security-policy-report-only"]),
          xContentTypeOptions: res.headers["x-content-type-options"] || "none",
        });
      });
    });
    req.on("error", reject);
  });
}

async function waitForServer(timeoutMs = 8000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const r = await fetchUrl("/health");
      if (r.status === 200) return;
    } catch {
      await new Promise((r) => setTimeout(r, 150));
    }
  }
  throw new Error("Harness server failed to start for header check.");
}

async function main() {
  const proc = spawn(process.execPath, [path.join(repoRoot, "scripts", "serve-harness.mjs")], {
    env: { ...process.env, PORT: String(PORT) },
    stdio: "ignore",
  });

  try {
    await waitForServer();
    const checks = [
      await fetchUrl("/baseline/", { "accept-encoding": "gzip" }),
      await fetchUrl("/fixed/", { "accept-encoding": "gzip" }),
      await fetchUrl("/fixed/", { "accept-encoding": "identity" }),
      await fetchUrl("/fixed/app.js", { "accept-encoding": "gzip" }),
      await fetchUrl("/assets/proof-1-sm.svg"),
      await fetchUrl("/assets/font-1.woff2"),
    ];

    const report = {
      generatedAt: new Date().toISOString(),
      port: PORT,
      checks,
    };

    fs.mkdirSync(path.dirname(outJson), { recursive: true });
    fs.writeFileSync(outJson, JSON.stringify(report, null, 2) + "\n", "utf8");

    const lines = [
      "# Day 6 Headers, Caching & Compression Verification",
      "",
      `- **Generated:** \`${report.generatedAt}\``,
      "- **Target:** Local harness (`scripts/serve-harness.mjs`)",
      "",
      "| Path | Status | Transfer Bytes | Encoding | Vary | Cache-Control | CSP-RO | nosniff |",
      "| --- | ---: | ---: | --- | --- | --- | --- | --- |",
      ...checks.map(
        (c) =>
          `| \`${c.path}\` | ${c.status} | ${c.transferBytes} | \`${c.contentEncoding}\` | \`${c.vary}\` | \`${c.cacheControl}\` | \`${c.cspReportOnly}\` | \`${c.xContentTypeOptions}\` |`
      ),
      "",
    ];
    fs.writeFileSync(outMd, lines.join("\n"), "utf8");
    console.log(lines.join("\n"));
  } finally {
    proc.kill();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
