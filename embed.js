// Runs a file saved with "Save for a website": <script type="application/json" id="daylong"> holds the customer's version.
import { clean, films, fill, fonts, loadImages, loadMusic } from "./template.js?v=77aee419"; import { Player, still } from "./player.js?v=77aee419";
const s = clean(JSON.parse(document.getElementById("daylong").textContent)), c = document.querySelector("canvas"), b = document.querySelector("button");
fill(s); await Promise.all([fonts(), loadImages(s)]);
const p = new Player(c, films(s)); p.fx = s.fx; loadMusic(s.music).then((m) => { p.music = m; p.tune(); }).catch(() => {});
const say = () => { b.textContent = p.sound ? "Sound on" : "Sound off"; b.setAttribute("aria-pressed", p.sound); };
b.addEventListener("click", async () => { await p.setSound(!p.sound); say(); }); c.addEventListener("click", () => p.toggle()); c.addEventListener("keydown", (e) => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); p.toggle(); } });
p.seek(still ? p.film.poster : 0); say(); if (!still) p.play(); window.daylong = p;
