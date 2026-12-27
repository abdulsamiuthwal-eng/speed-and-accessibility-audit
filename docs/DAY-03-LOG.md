# Day 3 Log — Deep WCAG 2.1 AA Accessibility Sweep (`nexlevr.app`)

**Date:** 2026-12-27  
**Branch:** `audit/day-03-a11y-sweep`  
**Live Routes Audited:** `/` · `/proof` · `/blast` · `/tasks` · `/rules` (`https://nexlevr.janeeshp.com/`)

## Completed Today
1. Extracted Lighthouse `13.9.1` accessibility coverage gaps (`scripts/extract-a11y-baseline.mjs`): homepage scored `100` automated (`27` mobile / `28` desktop passed), leaving **`10` manual checks unverified** and `39–40` N/A.
2. Built and ran `scripts/audit-dom-semantics.py` across **5 unique live routes** (landmarks, heading skips, skip links, media, SVGs, unnamed controls, `<24px` touch targets, `target="_blank"` `rel`).
3. Built and ran `scripts/audit-keyboard-and-motion.py` (`25` Tab stops, focus indicators, keyboard trap detection, `prefers-reduced-motion: no-preference` vs `reduce`).
4. Built and ran `scripts/audit-contrast.py` with gradient-clip separation (`49` solid/alpha text samples + `6` gradient-clipped headlines).
5. Built `scripts/generate-day03-summary.mjs` and wired `npm run audit:day3` in `package.json`.
6. Documented live upstream migration observed on `2026-12-27` (`nexlevr.app` `301` → `nexlevr.janeeshp.com`, Cloudflare, `/hero-film-v3.mp4`, `/menu-icon.png?v=2` preload).

## Real Issues Caught Beyond Automated Lighthouse `100`
- **P1 — Unnamed controls on sub-routes (`A11Y-02`):** `1` unnamed visible control on `/proof` and `1` on `/tasks`; `1` unnamed SVG (`>=24px`) on `/rules`.
- **P1 — Reduced-motion hero video (`A11Y-03`):** Web Animations drop `20 -> 2` under `prefers-reduced-motion: reduce`, but `<video src="/hero-film-v3.mp4">` continues autoplaying/looping with `controls=false` (`paused: false`).
- **P1 — Light-mode text contrast (`A11Y-04`):** `business advantage.` (`54px/700`) is **`2.85:1`** (`< 3.0:1` large-text AA) and `Strategy, design and engineering under one roof.` (`12px/400`) is **`4.2:1`** (`< 4.5:1` normal-text AA). *(Note: `AI-Powered Growth`, `AI Strategy`, `AI Era Creatives` use transparent fill likely paired with CSS text-stroke/gradient effect and require visual inspection rather than assuming invisible text.)*
- **P2 — No skip-to-content link & unlabeled `<nav>` (`A11Y-05`):** Present on all 5 routes (`hasSkipLink=false`, `1/2` `<nav>` lacks `aria-label`).
- **P2 — Sub-24px interactive targets (`A11Y-06`):** `Back to top` (`96x21px`) & `Cookie policy` (`100x19px`) on all 5 routes; `public intern directory` (`193x23px`) on `/proof`.
- **P3 — Thin default focus outline (`A11Y-07`):** `24/25` Tab stops use browser default `0.91px auto` outline; replace with explicit high-contrast `2px` `:focus-visible` ring.

## Day 4 Plan
- Multi-route payload crawl on `https://nexlevr.janeeshp.com/` (especially `/proof` with `138` images and `/tasks` with `52` headings), font subsetting/loading check, and re-benchmarking `hero-film-v3.mp4` size vs Day 1 `hero-film-v2.mp4`.
