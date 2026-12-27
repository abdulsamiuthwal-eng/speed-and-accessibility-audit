# Day 3 Consolidated Accessibility Audit Summary — `nexlevr.app`

Live evidence collected from `https://www.nexlevr.app/` (plus discovered internal routes) to audit WCAG 2.1 AA gaps left uncovered by automated Lighthouse scoring.

## Summary Matrix

| Check Area | Observed Live Result | Risk / Status |
| --- | --- | --- |
| Lighthouse Automated (Homepage) | **100/100** (27 passed, 0 failed, **10 manual** checks unverified) | Partial coverage |
| Routes Sampled (DOM Semantics) | **5** page(s) audited (0 error(s)) | Verified |
| Skip-to-Content Link (Homepage) | `false` | **Issue (WCAG 2.4.1)** |
| Visible `<h1>` / Heading Skips | `1` visible `<h1>`, **0** skip(s) | Pass |
| Images Missing `alt` | **0** / 10 | Pass |
| Unnamed Visible Controls | **0** | Pass |
| Small Touch Targets (<24x24px) | **2** | **Issue (WCAG 2.5.8)** |
| Keyboard Tab Focus Indicators | **0** missing out of 25 unique elements (trap=`false`) | Pass |
| `prefers-reduced-motion: reduce` | CSS rules: `10`; Video paused in normal=`false` vs reduce=`false` | Partial/Verify |
| Text Contrast Spot-Check | **5** / 49 flagged (2 confirmed solid-color failures + 3 transparent-fill/stroke items + 6 gradient-clipped) | **Issue (WCAG 1.4.3)** |
| `target="_blank"` Missing `rel` | **0** link(s) | Pass |

## Detailed Reports

- [lighthouse-a11y-coverage.md](./lighthouse-a11y-coverage.md)
- [dom-semantics-audit.md](./dom-semantics-audit.md)
- [keyboard-and-motion-audit.md](./keyboard-and-motion-audit.md)
- [contrast-spotcheck.md](./contrast-spotcheck.md)

