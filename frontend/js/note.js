// note.js: AI companion. Encouragement from today's logs and chat in ask.js.
import { api } from "./api.js";

const $ = (id) => document.getElementById(id);
const CHEER = { cramps: "Cramps are hard. A warm compress and a slow moment may help. You’re doing well.",
  fatigue: "Your energy is low today. Resting is allowed.", headache: "A headache today. Be gentle with yourself.",
  bloating: "Feeling bloated is uncomfortable. Wear what feels easy.", irritability: "Big feelings are okay. Take one thing at a time." };
$("cheer").textContent = "You showed up for yourself today. That counts.";
const start = new Date();
start.setHours(0, 0, 0, 0);
api("/symptoms?limit=50&date_from=" + encodeURIComponent(start.toISOString())).then((logs) => {
  const code = logs.map((l) => l.symptom_code).find((c) => CHEER[c]);
  if (code) $("cheer").textContent = CHEER[code];
}).catch(() => {});

