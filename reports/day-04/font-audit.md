# Day 4 — Webfont Inventory, `font-display` & Transfer Audit

Live audit of `https://nexlevr.janeeshp.com/`.

- **Font files downloaded:** 8 (**192.9 KiB** total)
- **Preloaded font links (`rel="preload" as="font"`):** 8
- **Registered `@font-face` loaded vs unloaded:** `6` loaded / `6` unloaded
- **`@font-face` rules not using `swap`/`optional`:** `5`

## Downloaded Font Files

| URL | Size (KiB) | Status | Cache-Control |
| --- | ---: | ---: | --- |
| `https://nexlevr.janeeshp.com/_next/static/media/InterTight-s.p.3fofz6dws3mg0.woff2` | **43.9** | 200 | `public, max-age=31536000, immutable` |
| `https://nexlevr.janeeshp.com/_next/static/media/Satoshi_Medium-s.p.1jgchyhj64537.woff2` | **25.0** | 200 | `public, max-age=31536000, immutable` |
| `https://nexlevr.janeeshp.com/_next/static/media/Satoshi_Regular-s.p.0dvfn5g0xv8bu.woff2` | **24.9** | 200 | `public, max-age=31536000, immutable` |
| `https://nexlevr.janeeshp.com/_next/static/media/Satoshi_Bold-s.p.2_-zzs2una4mm.woff2` | **24.7** | 200 | `public, max-age=31536000, immutable` |
| `https://nexlevr.janeeshp.com/_next/static/media/GeistMono-s.p.0r6juujl39pe6.woff2` | **22.6** | 200 | `public, max-age=31536000, immutable` |
| `https://nexlevr.janeeshp.com/_next/static/media/SpaceGrotesk-s.p.2cyn07wtgehh0.woff2` | **21.8** | 200 | `public, max-age=31536000, immutable` |
| `https://nexlevr.janeeshp.com/_next/static/media/InstrumentSerif_Italic-s.p.3j3877k49yy0l.woff2` | **15.3** | 200 | `public, max-age=31536000, immutable` |
| `https://nexlevr.janeeshp.com/_next/static/media/InstrumentSerif_Regular-s.p.1g73gv09-xcb6.woff2` | **14.7** | 200 | `public, max-age=31536000, immutable` |

## `@font-face` Rules

| Family | Weight | `font-display` | Unicode Range |
| --- | --- | --- | --- |
| `geistMono` | `100 900` | `swap` | `full` |
| `geistMono Fallback` | `400` | `auto (default)` | `full` |
| `spaceGrotesk` | `400 700` | `swap` | `full` |
| `spaceGrotesk Fallback` | `400` | `auto (default)` | `full` |
| `satoshi` | `400` | `swap` | `full` |
| `satoshi` | `500` | `swap` | `full` |
| `satoshi` | `700` | `swap` | `full` |
| `satoshi Fallback` | `400` | `auto (default)` | `full` |
| `display` | `400 800` | `swap` | `full` |
| `display Fallback` | `400` | `auto (default)` | `full` |
| `serif` | `400` | `swap` | `full` |
| `serif` | `400` | `swap` | `full` |
| `` | `400` | `auto (default)` | `full` |
