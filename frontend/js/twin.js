// twin.js: cycle twin, swipeable calendar, voice log and chat.
import { api } from "./api.js";
import { startPrivatePage } from "./layout.js";
import { showAlert } from "./ui.js";

const $ = (id) => document.getElementById(id);
const fail = (e) => showAlert($("message"), e.message);
const iso = (d) => new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
const parse = (s) => new Date(s + "T00:00");
const WORDS = { cramps: /cramp/, headache: /headache/, fatigue: /tired|fatigue|exhaust|low energy|energy is low/,
  bloating: /bloat/, nausea: /nause/, back_pain: /back (pain|ache|hurts)/, acne: /acne|pimple|breakout/,
  irritability: /irritat/, anxiety: /anxi/, cravings: /craving/, dizziness: /dizz/ };
let cycles = [], logs = [], forecast = {}, shown = new Date();

function phase(date) {
  const start = cycles.map((c) => parse(c.start_date)).filter((s) => s <= date).sort((a, b) => b - a)[0];
  if (!start) return null;
  const day = Math.round((date - start) / 864e5) + 1, length = forecast.length || 28;
  if (day > length + 7) return null;
  return day <= (forecast.period_days || 5) ? 0 : day < length - 16 ? 1 : day <= length - 13 ? 2 : 3;
}

function twin() {
  const names = ["Menstrual", "Follicular", "Ovulation", "Luteal"];
  const colors = ["#e0567f", "#eea04b", "#38a89a", "#9467d6"];
  const counts = names.map(() => ({}));
  for (const l of logs) {
    const p = phase(parse(iso(new Date(l.logged_at))));
    if (p !== null) counts[p][l.symptom_code] = (counts[p][l.symptom_code] || 0) + 1;
  }
  const totals = counts.map((c) => Object.values(c).reduce((a, b) => a + b, 0));
  const now = phase(parse(iso(new Date())));
  // One petal per phase: it grows with the number of symptoms logged in that phase.
  $("twin").innerHTML = colors.map((color, i) => {
    const size = 30 + 20 * (totals[i] / Math.max(1, ...totals));
    return `<g transform="rotate(${i * 90 + 45} 110 110)"><ellipse cx="110" cy="${110 - size}" rx="${size * 0.6}" ry="${size}"
      fill="${color}" opacity="${now === i ? 1 : 0.45}"/></g>`;
  }).join("") + `<circle cx="110" cy="110" r="34" fill="var(--bg)"/><text x="110" y="115" font-size="13">${now === null ? "No data" : names[now]}</text>`;
  const top = now === null ? [] : Object.entries(counts[now]).sort((a, b) => b[1] - a[1]).slice(0, 3);
  $("insight").textContent = top.length
    ? "Logged most in this phase: " + top.map(([k, n]) => `${k.replace("_", " ")} (${n})`).join(", ")
    : "Not enough logs in this phase to show a pattern yet.";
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
    card.className = "day " + (recorded ? "period" : predicted ? "next" : "");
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

function extract() {
  const text = $("said").value.toLowerCase();
  const codes = Object.keys(WORDS).filter((k) => WORDS[k].test(text));
  $("found").innerHTML = codes.map((c) => `<label><input type="checkbox" value="${c}" checked> ${c.replace("_", " ")}</label> `).join("");
  $("save").classList.toggle("hidden", !codes.length);
}
$("said").oninput = extract;
const Speech = window.SpeechRecognition || window.webkitSpeechRecognition;
$("mic").onclick = () => {
  if (!Speech) return showAlert($("message"), "Voice input is not supported in this browser. Type instead.");
  const rec = new Speech();
  rec.onresult = (e) => { $("said").value = e.results[0][0].transcript; extract(); };
  rec.onend = () => { $("mic").textContent = "🎙 Speak"; };
  rec.onerror = (e) => showAlert($("message"), "Microphone error: " + e.error);
  $("mic").textContent = "● Listening…";
  rec.start();
};
$("save").onclick = async () => {
  $("save").disabled = true;
  try {
    for (const box of $("found").querySelectorAll("input:checked")) {
      await api("/symptoms", { method: "POST", body: { logged_at: new Date().toISOString(), symptom_code: box.value, severity: 3 } });
      box.checked = false;
    }
    $("said").value = ""; extract(); await load();
  } catch (e) { fail(e); }
  $("save").disabled = false;
};

const say = (text) => { const p = document.createElement("p"); p.textContent = text; $("chat").append(p); };
$("ask").onclick = async () => {
  const message = $("question").value.trim();
  if (!message) return;
  say("You: " + message);
  $("question").value = "";
  try {
    const res = await api("/chat", { method: "POST", body: { message, share_with_ai: $("share").checked } });
    say("WellHer: " + res.reply);
  } catch (e) { fail(e); }
};

async function load() {
  [cycles, logs] = await Promise.all([api("/cycles?limit=13"), api("/symptoms?limit=200")]);
  forecast = await api("/predictions/cycle").catch(() => ({}));
  twin(); calendar();
}
if (startPrivatePage()) load().catch(fail);
