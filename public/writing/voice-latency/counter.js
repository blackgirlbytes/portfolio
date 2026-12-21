// Replay the measured medians. No live model calls.
(() => {
  for (const item of document.querySelectorAll(".options li")) {
    if (item.textContent.includes("☑")) item.classList.add("picked");
  }
  const table = document.querySelector("article table");
  const rows = Array.from(table.rows).slice(1);
  for (const row of rows) {
    row.cells[1].style.setProperty("--accuracy", row.cells[1].textContent.trim());
  }
  const demo = document.createElement("figure");
  demo.className = "timing";
  demo.id = "compare";
  demo.innerHTML = "<figcaption>Median model response times · real-time replay</figcaption>";
  const lanes = rows.slice(0, 2).map(row => {
    const lane = document.createElement("div");
    lane.className = "lane";
    lane.innerHTML = '<span></span><time></time><i aria-hidden="true"></i>';
    lane.querySelector("span").textContent = row.cells[0].textContent;
    const time = lane.querySelector("time");
    const label = row.cells[2].textContent.trim();
    time.textContent = label;
    const ms = Number.parseInt(label.replaceAll(",", ""), 10);
    time.dateTime = "PT" + ms / 1000 + "S";
    demo.append(lane);
    return {lane, ms};
  });
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = "Compare the wait";
  let running = false;
  button.addEventListener("click", () => {
    if (running) return;
    running = true;
    button.textContent = "Waiting for both…";
    for (const {lane, ms} of lanes) {
      lane.classList.add("waiting");
      setTimeout(() => {
        lane.classList.remove("waiting");
        if (!demo.querySelector(".waiting")) {
          running = false;
          button.textContent = "Replay the wait";
        }
      }, ms);
    }
  });
  demo.append(button);
  table.after(demo);
})();
