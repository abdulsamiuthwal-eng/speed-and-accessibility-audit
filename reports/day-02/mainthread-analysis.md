# Day 2 — Main-Thread, Long-Tasks & JS Bootup Analysis (`nexlevr.app`)

Generated directly from real Day 1 Lighthouse `13.9.1` JSON reports (`reports/day-01/`).

> **Note on `Unattributable`:** Lighthouse assigns work outside a single JS script URL (e.g. browser rendering/compositing, video decoding, GC, or cross-script tasks) to `Unattributable`. Confirming the exact subsystem requires a Chrome DevTools Performance trace.

## DESKTOP — TBT: 510 ms (score 28) · Total Main-Thread: 1784 ms

- **Max Potential FID:** 560 ms
- **JS Bootup Time:** 0.5 s
- **Long Tasks (>50 ms):** 1

### Main-Thread Work Breakdown

| Category | Duration (ms) | Share (%) |
| --- | ---: | ---: |
| Other | 958 | 53.7% |
| Script Evaluation | 521 | 29.2% |
| Style & Layout | 179 | 10% |
| Script Parsing & Compilation | 80 | 4.5% |
| Rendering | 32 | 1.8% |
| Parse HTML & CSS | 15 | 0.8% |

### JavaScript Bootup Time by URL

| URL | Total (ms) | Scripting (ms) | Parse/Compile (ms) |
| --- | ---: | ---: | ---: |
| `Unattributable` | 820 | 18 | 0 |
| `https://www.nexlevr.app/_next/static/chunks/00ejc8m43vbi0.js` | 291 | 240 | 5 |
| `https://www.nexlevr.app/` | 227 | 9 | 2 |
| `https://www.nexlevr.app/_next/static/chunks/3ksjoo0btt00u.js` | 173 | 95 | 4 |
| `https://www.nexlevr.app/_next/static/chunks/10muk0s002m9w.js` | 166 | 131 | 4 |

### Long Tasks (Sorted by Duration)

| # | URL | Start (ms) | Duration (ms) | Blocking >50 ms (ms) |
| ---: | --- | ---: | ---: | ---: |
| 1 | `Unattributable` | 359 | 563 | 513 |

## MOBILE — TBT: 2,180 ms (score 6) · Total Main-Thread: 6935 ms

- **Max Potential FID:** 1,600 ms
- **JS Bootup Time:** 1.9 s
- **Long Tasks (>50 ms):** 15

### Main-Thread Work Breakdown

| Category | Duration (ms) | Share (%) |
| --- | ---: | ---: |
| Other | 3585 | 51.7% |
| Script Evaluation | 1858 | 26.8% |
| Style & Layout | 964 | 13.9% |
| Rendering | 260 | 3.8% |
| Script Parsing & Compilation | 162 | 2.3% |
| Parse HTML & CSS | 92 | 1.3% |
| Garbage Collection | 13 | 0.2% |

### JavaScript Bootup Time by URL

| URL | Total (ms) | Scripting (ms) | Parse/Compile (ms) |
| --- | ---: | ---: | ---: |
| `Unattributable` | 2682 | 17 | 0 |
| `https://www.nexlevr.app/` | 1490 | 48 | 32 |
| `https://www.nexlevr.app/_next/static/chunks/37__ggdvp2c_k.js` | 1109 | 440 | 28 |
| `https://www.nexlevr.app/_next/static/chunks/00ejc8m43vbi0.js` | 1077 | 927 | 25 |
| `https://www.nexlevr.app/_next/static/chunks/turbopack-3ow1lydd359w6.js` | 259 | 256 | 2 |
| `https://www.nexlevr.app/_next/static/chunks/10muk0s002m9w.js` | 105 | 49 | 27 |
| `https://www.nexlevr.app/_next/static/chunks/2y12dpc3astfk.js` | 94 | 87 | 4 |

### Long Tasks (Sorted by Duration)

| # | URL | Start (ms) | Duration (ms) | Blocking >50 ms (ms) |
| ---: | --- | ---: | ---: | ---: |
| 1 | `Unattributable` | 1798 | 1596 | 1546 |
| 2 | `https://www.nexlevr.app/` | 1357 | 321 | 271 |
| 3 | `https://www.nexlevr.app/_next/static/chunks/turbopack-3ow1lydd359w6.js` | 3543 | 255 | 205 |
| 4 | `Unattributable` | 1027 | 187 | 137 |
| 5 | `https://www.nexlevr.app/` | 1678 | 120 | 70 |
| 6 | `Unattributable` | 1214 | 94 | 44 |
| 7 | `https://www.nexlevr.app/_next/static/chunks/2y12dpc3astfk.js` | 4263 | 92 | 42 |
| 8 | `https://www.nexlevr.app/_next/static/chunks/37__ggdvp2c_k.js` | 4178 | 85 | 35 |
| 9 | `Unattributable` | 946 | 81 | 31 |
| 10 | `https://www.nexlevr.app/_next/static/chunks/00ejc8m43vbi0.js` | 3946 | 72 | 22 |
| 11 | `https://www.nexlevr.app/_next/static/chunks/37__ggdvp2c_k.js` | 4110 | 68 | 18 |
| 12 | `https://www.nexlevr.app/_next/static/chunks/00ejc8m43vbi0.js` | 3798 | 66 | 16 |
| 13 | `https://www.nexlevr.app/_next/static/chunks/00ejc8m43vbi0.js` | 4018 | 61 | 11 |
| 14 | `https://www.nexlevr.app/_next/static/chunks/37__ggdvp2c_k.js` | 4411 | 60 | 10 |
| 15 | `https://www.nexlevr.app/_next/static/chunks/00ejc8m43vbi0.js` | 4355 | 56 | 6 |

