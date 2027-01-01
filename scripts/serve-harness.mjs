import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, "..");
const config = JSON.parse(
  fs.readFileSync(path.join(repoRoot, "config", "harness.day05.json"), "utf8")
);

const host = process.env.HOST || config.server.host;
const port = Number(process.env.PORT || config.server.port);

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".woff2": "font/woff2",
  ".mp4": "video/mp4",
};

const SVG_PLACEHOLDER = `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="608" viewBox="0 0 1080 608"><rect width="1080" height="608" fill="#cbd5e1"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="#334155" font-size="36" font-family="sans-serif">Proof Fixture</text></svg>`;
const SVG_PLACEHOLDER_SM = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="160" viewBox="0 0 24 160"><rect width="24" height="160" fill="#cbd5e1"/></svg>`;

const server = http.createServer((req, res) => {
  const urlPath = (req.url || "/").split("?")[0];

  if (urlPath === "/health") {
    res.writeHead(200, { "content-type": "application/json" });
    res.end(JSON.stringify({ ok: true, mode: "day-05-harness" }));
    return;
  }

  // Synthetic assets for deterministic offline verification.
  if (urlPath.startsWith("/assets/proof-") && urlPath.endsWith("-sm.svg")) {
    res.writeHead(200, {
      "content-type": "image/svg+xml",
      "cache-control": "public, max-age=31536000, immutable",
    });
    res.end(SVG_PLACEHOLDER_SM);
    return;
  }
  if (urlPath.startsWith("/assets/proof-") && urlPath.endsWith(".svg")) {
    res.writeHead(200, {
      "content-type": "image/svg+xml",
      "cache-control": "public, max-age=31536000, immutable",
    });
    res.end(SVG_PLACEHOLDER);
    return;
  }
  if (urlPath.startsWith("/assets/font-") && urlPath.endsWith(".woff2")) {
    res.writeHead(204, {
      "content-type": "font/woff2",
      "cache-control": "public, max-age=31536000, immutable",
    });
    res.end();
    return;
  }
  if (urlPath === "/assets/hero-film-v3.mp4") {
    res.writeHead(204, { "content-type": "video/mp4" });
    res.end();
    return;
  }

  const normalized = urlPath.endsWith("/") ? `${urlPath}index.html` : urlPath;
  const filePath = path.resolve(repoRoot, "harness", `.${normalized}`);
  if (!filePath.startsWith(path.join(repoRoot, "harness"))) {
    res.writeHead(403);
    res.end("Forbidden");
    return;
  }

  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    res.writeHead(404);
    res.end("Not Found");
    return;
  }

  const ext = path.extname(filePath);
  const headers = {
    "content-type": MIME[ext] || "application/octet-stream",
    "x-content-type-options": "nosniff",
  };
  if (urlPath.startsWith("/fixed/")) {
    headers["content-security-policy-report-only"] =
      "default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; script-src 'self' 'unsafe-inline'";
    if (ext === ".js") {
      headers["cache-control"] = "public, max-age=31536000, immutable";
    }
  }
  const body = fs.readFileSync(filePath);
  const acceptEncoding = req.headers["accept-encoding"] || "";
  if (urlPath.startsWith("/fixed/") && acceptEncoding.includes("gzip") && /\.(html|css|js|svg)$/.test(normalized)) {
    headers["content-encoding"] = "gzip";
    headers["vary"] = "Accept-Encoding";
    const compressed = zlib.gzipSync(body);
    res.writeHead(200, headers);
    res.end(compressed);
    return;
  }
  res.writeHead(200, headers);
  res.end(body);
});

server.listen(port, host, () => {
  console.log(`Harness server listening at http://${host}:${port}/baseline/ and /fixed/`);
});
