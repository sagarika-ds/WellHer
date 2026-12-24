// universe.js: 3D world. Existing pages open as floating panels, so their features are unchanged.
import * as THREE from "../vendor/three.module.min.js";
import { api } from "./api.js";
import { detect } from "./detect.js";
import { isLoggedIn } from "./auth.js";

const WORLDS = [
  ["Today", "home.html", 0, "Your countdown and today’s logs.", 0],
  ["Twin", "twin.html", 0, "Your phase and day cards.", 2],
  ["Prediction", "prediction.html", 0, "Your next period, estimated by the BiLSTM model.", 9],
  ["Patterns", "patterns.html", 0, "Symptom heatmap and typical hormone pattern.", 1],
  ["Log", "log.html", 0, "Record periods and symptoms, by typing or voice.", 3],
  ["AI Chat", "note.html", 0, "Type a question to your AI companion.", 7],
  ["Progress", "progress.html", 0, "Your streak and badges.", 8],
  ["Settings", "settings.html", 0, "Your privacy choices and account.", 5],
  ["Sign in", "login.html", 0, "Sign in, or log out of your account.", 6],
  ["Create account", "signup.html", 0, "Make your own private profile.", 4],
];
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const panel = document.getElementById("panel"), frame = panel.querySelector("iframe"), bubble = document.getElementById("bubble");

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
document.body.prepend(renderer.domElement);
const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x150d2b, 0.022);
const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 200);
scene.add(new THREE.HemisphereLight(0xffe6f4, 0x35215c, 2.2));
const sun = new THREE.DirectionalLight(0xffffff, 1.5);
sun.position.set(4, 6, 8);
scene.add(sun);

const mat = (color, glow = 0.15) => new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: glow, roughness: 0.45 });
function ball(parent, r, material, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 18), material);
  m.position.set(x, y, z);
  parent.add(m);
  return m;
}

// Stardust
const dust = new THREE.BufferGeometry();
dust.setAttribute("position", new THREE.Float32BufferAttribute(Array.from({ length: 2400 }, () => (Math.random() - 0.5) * 60), 3));
const stars = new THREE.Points(dust, new THREE.PointsMaterial({ color: 0xffd9f0, size: 0.07, transparent: true, opacity: 0.8 }));
scene.add(stars);

// Floating glass tags, one per feature
const ICONS = [
  "M50 33a17 17 0 1 0 .1 0M50 12v11M50 77v11M12 50h11M77 50h11M23 23l8 8M69 69l8 8M77 23l-8 8M31 69l-8 8",
  "M62 16A36 36 0 1 0 84 66A30 30 0 0 1 62 16ZM74 26v10M69 31h10",
  "M50 16a13 13 0 1 0 .1 0M24 86c2-24 12-36 26-36s24 12 26 36M37 24c-12 8-8 22-16 30M63 24c12 8 8 22 16 30",
  "M22 82C34 48 56 22 82 16C80 44 62 64 34 68M22 82L62 36",
  "M50 28C40 20 26 19 14 23v54c12-4 26-3 36 5c10-8 24-9 36-5V23c-12-4-26-3-36 5ZM50 28v54",
  "M50 38a12 12 0 1 0 .1 0M44 14h12l2 10l9 5l10-4l6 11l-8 7v14l8 7l-6 11l-10-4l-9 5l-2 10H44l-2-10l-9-5l-10 4l-6-11l8-7V43l-8-7l6-11l10 4l9-5Z",
  "M34 38a18 18 0 1 0 .1 0M50 62l34 26M70 77l8-9M62 71l7-8",
  "M24 14h52v72H24ZM36 34h28M36 50h28M36 66h16",
  "M50 14l11 23 25 3-18 17 5 25-23-13-23 13 5-25-18-17 25-3Z",
  "M50 14a36 36 0 1 0 36 36M50 32a18 18 0 1 0 18 18M50 50l30-30M66 20h14v14",
];
const orbs = WORLDS.map(([name, url, , help, icon]) => ({ position: new THREE.Vector3(), userData: { name, url, help, icon } }));

