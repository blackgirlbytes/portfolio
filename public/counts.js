(() => {
  const pages = location.hostname === "blackgirlbytes.github.io";
  if (!pages && !["blackgirlbytes.com", "www.blackgirlbytes.com", "blackgirlbytes-portfolio.vercel.app"].includes(location.hostname)) return;
  const slug = document.currentScript?.dataset.article;
  const footer = document.querySelector("[data-visitors]");
  if (!slug && !footer) return;
  const endpoint = pages ? "https://www.blackgirlbytes.com/api/count" : "/api/count";

  // Five-by-seven LED glyphs. Each row is a bit mask.
  const digits = [
    [14,17,19,21,25,17,14], [4,12,4,4,4,4,14], [14,17,1,2,4,8,31],
    [30,1,1,14,1,1,30], [2,6,10,18,31,2,2], [31,16,16,30,1,1,30],
    [6,8,16,30,17,17,14], [31,1,2,4,8,8,8], [14,17,17,14,17,17,14], [14,17,17,15,1,2,12]
  ];
  function display(n) {
    const label = n.toLocaleString("en-US") + (n === 1 ? " visitor" : " visitors");
    footer.setAttribute("role", "img");
    footer.setAttribute("aria-label", label);
    footer.title = label + " since counting began";
    const panel = document.createElement("span");
    for (const digit of String(n).padStart(7, "0")) {
      const cell = document.createElement("i");
      if (panel.childElementCount < 7 - String(n).length) cell.className = "pad";
      const dots = [];
      digits[digit].forEach((row, y) => {
        for (let x = 0; x < 5; x++) {
          if (row & (16 >> x)) dots.push(x * 3 + "px " + y * 3 + "px");
        }
      });
      cell.style.setProperty("--pixels", dots.join(","));
      panel.append(cell);
    }
    footer.replaceChildren("Visitors", panel);
    footer.hidden = false;
  }

  async function update() {
    const siteKey = "blackgirlbytes:visited";
    const pageKey = "blackgirlbytes:read:" + slug;
    let visitor = false, view = false;
    try {
      visitor = !localStorage.getItem(siteKey);
      view = !!slug && !sessionStorage.getItem(pageKey);
    } catch { /* Storage disabled. Only display existing totals. */ }
    const response = await fetch(endpoint, {
      method: "POST", credentials: "omit", referrerPolicy: "no-referrer",
      body: JSON.stringify({slug, visitor, view}),
    });
    if (response.status !== 200) return;
    const {visitors, views} = await response.json();
    if (!Number.isSafeInteger(visitors)) return;
    try {
      if (visitor) localStorage.setItem(siteKey, "1");
      if (view) sessionStorage.setItem(pageKey, "1");
    } catch { /* No persistent browser storage. */ }
    if (footer) display(visitors);
    if (slug && Number.isSafeInteger(views)) {
      const count = document.createElement("span");
      count.style.whiteSpace = "nowrap";
      count.textContent = " · " + views.toLocaleString("en-US") + (views === 1 ? " view" : " views");
      document.querySelector("time")?.after(count);
    }
  }
  function start() {
    if (document.visibilityState !== "visible") return;
    document.removeEventListener("visibilitychange", start);
    const run = () => navigator.locks ? navigator.locks.request("portfolio-counts", update) : update();
    run().catch(() => {}); // Reading never depends on analytics availability.
  }
  document.addEventListener("visibilitychange", start);
  start();
})();
