# Day 5 Log — Fixes Branch, Local Reproducible Harness & Drop-In Patches

**Date:** 2026-12-29  
**Branch:** `fix/speed-and-a11y-improvements`  
**Commits on Branch:** `15`

## Completed Today
1. Created the dedicated fixes branch `fix/speed-and-a11y-improvements` with `config/harness.day05.json` asset budgets covering `PERF-01`..`PERF-07`, `A11Y-02`..`A11Y-07`, and `SEC-01`.
2. Built the local reproducible fixture server (`scripts/serve-harness.mjs`) and Playwright verifier (`scripts/verify-harness.py`), wired as `npm run harness:serve` and `npm run harness:verify`.
3. Created **`harness/baseline/`** (`index.html`, `styles.css`, `app.js`) reproducing the verified Day 1–4 live defects and **`harness/fixed/index.html`** as the optimized scaffold for Days 6–7.
4. Authored 5 drop-in upstream patches under `patches/` ready for the Next.js codebase (`01-hero-video-reduced-motion.md`, `02-image-sizing-and-dimensions.md`, `03-font-subsetting-and-preloads.md`, `04-js-splitting-and-csp.md`, `05-wcag-a11y-fixes.md`).
5. Ran `python scripts/verify-harness.py` and saved the verified comparison report to `reports/day-05/harness-baseline.json` and `reports/day-05/harness-baseline.md`.

## Key Verified Harness Results (`baseline` → `fixed` scaffold)
- **Preloaded Fonts (`PERF-06`):** `8` → `2` (budget `<= 3`)
- **Images Missing `width`/`height` (`PERF-05`):** `4 / 4` → `0 / 4`
- **Lazy-Loaded Images (`PERF-05`):** `0 / 4` → `4 / 4`
- **Video `preload` / Controls / Reduced Motion (`PERF-02`, `A11Y-03`):** `auto` / `False` / `false` → `none` / `True` / `true`
- **Skip Link & Unlabeled `<nav>` (`A11Y-05`):** `False` / `1` → `True` / `0`
- **Unnamed Buttons & `role=img` SVGs (`A11Y-02`):** `1` / `1` → `0` / `0`
- **Sub-24px Targets (`A11Y-06`):** `6` → `1` *(remaining 1 is off-screen skip-link prior to focus; to be polished to `0` on Day 7)*
- **Focus Outline Width (`A11Y-07`):** `1px` → `2px`

## Day 6 Plan
- Expand `harness/fixed/` with real performance optimizations (`PERF-01`..`PERF-06`: remove main-thread busy wait, inline critical CSS, split JS, test `immutable` caching & `Content-Security-Policy-Report-Only`) and prepare Lighthouse desktop/mobile runs against the local harness.
