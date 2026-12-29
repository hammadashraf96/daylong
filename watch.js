import { FILMS } from "./films/index.js?v=84842c89"; import { DUR, TALL, setTall } from "./films/kit.js?v=84842c89"; import { Player, wire, paint, still } from "./player.js?v=84842c89"; import { measure, stand, roll } from "./land.js?v=84842c89";
const $ = (s) => document.querySelector(s), day = $("#day"), clock = $("#clock"), B = [...document.querySelectorAll(".hours button")], upright = matchMedia("(max-aspect-ratio: 4 / 5)");
// a tall screen gets the tall films; this has to be known before the first one is drawn
const p = new Player($("canvas"), FILMS), shape = () => { setTall(upright.matches); p.canvas.classList.toggle("tall", TALL); p.size(); p.draw(); }; setTall(upright.matches); p.canvas.classList.toggle("tall", TALL); upright.addEventListener("change", shape);
// the time of day: each film's hour, moving towards the next one's, and after the last on to five in the morning
const hour = (t) => { const i = Math.min(7, Math.floor(t / DUR)), a = FILMS[i].hour, b = FILMS[i + 1]?.hour ?? 29; return a + (b - a) * (t / DUR - i); }, two = (n) => String(n).padStart(2, "0"), say = (h) => `${two(Math.floor(h) % 24)}:${two(Math.floor((h % 1) * 60))}`;
const lay = () => { measure(); B.forEach((b, i) => stand(b, 0.012 + (i / 8) * 0.988)); roll(0.012 + (p.t / p.length) * 0.988); };
p.addEventListener("film", () => { paint(p.film); B.forEach((b, i) => (i === p.index ? b.setAttribute("aria-current", "true") : b.removeAttribute("aria-current"))); });
p.addEventListener("time", () => { roll(0.012 + (p.t / p.length) * 0.988); const s = say(hour(p.t)); if (clock.textContent !== s) { clock.textContent = s; day.setAttribute("aria-valuetext", `${s}, ${p.film.title}`); } day.value = p.t; });
B.forEach((b, i) => b.addEventListener("click", () => p.seek(i * DUR + (p.playing ? 0 : FILMS[i].poster))));
// take hold of the sun and pull it through the day
let was = false; day.addEventListener("pointerdown", () => { was = p.playing; p.pause(); }); const drop = () => { if (was) p.play(); was = false; }; day.addEventListener("pointerup", drop); day.addEventListener("pointercancel", drop);
day.addEventListener("input", () => p.seek(+day.value)); day.addEventListener("keydown", (e) => { const d = { ArrowRight: 0.5, ArrowUp: 0.5, ArrowLeft: -0.5, ArrowDown: -0.5 }[e.key]; if (d) { e.preventDefault(); p.seek(Math.min(p.length - 0.01, Math.max(0, p.t + d))); } }); new ResizeObserver(lay).observe($(".land"));
// open on the film for the hour it is where the visitor is
const d = new Date(), h = d.getHours() + d.getMinutes() / 60, i = h < 5 ? 7 : FILMS.reduce((a, f, k) => (f.hour <= h ? k : a), 0);
$("#hello").textContent = `It’s ${d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })} where you are, so we start with ${FILMS[i].title}. Every film starts and ends on the same yellow disc. In between it’s a headlight, a yolk, the sun, and five other things.`;
measure(); p.seek(i * DUR + (still ? FILMS[i].poster : 0)); lay(); wire(p); window.daylong = p;
