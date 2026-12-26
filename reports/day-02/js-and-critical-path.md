# Day 2 — Unused JS, Legacy Polyfills & Render-Blocking Analysis (`nexlevr.app`)

Generated directly from real Day 1 Lighthouse `13.9.1` JSON reports (`reports/day-01/`).

## DESKTOP

### Unused JavaScript (Est savings of 216 KiB)

| Script URL | Total (KiB) | Wasted (KiB) | Wasted (%) |
| --- | ---: | ---: | ---: |
| `https://www.nexlevr.app/_next/static/chunks/37__ggdvp2c_k.js` | 62 | 61.7 | 99.4% |
| `https://www.nexlevr.app/_next/static/chunks/13prng-kgmmo6.js` | 56.6 | 56.6 | 99.9% |
| `https://www.nexlevr.app/_next/static/chunks/2750zf1vlqo7a.js` | 44.4 | 44.2 | 99.4% |
| `https://www.nexlevr.app/_next/static/chunks/3ksjoo0btt00u.js` | 62.1 | 29.4 | 47.4% |
| `https://www.nexlevr.app/_next/static/chunks/00ejc8m43vbi0.js` | 70.7 | 24.6 | 34.7% |

### Legacy JavaScript Polyfills (Est savings of 14 KiB)

- **`https://www.nexlevr.app/_next/static/chunks/00ejc8m43vbi0.js`** — 13.8 KiB wasted
  - Polyfills: `Array.prototype.at`, `Array.prototype.flat`, `Array.prototype.flatMap`, `Object.fromEntries`, `Object.hasOwn`, `String.prototype.trimEnd`, `String.prototype.trimStart`

### Render-Blocking Requests

| URL | Size (KiB) | Wasted (ms) |
| --- | ---: | ---: |
| `https://www.nexlevr.app/_next/static/chunks/0oh7mf28gphro.css` | 1.4 | 0 |
| `https://www.nexlevr.app/_next/static/chunks/26kf93um3sjzi.css` | 23.7 | 0 |
| `https://www.nexlevr.app/_next/static/chunks/192j5u29p65m5.css` | 1.2 | 0 |

## MOBILE

### Unused JavaScript (Est savings of 72 KiB)

| Script URL | Total (KiB) | Wasted (KiB) | Wasted (%) |
| --- | ---: | ---: | ---: |
| `https://www.nexlevr.app/_next/static/chunks/3ksjoo0btt00u.js` | 44 | 43.7 | 99.4% |
| `https://www.nexlevr.app/_next/static/chunks/37__ggdvp2c_k.js` | 62 | 28.4 | 45.7% |

### Legacy JavaScript Polyfills (Est savings of 14 KiB)

- **`https://www.nexlevr.app/_next/static/chunks/00ejc8m43vbi0.js`** — 13.8 KiB wasted
  - Polyfills: `Array.prototype.at`, `Array.prototype.flat`, `Array.prototype.flatMap`, `Object.fromEntries`, `Object.hasOwn`, `String.prototype.trimEnd`, `String.prototype.trimStart`

### Render-Blocking Requests

| URL | Size (KiB) | Wasted (ms) |
| --- | ---: | ---: |
| `https://www.nexlevr.app/_next/static/chunks/26kf93um3sjzi.css` | 23.7 | 0 |
| `https://www.nexlevr.app/_next/static/chunks/192j5u29p65m5.css` | 1.2 | 150 |
| `https://www.nexlevr.app/_next/static/chunks/0oh7mf28gphro.css` | 1.6 | 0 |

