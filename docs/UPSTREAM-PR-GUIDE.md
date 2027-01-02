# Upstream PR Template — `nexlevr.app` Speed & Accessibility Fixes

Copy and paste this PR description when applying `patches/01..06` to the upstream `nexlevr.app` Next.js repository.

---

```markdown
## Summary
Addresses the top Core Web Vitals (`PERF-01`..`PERF-07`), WCAG 2.1 AA (`A11Y-02`..`A11Y-07`), and header (`SEC-01`) findings measured across `/`, `/proof`, `/blast`, `/tasks`, and `/rules`.

### Key Changes
1. **Hero Video & Reduced Motion (`PERF-02`, `A11Y-03`):** Transcode `hero-film-v3.mp4` (`4,847.8 KiB`) to `<= 1.5 MiB`, supply `hero-film-v3-poster.webp` (fixing `404`), set `preload="none"` under `prefers-reduced-motion: reduce`, pause playback, and expose visible `controls`.
2. **Images & Dimensions (`PERF-05`):** Add explicit `width`/`height` + `loading="lazy"` on below-fold `/proof` thumbnails (`128` missing dims), replace raster logo with vector SVG, and right-size `/rules` QR image.
3. **Webfont Subsetting (`PERF-06`):** Subset Google/local fonts to `latin`, trim `rel="preload"` from `8` WOFF2s (`192.9 KiB`) to `2`–`3` primary weights, and enforce `font-display: swap`.
4. **JS Splitting, `/tasks` Pagination & CSP (`PERF-01`, `PERF-03`, `PERF-07`, `SEC-01`):** Dynamic-import below-fold client modules, update `browserslist` to drop `13.8 KiB` legacy polyfills, paginate `/tasks` (`297.4 KiB` HTML), and add `Content-Security-Policy-Report-Only`.
5. **WCAG 2.1 AA Fixes (`A11Y-02`..`A11Y-07`):** Raise light-mode contrast (`2.85:1 → 6.29:1` accent, `4.2:1 → 7.06:1` subtitle), add `Skip to main content` (`#main`), label all `<nav>` landmarks & icon controls/SVGs, enforce `24px` min target height, and apply `2px` `:focus-visible` rings.

### Local Harness Verification (Lighthouse `13.9.1`)
- Desktop: Perf `100`, **A11y `88 → 100` (`+12`)**, TBT `8 ms → 0 ms`
- Mobile: **Perf `99 → 100` (`+1`)**, **A11y `88 → 100` (`+12`)**, FCP/LCP `757.2 ms → 662.3 ms` (`-94.9 ms`), **TBT `136.2 ms → 5 ms` (`-131.2 ms`)**
- Automated Gates: `7/7` Perf budgets PASS · `10/10` WCAG budgets PASS · `12/12` Regression gate PASS
```
