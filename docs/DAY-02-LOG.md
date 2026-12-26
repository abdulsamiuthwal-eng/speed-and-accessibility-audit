# Day 2 Log — Core Web Vitals Deep Dive (`nexlevr.app`)

**Date:** 2026-12-26  
**Source Reports:** `reports/day-01/lighthouse-desktop.report.json`, `reports/day-01/lighthouse-mobile.report.json` (Lighthouse `13.9.1`)

## Completed Today
1. Built `scripts/analyze-payload.mjs` to break down transfer size by resource type, top 10 largest assets, third-party share, and `image-delivery-insight` waste.
2. Built `scripts/analyze-mainthread.mjs` to extract `mainthread-work-breakdown`, `bootup-time`, and sorted `long-tasks` (>50 ms).
3. Built `scripts/analyze-js-and-critical-path.mjs` to list `unused-javascript`, `legacy-javascript-insight` polyfills, and `render-blocking-insight` CSS files.
4. Built `scripts/generate-day02-summary.mjs` and wired `npm run analyze:day2` in `package.json`.
5. Generated reproducible JSON + Markdown reports in `reports/day-02/`.

## Key Verified Root Causes
- **Hero video dominates total payload (`PERF-02`):** `hero-film-v2.mp4` is **`4,504.6 KiB`** on mobile (**83.5%** of `5,395.1 KiB`) and **`3,993.4 KiB`** on desktop (**77.2%** of `5,175.5 KiB`) with `preload="auto"`. Zero third-party requests exist on either run.
- **Main-thread blocking (`PERF-01`):** Mobile logged **`6,935 ms`** total main-thread work (`3,585 ms` Other, `1,858 ms` Script Evaluation, `964 ms` Style & Layout) and **`15` long tasks**. Top blocking task is `1,596 ms` (`Unattributable`, starts at `1,798 ms`), followed by `https://www.nexlevr.app/` (`321 ms`) and `turbopack-3ow1lydd359w6.js` (`255 ms`). Top JS bootup URLs: `37__ggdvp2c_k.js` (`1,109 ms`), `00ejc8m43vbi0.js` (`1,077 ms`, `927 ms` scripting).
- **Unused & legacy JavaScript (`PERF-03`):**
  - Desktop unused JS: **`216.4 KiB`** across 5 chunks (`37__ggdvp2c_k.js` `99.4%`, `13prng-kgmmo6.js` `99.9%`, `2750zf1vlqo7a.js` `99.4%`).
  - Mobile unused JS: **`72.1 KiB`** across 2 chunks (`3ksjoo0btt00u.js` `99.4%`, `37__ggdvp2c_k.js` `45.7%`).
  - Legacy polyfills: `00ejc8m43vbi0.js` ships **`13.8 KiB`** of ES polyfills (`Array.prototype.at`, `flat`, `flatMap`, `Object.fromEntries`, `Object.hasOwn`, `String.prototype.trimEnd`, `trimStart`).
- **Oversized images (`PERF-05`):** `hero-film-v2-poster.jpg` (`1920x1080` in `659x371` mobile slot, **`71.8 KiB` / `88.2%` wasted**), `nexlevr-mark.png` (`809x597` / `w=1920` in `94x69` slot, **`18.7 KiB` / `98.7%` wasted**), `menu-icon.png?v=2` (`168x168` in `54x54` slot, **`17.2 KiB` / `97.3%` wasted**), `nexlevr_symbol_red_transparent.png` (`640x640` in `282x282` slot, **`13.3 KiB` / `80.6%` wasted**).
- **Render-blocking CSS (`PERF-04`):** 3 stylesheets block initial render (`26kf93um3sjzi.css` `23.7 KiB`, `192j5u29p65m5.css` `1.2 KiB` with `150 ms` wasted on mobile, `0oh7mf28gphro.css` `1.4–1.6 KiB`).

## Day 3 Plan
- Run a deeper accessibility sweep beyond Lighthouse's automated homepage `100` score: keyboard tab order, visible focus rings, `prefers-reduced-motion` handling on hero video/animations, semantic landmarks, heading hierarchy, and contrast spot checks across routes.
