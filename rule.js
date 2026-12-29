// About: the first frame of all eight films, which is the same disc eight times. Press one and it plays there, once.
import { FILMS } from "./films/index.js?v=84842c89"; import { DUR, look } from "./films/kit.js?v=84842c89"; import { paint } from "./player.js?v=84842c89"; import "./land.js?v=84842c89";
const h = new Date().getHours(); paint(FILMS.findLast((f) => f.hour <= h) || FILMS[7]);
document.querySelectorAll(".rule button").forEach((b, i) => {
  const f = FILMS[i], c = b.firstElementChild, g = c.getContext("2d"); let t = 0, last = 0, on = false; const draw = () => { look(g, c.width / 1920); f.draw(g, t); }, size = () => { const w = Math.min(1280, Math.round(c.clientWidth * Math.min(2, devicePixelRatio))); if (w && w !== c.width) { c.width = w; c.height = Math.round((w * 9) / 16); draw(); } };
  b.style.color = f.ink; new ResizeObserver(() => requestAnimationFrame(size)).observe(c);
  const step = (now) => { if (!on) return; t += Math.min(0.1, (now - last) / 1000); last = now; if (t >= DUR) { t = 0; on = false; b.removeAttribute("data-busy"); } draw(); if (on) requestAnimationFrame(step); };
  b.addEventListener("click", () => { on = !on; b.toggleAttribute("data-busy", on); if (on) { last = performance.now(); requestAnimationFrame(step); } });
});
