# Patch 04 — JS Code Splitting, `/tasks` Pagination & CSP Report-Only (`PERF-01`, `PERF-03`, `PERF-07`, `SEC-01`)

## Problems (Verified Days 1–4)
- `216.4 KiB` desktop / `72.1 KiB` mobile unused JS + `13.8 KiB` legacy polyfills; `4` identically sized `167.8 KiB` JS chunks across routes.
- `/tasks` serves `297.4 KiB` decoded HTML and `68` requests (`41` third-party).
- No `Content-Security-Policy` header on `www.nexlevr.app` or `nexlevr.janeeshp.com`.

## Drop-In Changes
1. **Dynamic-import below-fold & modal client components:**
```tsx
import dynamic from "next/dynamic";
const ProofCarousel = dynamic(() => import("./ProofCarousel"), { ssr: false });
```
2. **Modernize `browserslist` in `package.json`** to remove `13.8 KiB` legacy polyfills:
```json
"browserslist": ["defaults and fully supports es6-module", "not dead"]
```
3. **Paginate or virtualize `/tasks`** (render first 12 roles on initial SSR, fetch details on expand).
4. **Phased `Content-Security-Policy-Report-Only` header (`next.config.mjs` / Cloudflare Transform Rule):**
```http
Content-Security-Policy-Report-Only: default-src 'self'; img-src 'self' data: https:; media-src 'self'; font-src 'self'; style-src 'self' 'unsafe-inline'; script-src 'self' 'unsafe-inline'
```

## Rollout & Verification
- **Risk:** Medium (bundle split + phased `Content-Security-Policy-Report-Only`).
- **Verify:** Inspect `next build` bundle analyzer for duplicated `167.8 KiB` chunks and monitor CSP reports for 7 days before enforcing.
