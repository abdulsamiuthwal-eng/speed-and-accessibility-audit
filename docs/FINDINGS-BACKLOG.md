# Findings Backlog — `nexlevr.app` (Baseline Day 1)

Prioritized strictly from live Day 1 measurements (`reports/day-01/`). No estimated improvements are claimed as achieved until verified after fixes.

| ID | Priority | Category | Finding (Live Baseline Evidence) | Planned Investigation / Fix Direction | Status |
| --- | --- | --- | --- | --- | --- |
| `PERF-01` | P0 | Interactivity | **High Total Blocking Time (TBT):** `2,180 ms` mobile (score `6`), `510 ms` desktop (score `28`); `mainthread-work-breakdown` `6.9 s` mobile; `bootup-time` `1.9 s` mobile; `max-potential-fid` `1,600 ms` mobile / `560 ms` desktop. | Profile main-thread script evaluation, defer non-critical animations/hydrations, and code-split heavy client bundles. | Open (Day 2) |
| `PERF-02` | P0 | Payload | **Enormous network payload:** `5,175 KiB` desktop / `5,395 KiB` mobile (`total-byte-weight`, score `50`). | Break down largest assets (video/images/JS chunks), compress media, lazy-load below-the-fold assets. | Open (Day 2) |
| `PERF-03` | P1 | JavaScript | **Unused & legacy JavaScript:** `unused-javascript` est. `216 KiB` desktop / `72 KiB` mobile; `legacy-javascript-insight` est. `14 KiB`. | Tree-shake heavy dependencies, modernize browserslist target, defer offscreen routes/components. | Open (Day 2) |
| `PERF-04` | P1 | Visual Load | **Slow Speed Index:** `4.8 s` mobile (score `68`), `2.1 s` desktop (score `56`) with `render-blocking-insight` (score `50`). | Inline/minimize critical CSS, preload hero font/asset, review `lcp-discovery-insight` and `network-dependency-tree-insight`. | Open (Day 2) |
| `PERF-05` | P2 | Images | **Image delivery opportunity:** `image-delivery-insight` est. savings `121 KiB` mobile / `77 KiB` desktop. | Serve right-sized responsive AVIF/WebP images via Next.js `<Image>` with explicit `sizes`. | Open (Day 4) |
| `SEC-01` | P2 | Headers | **No `Content-Security-Policy` header** on `https://www.nexlevr.app/` (other 5 security headers are present). | Recommend phased `Content-Security-Policy-Report-Only` policy before enforcing. | Open (Day 5) |
| `A11Y-01` | P1 | Accessibility | **Manual WCAG 2.1 AA audit pending** — Lighthouse automated homepage score is `100`, which does not cover keyboard traps, focus rings, `prefers-reduced-motion`, or sub-routes. | Run manual keyboard, contrast, screen-reader, and multi-route accessibility checks in Day 3. | Open (Day 3) |
