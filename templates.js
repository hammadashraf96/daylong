import { TEMPLATES } from "./films/index.js"; import { fonts } from "./template.js"; import { Player, wire, paint, still } from "./player.js";
const $ = (s) => document.querySelector(s), B = [...document.querySelectorAll(".pick button")], at = (id) => Math.max(0, TEMPLATES.findIndex((f) => f.id === id));
const p = new Player($("canvas"), [TEMPLATES[at(location.hash.slice(1))]]), KIND = { text: "text", word: "text", image: "picture", color: "colour" };
p.addEventListener("film", () => { const f = p.film, n = {}; paint(f); f.fields.forEach((d) => KIND[d.type] && (n[KIND[d.type]] = (n[KIND[d.type]] || 0) + 1)); $("#t-title").textContent = f.title; $("#t-note").textContent = f.note; $("#t-list").replaceChildren(...Object.entries(n).map(([k, x]) => Object.assign(document.createElement("li"), { textContent: `${x} ${k}${x > 1 ? "s" : ""}` })), Object.assign(document.createElement("li"), { textContent: "Your own sound" })); $("#use").href = `cut.html?cut=${f.id}`; B.forEach((b) => b.setAttribute("aria-pressed", b.dataset.id === f.id)); });
const go = (id) => { const f = TEMPLATES[at(id)]; p.setList([f], p.playing ? 0 : f.poster); };
B.forEach((b) => b.addEventListener("click", () => { history.replaceState(null, "", "#" + b.dataset.id); go(b.dataset.id); }));
addEventListener("hashchange", () => go(location.hash.slice(1)));
await fonts(); p.seek(still ? p.film.poster : 0); wire(p); window.daylong = p;
