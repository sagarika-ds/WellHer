// voice.js: speak your symptoms on the Log page; you confirm before saving.
import { api } from "./api.js";
import { detect } from "./detect.js";

const WORDS = { cramps: /cramp/, headache: /headache/, fatigue: /tired|fatigue|low energy|energy is low/, bloating: /bloat/,
  nausea: /nause/, back_pain: /back (pain|ache|hurts)/, acne: /acne|pimple/, irritability: /irritat/, cravings: /craving/ };
const card = document.createElement("section");
card.className = "card";
card.innerHTML = `<h2>Voice log</h2><button class="btn" type="button">Speak</button><p role="status"></p><div></div>`;
const [mic, status, choice] = [card.querySelector("button"), card.querySelector("p"), card.querySelector("div")];

mic.onclick = () => {
  const Speech = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!Speech) { status.textContent = "Voice is not supported in this browser."; return; }
  const rec = new Speech();
  status.textContent = "I’m listening.....";
  rec.onerror = (e) => { status.textContent = "Microphone problem: " + e.error; };
  rec.onresult = async (e) => {
    const text = e.results[0][0].transcript;
    status.textContent = "Understanding.....";
    const found = await detect(text, Object.keys(WORDS).filter((k) => WORDS[k].test(text.toLowerCase())));
    status.textContent = `You said “${text}”.`;
    choice.replaceChildren();
    if (!found.length) return;
    const save = Object.assign(document.createElement("button"), { type: "button", className: "btn", textContent: "Add " + found.join(", ").replaceAll("_", " ") });
    save.onclick = async () => {
      save.disabled = true;
      try {
        for (const code of found) await api("/symptoms", { method: "POST", body: { logged_at: new Date().toISOString(), symptom_code: code, severity: 3 } });
        status.textContent = "Okay! Added.";
        choice.replaceChildren();
      } catch (err) { status.textContent = err.message; save.disabled = false; }
    };
    choice.append(save);
  };
  rec.start();
};
document.querySelector("main h1").after(card);
