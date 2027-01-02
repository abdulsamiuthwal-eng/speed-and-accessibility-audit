# Before & After Score Tracker — `nexlevr.app`

> **Status:** Day 1 **Before** baseline captured from live `https://www.nexlevr.app/` using Lighthouse `13.9.1`. Day 8 **Local Harness Verification** (`harness/baseline/` vs `harness/fixed/`) completed using Lighthouse `13.9.1`. Live production **After** scores require upstream deployment of `patches/01..06`.

## Category Scores (0–100)

| Preset | Category | Before (Day 1 Live) | After (Pending Fixes) | Delta |
| --- | --- | ---: | ---: | ---: |
| Desktop | Performance | **74** | TBD | TBD |
| Desktop | Accessibility | **100** | TBD | TBD |
| Desktop | Best Practices | **100** | TBD | TBD |
| Desktop | SEO | **100** | TBD | TBD |
| Mobile | Performance | **68** | TBD | TBD |
| Mobile | Accessibility | **100** | TBD | TBD |
| Mobile | Best Practices | **100** | TBD | TBD |
| Mobile | SEO | **100** | TBD | TBD |

## Core Web Vitals & Diagnostics

| Preset | Metric | Before (Day 1 Live) | After (Pending Fixes) | Target |
| --- | --- | ---: | ---: | --- |
| Desktop | FCP | 0.3 s | TBD | <= 1.8 s |
| Desktop | LCP | 0.7 s | TBD | <= 2.5 s |
| Desktop | TBT | **510 ms** | TBD | <= 200 ms |
| Desktop | CLS | 0 | TBD | <= 0.1 |
| Desktop | Speed Index | **2.1 s** | TBD | <= 1.3 s |
| Desktop | Total Payload | **5,175 KiB** | TBD | < 1,600 KiB |
| Mobile | FCP | 1.3 s | TBD | <= 1.8 s |
| Mobile | LCP | 1.3 s | TBD | <= 2.5 s |
| Mobile | TBT | **2,180 ms** | TBD | <= 200 ms |
| Mobile | CLS | 0 | TBD | <= 0.1 |
| Mobile | Speed Index | **4.8 s** | TBD | <= 3.4 s |
| Mobile | Total Payload | **5,395 KiB** | TBD | < 1,600 KiB |
| Mobile | JS Bootup Time | **1.9 s** | TBD | < 1.0 s |

## Verified Local Harness Before/After (`Day 8`, Lighthouse `13.9.1`)

| Preset | Category / Metric | Baseline Harness | Fixed Harness | Delta |
| --- | --- | ---: | ---: | ---: |
| Desktop | Performance | 100 | **100** | +0 |
| Desktop | Accessibility | 88 | **100** | **+12** |
| Desktop | Best Practices | 96 | **96** | +0 |
| Desktop | SEO | 100 | **100** | +0 |
| Desktop | TBT | 8 ms | **0 ms** | **-8 ms** |
| Mobile | Performance | 99 | **100** | **+1** |
| Mobile | Accessibility | 88 | **100** | **+12** |
| Mobile | Best Practices | 96 | **96** | +0 |
| Mobile | SEO | 100 | **100** | +0 |
| Mobile | FCP / LCP | 757.2 ms | **662.3 ms** | **-94.9 ms** |
| Mobile | TBT | 136.2 ms | **5 ms** | **-131.2 ms** |
| Mobile | CLS | 0 | **0** | +0 |

## Multi-Route & Accessibility Verification Summary (Days 5–8)

| Audit Area | Baseline Finding | Verified Fixed Harness | Evidence Artifact |
| --- | --- | --- | --- |
| Preloaded Fonts (`PERF-06`) | `8` full-range WOFF2s (`192.9 KiB`) | **`2`** primary preloads | `reports/day-06/perf-comparison.md` |
| Missing Image `width`/`height` (`PERF-05`) | `4 / 4` (`128 / 138` live `/proof`) | **`0 / 4`** (`loading="lazy"`) | `reports/day-06/perf-comparison.md` |
| Render-Blocking CSS (`PERF-04`) | `1` external stylesheet | **`0`** (critical CSS inlined) | `reports/day-06/perf-comparison.md` |
| HTML Transfer (`gzip`) | `3,265 B` (`none`) | **`1,704 B` (`gzip`)** | `reports/day-06/headers-and-compression.md` |
| `CSP-Report-Only` (`SEC-01`) | `false` | **`true`** | `reports/day-06/headers-and-compression.md` |
| Light-Mode Contrast (`A11Y-04`) | `3.67:1` / `4.09:1` (`2.85:1` / `4.2:1` live) | **`6.29:1` / `7.06:1`** | `reports/day-07/contrast-comparison.md` |
| Skip Link & `<nav>` Labels (`A11Y-05`) | `false` / `1` unlabeled | **`true` / `0` unlabeled** | `reports/day-07/summary.md` |
| Focus Outline Width (`A11Y-07`) | `1px` (`0.91px` live) | **`2px` (`solid`)** | `reports/day-07/keyboard-sweep.md` |
| Sub-24px Targets (`A11Y-06`) | `6` (`3` live) | **`0`** | `reports/day-07/motion-and-targets.md` |
| Reduced-Motion Video (`A11Y-03`) | Autoplay, no toggle | **Paused, `controls` + toggle** | `reports/day-07/motion-and-targets.md` |

## Methodology & Transparency Note
- **Live Site (`nexlevr.app` → `nexlevr.janeeshp.com`):** Days 1–4 measured production directly; no source repo is linked, so upstream deployment is tracked via `patches/README.md` and `docs/UPSTREAM-PR-GUIDE.md`.
- **Reproducible Harness (`harness/baseline/` vs `harness/fixed/`):** Days 5–8 reproduced every verified defect locally and proved measurable gains using Playwright + Lighthouse `13.9.1`.
