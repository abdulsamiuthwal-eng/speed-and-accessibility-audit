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
│   ├── summarize-report.mjs         # Markdown summary & CWV extractor
│   ├── analyze-payload.mjs          # Resource payload & image waste analyzer
│   ├── analyze-mainthread.mjs       # Main-thread, long-task & bootup analyzer
│   ├── analyze-js-and-critical-path.mjs # Unused/legacy JS & render-blocking CSS
│   ├── generate-day02-summary.mjs   # Consolidated Day 2 CWV summary builder
│   ├── extract-a11y-baseline.mjs    # Lighthouse manual a11y gap extractor
│   ├── audit-dom-semantics.py       # Multi-route DOM/landmark/media audit
│   ├── audit-keyboard-and-motion.py # Tab focus ring & reduced-motion audit
│   ├── audit-contrast.py            # Computed WCAG 2.1 AA contrast checker
│   ├── generate-day03-summary.mjs   # Consolidated Day 3 a11y summary builder
│   ├── audit-multi-route-payload.py # Multi-route network payload crawler
│   ├── audit-media-assets.mjs       # Hero MP4 & key media HEAD auditor
│   ├── audit-fonts.py               # Webfont, font-display & WOFF2 auditor
│   ├── audit-images.py              # Image sizing, format & lazy-load auditor
│   ├── audit-bundle-caching.py      # JS/CSS chunk & cache-control auditor
│   └── generate-day04-summary.mjs   # Consolidated Day 4 summary builder
├── reports/
│   ├── day-01/                      # Real Day 1 baseline outputs
│   ├── day-02/                      # Real Day 2 deep-dive reports
│   ├── day-03/                      # Real Day 3 multi-route WCAG audit reports
│   └── day-04/                      # Real Day 4 multi-route payload reports
└── docs/
    ├── DAY-01-LOG.md                # Day 1 work log and next steps
    ├── DAY-02-LOG.md                # Day 2 CWV deep-dive log and root causes
    ├── DAY-03-LOG.md                # Day 3 accessibility sweep log
    ├── DAY-04-LOG.md                # Day 4 multi-route payload log
    ├── WCAG-CHECKLIST.md            # WCAG 2.1 AA live compliance matrix
    ├── FINDINGS-BACKLOG.md          # Prioritized performance & a11y issues
    └── BEFORE-AFTER.md              # Before/after score comparison tracker
```

## Quick Start

Requires Node.js >= 20 and Google Chrome (or `CHROME_PATH` set). Days 3–4 scripts additionally use Python 3.10+ with Playwright (`pip install playwright && playwright install chromium`).

```bash
# 1. Inspect redirect chain and HTTP response headers
npm run audit:headers

# 2. Run Lighthouse baseline (desktop & mobile)
npm run audit:desktop
npm run audit:mobile

# 3. Generate Markdown summary from saved JSON reports
npm run audit:summary

# 4. Run Day 2 deep-dive analyzers on baseline JSON reports
npm run analyze:day2

# 5. Run Day 3 live WCAG 2.1 AA accessibility sweep
npm run audit:day3

# 6. Run Day 4 live multi-route payload, media, font, image & bundle audit
npm run audit:day4
```

## 10-Day Roadmap

| Day | Focus | Status |
| --- | --- | --- |
| **Day 1** | Repo setup, audit harness, live redirect/header check, Lighthouse baseline | Done |
| **Day 2** | Deep dive into Core Web Vitals (LCP, TBT, CLS, render-blocking assets) | Done |
| **Day 3** | Full accessibility sweep (WCAG 2.1 AA, contrast, ARIA, keyboard nav) | Done |
| **Day 4** | Multi-route crawl & image/font/bundle payload audit | Done |
| **Day 5** | Create fixes branch + local reproducible harness matching top findings | Pending |
| **Day 6** | Performance fixes (images, caching, critical rendering path, scripts) | Pending |
| **Day 7** | Accessibility fixes (semantics, focus traps, labels, color contrast) | Pending |
| **Day 8** | Re-run Lighthouse & accessibility checks; verify measurable gains | Pending |
| **Day 9** | Final before-and-after write-up & drop-in PR patch guide | Pending |
| **Day 10** | Polish repo, final verification, LinkedIn post & submission email | Pending |

## Verification

- **Author:** Abdul Sami (`abdulsamiuthwal-eng`)
- **Track:** AI-Native Full Stack — Advanced Track (Quest 2)
