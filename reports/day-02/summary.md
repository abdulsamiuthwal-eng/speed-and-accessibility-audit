# Day 2 Consolidated CWV Deep-Dive Summary — `nexlevr.app`

All figures below are computed directly from the real Day 1 Lighthouse `13.9.1` JSON reports.

## Key Findings at a Glance

| Area | Desktop | Mobile | Primary Evidence |
| --- | ---: | ---: | --- |
| Total Payload | **5175.5 KiB** (56 req) | **5395.1 KiB** (35 req) | Largest file: `https://www.nexlevr.app/hero-film-v2.mp4` (**4504.6 KiB**, 83.5% mobile) |
| Total Blocking Time | **510 ms** (score 28) | **2,180 ms** (score 6) | 15 mobile long tasks; longest: **1596 ms** (`Unattributable`) |
| Main-Thread Work | 1784 ms | **6935 ms** | Bootup: 1.9 s mobile / 0.5 s desktop |
| Unused JavaScript | **216.4 KiB** (5 chunks) | **72.1 KiB** (2 chunks) | Top mobile waste: `https://www.nexlevr.app/_next/static/chunks/3ksjoo0btt00u.js` (99.4%) |
| Legacy Polyfills | Est savings of 14 KiB | Est savings of 14 KiB | `https://www.nexlevr.app/_next/static/chunks/00ejc8m43vbi0.js` (7 ES features) |
| Render-Blocking | 3 files | 3 files | CSS stylesheets blocking initial render |

## Actionable Fix Targets for Days 5–7

1. **Hero Video Weight (`PERF-02`):** `hero-film-v2.mp4` accounts for **83.5%** of total mobile transfer (4504.6 KiB) with `preload="auto"`. Replace/defer with adaptive streaming, tighter H.264/VP9/AV1 compression, or `preload="none"` + responsive poster.
2. **Main-Thread Contention (`PERF-01`):** Profile the top unattributable mobile long task (`1596 ms`) in Chrome DevTools Performance panel, and defer non-critical hydration/animations so TBT drops below `200 ms`.
3. **Unused & Legacy JS (`PERF-03`):** Code-split/lazy-load unused chunks (216.4 KiB desktop / 72.1 KiB mobile) and update Next.js/Browserslist target to drop 13.8 KiB of redundant polyfills.
4. **Responsive Images (`PERF-05`):** Fix oversized `hero-film-v2-poster.jpg` and navbar `nexlevr-mark.png` (`sizes` + exact target widths) to eliminate image waste.
5. **Critical CSS (`PERF-04`):** Inspect the render-blocking stylesheets (`render-blocking-insight`) and inline minimal above-the-fold styles / avoid chained blocking requests.

