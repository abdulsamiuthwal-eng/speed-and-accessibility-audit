# Day 4 — Multi-Route Network Payload Breakdown

Live Playwright crawl captured against `https://nexlevr.janeeshp.com` (including post-scroll lazy loads). Note: `body-fallback` sizes represent decoded bytes when servers omit `content-length` on chunked/brotli responses.

## Route Comparison

| Route | Requests | Reported Size (KiB) | Third-Party Req | Top Resource Type |
| --- | ---: | ---: | ---: | --- |
| `/` (Homepage) | 29 | **6344.1** | 0 (0.0 KiB) | `media` (4847.8 KiB) |
| `/proof` (Proof of Work) | 31 | **1419.9** | 0 (0.0 KiB) | `script` (730.4 KiB) |
| `/blast` (Blast) | 34 | **1490.5** | 0 (0.0 KiB) | `script` (884.6 KiB) |
| `/tasks` (Internship Tasks) | 68 | **1656.8** | 41 (10.7 KiB) | `script` (898.6 KiB) |
| `/rules` (Rules & Certificate) | 29 | **1442.6** | 1 (7.4 KiB) | `script` (892.8 KiB) |

## Homepage — `https://nexlevr.janeeshp.com/` (6344.1 KiB, 29 req)

| Type | Requests | Size (KiB) | Share (%) |
| --- | ---: | ---: | ---: |
| `media` | 1 | 4847.8 | 76.4% |
| `script` | 12 | 892.7 | 14.1% |
| `font` | 8 | 192.9 | 3.0% |
| `image` | 4 | 186.5 | 2.9% |
| `stylesheet` | 3 | 152.1 | 2.4% |
| `document` | 1 | 72.0 | 1.1% |

### Largest 5 Assets

- `https://nexlevr.janeeshp.com/hero-film-v3.mp4` — **4847.8 KiB** (`media`, HTTP 200, `none`, `content-length`)
- `https://nexlevr.janeeshp.com/_next/static/chunks/1rx4n59ymi-cg.js` — **221.1 KiB** (`script`, HTTP 200, `br`, `body-fallback`)
- `https://nexlevr.janeeshp.com/_next/static/chunks/3sa87p4ov922q.js` — **167.8 KiB** (`script`, HTTP 200, `br`, `body-fallback`)
- `https://nexlevr.janeeshp.com/_next/static/chunks/34638ev81mtox.js` — **167.8 KiB** (`script`, HTTP 200, `br`, `body-fallback`)
- `https://nexlevr.janeeshp.com/_next/static/chunks/3c2w27lzc8qk5.css` — **149.3 KiB** (`stylesheet`, HTTP 200, `br`, `body-fallback`)

## Proof of Work — `https://nexlevr.janeeshp.com/proof` (1419.9 KiB, 31 req)

| Type | Requests | Size (KiB) | Share (%) |
| --- | ---: | ---: | ---: |
| `script` | 11 | 730.4 | 51.4% |
| `image` | 7 | 200.7 | 14.1% |
| `font` | 8 | 192.9 | 13.6% |
| `stylesheet` | 4 | 155.5 | 11.0% |
| `document` | 1 | 140.4 | 9.9% |

### Largest 5 Assets

- `https://nexlevr.janeeshp.com/_next/static/chunks/1rx4n59ymi-cg.js` — **221.1 KiB** (`script`, HTTP 200, `br`, `body-fallback`)
- `https://nexlevr.janeeshp.com/_next/static/chunks/3sa87p4ov922q.js` — **167.8 KiB** (`script`, HTTP 200, `br`, `body-fallback`)
- `https://nexlevr.janeeshp.com/_next/static/chunks/3c2w27lzc8qk5.css` — **149.3 KiB** (`stylesheet`, HTTP 200, `br`, `body-fallback`)
- `https://nexlevr.janeeshp.com/_next/static/chunks/082obv3v03b-9.js` — **146.3 KiB** (`script`, HTTP 200, `br`, `body-fallback`)
- `https://nexlevr.janeeshp.com/proof` — **140.4 KiB** (`document`, HTTP 200, `br`, `body-fallback`)

## Blast — `https://nexlevr.janeeshp.com/blast` (1490.5 KiB, 34 req)

