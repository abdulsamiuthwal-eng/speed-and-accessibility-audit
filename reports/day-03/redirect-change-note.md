# Day 3 — Upstream Domain Redirect & Asset Change Observation

Observed during live Day 3 verification on `2026-12-27T14:56:17Z`.

## Day 1 vs. Day 3 Live Target Diff

| Attribute | Day 1 (`2026-12-25`) | Day 3 (`2026-12-27`) |
| --- | --- | --- |
| Entry URL | `https://nexlevr.app` | `https://nexlevr.app` |
| Redirect | `308 Permanent Redirect` → `https://www.nexlevr.app/` | `301 Moved Permanently` → `https://nexlevr.janeeshp.com/` |
| Edge Server | `Vercel` | `cloudflare` |
| Hero Video | `/hero-film-v2.mp4` | `/hero-film-v3.mp4` |
| Image Preload Hint | None | `Link: </menu-icon.png?v=2>; rel="preload"; as=image` |
| Security Headers Present | 5/6 (`CSP` missing) | 5/6 (`CSP` still missing) |

## Audit Impact
- Keep Day 1–2 baseline reports immutable (`reports/day-01/`, `reports/day-02/`) as historical proof.
- Re-benchmark on the active canonical destination (`https://nexlevr.janeeshp.com/`) in Day 4 / Day 8 so before/after comparisons always note the upstream domain and asset migration transparently.
