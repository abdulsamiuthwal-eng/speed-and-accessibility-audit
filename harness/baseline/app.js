// Reproduces PERF-01 (simulated main-thread work) and A11Y-03 (video ignores reduced motion).
(() => {
  const start = performance.now();
  // Simulated 65ms synchronous hydration task to trigger a long task (> 50ms).
  while (performance.now() - start < 65) {
    // intentional busy-wait for baseline reproduction
  }

  const video = document.getElementById("hero-video");
  if (video) {
    // Intentionally ignores prefers-reduced-motion: reduce in baseline fixture.
    video.dataset.reducedMotionHandled = "false";
    video.play().catch(() => {
      // Headless browsers may block autoplay without media stream.
    });
  }
})();
