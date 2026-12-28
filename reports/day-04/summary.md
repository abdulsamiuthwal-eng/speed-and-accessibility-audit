# Day 4 Consolidated Multi-Route Payload Summary

Live multi-route crawl against `https://nexlevr.janeeshp.com` across **5 routes** (`/`, `/proof`, `/blast`, `/tasks`, `/rules`).

## Key Findings at a Glance

| Area | Measured Live Result | Action Priority |
| --- | --- | --- |
| Heaviest Route | `home` (**6344.1 KiB**, 29 requests) | P0 |
| Active Hero Video (`hero-film-v3.mp4`) | **4847.8 KiB (4.73 MiB)** (vs Day 1 `v2`: 4,504.6 KiB mobile → **+343.2 KiB**) | P0 |
| Images Across 5 Routes | **189** total · **140** oversized (>2x) · `/proof` alone: **138** imgs | P1 |
| Webfonts (Homepage) | **8** files · **192.9 KiB** · `5` non-`swap`/`optional` `@font-face` rule(s) | P2 |
| Unique JS / CSS Bundles | **18** JS (1477.3 KiB) · **4** CSS (155.5 KiB) · **0** weak-cache file(s) | P1/P2 |

## Detailed Day 4 Reports

- [multi-route-payload.md](./multi-route-payload.md)
- [media-assets.md](./media-assets.md)
- [font-audit.md](./font-audit.md)
- [image-audit.md](./image-audit.md)
- [bundle-caching.md](./bundle-caching.md)