| Type | Requests | Size (KiB) | Share (%) |
| --- | ---: | ---: | ---: |
| `script` | 12 | 884.6 | 59.3% |
| `image` | 10 | 200.9 | 13.5% |
| `font` | 8 | 192.9 | 12.9% |
| `stylesheet` | 3 | 152.1 | 10.2% |
| `document` | 1 | 60.1 | 4.0% |

### Largest 5 Assets

- `https://nexlevr.janeeshp.com/_next/static/chunks/1rx4n59ymi-cg.js` — **221.1 KiB** (`script`, HTTP 200, `br`, `body-fallback`)
- `https://nexlevr.janeeshp.com/_next/static/chunks/3sa87p4ov922q.js` — **167.8 KiB** (`script`, HTTP 200, `br`, `body-fallback`)
- `https://nexlevr.janeeshp.com/_next/static/chunks/2aucnewjz0-ly.js` — **167.8 KiB** (`script`, HTTP 200, `br`, `body-fallback`)
- `https://nexlevr.janeeshp.com/_next/static/chunks/3c2w27lzc8qk5.css` — **149.3 KiB** (`stylesheet`, HTTP 200, `br`, `body-fallback`)
- `https://nexlevr.janeeshp.com/_next/static/chunks/082obv3v03b-9.js` — **146.3 KiB** (`script`, HTTP 200, `br`, `body-fallback`)

## Internship Tasks — `https://nexlevr.janeeshp.com/tasks` (1656.8 KiB, 68 req)

| Type | Requests | Size (KiB) | Share (%) |
| --- | ---: | ---: | ---: |
| `script` | 11 | 898.6 | 54.2% |
| `document` | 2 | 297.4 | 18.0% |
| `font` | 8 | 192.9 | 11.6% |
| `stylesheet` | 3 | 152.1 | 9.2% |
| `image` | 44 | 115.9 | 7.0% |

### Largest 5 Assets

- `https://nexlevr.janeeshp.com/tasks` — **297.4 KiB** (`document`, HTTP 200, `br`, `body-fallback`)
- `https://nexlevr.janeeshp.com/_next/static/chunks/1rx4n59ymi-cg.js` — **221.1 KiB** (`script`, HTTP 200, `br`, `body-fallback`)
- `https://nexlevr.janeeshp.com/_next/static/chunks/2ii3e1072awco.js` — **193.1 KiB** (`script`, HTTP 200, `br`, `body-fallback`)
- `https://nexlevr.janeeshp.com/_next/static/chunks/3sa87p4ov922q.js` — **167.8 KiB** (`script`, HTTP 200, `br`, `body-fallback`)
- `https://nexlevr.janeeshp.com/_next/static/chunks/3c2w27lzc8qk5.css` — **149.3 KiB** (`stylesheet`, HTTP 200, `br`, `body-fallback`)

## Rules & Certificate — `https://nexlevr.janeeshp.com/rules` (1442.6 KiB, 29 req)

| Type | Requests | Size (KiB) | Share (%) |
| --- | ---: | ---: | ---: |
| `script` | 12 | 892.8 | 61.9% |
| `font` | 8 | 192.9 | 13.4% |
| `stylesheet` | 3 | 152.1 | 10.5% |
| `image` | 5 | 135.5 | 9.4% |
| `document` | 1 | 69.4 | 4.8% |

### Largest 5 Assets

- `https://nexlevr.janeeshp.com/_next/static/chunks/1rx4n59ymi-cg.js` — **221.1 KiB** (`script`, HTTP 200, `br`, `body-fallback`)
- `https://nexlevr.janeeshp.com/_next/static/chunks/3sa87p4ov922q.js` — **167.8 KiB** (`script`, HTTP 200, `br`, `body-fallback`)
- `https://nexlevr.janeeshp.com/_next/static/chunks/16ayn7fza_lmo.js` — **167.8 KiB** (`script`, HTTP 200, `br`, `body-fallback`)
- `https://nexlevr.janeeshp.com/_next/static/chunks/3c2w27lzc8qk5.css` — **149.3 KiB** (`stylesheet`, HTTP 200, `br`, `body-fallback`)
- `https://nexlevr.janeeshp.com/_next/static/chunks/082obv3v03b-9.js` — **146.3 KiB** (`script`, HTTP 200, `br`, `body-fallback`)

