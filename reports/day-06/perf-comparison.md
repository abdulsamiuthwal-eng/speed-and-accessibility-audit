# Day 6 Performance Comparison Report (`baseline` vs `fixed`)

- **Generated:** `2026-12-30T09:27:31Z`
- **Harness:** Local Node fixture server with gzip & `CSP-Report-Only` on `/fixed/`
- **Scope:** Measures real Playwright navigation & Long Task metrics on the reproducible local harness (`PERF-01`..`PERF-06`, `SEC-01`).

| Metric (Finding ID) | Baseline | Fixed | Budget / Target |
| --- | ---: | ---: | --- |
| Long Tasks (`>50ms`) (`PERF-01`) | 0 | 0 | `<= 0` |
| Max Long Task (`ms`) (`PERF-01`) | 0 | 0 | `< 50` |
| Total Blocking Time (`ms`) (`PERF-01`) | 0 | 0 | `<= 50` |
| Preloaded Fonts (`PERF-06`) | 8 | 2 | `<= 2` |
| Render-Blocking Stylesheets (`PERF-04`) | 1 | 0 | `<= 0` |
| Images Missing `width`/`height` (`PERF-05`) | 4 / 4 | 0 / 4 | `0` |
| Lazy-Loaded Images (`PERF-05`) | 0 / 4 | 4 / 4 | All below-fold |
| Video `preload` (`PERF-02`) | `auto` | `none` | `none` / `metadata` |
| Deferred Scripts (`PERF-03`) | 0 | 1 | `>= 1` |
| HTML Content-Encoding | `none` | `gzip` | `gzip` |
| HTML Decoded Bytes | 3265 | 4216 | `<= 8192` |
| `CSP-Report-Only` Header (`SEC-01`) | `False` | `True` | `true` |
| DOMContentLoaded (`ms`) | 1093.3 | 36.8 | Lower is better |
| Load Event (`ms`) | 1099.8 | 96 | Lower is better |

## Note
- These gains are verified strictly on the local reproducible harness (`harness/baseline/` vs `harness/fixed/`). Live `nexlevr.janeeshp.com` production scores require upstream deployment.
