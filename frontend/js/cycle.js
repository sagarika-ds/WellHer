// cycle.js: phase ring and draggable day strip. Data: GET /predictions/cycle
import { api } from "./api.js";
import { startPrivatePage } from "./layout.js";
import { showAlert } from "./ui.js";

const COLORS = ["#b8335f", "#d9822b", "#2f8f83", "#6b3fa0"];
const NAMES = ["Menstrual", "Follicular", "Ovulation window", "Luteal"];
const $ = (id) => document.getElementById(id);

function phaseOf(day, data, length) {
  const ovulation = length - 14;
  if (day <= data.period_days) return 0;
  if (day < ovulation - 2) return 1;
  return day <= ovulation + 1 ? 2 : 3;
}

function draw(data) {
  // With no period logged yet, show a sample 28-day ring and say so.
  const sample = !data.last_start;
  if (sample) data = { ready: false, needed: 0, period_days: 5, last_start: new Date().toLocaleDateString("en-CA") };
  const length = data.ready ? data.length : 28;
  const [y, m, d] = data.last_start.split("-").map(Number);
  const now = new Date();
  const today = Math.round((Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) - Date.UTC(y, m - 1, d)) / 864e5) + 1;
  // A late period keeps counting instead of stopping at the predicted length.
  const days = Array.from({ length: today > length && today <= 60 ? today : length }, (_, i) => i + 1);
  const phases = days.map((n) => phaseOf(n, data, length));
  const C = 2 * Math.PI * 95;

  $("ring").innerHTML = COLORS.map((color, p) => {
    const count = phases.filter((x) => x === p).length;
    return `<circle class="arc" cx="110" cy="110" r="95" stroke="${color}" transform="rotate(-90 110 110)"
      stroke-dasharray="${(count / days.length) * C} ${C}" stroke-dashoffset="${-(phases.indexOf(p) / days.length) * C}"/>`;
  }).join("") + `<circle id="dot" r="12" fill="var(--surface)" stroke="var(--text)" stroke-width="3"/>
    <text id="big" x="110" y="112" font-size="34"></text><text id="small" x="110" y="138" font-size="13"></text>`;

  function select(day) {
    const angle = ((day - 0.5) / days.length) * 2 * Math.PI - Math.PI / 2;
    $("dot").setAttribute("cx", 110 + 95 * Math.cos(angle));
    $("dot").setAttribute("cy", 110 + 95 * Math.sin(angle));
    $("big").textContent = "Day " + day;
    $("small").textContent = NAMES[phases[day - 1]];
    const date = new Date(y, m - 1, d + day - 1).toDateString();
    $("detail").textContent = `${date}: ${NAMES[phases[day - 1]]} phase (estimated).`;
    [...$("strip").children].forEach((b, i) => b.setAttribute("aria-pressed", i === day - 1));
  }

  $("strip").replaceChildren(...days.map((n) => {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = n;
    b.style.borderColor = COLORS[phases[n - 1]];
    b.className = n > today ? "predicted" : "";
    b.onclick = () => select(n);
    return b;
  }));
  const start = Math.min(Math.max(today, 1), days.length);
  select(start);
  $("strip").children[start - 1].scrollIntoView({ inline: "center", block: "nearest" });

  // Touch scrolls natively; this adds dragging with a mouse.
  $("strip").onpointermove = (e) => {
    if (e.pointerType === "mouse" && e.buttons === 1) $("strip").scrollLeft -= e.movementX;
  };

  $("forecast").textContent = data.ready
    ? `Next period around ${data.next_start} (model spread about ${data.spread} days). ${data.note} Your recorded cycle lengths: ${(data.used || []).join(", ")} days (average ${data.average}).`
    : data.needed
      ? `Log ${data.needed} more period(s) for a prediction. The ring assumes 28 days until then.`
      : "The model is not trained yet. The ring assumes 28 days.";
  if (sample) $("forecast").textContent = "Sample ring. Log your first period to see your own cycle.";
}

if (startPrivatePage()) {
  api("/predictions/cycle").then(draw).catch((err) => { showAlert($("message"), err.message); draw({}); });
}