// 3D cycle: one pearl per day; today's pearl glows
const wheel = new THREE.Group();
wheel.rotation.x = -0.5;
function buildWheel(length = 28, period = 5, today = 0) {
  wheel.clear();
  for (let d = 1; d <= length; d++) {
    const a = Math.PI / 2 - ((d - 1) / length) * Math.PI * 2;
    const color = d <= period ? 0xff5f95 : d < length - 16 ? 0xffb45e : d <= length - 13 ? 0x4fe0c4 : 0xb48cff;
    ball(wheel, d === today ? 0.3 : 0.13, mat(color, d === today ? 1 : 0.3), Math.cos(a) * 2.2, Math.sin(a) * 2.2, Math.sin(a * 3) * 0.2);
  }
}
buildWheel();

// Fairy teddy, on a transparent layer above the panels
const top = new THREE.WebGLRenderer({ antialias: true, alpha: true });
top.setPixelRatio(Math.min(devicePixelRatio, 2));
top.domElement.style.cssText = "position:fixed;inset:0;z-index:10;pointer-events:none";
document.body.append(top.domElement);
const above = new THREE.Scene(), eye = new THREE.PerspectiveCamera(50, 1, 0.1, 100);
eye.position.z = 14;
above.add(new THREE.HemisphereLight(0xfff0f8, 0x6a4a8a, 2.6));
const teddy = new THREE.Group(), fur = mat(0xe8c7b0), cream = mat(0xfff1e6), dark = mat(0x2a1a2e, 0);
ball(teddy, 0.42, fur, 0, -0.35).scale.y = 1.1;
ball(teddy, 0.25, cream, 0, -0.38, 0.24);
ball(teddy, 0.44, fur, 0, 0.35);
ball(teddy, 0.18, cream, 0, 0.23, 0.37);
ball(teddy, 0.05, dark, 0, 0.28, 0.55);
const arms = [], legs = [];
const wings = [-1, 1].map((s) => {
  ball(teddy, 0.17, fur, s * 0.33, 0.72);
  ball(teddy, 0.05, dark, s * 0.15, 0.44, 0.4);
  const arm = new THREE.Group();
  arm.position.set(s * 0.34, -0.15, 0.1);
  ball(arm, 0.14, fur, s * 0.16, -0.1).scale.x = 1.6;
  ball(arm, 0.09, cream, s * 0.38, -0.13);
  teddy.add(arm);
  arms.push(arm);
  legs.push(ball(teddy, 0.17, fur, s * 0.24, -0.78, 0.15));
  const wing = new THREE.Group();
  [0, 1, 2].forEach((i) => ball(wing, 0.46 - i * 0.09, new THREE.MeshBasicMaterial({ color: [0xffc8ee, 0xc9b6ff, 0xaee8ff][i], transparent: true, opacity: 0.6 }), s * (0.32 + i * 0.25), 0.3 - i * 0.3).scale.set(1, 0.42, 0.08));
  wing.position.set(s * 0.25, -0.15, -0.25);
  return wing;
});
const halo = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.035, 8, 40), mat(0xffe28a, 1));
halo.position.y = 1.02;
halo.rotation.x = 1.3;
teddy.add(halo);
const shine = new THREE.MeshBasicMaterial({ color: 0xffffff }), pink = mat(0xff8fbe, 0.4);
for (const s of [-1, 1]) {
  ball(teddy, 0.085, dark, s * 0.16, 0.43, 0.39);
  ball(teddy, 0.028, shine, s * 0.13, 0.47, 0.47);
  ball(teddy, 0.075, pink, s * 0.29, 0.27, 0.33).scale.set(1, 0.6, 0.4);
  ball(teddy, 0.1, pink, s * 0.11, -0.03, 0.4).scale.set(1.2, 0.7, 0.5);
}
ball(teddy, 0.05, pink, 0, -0.03, 0.45);
[-2, -1, 0, 1, 2].forEach((i) => ball(teddy, 0.07, mat([0xffffff, 0xff9fcb, 0xc9b6ff][Math.abs(i)], 0.6), i * 0.13, 0.76 - Math.abs(i) * 0.04, 0.22));
teddy.scale.setScalar(0.75);
above.add(teddy);

let timer;
function say(text, ms = 6000) {
  bubble.textContent = text;
  bubble.style.opacity = 1;
  clearTimeout(timer);
  timer = setTimeout(() => { bubble.style.opacity = 0; bubble.style.pointerEvents = "none"; }, ms);
  bubble.style.pointerEvents = "auto";
}

