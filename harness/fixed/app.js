// Lightweight deferred bootstrap: zero main-thread long tasks (PERF-01, PERF-03, A11Y-03).
(() => {
  const video = document.getElementById("hero-video");
  const toggleBtn = document.getElementById("video-toggle");
  const motionStatus = document.getElementById("motion-status");
  if (video) {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updateUi = (isPaused, reason) => {
      if (toggleBtn) {
        toggleBtn.setAttribute("aria-pressed", String(isPaused));
        toggleBtn.textContent = isPaused ? "Play showcase video" : "Pause showcase video";
      }
      if (motionStatus) {
        motionStatus.textContent = reason;
      }
    };
    const syncMotion = () => {
      video.dataset.reducedMotionHandled = "true";
      if (mq.matches) {
        video.pause();
        video.removeAttribute("autoplay");
        updateUi(true, "Video paused automatically for prefers-reduced-motion.");
      } else {
        updateUi(video.paused, "");
      }
    };
    syncMotion();
    if (toggleBtn) {
      toggleBtn.addEventListener("click", () => {
        if (video.paused) {
          video.play().catch(() => {});
          updateUi(false, "Showcase video playing.");
        } else {
          video.pause();
          updateUi(true, "Showcase video paused.");
        }
      });
    }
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
