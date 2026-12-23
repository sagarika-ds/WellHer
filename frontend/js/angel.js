// angel.js: a resting angel on the Twin page. Her eyes open when you point at or tap her.
const eye = (x) => `<g transform="translate(${x} 108)">
  <g class="shut" fill="none" stroke="#4a2a5e" stroke-width="2.5" stroke-linecap="round"><path d="M-13 0Q0 10 13 0M-9 5l-3 5M0 6v6M9 5l3 5"/></g>
  <g class="open"><path d="M-14 1Q0-12 14 1Q0 11-14 1Z" fill="#fff"/><circle r="6.5" fill="#7b5cd6"/><circle r="3" fill="#24123a"/><circle cx="2.5" cy="-2.5" r="1.8" fill="#fff"/>
  <path d="M-14 1Q0-13 14 1l4-5" fill="none" stroke="#4a2a5e" stroke-width="2.5" stroke-linecap="round"/></g></g>`;
const card = document.createElement("section");
card.className = "card";
card.innerHTML = `<style>.angel .open,.angel:hover .shut,.angel:focus .shut{display:none}.angel:hover .open,.angel:focus .open{display:inline}</style>
<svg class="angel" tabindex="0" viewBox="0 0 240 230" style="display:block;width:min(260px,100%);margin:auto" role="img" aria-label="Angel with closed eyes">
  <ellipse cx="120" cy="20" rx="42" ry="9" fill="none" stroke="#ffd98a" stroke-width="4"/>
  <g fill="#e9ddff" opacity=".75"><path d="M60 140Q0 60 8 150Q14 205 70 188Z"/><path d="M180 140Q240 60 232 150Q226 205 170 188Z"/></g>
  <path d="M55 115Q50 32 120 34Q192 32 186 118Q184 170 205 214Q165 222 150 180L90 180Q75 222 35 214Q58 170 55 115Z" fill="#8a4f7d"/>
  <path d="M108 160h24v30q-12 10-24 0Z" fill="#f2c4ae"/>
  <path d="M72 100Q74 52 120 52Q166 52 168 100Q166 148 120 174Q74 148 72 100Z" fill="#ffd9c4"/>
  <path d="M70 108Q66 50 122 46Q174 48 170 108Q152 94 140 66Q116 96 70 108Z" fill="#8a4f7d"/>
  <path d="M84 94q12-8 24-2M132 92q12-6 24 2" fill="none" stroke="#7a4670" stroke-width="2"/>${eye(96)}${eye(144)}
  <path d="M120 112q-2 12-5 17q4 3 8 1" fill="none" stroke="#d99b87" stroke-width="2"/>
  <path d="M106 143q7-7 14-2q7-5 14 2q-14 15-28 0Z" fill="#e0648c"/>
  <g fill="#ff8fb8" opacity=".35"><ellipse cx="91" cy="130" rx="11" ry="6"/><ellipse cx="149" cy="130" rx="11" ry="6"/></g>
  <path d="M80 230q4-40 40-42q36 2 40 42Z" fill="#f4ecff"/>
</svg>`;
document.querySelector("main h1").after(card);
