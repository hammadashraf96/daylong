import { FILMS } from "./films/index.js?v=344f3496"; import { DUR } from "./films/kit.js?v=344f3496"; import { Player, wire, paint, still } from "./player.js?v=344f3496";
const p = new Player(document.querySelector("canvas"), FILMS), bar = document.querySelector(".day"), sun = bar.querySelector(".sun"), B = [...bar.querySelectorAll("button")];
p.addEventListener("film", () => { paint(p.film); B.forEach((b, i) => (i === p.index ? b.setAttribute("aria-current", "true") : b.removeAttribute("aria-current"))); });
p.addEventListener("time", () => { sun.style.transform = `translateX(${(p.t / p.length) * bar.clientWidth}px)`; });
B.forEach((b, i) => b.addEventListener("click", () => p.seek(i * DUR + (p.playing ? 0 : FILMS[i].poster))));
// open on the film for the hour it is where the visitor is
const d = new Date(), h = d.getHours() + d.getMinutes() / 60, i = h < 5 ? 7 : FILMS.reduce((a, f, k) => (f.hour <= h ? k : a), 0);
document.getElementById("hello").textContent = `It is ${d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })} where you are, so we start with ${FILMS[i].title}. Every film starts and ends on the same yellow disc. In between it is a headlight, a yolk, the sun, and five other things.`;
p.seek(i * DUR + (still ? FILMS[i].poster : 0)); wire(p); window.daylong = p;
