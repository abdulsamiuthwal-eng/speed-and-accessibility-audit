# Patch 03 — Webfont Subsetting & Preload Trimming (`PERF-06`)

## Problem (Verified Day 4)
- Every route downloads **8 full-range WOFF2 files (`192.9 KiB`)** across 5 font families (`InterTight`, `Satoshi` ×3, `GeistMono`, `SpaceGrotesk`, `InstrumentSerif` ×2), all with `rel="preload"` and `unicode-range: full`.
- `5` fallback/blank `@font-face` entries omit `font-display: swap` or `optional`.

## Drop-In Changes
1. Switch Google Fonts imports to `next/font/google` with `subsets: ["latin"]`, `display: "swap"`, and `preload: false` for secondary/display fonts (`InstrumentSerif`, `SpaceGrotesk`, `GeistMono`).
2. Keep at most **2–3 preloaded primary weights** (body + display heading) on `/`.
3. Add `font-display: swap` explicitly on any remaining local `@font-face` declarations for `Satoshi`.
```ts
import { Inter_Tight, Space_Grotesk, Instrument_Serif } from "next/font/google";

export const interTight = Inter_Tight({
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  display: "swap",
  preload: true,
});

export const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["500", "700"],
  display: "swap",
  preload: false,
});

export const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: ["400"],
  display: "swap",
  preload: false,
});
```

## Rollout & Verification
- **Risk:** Low (Latin subsetting + `font-display: swap`).
- **Verify:** Re-run `npm run audit:d4:fonts` and confirm `<= 3` preloaded WOFF2 files and `0` missing `font-display` rules.
