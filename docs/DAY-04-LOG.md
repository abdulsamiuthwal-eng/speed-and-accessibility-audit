# Day 4 Log — Multi-Route Payload, Media, Font & Bundle Audit

**Date:** 2026-12-28  
**Branch:** `audit/day-04-multi-route-payload`  
**Active Target:** `https://nexlevr.janeeshp.com` (via `nexlevr.app` `301` redirect, Cloudflare edge)  
**Routes Crawled:** `/` · `/proof` · `/blast` · `/tasks` · `/rules`

## Completed Today
1. Added `config/routes.day04.json` targeting the live migrated origin and 7 key media assets.
2. Built 5 live audit scripts (`audit-multi-route-payload.py`, `audit-media-assets.mjs`, `audit-fonts.py`, `audit-images.py`, `audit-bundle-caching.py`) plus `generate-day04-summary.mjs` and wired `npm run audit:day4` in `package.json`.
3. Captured full live Day 4 measurements across all 5 routes (`reports/day-04/`).

## Key Verified Findings
- **Hero video regression (`PERF-02`):** Active `/hero-film-v3.mp4` transferred **`4,847.8 KiB` (`4.73 MiB`)** on GET (`76.4%` of homepage's `6,344.1 KiB`), which is **`+343.2 KiB` heavier** than Day 1's `/hero-film-v2.mp4` (`4,504.6 KiB` mobile). `hero-film-v2.mp4` and `hero-film-v3-poster.jpg` return `404`; the hero still reuses `hero-film-v2-poster.jpg`.
- **Sub-route image bloat (`PERF-05`):** Across 5 routes (**`189` images**), **`140` exceed 2× rendered size**. **`/proof`** alone accounts for **`138` images** (`130` oversized, **`128` missing explicit `width`/`height`**, e.g. `blog-3.png.1080.webp` at `1080×608` rendered inside `18×256`–`20×256` eager strips). All 5 routes serve `nexlevr-mark.png.828.webp` (`809×597` for `66×48`) and `mascot.png.384.webp` (`260×480` for `~97×179`). `/rules` serves `GooglePay_QR.png.1080.webp` (`1059×1172` for `352×390`).
- **Over-preloaded non-subsetted webfonts (`PERF-06`):** Every route downloads **8 WOFF2 files (`192.9 KiB`)** across 5 families (`InterTight`, `Satoshi` ×3, `GeistMono`, `SpaceGrotesk`, `InstrumentSerif` ×2), all `rel="preload"` and `unicode-range: full` (zero subsetting); `6` loaded / `6` unloaded; `5` fallback/blank `@font-face` entries omit `font-display: swap`/`optional`.
- **JS/CSS bundles & caching (`PERF-03` / `PERF-04`):** `18` unique JS chunks (`1,477.3 KiB` decoded) and `4` CSS chunks (`155.5 KiB` decoded, including `149.3 KiB` main stylesheet). **Caching is already strong:** `0` bundles lack `max-age=31536000, immutable`. However, **4 separate chunks are identically `167.8 KiB`** (`3sa87p4ov922q.js`, `34638ev81mtox.js`, `2aucnewjz0-ly.js`, `16ayn7fza_lmo.js`) — worth inspecting for duplicated route modules.
- **`/tasks` document & requests (`PERF-07`):** `68` requests (`41` third-party reqs totaling `10.7 KiB`) and **`297.4 KiB` decoded HTML document** for `44` roles / `352` tasks.

## Note on Measurement Methodology
- Cloudflare `HEAD` responses omit `content-length`, and chunked/brotli `GET` responses without `content-length` use Playwright's decoded body length (`body-fallback`) — noted explicitly in every table so compressed vs. decoded bytes are never conflated.

## Day 5 Plan
- Create fixes branch `fix/speed-and-a11y-improvements` with a minimal reproducible Next.js/HTML benchmark harness targeting the top Day 1–4 findings (`PERF-01`..`PERF-06` and `A11Y-02`..`A11Y-07`) plus drop-in upstream patches.