// The teddy flies to the pointer (on a plane in front of the scene)
const target = new THREE.Vector3(-2, -1.5, 3), ray = new THREE.Raycaster(), pointer = new THREE.Vector2();
const plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), -3);
function aim(x, y) {
  pointer.set((x / innerWidth) * 2 - 1, -(y / innerHeight) * 2 + 1);
  ray.setFromCamera(pointer, eye);
  ray.ray.intersectPlane(plane, target);
}
let marked, lastY = innerHeight / 2;
const peek = (y = lastY) => { lastY = Math.min(innerHeight - 190, Math.max(120, y)); aim(12, lastY); };
const follow = (x, y) => { if (focus) peek(y); else aim(x - 90, y + 70); };
addEventListener("pointerdown", (e) => { if (!e.target.closest("#bubble, #voice, #rail, #history, #talk, nav")) follow(e.clientX, e.clientY); });
function guide(el) {
  if (marked) marked.style.outline = "";
  marked = el;
  el.style.outline = "3px solid #ffd98a";
  setTimeout(() => { el.style.outline = ""; }, 3000);
}

const SYMPTOMS = [["cramps", /cramp/i], ["headache", /headache/i], ["fatigue", /tired|fatigue|low energy/i], ["bloating", /bloat/i],
  ["nausea", /nause/i], ["back_pain", /back pain/i], ["acne", /acne/i], ["cravings", /craving/i]];
// If the words mention a symptom, ask before saving anything.
const keywords = (text) => SYMPTOMS.filter(([, r]) => r.test(text)).map(([code]) => code);
function offer(text, found = keywords(text)) {
  if (!found.length) return false;
  const names = found.join(", ").replaceAll("_", " ");
  say(`I noticed: ${names}. Shall I add this to today? `, 20000);
  for (const yes of [true, false]) {
    const b = Object.assign(document.createElement("button"), { type: "button", textContent: yes ? "Yes, add" : "No" });
    b.onclick = async () => {
      if (!yes) return say("Okay, nothing saved.");
      say("Okay, adding it…");
      try {
        for (const code of found) await api("/symptoms", { method: "POST", body: { logged_at: new Date().toISOString(), symptom_code: code, severity: 3 } });
        say(`Okay! Added ${names}.`);
      } catch (e) { say("I could not save that. Please sign in and try again. " + e.message); }
    };
    bubble.append(b);
  }
  return true;
}

// Voice log straight from the first screen. Nothing is saved until you confirm.
const voice = Object.assign(document.createElement("button"), { type: "button", id: "voice", className: "glass" });
voice.innerHTML = `<span style="display:block;font-size:1.5rem;font-weight:800">Want to share?</span><span style="opacity:.8">Tap and speak how you feel</span>`;
voice.style.cssText = "position:fixed;left:50%;top:48%;transform:translate(-50%,-50%);z-index:1;padding:1.2rem 2rem;border-color:#e7c27d";
document.body.append(voice);
voice.onclick = () => {
  const Speech = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!Speech) return say("Voice is not supported in this browser. Try Chrome or Safari.");
  const rec = new Speech();
  rec.onresult = async (e) => {
    clearInterval(listening);
    const heard = e.results[0][0].transcript;
    say("Understanding.....", 60000);
    if (!offer(heard, await detect(heard, keywords(heard)))) say(`I heard “${heard}”, but no symptom I know. Try “I have cramps”.`, 10000);
  };
  rec.onerror = (e) => clearInterval(listening) || say("Microphone problem: " + e.error);
  let dots = 0;
  const listening = setInterval(() => say("I’m listening" + ".".repeat((dots++ % 5) + 1), 15000), 350);
  rec.onend = () => { clearInterval(listening); if (bubble.textContent.startsWith("I’m listening")) say("I didn’t catch that. Tap and try again."); };
  rec.start();
};

