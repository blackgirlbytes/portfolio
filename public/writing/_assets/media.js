document.querySelectorAll("button.watch-original").forEach((button) => {
  button.addEventListener("click", () => {
    const video = document.createElement("iframe");
    video.title = button.getAttribute("aria-label").replace(/^Play /, "");
    video.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
    video.referrerPolicy = "strict-origin-when-cross-origin";
    video.src = "https://www.youtube-nocookie.com/embed/" + button.dataset.clip
      + "?autoplay=1&playsinline=1&start=" + button.dataset.start;
    button.replaceWith(video);
    video.focus({ preventScroll: true });
  });
});
