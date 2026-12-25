# Speed and Accessibility Audit — `nexlevr.app`

> **NexLevr AI-Native Full Stack Internship · Advanced Track · Quest 2 (`+300 XP`)**
>
> *Measure `nexlevr.app`, fix it, show the gain.*

## Mission
Run a Lighthouse and accessibility audit on `nexlevr.app`, then fix the top issues in a branch and write up the before-and-after scores.

## Win Condition
- A branch with fixes targeting the top speed and accessibility issues.
- A reproducible before-and-after score write-up backed by real audit runs.

> **Transparency Note:** `nexlevr.app` is NexLevr's hosted production site (no public source repository is linked to this quest). Live measurements are captured directly against `https://www.nexlevr.app/` using automated Lighthouse & HTTP inspection tooling. Where direct upstream commits aren't possible, fixes will be implemented and benchmarked on a dedicated branch as minimal, drop-in patches/reproductions ready for upstream review.

## Repository Structure

```text
speed-and-accessibility-audit/
├── config/
│   ├── routes.json                  # Canonical URLs and audit scope
│   ├── lighthouse.desktop.json      # Desktop Lighthouse configuration
│   └── lighthouse.mobile.json       # Mobile Lighthouse configuration
├── scripts/
│   ├── inspect-headers.mjs          # Redirect chain & HTTP header auditor
│   ├── run-lighthouse.mjs           # Automated Lighthouse CLI runner
│   └── summarize-report.mjs         # Markdown summary & CWV extractor
├── reports/
│   └── day-01/                      # Real Day 1 baseline outputs
└── docs/
    ├── DAY-01-LOG.md                # Day 1 work log and next steps
    ├── FINDINGS-BACKLOG.md          # Prioritized performance & a11y issues
    └── BEFORE-AFTER.md              # Before/after score comparison tracker
```

## Quick Start

Requires Node.js >= 20 and Google Chrome (or `CHROME_PATH` set).

```bash
# 1. Inspect redirect chain and HTTP response headers
npm run audit:headers

# 2. Run Lighthouse baseline (desktop & mobile)
npm run audit:desktop
npm run audit:mobile

# 3. Generate Markdown summary from saved JSON reports
npm run audit:summary
```

## 10-Day Roadmap

| Day | Focus | Status |
| --- | --- | --- |
| **Day 1** | Repo setup, audit harness, live redirect/header check, Lighthouse baseline | In Progress |
| **Day 2** | Deep dive into Core Web Vitals (LCP, TBT, CLS, render-blocking assets) | Pending |
| **Day 3** | Full accessibility sweep (WCAG 2.1 AA, contrast, ARIA, keyboard nav) | Pending |
| **Day 4** | Multi-route crawl & image/font/bundle payload audit | Pending |
| **Day 5** | Create fixes branch + local reproducible harness matching top findings | Pending |
| **Day 6** | Performance fixes (images, caching, critical rendering path, scripts) | Pending |
| **Day 7** | Accessibility fixes (semantics, focus traps, labels, color contrast) | Pending |
| **Day 8** | Re-run Lighthouse & accessibility checks; verify measurable gains | Pending |
| **Day 9** | Final before-and-after write-up & drop-in PR patch guide | Pending |
| **Day 10** | Polish repo, final verification, LinkedIn post & submission email | Pending |

## Verification

- **Author:** Abdul Sami (`abdulsamiuthwal-eng`)
- **Track:** AI-Native Full Stack — Advanced Track (Quest 2)
