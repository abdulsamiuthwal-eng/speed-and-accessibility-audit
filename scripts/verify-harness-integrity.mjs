import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, "..");

const requiredFiles = [
  "harness/baseline/index.html",
  "harness/baseline/styles.css",
  "harness/baseline/app.js",
  "harness/fixed/index.html",
  "harness/fixed/app.js",
  "harness/fixed/proof-carousel.js",
  "patches/01-hero-video-reduced-motion.md",
  "patches/02-image-sizing-and-dimensions.md",
  "patches/03-font-subsetting-and-preloads.md",
  "patches/04-js-splitting-and-csp.md",
  "patches/05-wcag-a11y-fixes.md",
  "patches/06-caching-and-compression.md",
];

let missing = 0;
for (const rel of requiredFiles) {
  const exists = fs.existsSync(path.join(repoRoot, rel));
  if (!exists) {
    console.error(`[MISSING] ${rel}`);
    missing += 1;
  }
}

if (missing > 0) process.exit(1);
console.log(`All ${requiredFiles.length} harness & patch artifacts verified present.`);