// One-tap symptom rail on the right of the start screen
const rail = document.createElement("aside");
rail.id = "rail";
rail.innerHTML = "<b>Quick log</b>";
for (const code of ["cramps", "headache", "fatigue", "bloating", "nausea", "acne"]) {
  const name = code === "fatigue" ? "Low energy" : code[0].toUpperCase() + code.slice(1);
  rail.append(Object.assign(document.createElement("button"), { type: "button", textContent: "+ " + name, onclick: () =>
    api("/symptoms", { method: "POST", body: { logged_at: new Date().toISOString(), symptom_code: code, severity: 3 } })
      .then(() => { say(`Okay! Added ${name}.`); showToday(); }).catch(() => say("Please sign in first.")) }));
}
document.body.append(rail);
const todayList = Object.assign(document.createElement("div"), { id: "today" });
rail.append(todayList);
function showToday() {
  if (!isLoggedIn()) return;
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  api("/symptoms?limit=20&date_from=" + encodeURIComponent(start.toISOString())).then((logs) => {
    todayList.innerText = "Today’s logs\n" + (logs.map((l) => "• " + l.symptom_code.replace("_", " ")).join("\n") || "None yet");
  }).catch(() => { todayList.textContent = ""; });
}
showToday();
let focus = null;
function open(orb) {
  focus = orb;
  peek();
  voice.hidden = rail.hidden = true;
  for (const id of ["history", "talk"]) document.getElementById(id).hidden = true;
  frame.src = orb.userData.url;
  panel.classList.add("open");
  say(orb.userData.help);
}
document.getElementById("close").onclick = () => { focus = null; voice.hidden = rail.hidden = false;
  for (const id of ["history", "talk"]) document.getElementById(id).hidden = false;
  showToday(); panel.classList.remove("open"); say("Back in your universe. Where to next?"); loadCycle(); };
for (const orb of orbs) {
  const b = Object.assign(document.createElement("button"), { type: "button", className: "glass", innerHTML: `<svg viewBox="0 0 100 100" width="30" height="30" fill="none" stroke="#e7c27d" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="${ICONS[orb.userData.icon]}"/></svg><span>${orb.userData.name}</span>`, onclick: () => { open(orb); guide(b); } });
  document.querySelector("nav").append(b);
}
renderer.domElement.addEventListener("pointerdown", (e) => {
  aim(e.clientX, e.clientY);
  ray.setFromCamera(pointer.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1), camera);
  const hit = ray.intersectObjects(orbs, true)[0];
  if (hit) open(hit.object);
});

// Explain buttons pressed inside a panel
frame.onload = () => {
  const doc = frame.contentDocument, box = () => frame.getBoundingClientRect();
  doc.addEventListener("change", (e) => { if (e.target.matches("textarea, input:not([type=checkbox], [type=password], [type=email])")) offer(e.target.value); });
  doc.addEventListener("click", (e) => {
    peek(box().top + e.clientY);
    const control = e.target.closest("button, a, summary, input, select, textarea, label");
    // Text that was pressed (not a control that already saves) is checked for symptom words.
    if (!control || control.matches("summary")) {
      const el = e.target.closest("summary, li, th, td, p, h2, span");
      if (el && offer(el.textContent)) guide(el);
      return;
    }
    if (control.matches("input, textarea, select, label")) return;
    guide(control);
    const text = control.textContent.trim().slice(0, 40);
    const tips = [[/speak/i, "Tell me how you feel. You confirm before anything is saved."], [/save|confirm/i, "This stores your entry in your private records."],
      [/ask/i, "Ask about your logged periods and symptoms."], [/delete/i, "Careful: this removes a record."]];
    say(tips.find(([r]) => r.test(text))?.[1] || `You pressed “${text}”.`);
  }, true);
};

function loadCycle() {
  if (!isLoggedIn()) return say("Hi, I’m your guide. Please sign in or create an account.");
  api("/predictions/cycle").then((p) => {
    if (!p.last_start) return say("Hi! Open Log and add your last period to light up your cycle.");
    const today = Math.floor((Date.now() - new Date(p.last_start + "T00:00")) / 864e5) + 1;
    buildWheel(p.length || 28, p.period_days, today);
    say(`Hi! It is about day ${today} of your cycle. Tap a glowing world.`);
  }).catch(() => say("Hi, I’m your guide. Tap Sign in to begin. Allow ML processing in Settings for predictions."));
}

function resize() {
  renderer.setSize(innerWidth, innerHeight);
  top.setSize(innerWidth, innerHeight);
  eye.aspect = innerWidth / innerHeight;
  eye.updateProjectionMatrix();
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
}
addEventListener("resize", resize);
resize();

