/* Projects in detail: theme toggle, mobile menu, footer year, current project in the index */
(() => {
  const root = document.documentElement;
  document.getElementById("modeToggle")?.addEventListener("click", () => {
    const next = root.getAttribute("data-ui") === "dark" ? "light" : "dark";
    root.setAttribute("data-ui", next);
    try { localStorage.setItem("skv-ui", next); } catch (e) { /* storage blocked */ }
  });

  const nav = document.querySelector(".nav");
  const toggle = document.getElementById("navToggle");
  const setMenu = (open) => {
    nav.classList.toggle("menu-open", open);
    toggle.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", String(open));
  };
  toggle?.addEventListener("click", () => setMenu(!nav.classList.contains("menu-open")));
  document.querySelectorAll(".nav-links a").forEach(a => a.addEventListener("click", () => setMenu(false)));

  const year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();

  const links = [...document.querySelectorAll(".pd-toc a")];
  const items = links.map(a => document.getElementById(a.hash.slice(1)));
  const spy = () => {
    let i = 0;
    items.forEach((el, n) => { if (el.getBoundingClientRect().top < 160) i = n; });
    links.forEach((a, n) => a.classList.toggle("is-current", n === i));
  };
  window.addEventListener("scroll", spy, { passive: true });
  spy();
})();
