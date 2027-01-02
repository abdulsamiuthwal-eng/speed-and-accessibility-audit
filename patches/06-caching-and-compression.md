# Patch 06 — Immutable Caching, Compression & Security Headers (`PERF-04`, `PERF-06`, `SEC-01`)

## Drop-In `next.config.mjs` Headers
```js
/** @type {import('next').NextConfig} */
const nextConfig = {
  compress: true,
  poweredByHeader: false,
  async headers() {
    return [
      {
        source: "/assets/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Content-Security-Policy-Report-Only",
            value:
              "default-src 'self'; img-src 'self' data: https:; media-src 'self'; font-src 'self'; style-src 'self' 'unsafe-inline'; script-src 'self' 'unsafe-inline'",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
```

## Verification Checklist
- Confirm `content-encoding: gzip` or `br` and `vary: Accept-Encoding` on HTML/CSS/JS/SVG responses.
- Confirm hashed static assets return `cache-control: public, max-age=31536000, immutable`.
- Monitor `Content-Security-Policy-Report-Only` violations for 7 days before enforcing.

## Rollout & Verification
- **Risk:** Low (`Report-Only` CSP has zero blocking impact).
- **Verify:** Run `node scripts/check-headers-harness.mjs` against staging to confirm `gzip`/`br`, `Vary: Accept-Encoding`, and `immutable` headers.
