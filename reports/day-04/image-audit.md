# Day 4 — Multi-Route Image Sizing, Formats & Lazy-Loading Audit

| Route | Images | Legacy PNG/JPEG | Oversized (>2x) | Below-Fold Eager | Missing `width`/`height` |
| --- | ---: | ---: | ---: | ---: | ---: |
| `home` (Homepage) | **10** | 1 | **2** | 4 | 0 |
| `proof` (Proof of Work) | **138** | 1 | **130** | 4 | 128 |
| `blast` (Blast) | **17** | 1 | **2** | 4 | 0 |
| `tasks` (Internship Tasks) | **11** | 1 | **2** | 4 | 0 |
| `rules` (Rules & Certificate) | **13** | 2 | **4** | 5 | 1 |

## Homepage (`https://nexlevr.janeeshp.com/`)
- **Formats:** `{"png": 1, "webp": 9}`
- **Top oversized images (>2x rendered dimensions):**
  - `https://nexlevr.janeeshp.com/optimized/nexlevr-mark.png.828.webp` — natural `809x597` vs rendered `66x48` (`webp`, `loading=eager`)
  - `https://nexlevr.janeeshp.com/optimized/mascot.png.384.webp` — natural `260x480` vs rendered `100x180` (`webp`, `loading=eager`)

## Proof of Work (`https://nexlevr.janeeshp.com/proof`)
- **Formats:** `{"png": 1, "webp": 137}`
- **Top oversized images (>2x rendered dimensions):**
  - `https://nexlevr.janeeshp.com/optimized/blog/blog-3.png.1080.webp` — natural `1080x608` vs rendered `18x256` (`webp`, `loading=eager(default)`)
  - `https://nexlevr.janeeshp.com/optimized/blog/blog-3.png.1080.webp` — natural `1080x608` vs rendered `18x256` (`webp`, `loading=eager(default)`)
  - `https://nexlevr.janeeshp.com/optimized/blog/blog-3.png.1080.webp` — natural `1080x608` vs rendered `20x256` (`webp`, `loading=eager(default)`)
  - `https://nexlevr.janeeshp.com/optimized/blog/blog-3.png.1080.webp` — natural `1080x608` vs rendered `20x256` (`webp`, `loading=eager(default)`)
  - `https://nexlevr.janeeshp.com/optimized/blog/blog-3.png.1080.webp` — natural `1080x608` vs rendered `20x256` (`webp`, `loading=eager(default)`)

## Blast (`https://nexlevr.janeeshp.com/blast`)
- **Formats:** `{"png": 1, "webp": 16}`
- **Top oversized images (>2x rendered dimensions):**
  - `https://nexlevr.janeeshp.com/optimized/nexlevr-mark.png.828.webp` — natural `809x597` vs rendered `66x48` (`webp`, `loading=eager`)
  - `https://nexlevr.janeeshp.com/optimized/mascot.png.384.webp` — natural `260x480` vs rendered `97x179` (`webp`, `loading=eager`)

## Internship Tasks (`https://nexlevr.janeeshp.com/tasks`)
- **Formats:** `{"png": 1, "webp": 10}`
- **Top oversized images (>2x rendered dimensions):**
  - `https://nexlevr.janeeshp.com/optimized/nexlevr-mark.png.828.webp` — natural `809x597` vs rendered `66x48` (`webp`, `loading=eager`)
  - `https://nexlevr.janeeshp.com/optimized/mascot.png.384.webp` — natural `260x480` vs rendered `97x179` (`webp`, `loading=eager`)

## Rules & Certificate (`https://nexlevr.janeeshp.com/rules`)
- **Formats:** `{"png": 1, "webp": 11, "jpeg": 1}`
- **Top oversized images (>2x rendered dimensions):**
  - `https://nexlevr.janeeshp.com/optimized/GooglePay_QR.png.1080.webp` — natural `1059x1172` vs rendered `352x390` (`webp`, `loading=lazy`)
  - `https://nexlevr.janeeshp.com/optimized/nexlevr-mark.png.828.webp` — natural `809x597` vs rendered `66x48` (`webp`, `loading=eager`)
  - `https://nexlevr.janeeshp.com/optimized/mascot.png.384.webp` — natural `260x480` vs rendered `79x146` (`webp`, `loading=eager`)
  - `https://nexlevr.janeeshp.com/optimized/mascot.png.384.webp` — natural `260x480` vs rendered `97x179` (`webp`, `loading=eager`)

