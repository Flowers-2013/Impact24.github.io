// Data curentă în top bar + anul în footer
(function setDates() {
  const dateEl = document.getElementById("currentDate");
  const yearEl = document.getElementById("yearNow");

  if (dateEl) {
    const now = new Date();
    const formatted = now.toLocaleDateString("ro-RO", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });
    // Capitalize first letter
    dateEl.textContent = formatted.charAt(0).toUpperCase() + formatted.slice(1);
  }

  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
})();

// Dropdown Rubrici (open/close)
(function dropdownRubrici() {
  const btn = document.querySelector(".nav__btn");
  const menu = document.getElementById("rubriciMenu");
  if (!btn || !menu) return;

  function closeMenu() {
    menu.style.display = "none";
    btn.setAttribute("aria-expanded", "false");
  }

  function openMenu() {
    menu.style.display = "block";
    btn.setAttribute("aria-expanded", "true");
  }

  btn.addEventListener("click", (e) => {
    e.preventDefault();
    const expanded = btn.getAttribute("aria-expanded") === "true";
    expanded ? closeMenu() : openMenu();
  });

  document.addEventListener("click", (e) => {
    const isInside = menu.contains(e.target) || btn.contains(e.target);
    if (!isInside) closeMenu();
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeMenu();
  });
})();