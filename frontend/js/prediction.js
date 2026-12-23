// prediction.js: bloom dial, BiLSTM cycle length and history. Data: /predictions/cycle and /cycles
import { api } from "./api.js";

const COLORS = ["#ff6f9f", "#ffb45e", "#4fd3bb", "#a98bff"];
const NAMES = ["Menstrual", "Follicular", "Ovulation", "Luteal"];
const card = (html) => {
  const s = Object.assign(document.createElement("section"), { className: "card", innerHTML: html });
  document.querySelector("main").append(s);
  return s;
};
const parse = (s) => new Date(s + "T00:00");
const short = (d) => d.toLocaleDateString("en", { day: "numeric", month: "short" });

Promise.all([api("/predictions/cycle"), api("/cycles?limit=13")]).then(([p, cycles]) => {
  if (!p.last_start) return card('<p>Log your last period to see your prediction.</p><a class="btn" href="log.html">Log period</a>');
  const length = p.ready ? p.length : 28, start = parse(p.last_start);
  const next = p.ready ? parse(p.next_start) : new Date(start.getFullYear(), start.getMonth(), start.getDate() + 28);
  const today = new Date(new Date().toDateString());
  const day = Math.round((today - start) / 864e5) + 1, left = Math.round((next - today) / 864e5);
  const phase = (d) => (d <= p.period_days ? 0 : d < length - 16 ? 1 : d <= length - 13 ? 2 : 3);
  // One petal per day; today's petal is longer and outlined in gold.
  const petals = Array.from({ length }, (_, i) => {
    const d = i + 1, now = d === day;
    return `<ellipse data-day="${d}" cx="150" cy="${now ? 38 : 46}" rx="${Math.min(10, 260 / length)}" ry="${now ? 30 : 22}" fill="${COLORS[phase(d)]}"
      opacity="${d <= day ? 1 : 0.55}" stroke="${now ? "#ffe6b0" : "none"}" stroke-width="3" style="cursor:pointer" transform="rotate(${(i / length) * 360} 150 150)"/>`;
  }).join("");
  const dial = card(`<svg viewBox="0 0 300 300" style="display:block;width:min(340px,100%);margin:auto" role="img" aria-label="Cycle prediction dial">${petals}
    <g text-anchor="middle" fill="var(--text)"><text x="150" y="150" font-size="52" font-weight="800">${Math.abs(left)}</text>
    <text x="150" y="173" font-size="13">${left < 0 ? "days past estimate" : "days to next period"}</text>
    <text x="150" y="195" font-size="12">Next: ${short(next)}</text></g></svg>
    <p id="pick" role="status" style="text-align:center;font-weight:700">Today is day ${day}. Tap a petal to see its date.</p>
    <p style="text-align:center">${NAMES.map((n, i) => `<span style="color:${COLORS[i]}">●</span> ${n}`).join(" &nbsp; ")}</p>`);
  dial.onclick = (e) => {
    const d = Number(e.target.dataset.day);
    if (d) dial.querySelector("#pick").textContent = `Day ${d} · ${short(new Date(start.getFullYear(), start.getMonth(), start.getDate() + d - 1))} · ${NAMES[phase(d)]} (estimate)`;
  };
  card(p.ready
    ? `<h2>Estimated cycle length</h2><p style="font-size:2.4rem;font-weight:800;margin:0">${p.bilstm} days</p>
       <p>BiLSTM estimate, model spread about ${p.spread} days.<br>Your logged lengths: ${p.used.join(", ")} (average ${p.average}).</p>`
    : `<h2>Estimated cycle length</h2><p>Log ${p.needed || 1} more period start to run the BiLSTM. The dial assumes 28 days for now.</p>`);
  const past = cycles.filter((c) => c.cycle_length_days).sort((a, b) => a.start_date.localeCompare(b.start_date)).slice(-6);
  const bars = past.map((c) => [short(parse(c.start_date)), c.cycle_length_days, false]).concat(p.ready ? [["Next", p.length, true]] : []);
  const max = Math.max(35, ...bars.map((b) => b[1]));
  if (bars.length) card(`<h2>Your cycle history</h2>${bars.map(([label, n, guess]) =>
    `<div style="display:flex;align-items:center;gap:8px;margin:8px 0"><small style="width:4rem">${label}</small>
     <div style="width:${(n / max) * 70}%;height:14px;border-radius:99px;background:linear-gradient(90deg,#ff6f9f,#a98bff);${guess ? "opacity:.55;outline:2px dashed #ffe6b0" : ""}"></div><b>${n}</b></div>`).join("")}`);
  card('<p style="text-align:center;margin:0"><b>Predicted with a BiLSTM deep-learning model</b><br><span class="muted small">Trained on synthetic data. An estimate, not medical advice or contraception.</span></p>');
}).catch((e) => card(`<p>${e.message}</p><p>Sign in and allow health tracking and ML processing in Settings.</p>`));
