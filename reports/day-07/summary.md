# Day 7 Consolidated Accessibility Verification Summary

- **Generated:** `2026-12-31T14:14:51.028Z`
- **Scope:** Local reproducible harness (`harness/baseline/` vs `harness/fixed/`), verifying fixes for `A11Y-02`..`A11Y-07`.

| Check (Finding ID) | Baseline | Fixed | Budget |
| --- | ---: | ---: | --- |
| Hero Accent Contrast (`A11Y-04`) | 3.67:1 | **6.29:1** | >= 3.0:1 (large) |
| Subtitle Contrast (`A11Y-04`) | 4.09:1 | **7.06:1** | >= 4.5:1 (normal) |
| First Tab Stop Skip Link (`A11Y-05`) | false | **true** | true |
| Min Focus Ring Width (`A11Y-07`) | 1px | **2px** | >= 2.0px |
| Keyboard Trap Detected (`2.1.2`) | false | **false** | false |
| Video Paused Reduced Motion (`A11Y-03`) | true | **true** | true |
| Unlabeled `<nav>` (`A11Y-05`) | 1 | **0** | 0 |
| Unnamed Controls (`A11Y-02`) | 1 | **0** | 0 |
| Unnamed `role=img` SVGs (`A11Y-02`) | 1 | **0** | 0 |
| Sub-24px Targets (`A11Y-06`) | 6 | **0** | 0 |
