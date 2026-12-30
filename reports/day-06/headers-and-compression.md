# Day 6 Headers, Caching & Compression Verification

- **Generated:** `2026-12-30T09:27:28.000Z`
- **Target:** Local harness (`scripts/serve-harness.mjs`)

| Path | Status | Transfer Bytes | Encoding | Vary | Cache-Control | CSP-RO | nosniff |
| --- | ---: | ---: | --- | --- | --- | --- | --- |
| `/baseline/` | 200 | 3265 | `none` | `none` | `none` | `false` | `nosniff` |
| `/fixed/` | 200 | 1704 | `gzip` | `Accept-Encoding` | `none` | `true` | `nosniff` |
| `/fixed/` | 200 | 4216 | `none` | `none` | `none` | `true` | `nosniff` |
| `/fixed/app.js` | 200 | 637 | `gzip` | `Accept-Encoding` | `none` | `true` | `nosniff` |
| `/assets/proof-1-sm.svg` | 200 | 137 | `none` | `none` | `public, max-age=31536000, immutable` | `false` | `none` |
| `/assets/font-1.woff2` | 204 | 0 | `none` | `none` | `public, max-age=31536000, immutable` | `false` | `none` |
