// ask.js: chat with WellHer. History is kept in this browser, separately for each account.
import { api } from "./api.js";
import { isLoggedIn } from "./auth.js";

const $ = (id) => document.getElementById(id);
let key = null, past = [];

const show = (m) => {
  const p = Object.assign(document.createElement("p"), { textContent: (m.role === "user" ? "You: " : "WellHer: ") + m.content });
  $("chat").append(p);
  p.scrollIntoView({ block: "nearest" });
  return p;
};
function load() {
  if (!isLoggedIn()) {
    past = [];
    key = null;
    $("chat").replaceChildren();
    return Promise.resolve();
  }
  return api("/auth/me").then((me) => {
    const mine = "wellher-chat:" + me.email;
    if (mine !== key) past = [];
    key = mine;
    try { past = JSON.parse(localStorage.getItem(key)) || past; } catch {}
    $("chat").replaceChildren();
    past.forEach(show);
  }).catch(() => {});
}
async function ask() {
  const message = $("question").value.trim();
  if (!message || $("ask").disabled) return;
  $("ask").disabled = true;
  $("question").value = "";
  await load();
  show({ role: "user", content: message });
  const reply = show({ role: "assistant", content: "thinking....." });
  try {
    const content = (await api("/chat", { method: "POST", body: { message, history: past.slice(-10) } })).reply;
    reply.textContent = "WellHer: " + content;
    past = [...past, { role: "user", content: message }, { role: "assistant", content }].slice(-40);
    try { if (key) localStorage.setItem(key, JSON.stringify(past)); } catch {}
  } catch (e) { reply.textContent = e.message + " Please sign in and check your consents."; }
  $("ask").disabled = false;
}
$("ask").onclick = ask;
$("question").onkeydown = (e) => { if (e.key === "Enter") ask(); };
if ($("clear")) $("clear").onclick = () => {
  past = [];
  try { localStorage.removeItem(key); } catch {}
  $("chat").replaceChildren();
};
// Pages in pop-ups and the start screen share the saved history.
addEventListener("storage", load);
load();
