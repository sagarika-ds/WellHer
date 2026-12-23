// hormones.js: illustrative hormone pattern over a typical 28-day cycle. Not measured from the user.
const bump = (day, peak, width, height) => height * Math.exp(-(((day - peak) / width) ** 2));
const curves = [
  ["Estrogen", "#e0567f", (d) => 0.15 + bump(d, 13, 3, 0.75) + bump(d, 21, 4, 0.35)],
  ["Progesterone", "#9467d6", (d) => 0.05 + bump(d, 21, 4.5, 0.8)],
  ["LH", "#38a89a", (d) => 0.1 + bump(d, 14, 1.2, 0.85)],
];
const x = (d) => 10 + ((d - 1) / 27) * 300;
const y = (f, d) => 130 - f(d) * 110;
const pts = (f) => Array.from({ length: 271 }, (_, i) => 1 + i / 10).map((d) => `${x(d)},${y(f, d)}`).join(" ");
const lines = curves.map(([, color, f], i) => `
  <polyline fill="none" stroke="#000" opacity=".18" stroke-width="2" transform="translate(2 4)" points="${pts(f)}"/>
  <polyline class="trail" pathLength="1" stroke-dasharray="1" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round"
    style="filter:drop-shadow(0 0 2px ${color})" points="${pts(f)}"/>`).join("");
const card = document.createElement("section");
card.className = "card";
card.style.perspective = "700px";
card.innerHTML = `<h2>Typical hormone pattern</h2>
  <p id="h-label" role="status" style="font-size:1.15rem;font-weight:700;text-align:center">Point at or drag across the chart.</p>
  <svg viewBox="0 0 320 140" tabindex="0" style="width:100%;overflow:visible;touch-action:pan-y;cursor:crosshair;"
    role="img" aria-label="Typical estrogen, progesterone and LH levels over 28 days">
    ${[["Menstrual", 1, 5.5, "#e0567f"], ["Follicular", 5.5, 11.5, "#eea04b"], ["Ovulation", 11.5, 16.5, "#38a89a"], ["Luteal", 16.5, 28, "#9467d6"]].map(([n, from, to, c]) =>
      `<rect x="${x(from)}" y="0" width="${x(to) - x(from) - 2}" height="138" rx="8" fill="${c}" opacity=".10"/><text x="${(x(from) + x(to)) / 2}" y="11" font-size="8.5" text-anchor="middle" fill="var(--text)">${n}</text>`).join("")}
    <line id="h-guide" y1="10" y2="135" stroke="var(--muted)" stroke-dasharray="3" opacity="0"/>${lines}
  </svg>
  <div style="position:relative;height:1.5rem;font-size:1rem;font-weight:700;color:var(--text)">${[1, 5, 10, 14, 19, 23, 28].map((d) =>
    `<span style="position:absolute;left:${(x(d) / 320) * 100}%;transform:translateX(-50%)">${d}</span>`).join("")}</div>
  <div style="text-align:center;font-weight:600">Cycle day</div>
  <p>${curves.map(([name, color]) => `<span style="color:${color}">●</span> ${name}`).join(" &nbsp; ")}</p>
  <p class="muted small">A general illustration for a 28-day cycle. WellHer does not measure your hormones.</p>`;
document.querySelector("main").append(card);

const svg = card.querySelector("svg"), guide = card.querySelector("#h-guide");
let running = false;

// Each line is drawn from day 1 to day 28.
function shoot() {
  if (running || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  running = true;
  let begin;
  requestAnimationFrame(function frame(now) {
    begin ??= now;
    const t = Math.min(1, (now - begin) / 1600);
    card.querySelectorAll(".trail").forEach((line, i) => {
      line.style.strokeDashoffset = 1 - t;
    });
    if (t < 1) requestAnimationFrame(frame);
    else running = false;
  });
}

function point(e) {
  const box = card.getBoundingClientRect(), width = svg.clientWidth;
  const left = box.left + (box.width - width) / 2; // measured on the card, which does not tilt
  const px = ((e.clientX - left) / width) * 320;
  const day = Math.min(28, Math.max(1, Math.round(1 + ((px - 10) / 300) * 27)));
  const phase = day <= 5 ? "Menstrual" : day <= 11 ? "Follicular" : day <= 16 ? "Ovulation" : "Luteal";
  card.querySelector("#h-label").textContent = `Day ${day} · ${phase} phase (typical)`;
  guide.setAttribute("x1", x(day));
  guide.setAttribute("x2", x(day));
  guide.setAttribute("opacity", 1);
}

svg.onpointerenter = shoot;
svg.onpointerdown = (e) => { shoot(); point(e); };
svg.onpointermove = point;
svg.onfocus = shoot;
