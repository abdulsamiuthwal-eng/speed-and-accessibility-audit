# Patch 02 — Sub-Route Image Sizing, Dimensions & Lazy Loading (`PERF-05`)

## Problem (Verified Day 4)
- Across 5 routes (`189` images), **`140` exceed 2× rendered size**.
- `/proof` alone loads **`138` images** (`130` oversized, **`128` missing explicit `width`/`height`**).
- Global `nexlevr-mark.png.828.webp` (`809×597` → `66×48`) and `mascot.png.384.webp` (`260×480` → `~97×179`) are oversized on all 5 routes.
- `/rules` serves `GooglePay_QR.png.1080.webp` (`1059×1172` → `352×390`).

## Drop-In Changes
1. Replace raster `nexlevr-mark.png` with an inline or static **SVG logo**.
2. Add explicit `width`, `height`, `loading="lazy"`, and `decoding="async"` on every `/proof` strip thumbnail:
```tsx
<Image
  src={item.thumbnail}
  alt={item.title}
  width={64}
  height={256}
  sizes="(max-width: 640px) 24px, 64px"
  loading="lazy"
  decoding="async"
  className="object-cover"
/>
```
3. Serve a `384px`-wide QR variant on `/rules` (`width={352} height={390}`).
4. Update `next.config.mjs` `images.deviceSizes` / `imageSizes` to include `32, 64, 96, 128, 256, 384`.

## Rollout & Verification
- **Risk:** Low (explicit `width`/`height` + `loading="lazy"` on below-fold strips).
- **Verify:** Re-run `npm run audit:d4:images` on staging and confirm `0` missing dimensions and `< 5%` oversized images.
