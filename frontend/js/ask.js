// ask.js: questions to WellHer. Data: POST /chat
import { api } from "./api.js";

const $ = (id) => document.getElementById(id);
const say = (text) => $("chat").append(Object.assign(document.createElement("p"), { textContent: text }));
$("ask").onclick = async () => {
  const message = $("question").value.trim();
  if (!message) return;
  say("You: " + message);
  $("question").value = "";
  try {
    const res = await api("/chat", { method: "POST", body: { message, share_with_ai: $("share").checked } });
    say("WellHer: " + res.reply);
  } catch (e) { say(e.message); }
};
