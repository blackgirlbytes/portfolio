(() => {
  const ticket = document.querySelector(".ticket");
  ticket.id = "order-ticket";
  const pass = document.createElement("div");
  pass.className = "pass";
  pass.setAttribute("aria-hidden", "true");
  pass.innerHTML = '<div class="tray"><img src="burger.svg" alt=""><img src="burger.svg" alt=""></div>';
  ticket.querySelector(".exchange").before(pass);
})();
