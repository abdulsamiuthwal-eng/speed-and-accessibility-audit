# Day 5 Harness Verification Report (`baseline` vs `fixed` scaffold)

- **Generated:** `2026-12-29T13:13:05Z`
- **Server:** Local Node fixture server (`scripts/serve-harness.mjs`)
- **Scope:** Reproduces Day 1–4 top findings locally and verifies the Day 6–7 fixed scaffold.

| Metric (Finding ID) | Baseline | Fixed Scaffold | Budget / Target |
| --- | ---: | ---: | --- |
| Preloaded Fonts (`PERF-06`) | 8 | 2 | `<= 3` |
| Images Missing `width`/`height` (`PERF-05`) | 4 / 4 | 0 / 4 | `0` |
| Lazy-Loaded Images (`PERF-05`) | 0 / 4 | 4 / 4 | All below-fold |
| Video `preload` (`PERF-02`) | `auto` | `none` | `none` / `metadata` |
| Video Controls (`A11Y-03`) | `False` | `True` | `true` |
| Reduced-Motion Guard (`A11Y-03`) | `false` | `true` | `true` |
| Skip Link Present (`A11Y-05`) | `False` | `True` | `true` |
| Unlabeled `<nav>` (`A11Y-05`) | 1 | 0 | `0` |
| Unnamed Buttons (`A11Y-02`) | 1 | 0 | `0` |
| Unnamed `role=img` SVGs (`A11Y-02`) | 1 | 0 | `0` |
| Sub-24px Interactive Targets (`A11Y-06`) | 6 | 1 | `0` |
| Focus Outline Width (`A11Y-07`) | `1px` | `2px` | `>= 2px` |

## Note
- This local harness reproduces the defect patterns verified on live `nexlevr.janeeshp.com` during Days 1–4 without claiming live production scores changed.
