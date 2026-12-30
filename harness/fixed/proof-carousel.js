// Lazy-loaded below-the-fold proof carousel enhancement (PERF-01, PERF-03).
export function initProofCarousel(root) {
  if (!root || root.dataset.carouselReady === "true") return;
  root.dataset.carouselReady = "true";
  const count = root.querySelectorAll("img").length;
  root.setAttribute("data-proof-count", String(count));
}
