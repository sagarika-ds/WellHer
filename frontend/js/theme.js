// theme.js: light/dark mode. Loaded in <head> so the page never flashes the wrong theme.
(function () {
  let saved = null;
  try { saved = localStorage.getItem("theme"); } catch {}
  const root = document.documentElement;
  root.dataset.theme = saved || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");

  document.addEventListener("DOMContentLoaded", () => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "btn btn-secondary btn-small";
    const label = () => { button.textContent = root.dataset.theme === "dark" ? "Light mode" : "Dark mode"; };
    button.onclick = () => {
      root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
      try { localStorage.setItem("theme", root.dataset.theme); } catch {}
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
