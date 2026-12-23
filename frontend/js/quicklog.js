// quicklog.js: tap an icon to log, and see today's entries. Data: /symptoms and /cycles
import { api } from "./api.js";

const SYMPTOMS = { cramps: "⚡ Cramps", headache: "🤕 Headache", fatigue: "🔋 Low energy", bloating: "🎈 Bloating",
  nausea: "🤢 Nausea", back_pain: "🦴 Back pain", acne: "✨ Acne", cravings: "🍫 Cravings" };
const FLOW = { 1: "💧 Light", 3: "💧💧 Medium", 5: "💧💧💧 Heavy" };

const card = document.createElement("section");
card.className = "card";
card.innerHTML = `<h2>Tap to log</h2><div id="q-symptoms"></div>
  <p>Period started today? Choose the flow:</p><div id="q-flow"></div>
  <p id="q-message" role="status"></p><h2>Today</h2><ul id="q-today" class="list"></ul>`;
const $ = (id) => card.querySelector("#" + id);

function button(parent, text, action) {
  const b = document.createElement("button");
  b.type = "button";
  b.className = "btn btn-secondary";
  b.style.margin = "0 6px 8px 0";
  b.textContent = text;
  b.onclick = async () => {
    b.disabled = true;
    try {
      await action();
      $("q-message").textContent = "Saved: " + text;
      await today();
    } catch (e) {
      $("q-message").textContent = e.message;
    }
    b.disabled = false;
  };
  parent.append(b);
}

async function today() {
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  const logs = await api("/symptoms?limit=100&date_from=" + encodeURIComponent(start.toISOString()));
  $("q-today").replaceChildren(...logs.map((l) => {
    const li = document.createElement("li");
    const time = new Date(l.logged_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    li.textContent = `${SYMPTOMS[l.symptom_code] || l.symptom_code.replace("_", " ")} · ${time}`;
    return li;
  }));
  if (!logs.length) $("q-today").innerHTML = "<li>No symptoms logged today.</li>";
}

for (const [code, text] of Object.entries(SYMPTOMS)) {
  button($("q-symptoms"), text, () => api("/symptoms", { method: "POST",
    body: { logged_at: new Date().toISOString(), symptom_code: code, severity: 3 } }));
}
for (const [level, text] of Object.entries(FLOW)) {
  button($("q-flow"), text, () => {
    const now = new Date();
    const date = new Date(now - now.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
    return api("/cycles", { method: "POST", body: { start_date: date, flow_intensity: Number(level) } });
  });
}

// Show the card only when the person is signed in and has allowed health tracking.
today().then(() => document.querySelector("main h1").after(card)).catch(() => {});
