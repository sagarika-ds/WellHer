// twin.js: a greeting girl who says the current phase, and phase-coloured day cards.
import { api } from "./api.js";
import { startPrivatePage } from "./layout.js";
import { showAlert } from "./ui.js";

const $ = (id) => document.getElementById(id);
const iso = (d) => new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
const parse = (s) => new Date(s + "T00:00");
let cycles = [], logs = [], forecast = {}, shown = new Date();
const eye = (x) => `<g transform="translate(${x} 108)">
  <g class="shut" fill="none" stroke="#4a2a5e" stroke-width="2.5" stroke-linecap="round"><path d="M-13 0Q0 10 13 0M-9 5l-3 5M0 6v6M9 5l3 5"/></g>
  <g class="open"><path d="M-14 1Q0-12 14 1Q0 11-14 1Z" fill="#fff"/><circle r="6.5" fill="#7b5cd6"/><circle r="3" fill="#24123a"/><circle cx="2.5" cy="-2.5" r="1.8" fill="#fff"/>
  <path d="M-14 1Q0-13 14 1l4-5" fill="none" stroke="#4a2a5e" stroke-width="2.5" stroke-linecap="round"/></g></g>`;
function phase(date) {
  const start = cycles.map((c) => parse(c.start_date)).filter((s) => s <= date).sort((a, b) => b - a)[0];
  if (!start) return null;
  const day = Math.round((date - start) / 864e5) + 1, length = forecast.length || 28;
  if (day > length + 7) return null;
  return day <= (forecast.period_days || 5) ? 0 : day < length - 16 ? 1 : day <= length - 13 ? 2 : 3;
}

const NAMES = ["Menstrual", "Follicular", "Ovulation", "Luteal"];
const COLORS = ["#b8335f", "#b86a1c", "#22766b", "#5f3894"];
function girl() {
  const today = parse(iso(new Date())), now = phase(today);
  const starts = cycles.map((c) => parse(c.start_date)).filter((d) => d <= today);
  const day = starts.length ? Math.round((today - Math.max(...starts)) / 864e5) + 1 : null;
  const length = forecast.length || 28;
  const week = Array.from({ length: 7 }, (_, i) => new Date(today.getFullYear(), today.getMonth(), today.getDate() + i - 3));
  const arc = (from, to, color) => `<circle cx="150" cy="150" r="136" fill="none" stroke="${color}" stroke-width="12" stroke-linecap="round"
    pathLength="${length}" stroke-dasharray="${Math.max(0.1, to - from - 0.9)} ${length}" stroke-dashoffset="${-from}" transform="rotate(-90 150 150)"/>`;
  const period = forecast.period_days || 5, ov = length - 14;
  const angle = ((Math.min(day || 1, length) - 0.5) / length) * 2 * Math.PI - Math.PI / 2;
  $("girl").innerHTML = `<style>.angel .open,.angel:hover .shut{display:none}.angel:hover .open{display:inline}</style>
  <div style="display:grid;grid-template-columns:repeat(7,1fr);gap:4px">${week.map((d, i) =>
    `<div style="padding:6px 0;border-radius:10px;border:1px solid ${i === 3 ? "#e7c27d" : "transparent"};background:${phase(d) === null ? "transparent" : COLORS[phase(d)] + "66"}">
     <small>${i === 3 ? "Today" : d.toLocaleString("en", { weekday: "short" })}</small><br><b>${d.getDate()}</b></div>`).join("")}</div>
  <div style="position:relative;width:min(320px,100%);margin:16px auto;aspect-ratio:1">
    <svg viewBox="0 0 300 300" style="position:absolute;inset:0">${arc(0, period, COLORS[0])}${arc(period, ov - 2, COLORS[1])}${arc(ov - 2, ov + 1, COLORS[2])}${arc(ov + 1, length, COLORS[3])}
      ${day ? `<circle cx="${150 + 136 * Math.cos(angle)}" cy="${150 + 136 * Math.sin(angle)}" r="12" fill="#fff3d1" stroke="#e7c27d" stroke-width="3"/>` : ""}</svg>
    <div style="position:absolute;inset:11%">
      <div style="font-size:2rem;font-weight:800">${day ? "Day " + day : "Day –"}</div>
      <div>${now === null ? "Log your period" : "Hey, it’s our " + NAMES[now] + " phase"}</div>
      <div style="width:66%;margin:auto"><svg class="angel" viewBox="0 0 240 230" style="display:block;width:min(260px,100%);margin:auto" role="img" aria-label="Girl waving hello">
  <ellipse cx="120" cy="20" rx="42" ry="9" fill="none" stroke="#ffd98a" stroke-width="4"/>
  <g fill="#e9ddff" opacity=".75"><path d="M60 140Q0 60 8 150Q14 205 70 188Z"/><path d="M180 140Q240 60 232 150Q226 205 170 188Z"/></g>
  <path d="M55 115Q50 32 120 34Q192 32 186 118Q184 170 205 214Q165 222 150 180L90 180Q75 222 35 214Q58 170 55 115Z" fill="#8a4f7d"/>
  <path d="M108 160h24v30q-12 10-24 0Z" fill="#f2c4ae"/>
  <path d="M72 100Q74 52 120 52Q166 52 168 100Q166 148 120 174Q74 148 72 100Z" fill="#ffd9c4"/>
  <path d="M70 108Q66 50 122 46Q174 48 170 108Q152 94 140 66Q116 96 70 108Z" fill="#8a4f7d"/>
  <path d="M84 94q12-8 24-2M132 92q12-6 24 2" fill="none" stroke="#7a4670" stroke-width="2"/>${eye(96)}${eye(144)}
  <path d="M120 112q-2 12-5 17q4 3 8 1" fill="none" stroke="#d99b87" stroke-width="2"/>
  <path d="M106 143q7-7 14-2q7-5 14 2q-14 15-28 0Z" fill="#e0648c"/>
  <g fill="#ff8fb8" opacity=".35"><ellipse cx="91" cy="130" rx="11" ry="6"/><ellipse cx="149" cy="130" rx="11" ry="6"/></g>
  <path d="M80 230q4-40 40-42q36 2 40 42Z" fill="#f4ecff"/>
<g class="wave"><path d="M180 212Q214 196 212 150" fill="none" stroke="#f4ecff" stroke-width="15" stroke-linecap="round"/><ellipse cx="212" cy="138" rx="12" ry="16" fill="#ffd9c4"/></g></svg></div>
    </div>
  </div>
  <a class="btn" href="log.html">+ Log period</a>`;
}

