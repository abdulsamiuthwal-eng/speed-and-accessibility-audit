# Patch 01 — Hero Video Transcoding, `preload="none"` & Reduced Motion (`PERF-02`, `A11Y-03`)

## Problem (Verified Days 1–4)
- Active `/hero-film-v3.mp4` transfers **`4,847.8 KiB` (`4.73 MiB`)** with `preload="auto"` (`+343.2 KiB` heavier than Day 1's `hero-film-v2.mp4`).
- `hero-film-v3-poster.jpg` returns `404`; the hero falls back to `hero-film-v2-poster.jpg`.
- Under `prefers-reduced-motion: reduce`, Web Animations drop `20 → 2`, but `<video>` keeps playing with `controls=false`.

## Drop-In Replacement (`HeroVideo.tsx`)
```tsx
"use client";
import { useEffect, useRef, useState } from "react";

export function HeroVideo() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => {
      setReducedMotion(mq.matches);
      if (mq.matches) videoRef.current?.pause();
    };
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  return (
    <div className="space-y-2">
      <video
        ref={videoRef}
        poster="/hero-film-v3-poster.webp"
        preload={reducedMotion ? "none" : "metadata"}
        autoPlay={!reducedMotion}
        muted
        loop={!reducedMotion}
        playsInline
        controls
        width={1280}
        height={720}
        aria-label="NexLevr product showcase film"
      >
        <source src="/hero-film-v3.av1.mp4" type='video/mp4; codecs="av01.0.05M.08"' />
        <source src="/hero-film-v3.webm" type="video/webm" />
        <source src="/hero-film-v3-720p.mp4" type="video/mp4" />
      </video>
      <span role="status" aria-live="polite" className="sr-only">
        {reducedMotion ? "Showcase video paused for reduced motion." : ""}
      </span>
    </div>
  );
}
```

## Transcode Command (`ffmpeg`)
```bash
# Target <= 1.5 MiB MP4 + <= 1.0 MiB WebM (720p, stripped audio)
ffmpeg -i hero-film-v3.mp4 -an -vf "scale=1280:-2" -c:v libx264 -crf 28 -movflags +faststart hero-film-v3-720p.mp4
ffmpeg -i hero-film-v3.mp4 -an -vf "scale=1280:-2" -c:v libvpx-vp9 -crf 34 -b:v 0 hero-film-v3.webm

# Generate matching poster frame so /hero-film-v3-poster.webp never 404s
ffmpeg -i hero-film-v3.mp4 -ss 00:00:01 -vframes 1 -vf "scale=1280:-2" -c:v libwebp -q:v 80 hero-film-v3-poster.webp
```

## Rollout & Verification
- **Risk:** Low (additive poster + `prefers-reduced-motion` guard).
- **Verify:** Confirm `/hero-film-v3-poster.webp` returns `200`, video `preload="none"` under reduced motion, and `video.paused === true` in Playwright.
