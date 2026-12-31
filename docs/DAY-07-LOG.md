# Day 7 Log — Accessibility Fixes & WCAG 2.1 AA Verification Sweep

**Date:** 2026-12-31  
**Branch:** `a11y/day-07-wcag-fixes`  
**Commits on Branch:** `16`

## Completed Today
1. Added `config/a11y.day07.json` defining automated WCAG 2.1 AA budgets (`A11Y-02`..`A11Y-07`) and wired `a11y:contrast`, `a11y:keyboard`, `a11y:motion`, `a11y:budgets`, and `a11y:day7` in `package.json`.
2. Upgraded `harness/fixed/` with complete WCAG 2.1 AA fixes:
   - Added visible **Play/Pause showcase video** button (`aria-pressed`, `aria-controls="hero-video"`) and `aria-live="polite"` motion status (`A11Y-03`, `WCAG 2.2.2` / `2.3.3`).
   - Added `tabindex="-1"` on `<main id="main">` so the skip-to-content link moves keyboard focus reliably (`A11Y-05`, `WCAG 2.4.1`).
   - Added `2px solid` `:focus-visible` ring across `a`, `button`, `main:focus`, and `video` (`A11Y-07`, `WCAG 2.4.7`).
   - Verified `>= 24px` interactive targets across all links and buttons (`A11Y-06`, `WCAG 2.5.8`).
3. Built 5 Playwright & Node verification scripts: `verify-a11y-contrast.py`, `verify-a11y-keyboard.py`, `verify-a11y-motion.py`, `generate-day07-summary.mjs`, and `check-a11y-budgets.mjs`.
4. Updated `patches/01-hero-video-reduced-motion.md` (`aria-live` reduced-motion status) and `patches/05-wcag-a11y-fixes.md` (`main:focus` + landmark/skip-link HTML).
5. Captured verified Day 7 reports under `reports/day-07/` (`contrast-comparison.{json,md}`, `keyboard-sweep.{json,md}`, `motion-and-targets.{json,md}`, and `summary.md`).

## Key Verified Local Harness Results (`baseline` → `fixed`)
- **Hero Accent Contrast (`A11Y-04`):** `3.67:1` → **`6.29:1`** (WCAG AA `>= 3.0:1` large / `>= 4.5:1` normal)
- **Subtitle Contrast (`A11Y-04`):** `4.09:1` → **`7.06:1`** (WCAG AA `>= 4.5:1` normal)
- **First Tab Stop Is Skip Link (`A11Y-05`):** `false` → **`true`**
- **Min Focus Outline Width (`A11Y-07`):** `1px` → **`2px`** (`solid`)
- **Keyboard Trap Detected (`2.1.2`):** **`false`**
- **Video Paused Under `prefers-reduced-motion` (`A11Y-03`):** **`true`** (`autoplay` removed, visible toggle present)
- **Unlabeled `<nav>` / Unnamed Controls / Unnamed `role=img` SVGs (`A11Y-02`, `A11Y-05`):** `1 / 1 / 1` → **`0 / 0 / 0`**
- **Sub-24px Interactive Targets (`A11Y-06`):** `6` → **`0`**
- **Automated WCAG Budget Assertions (`scripts/check-a11y-budgets.mjs`):** **`10 / 10 PASS`**

## Day 8 Plan
- Re-run full Lighthouse (Desktop + Mobile) and accessibility checks comparing `/baseline/` vs `/fixed/` and record verified score gains in `reports/day-08/`.
