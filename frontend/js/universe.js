// universe.js: 3D world. Existing pages open as floating panels, so their features are unchanged.
import * as THREE from "../vendor/three.module.min.js";
import { api } from "./api.js";

const WORLDS = [
  ["Today", "home.html", 0xff8fb8, "Your day: countdown, tap-to-log and your progress."],
  ["Cycle", "cycle.html", 0xc9a5f5, "Your cycle ring, day by day."],
  ["Twin", "twin.html", 0x7fe0d0, "Your cycle twin, day cards, voice log and patterns."],
  ["Log", "log.html", 0xffc58f, "Record periods, symptoms and daily habits."],
  ["Learn", "learn.html", 0x9fc2ff, "Short facts about your cycle and when to see a doctor."],
  ["Settings", "settings.html", 0xd9d0ee, "Your privacy choices and account."],
  ["Sign in", "index.html", 0xffffff, "Sign in or create your account here."],
];
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const panel = document.getElementById("panel"), frame = panel.querySelector("iframe"), bubble = document.getElementById("bubble");

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
document.body.prepend(renderer.domElement);
const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x150d2b, 0.022);
scene.background = new THREE.Color(0x150d2b);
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

// World orbs, each with a halo ring and a name
const orbs = WORLDS.map(([name, url, color, help], i) => {
  const orb = new THREE.Group();
  const a = (i / WORLDS.length) * Math.PI * 2;
  orb.position.set(Math.cos(a) * 6, Math.sin(a) * 3.6, Math.sin(a * 2) * 1.5 - 1);
  ball(orb, 0.65, new THREE.MeshPhysicalMaterial({ color, emissive: color, emissiveIntensity: 0.25, roughness: 0.1, clearcoat: 1, transparent: true, opacity: 0.85 }));
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.02, 8, 64), mat(color, 0.8));
  ring.rotation.x = 1.2;
  orb.add(ring);
  const c = Object.assign(document.createElement("canvas"), { width: 256, height: 64 }), g = c.getContext("2d");
  g.font = "600 34px system-ui";
  g.textAlign = "center";
  g.fillStyle = "#fff";
  g.fillText(name, 128, 42);
  const label = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), fog: false }));
  label.scale.set(2.6, 0.65, 1);
  label.position.y = -1.2;
  orb.add(label);
  orb.userData = { name, url, help, ring, y: orb.position.y };
  scene.add(orb);
  return orb;
});

// 3D cycle: one pearl per day; today's pearl glows
const wheel = new THREE.Group();
wheel.rotation.x = -0.5;
scene.add(wheel);
function buildWheel(length = 28, period = 5, today = 0) {
  wheel.clear();
  for (let d = 1; d <= length; d++) {
    const a = Math.PI / 2 - ((d - 1) / length) * Math.PI * 2;
    const color = d <= period ? 0xff5f95 : d < length - 16 ? 0xffb45e : d <= length - 13 ? 0x4fe0c4 : 0xb48cff;
    ball(wheel, d === today ? 0.3 : 0.13, mat(color, d === today ? 1 : 0.3), Math.cos(a) * 2.2, Math.sin(a) * 2.2, Math.sin(a * 3) * 0.2);
  }
}
buildWheel();

// Angel teddy
const teddy = new THREE.Group(), fur = mat(0xd9a679), cream = mat(0xffe4cc), dark = mat(0x2a1a2e, 0);
ball(teddy, 0.42, fur, 0, -0.35).scale.y = 1.1;
ball(teddy, 0.25, cream, 0, -0.38, 0.24);
ball(teddy, 0.44, fur, 0, 0.35);
ball(teddy, 0.18, cream, 0, 0.23, 0.37);
ball(teddy, 0.05, dark, 0, 0.28, 0.55);
const wings = [-1, 1].map((s) => {
  ball(teddy, 0.17, fur, s * 0.33, 0.72);
  ball(teddy, 0.05, dark, s * 0.15, 0.44, 0.4);
  ball(teddy, 0.15, fur, s * 0.45, -0.25, 0.1);
  ball(teddy, 0.17, fur, s * 0.24, -0.78, 0.15);
  const wing = new THREE.Group();
  [0, 1, 2].forEach((i) => ball(wing, 0.3 - i * 0.05, mat(0xffffff, 0.5), s * (0.25 + i * 0.27), 0.12 + i * 0.1).scale.set(1, 0.55, 0.15));
  wing.position.set(s * 0.25, -0.15, -0.25);
  teddy.add(wing);
  return wing;
});
const halo = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.035, 8, 40), mat(0xffe28a, 1));
halo.position.y = 1.02;
halo.rotation.x = 1.3;
teddy.add(halo);
teddy.scale.setScalar(0.85);
scene.add(teddy);

let timer;
function say(text) {
  bubble.textContent = text;
  bubble.style.opacity = 1;
  clearTimeout(timer);
  timer = setTimeout(() => { bubble.style.opacity = 0; }, 6000);
}

