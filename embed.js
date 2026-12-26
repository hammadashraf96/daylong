// Runs a file saved with "Save for a website": <script type="application/json" id="daylong"> holds the customer's version.
import { clean, films, fill, loadImage, loadMusic, setImage } from "./template.js"; import { Player, still } from "./player.js";
const s = clean(JSON.parse(document.getElementById("daylong").textContent)), c = document.querySelector("canvas"), b = document.querySelector("button");
fill(s);
const face = new FontFace("Familjen Grotesk", `url(${new URL("fonts/familjen-grotesk.woff2", import.meta.url)})`, { weight: "400 700" });
await Promise.all([face.load().then((f) => document.fonts.add(f)).catch(() => {}), loadImage(s.image).then(setImage).catch(() => {})]);
const p = new Player(c, films(s)); p.fx = s.fx; loadMusic(s.music).then((m) => { p.music = m; p.tune(); }).catch(() => {});
const say = () => { b.textContent = p.sound ? "Sound on" : "Sound off"; b.setAttribute("aria-pressed", p.sound); };
b.addEventListener("click", async () => { await p.setSound(!p.sound); say(); }); c.addEventListener("click", () => p.toggle()); c.addEventListener("keydown", (e) => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); p.toggle(); } });
p.seek(still ? p.film.poster : 0); say(); if (!still) p.play(); window.daylong = p;
