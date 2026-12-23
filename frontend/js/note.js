// note.js: today's note (kept in this browser) and encouragement based on what you logged today.
import { api } from "./api.js";

const $ = (id) => document.getElementById(id);
const today = new Date().toLocaleDateString("en-CA");
const CHEER = { cramps: "Cramps are hard. A warm compress and a slow moment may help. You’re doing well.",
  fatigue: "Your energy is low today. Resting is allowed.", headache: "A headache today. Be gentle with yourself.",
  bloating: "Feeling bloated is uncomfortable. Wear what feels easy.", irritability: "Big feelings are okay. Take one thing at a time." };
$("cheer").textContent = "You showed up for yourself today. That counts.";
const start = new Date();
start.setHours(0, 0, 0, 0);
let key = "note:" + today;
Promise.all([api("/auth/me").catch(() => ({})), api("/symptoms?limit=50&date_from=" + encodeURIComponent(start.toISOString()))])
  .then(([me, logs]) => {
    key = `note:${me.email || me.id || ""}:${today}`;
    const code = logs.map((l) => l.symptom_code).find((c) => CHEER[c]);
    if (code) $("cheer").textContent = CHEER[code];
    try { $("note").value = localStorage.getItem(key) || ""; } catch {}
  }).catch(() => {});
$("keep").onclick = () => {
  try { localStorage.setItem(key, $("note").value); $("kept").textContent = "Saved."; }
  catch { $("kept").textContent = "Could not save in this browser."; }
};