// The teddy flies to the pointer (on a plane in front of the scene)
const target = new THREE.Vector3(-2, -1.5, 3), ray = new THREE.Raycaster(), pointer = new THREE.Vector2();
const plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), -3);
function aim(x, y) {
  pointer.set((x / innerWidth) * 2 - 1, -(y / innerHeight) * 2 + 1);
  ray.setFromCamera(pointer, camera);
  ray.ray.intersectPlane(plane, target);
}
addEventListener("pointermove", (e) => aim(e.clientX - 70, e.clientY + 60));

let focus = null;
function open(orb) {
  focus = orb;
  frame.src = orb.userData.url;
  panel.classList.add("open");
  say(orb.userData.help);
}
document.getElementById("close").onclick = () => { focus = null; panel.classList.remove("open"); say("Back in your universe. Where to next?"); loadCycle(); };
for (const orb of orbs) {
  const b = Object.assign(document.createElement("button"), { type: "button", className: "glass", textContent: orb.userData.name, onclick: () => open(orb) });
  document.querySelector("nav").append(b);
}
renderer.domElement.addEventListener("pointerdown", (e) => {
  aim(e.clientX, e.clientY);
  const hit = ray.intersectObjects(orbs, true)[0];
  if (hit) open(hit.object.parent);
});

// Explain buttons pressed inside a panel
frame.onload = () => {
  const doc = frame.contentDocument, box = () => frame.getBoundingClientRect();
  doc.addEventListener("pointermove", (e) => aim(box().left + e.clientX - 70, box().top + e.clientY + 60));
  doc.addEventListener("click", (e) => {
    const el = e.target.closest("button, a, summary, input, select");
    if (!el) return;
    aim(box().left + e.clientX - 70, box().top + e.clientY + 60);
    const text = (el.textContent || el.labels?.[0]?.textContent || el.getAttribute("aria-label") || "this").trim().slice(0, 40);
    const tips = [[/speak/i, "Tell me how you feel. You confirm before anything is saved."], [/save|confirm/i, "This stores your entry in your private records."],
      [/ask/i, "Ask about your logged periods and symptoms."], [/delete/i, "Careful: this removes a record."], [/dark|light/i, "This switches the colours."],
      [/cramp|headache|energy|bloat|nausea|pain|acne|craving/i, "One tap logs this symptom for now."], [/light|medium|heavy/i, "This records a period starting today with that flow."]];
    say(tips.find(([r]) => r.test(text))?.[1] || `This is “${text}”.`);
  }, true);
};

function loadCycle() {
  api("/predictions/cycle").then((p) => {
    if (!p.last_start) return say("Hi! Open Log and add your last period to light up your cycle.");
    const today = Math.floor((Date.now() - new Date(p.last_start + "T00:00")) / 864e5) + 1;
    buildWheel(p.length || 28, p.period_days, today);
    say(`Hi! It is about day ${today} of your cycle. Tap a glowing world.`);
  }).catch(() => say("Hi, I’m your guide. Tap Sign in to begin. Allow ML processing in Settings for predictions."));
}

function resize() {
  renderer.setSize(innerWidth, innerHeight);
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
}
addEventListener("resize", resize);
resize();

const look = new THREE.Vector3(), goal = new THREE.Vector3(), at = new THREE.Vector3();
renderer.setAnimationLoop((ms) => {
  const t = calm ? 0 : ms / 1000;
  const far = Math.max(14, 13 / camera.aspect);
  // Fly towards the chosen world; on wide screens keep it left of the panel.
  if (focus) goal.copy(focus.position).add(new THREE.Vector3(camera.aspect > 1 ? 3 : 0, 0, 7));
  else goal.set(pointer.x * 1.2, pointer.y * 0.8, far);
  camera.position.lerp(goal, 0.04);
  look.lerp(focus ? at.set(goal.x, goal.y, focus.position.z) : at.set(0, 0, 0), 0.05);
  camera.lookAt(look);
  stars.rotation.y = t * 0.02;
  wheel.rotation.z = Math.sin(t * 0.3) * 0.15;
  orbs.forEach((o, i) => { o.position.y = o.userData.y + Math.sin(t + i) * 0.18; o.userData.ring.rotation.z = t * 0.5 + i; });
  teddy.position.lerp(target, 0.06);
  teddy.position.y += Math.sin(t * 3) * 0.006;
  teddy.rotation.y = (target.x - teddy.position.x) * 0.2;
  wings.forEach((w, i) => { w.rotation.y = (i ? -1 : 1) * Math.sin(t * 7) * 0.5; });
  const s = teddy.position.clone().add(new THREE.Vector3(0.5, 1.1, 0)).project(camera);
  bubble.style.left = Math.min(innerWidth - 240, Math.max(8, ((s.x + 1) / 2) * innerWidth)) + "px";
  bubble.style.top = Math.min(innerHeight - 140, Math.max(40, ((1 - s.y) / 2) * innerHeight)) + "px";
  renderer.render(scene, camera);
});
loadCycle();
