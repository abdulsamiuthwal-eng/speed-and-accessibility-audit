# Upstream Drop-In Patch Guide — `nexlevr.app`

Because `nexlevr.app` (`https://nexlevr.janeeshp.com/`) is a closed production deployment with no public source repository linked, all speed and accessibility fixes are packaged as **6 standalone, drop-in patches** verified locally against `harness/baseline/` and `harness/fixed/`.

## Recommended Rollout Order

| Order | Patch | Target Findings | Risk | Primary Impact |
| :---: | --- | --- | :---: | --- |
| 1 | [01-hero-video-reduced-motion.md](01-hero-video-reduced-motion.md) | `PERF-02`, `A11Y-03` | Low | Cuts `4,847.8 KiB` MP4 payload & pauses video on `prefers-reduced-motion` |
| 2 | [02-image-sizing-and-dimensions.md](02-image-sizing-and-dimensions.md) | `PERF-05` | Low | Fixes `140/189` oversized images & `128` missing dimensions on `/proof` |
| 3 | [03-font-subsetting-and-preloads.md](03-font-subsetting-and-preloads.md) | `PERF-06` | Low | Cuts preloaded full-range WOFF2 fonts from `8` (`192.9 KiB`) to `2`–`3` Latin subsets |
| 4 | [05-wcag-a11y-fixes.md](05-wcag-a11y-fixes.md) | `A11Y-02`..`A11Y-07` | Low | Fixes light-mode contrast (`6.29:1`/`7.06:1`), skip-link, labels, `24px` targets, `2px` focus |
| 5 | [04-js-splitting-and-csp.md](04-js-splitting-and-csp.md) | `PERF-01`, `PERF-03`, `PERF-07`, `SEC-01` | Medium | Splits below-fold JS, drops legacy polyfills, paginates `/tasks`, adds `CSP-Report-Only` |
| 6 | [06-caching-and-compression.md](06-caching-and-compression.md) | `PERF-04`, `PERF-06`, `SEC-01` | Low | Enforces `gzip`/`br`, `immutable` static caching, `nosniff`, and `CSP-Report-Only` |

## Pre-Merge Verification Gate
Run the local harness checks before & after applying patches in staging:
```bash
npm run perf:measure && npm run perf:budgets
npm run a11y:day7
npm run verify:day8
```
