const tabs = document.querySelectorAll(".tabs button");
tabs.forEach(
  (button, index) =>
    (button.onclick = () => {
      tabs.forEach((tab) =>
        tab.setAttribute("aria-pressed", String(button === tab)),
      );
      document.querySelector("#history").hidden = !index;
      document.querySelector(".answer span").textContent = index
        ? "Two cheeseburgers coming right up!"
        : "Two of what?";
    }),
);
const copy = document.querySelector("#copy");
copy.onclick = async () => {
  try {
    await navigator.clipboard.writeText(
      document.querySelector("pre code").textContent,
    );
    copy.textContent = "Copied!";
  } catch {
    const range = document.createRange();
    range.selectNodeContents(document.querySelector("pre code"));
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    copy.textContent = "Code selected";
  }
  setTimeout(() => (copy.textContent = "Copy code"), 2000);
};
if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const started = new WeakSet();
  const observer = new IntersectionObserver(
    (entries) => {
      for (const { target, intersectionRatio } of entries) {
        if (intersectionRatio === 0) target.pause();
        if (intersectionRatio >= 0.65 && !started.has(target)) {
          started.add(target);
          target.play().catch(() => {});
        }
      }
    },
    { threshold: [0, 0.65] },
  );
  document
    .querySelectorAll("video")
    .forEach((video) => observer.observe(video));
}