// Zoom the icon under the pointer
let hovered = null;
renderer.domElement.addEventListener("pointermove", (e) => {
  ray.setFromCamera(pointer.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1), camera);
  hovered = ray.intersectObjects(orbs)[0]?.object || null;
  renderer.domElement.style.cursor = hovered ? "pointer" : "default";
});

const look = new THREE.Vector3(), goal = new THREE.Vector3(), at = new THREE.Vector3();
renderer.setAnimationLoop((ms) => {
  const t = calm ? 0 : ms / 1000;
  const far = Math.max(14, 13 / camera.aspect);
  // Fly towards the chosen world; on wide screens keep it left of the panel.
  if (focus) goal.copy(focus.position).add(new THREE.Vector3(0, 0, 7));
  else goal.set(0, 0, far);
  camera.position.lerp(goal, 0.04);
  look.lerp(focus ? at.set(goal.x, goal.y, focus.position.z) : at.set(0, 0, 0), 0.05);
  camera.lookAt(look);
  stars.rotation.y = t * 0.02;
  wheel.rotation.z = Math.sin(t * 0.3) * 0.15;
  const gap = target.clone().sub(teddy.position), far2 = gap.length(), walking = far2 > 0.08;
  teddy.position.add(gap.setLength(Math.min(far2, 0.09)));
  if (walking) teddy.position.y += Math.abs(Math.sin(t * 12)) * 0.02 - 0.0127;
  legs.forEach((leg, i) => { leg.position.y = -0.78 + (walking ? Math.max(0, Math.sin(t * 12 + i * Math.PI)) * 0.14 : 0); });
  arms.forEach((a, i) => { a.rotation.z = bubble.style.opacity === "1" && i ? 0.5 + Math.sin(t * 5) * 0.2 : 0; });
  teddy.rotation.y = focus ? 0.35 : (target.x - teddy.position.x) * 0.2;
  teddy.rotation.z = focus ? -0.3 : 0;
  wings.forEach((w, i) => { w.rotation.y = (i ? -1 : 1) * Math.sin(t * 2) * 0.15; });
  const s = teddy.position.clone().add(new THREE.Vector3(0.5, 1.1, 0)).project(eye);
  if (focus) { bubble.style.left = "8px"; bubble.style.top = innerHeight - 170 + "px"; }
  else {
  bubble.style.left = Math.min(innerWidth - 240, Math.max(8, ((s.x + 1) / 2) * innerWidth)) + "px";
  bubble.style.top = Math.min(innerHeight - 140, Math.max(40, ((1 - s.y) / 2) * innerHeight)) + "px";
  }
  renderer.render(scene, camera);
  top.render(above, eye);
});
// Welcome: browsers only allow sound after a tap, so the show starts on "Enter".
const intro = document.getElementById("intro");
teddy.position.set(-9, -1.6, 3);
document.getElementById("enter").onclick = (e) => {
  e.target.remove();
  intro.classList.add("go");
  target.set(0, -1.9, 3);
  if (window.speechSynthesis) {
    const hello = Object.assign(new SpeechSynthesisUtterance("Hey! Welcome to WellHer."), { pitch: 1.7, rate: 0.95 });
    hello.voice = speechSynthesis.getVoices().find((v) => /Samantha|Karen|Zira/i.test(v.name)) || null;
    speechSynthesis.speak(hello);
  }
  say("Hey, welcome to WellHer!");
  setTimeout(() => { intro.remove(); aim(70, innerHeight - 70); loadCycle(); }, 4200);
};

// Private features appear only while someone is signed in.
let signedIn = null;
function lock() {
  if (signedIn === isLoggedIn()) return;
  signedIn = isLoggedIn();
  for (const b of document.querySelectorAll("nav button")) {
    const name = b.textContent.trim();
    if (name === "Create account") b.hidden = signedIn;
    else if (name === "Sign in" || name === "Account") b.querySelector("span").textContent = signedIn ? "Account" : "Sign in";
    else b.hidden = !signedIn;
  }
  for (const id of ["voice", "rail", "history", "talk"]) document.getElementById(id).style.display = signedIn ? "" : "none";
  if (!signedIn) {
    document.getElementById("chat").replaceChildren();
    document.getElementById("today").textContent = "";
    bubble.style.opacity = 0;
  } else {
    showToday();
    loadCycle();
  }
}
addEventListener("storage", lock); // sign-in and log-out happen inside the pop-up
lock();