// 3D day cards: the chosen day faces you, neighbours turn away on both sides.
const cards = Array.from({ length: 9 }, () => $("cal").appendChild(document.createElement("div")));

function calendar() {
  $("month").textContent = shown.toLocaleString("en", { month: "long", year: "numeric" });
  const next = forecast.next_start && parse(forecast.next_start);
  cards.forEach((card, i) => {
    const off = i - 4;
    const date = new Date(shown.getFullYear(), shown.getMonth(), shown.getDate() + off);
    const recorded = cycles.some((c) => date >= parse(c.start_date) && date <= parse(c.end_date || c.start_date));
    const predicted = next && date >= next && (date - next) / 864e5 < forecast.period_days;
    const p = phase(date);
    const symptoms = [...new Set(logs.filter((l) => iso(new Date(l.logged_at)) === iso(date)).map((l) => l.symptom_code.replace("_", " ")))];
    card.className = "day " + (recorded ? "p0" : p === null ? "" : "p" + p) + (predicted ? " next" : "");
    card.innerHTML = `${date.toLocaleString("en", { weekday: "long" })}<b>${date.getDate()}</b>
      <div>${recorded ? "Period" : predicted ? "Predicted period" : p === null ? "No data" : ["Menstrual", "Follicular", "Ovulation", "Luteal"][p] + " (estimate)"}</div>
      <small>${symptoms.join(", ")}</small>`;
    card.style.transform = `translateX(${off * 95}px) translateZ(${-Math.abs(off) * 90}px) rotateY(${-Math.sign(off) * 45}deg)`;
    card.style.opacity = Math.abs(off) > 2 ? 0 : 1 - Math.abs(off) * 0.25;
    card.style.zIndex = 10 - Math.abs(off);
  });
}

const step = (days) => { shown = new Date(shown.getFullYear(), shown.getMonth(), shown.getDate() + days); calendar(); };
const move = (n) => { shown = new Date(shown.getFullYear(), shown.getMonth() + n, 1); calendar(); };
$("prev").onclick = () => move(-1);
$("next").onclick = () => move(1);
let x = null;
$("cal").onpointerdown = (e) => { x = e.clientX; $("cal").setPointerCapture(e.pointerId); };
$("cal").onpointermove = (e) => {
  if (x === null || Math.abs(e.clientX - x) < 50) return;
  step(e.clientX < x ? 1 : -1);
  x = e.clientX;
};
$("cal").onpointerup = $("cal").onpointercancel = () => { x = null; };
$("cal").onkeydown = (e) => { if (e.key === "ArrowLeft") step(-1); if (e.key === "ArrowRight") step(1); };

async function load() {
  [cycles, logs] = await Promise.all([api("/cycles?limit=13"), api("/symptoms?limit=200")]);
  forecast = await api("/predictions/cycle").catch(() => ({}));
  girl(); calendar();
}
if (startPrivatePage()) load().catch((e) => showAlert($("message"), e.message));
