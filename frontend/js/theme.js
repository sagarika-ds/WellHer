// theme.js: light/dark mode. Loaded in <head> so the page never flashes the wrong theme.
(function () {
  let saved = null;
  try { saved = localStorage.getItem("theme2"); } catch {}
  const root = document.documentElement;
  root.dataset.theme = saved || (window.top !== window ? "dark" : "light");

  document.addEventListener("DOMContentLoaded", () => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "btn btn-secondary btn-small";
    const label = () => { button.textContent = root.dataset.theme === "dark" ? "Light mode" : "Dark mode"; };
    button.onclick = () => {
      root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
      try { localStorage.setItem("theme2", root.dataset.theme); } catch {}
      label();
    };
    label();
    const header = document.querySelector(".site-header .container");
    if (!header) button.style.cssText = "position:fixed;right:12px;bottom:12px";
    (header || document.body).appendChild(button);
  });
})();

// Inside the 3D universe a page is shown as a floating panel, without its own header.
if (window.top !== window) document.documentElement.classList.add("embedded");

if (window.top !== window) {
  const root = document.documentElement;
    root.dataset.world = location.pathname.split("/").pop().replace(".html", "");
  document.addEventListener("pointermove", (e) => {
    for (const card of document.querySelectorAll(".card")) card.style.transform = "";
    const card = e.target.closest?.(".card");
    if (!card || e.target.closest("input, select, textarea, #cal")) return;
    const r = card.getBoundingClientRect();
    card.style.transform = `perspective(900px) rotateY(${((e.clientX - r.left) / r.width - 0.5) * 5}deg) rotateX(${(0.5 - (e.clientY - r.top) / r.height) * 4}deg) translateZ(8px)`;
  });
}

document.head.append(Object.assign(document.createElement("link"), { rel: "stylesheet",
  href: "https://fonts.googleapis.com/css2?family=Nunito:wght@500;700;800&display=swap" }));

// The plain address opens the universe.
if (window.top === window && ["/", "/index.html"].includes(location.pathname)) location.replace("/universe.html");
