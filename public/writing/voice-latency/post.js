if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const observer = new IntersectionObserver(
    (entries) => {
      for (const { target: video, intersectionRatio } of entries) {
        if (!intersectionRatio) video.pause();
        if (intersectionRatio >= 0.6 && !video.dataset.started) {
          video.dataset.started = "true";
          video.play().catch(() => {});
        }
      }
    },
    { threshold: [0, 0.6] },
  );
  document
    .querySelectorAll("video")
    .forEach((video) => observer.observe(video));
}
