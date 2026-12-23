// countdown.js: days until the predicted next period. Data: GET /predictions/cycle
import { api } from "./api.js";

const card = document.createElement("section");
card.className = "card";
card.style.textAlign = "center";
card.setAttribute("aria-live", "polite");

function show(big, small) {
  card.innerHTML = `<div style="font-size:4rem;font-weight:700;color:var(--primary)">${big}</div><p>${small}</p>`;
}

Promise.all([api("/predictions/cycle"), api("/cycles?limit=13")]).then(([p, cycles]) => {
  let next = p.next_start, basis = (p.method + ", from your cycles of " + (p.used || []).join(", ") + " days");
  if (!p.ready && p.last_start) {
    // Too little history for the model: use your own average gap, else a typical 28 days.
    const starts = cycles.map((c) => Date.parse(c.start_date)).sort((a, b) => a - b);
    const gaps = starts.slice(1).map((t, i) => (t - starts[i]) / 864e5).filter((g) => g >= 15 && g <= 60);
    const length = gaps.length ? Math.round(gaps.reduce((a, b) => a + b, 0) / gaps.length) : 28;
    next = new Date(Date.parse(p.last_start) + length * 864e5).toISOString().slice(0, 10);
    basis = gaps.length ? "rough estimate from your average cycle" : "rough estimate assuming a 28-day cycle";
  }
  if (!next) {
    show("–", "Log your last period to start the countdown.");
  } else {
    const [y, m, d] = next.split("-").map(Number);
    const now = new Date();
    const days = Math.round((Date.UTC(y, m - 1, d) - Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())) / 864e5);
    const date = new Date(y, m - 1, d).toDateString();
    if (days > 0) show(days, `${days === 1 ? "day" : "days"} until your next period (${basis}: ${date})`);
    else if (days === 0) show("Today", "Your period is estimated to start today.");
    else show(-days, `${days === -1 ? "day" : "days"} past the estimated date (${date}). Log it if it has started.`);
  }
  document.querySelector("main h1").after(card);
}).catch(() => {}); // no consent or signed out: the page works without the card
