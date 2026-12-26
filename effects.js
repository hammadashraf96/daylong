// The effects panel: every effect plays on a sample picture, drawn by the same code as the real film.
import { preview } from "./films/beats.js?v=2e48c5f3"; import { VIEW, TALL, look } from "./films/kit.js?v=2e48c5f3"; import { loadImage } from "./template.js?v=2e48c5f3"; import { still } from "./player.js?v=2e48c5f3";
const box = document.querySelector("#effects"), tabs = [...box.querySelectorAll("[data-tab]")], tiles = [...box.querySelectorAll("canvas")], $slow = box.querySelector("#slowly"); let pics = null, raf = 0, last = 0;
const small = (im) => { const c = document.createElement("canvas"); c.width = 640; c.height = Math.round((640 * im.height) / im.width); c.getContext("2d").drawImage(im, 0, 0, c.width, c.height); return c; };
const draw = (ms) => { const b = box.getBoundingClientRect(); for (const c of tiles) { const r = c.getBoundingClientRect(); if (!r.width || r.bottom < b.top || r.top > b.bottom) continue; const g = c.getContext("2d"); look(g, c.width / VIEW.w); preview(g, c.dataset.kind, c.dataset.value, ms / 1000, pics, still); } };
const loop = (ms) => { if (!box.open) return; raf = requestAnimationFrame(loop); if (ms - last < 30) return; last = ms; draw(ms); };
const tab = (k) => { tabs.forEach((b) => b.setAttribute("aria-pressed", b.dataset.tab === k)); $slow.hidden = k !== "in"; box.querySelectorAll(".group").forEach((t) => (t.hidden = t.dataset.kind !== k)); box.querySelector(".scroll").scrollTop = 0; if (pics && still) draw(0); };
tabs.forEach((b) => b.addEventListener("click", () => tab(b.dataset.tab)));
box.addEventListener("click", (e) => e.target === box && box.close()); // pressing outside closes it
export const openEffects = async () => {
  for (const c of tiles) { c.width = TALL ? 216 : 320; c.height = Math.round((c.width * VIEW.h) / VIEW.w); } box.classList.toggle("tall", TALL); box.showModal(); tab(tabs.find((b) => b.getAttribute("aria-pressed") === "true").dataset.tab);
  try { pics ??= (await Promise.all(["home", "bus", "egg", "lights"].map((n) => loadImage(`img/${n}.webp`)))).map(small); } catch { return; } // the names still work without the pictures
  cancelAnimationFrame(raf); if (still) draw(0); else raf = requestAnimationFrame(loop);
};
