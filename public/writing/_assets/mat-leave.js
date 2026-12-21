document.querySelectorAll(".playClip").forEach((button) => {
  button.addEventListener("click", () => {
    const player = document.createElement("iframe");
    player.title = button.getAttribute("aria-label").replace(/^Play /, "");
    player.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
    player.referrerPolicy = "strict-origin-when-cross-origin";
    player.src = "https://www.youtube-nocookie.com/embed/" + button.dataset.video + "?autoplay=1&playsinline=1";
    button.replaceWith(player);
    player.focus({ preventScroll: true });
  });
});
