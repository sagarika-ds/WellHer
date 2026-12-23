// badges.js: logging streak and achievements, worked out from your saved records.
import { api } from "./api.js";

function longestAndCurrent(times) {
  const days = [...new Set(times.map((t) => {
    const d = new Date(t);
    return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5;
  }))].sort((a, b) => a - b);
  let run = 0, best = 0;
  days.forEach((day, i) => {
    run = i && day - days[i - 1] === 1 ? run + 1 : 1;
    best = Math.max(best, run);
  });
  const now = new Date();
  const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 864e5;
  return { best, current: days.length && today - days.at(-1) <= 1 ? run : 0 };
}

Promise.all([api("/symptoms?limit=200"), api("/cycles?limit=13")]).then(([logs, cycles]) => {
  const { best, current } = longestAndCurrent(logs.map((l) => l.logged_at));
  const badges = [
    ["🌸", "First cycle logged", cycles.length, 1],
    ["🔥", "7-day wellness streak", best, 7],
    ["📝", "Consistent symptom tracker", logs.length, 20],
    ["🌙", "Three cycles recorded", cycles.length, 3],
  ];
  const card = document.createElement("section");
  card.className = "card";
  card.innerHTML = `<h2>Your progress</h2>
    <p>${current ? `🔥 ${current}-day logging streak. Lovely work.` : "Log something today to start a streak."}</p>
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(9rem,1fr));gap:12px">${badges.map(([icon, name, have, need]) =>
      `<div style="text-align:center;padding:12px;border-radius:18px;border:2px solid ${have >= need ? "var(--primary)" : "var(--border)"}">
        <div style="font-size:2.2rem;${have >= need ? "" : "filter:grayscale(1);opacity:.45"}">${icon}</div>
        <strong>${name}</strong><div class="muted small">${have >= need ? "Earned" : `${have} of ${need}`}</div></div>`).join("")}</div>`;
  document.querySelector("main").append(card);
}).catch(() => {}); // signed out or no consent
