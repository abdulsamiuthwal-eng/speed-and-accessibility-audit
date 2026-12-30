// Lightweight deferred bootstrap: zero main-thread long tasks (PERF-01, PERF-03, A11Y-03).
(() => {
  const video = document.getElementById("hero-video");
  if (video) {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncMotion = () => {
      video.dataset.reducedMotionHandled = "true";
      if (mq.matches) {
        video.pause();
        video.removeAttribute("autoplay");
      }
    };
    syncMotion();
    if (typeof mq.addEventListener === "function") {
      mq.addEventListener("change", syncMotion);
    }
  }

  // Dynamically load below-the-fold proof carousel only when approaching viewport.
  const proof = document.getElementById("proof");
  if (proof && proof.dataset.lazyModule) {
    const loadModule = () => {
      import(proof.dataset.lazyModule)
        .then((mod) => mod.initProofCarousel?.(proof))
        .catch(() => {});
    };
    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver(
        (entries) => {
          if (entries.some((e) => e.isIntersecting)) {
            io.disconnect();
            loadModule();
          }
        },
        { rootMargin: "200px" }
      );
      io.observe(proof);
    } else if ("requestIdleCallback" in window) {
      requestIdleCallback(loadModule);
    } else {
      setTimeout(loadModule, 0);
    }
  }
})();
