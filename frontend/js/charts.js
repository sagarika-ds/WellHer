// charts.js: symptom heatmap by cycle phase and an 8-week trend. Data: /symptoms and /cycles
import { api } from "./api.js";

const PHASES = ["Menstrual", "Follicular", "Ovulation", "Luteal"];
const card = document.createElement("section");
card.className = "card";

function phaseOf(time, cycles) {
  const start = Math.max(...cycles.map((c) => new Date(c.start_date + "T00:00").getTime()).filter((t) => t <= time));
  const day = Math.floor((time - start) / 864e5) + 1;
  if (!Number.isFinite(day) || day > 35) return null; // no period logged close enough
  return day <= 5 ? 0 : day <= 11 ? 1 : day <= 15 ? 2 : 3;
}

function draw(logs, cycles) {
  if (logs.length < 5) {
    card.innerHTML = `<h2>Symptom patterns</h2><p>Log ${5 - logs.length} more symptom(s) to see your charts.</p>`;
    return;
  }
  const rows = {};
  const weeks = Array(8).fill(0);
  for (const l of logs) {
    const time = new Date(l.logged_at).getTime();
    const week = Math.floor((Date.now() - time) / 6048e5);
    if (week >= 0 && week < 8) weeks[7 - week]++;
    const p = phaseOf(time, cycles);
    if (p !== null) (rows[l.symptom_code] ||= [0, 0, 0, 0])[p]++;
  }
  const max = Math.max(1, ...Object.values(rows).flat());
  const heat = Object.entries(rows).map(([code, counts]) =>
    `<tr><th scope="row" style="text-align:left">${code.replace("_", " ")}</th>${counts.map((n) =>
      `<td style="text-align:center;padding:8px;border-radius:8px;background:color-mix(in srgb, var(--accent) ${(n / max) * 60}%, transparent)">${n}</td>`).join("")}</tr>`).join("");
  const tallest = Math.max(1, ...weeks);
  card.innerHTML = `<h2>Symptom patterns</h2>
    <div style="overflow-x:auto"><table style="width:100%"><tr><th></th>${PHASES.map((p) => `<th scope="col">${p}</th>`).join("")}</tr>${heat}</table></div>
    <h2>Symptoms logged per week</h2>
    <div style="display:flex;gap:8px;align-items:flex-end;height:140px">${weeks.map((n) =>
      `<div style="flex:1;text-align:center"><small>${n}</small><div style="height:${(n / tallest) * 100}px;border-radius:8px;background:var(--primary)"></div></div>`).join("")}</div>
    <p class="muted small">Oldest week on the left. Phases are estimates. A pattern does not show what causes a symptom.</p>`;
}

Promise.all([api("/symptoms?limit=200"), api("/cycles?limit=13")]).then(([logs, cycles]) => {
  draw(logs, cycles);
  document.querySelector("main").append(card);
}).catch(() => {}); // signed out or no consent
