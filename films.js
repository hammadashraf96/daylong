import { FILMS, byId } from "./films/index.js?v=66cabef5"; import { DUR } from "./films/kit.js?v=66cabef5"; import { Player, wire, paint, still } from "./player.js?v=66cabef5"; import "./land.js?v=66cabef5";
const $ = (s) => document.querySelector(s), r = $(".reel input"), o = $("output"), reel = $(".reel canvas"), B = [...document.querySelectorAll(".pick button")];
const p = new Player($("canvas"), [FILMS.find((f) => f.id === location.hash.slice(1)) || FILMS[0]]);
// the film cut into its eight seconds, one picture from the middle of each (four on a phone)
const cut = () => { const n = innerWidth <= 640 ? 4 : 8, d = Math.min(2, devicePixelRatio || 1), w = Math.round((reel.clientWidth * d) / n), h = Math.round((w * 9) / 16), g = ((reel.width = w * n), (reel.height = h), reel.getContext("2d")); for (let i = 0; i < n; i++) { g.save(); g.beginPath(); g.rect(i * w, 0, w - (i < n - 1 ? 2 * d : 0), h); g.clip(); g.setTransform(w / 1920, 0, 0, w / 1920, i * w, 0); p.film.draw(g, ((i + 0.5) * DUR) / n); g.restore(); } };
new ResizeObserver(() => requestAnimationFrame(cut)).observe(reel);
p.addEventListener("film", () => { const f = p.film; paint(f); requestAnimationFrame(cut); $("#f-time").textContent = f.time; $("#f-title").textContent = f.title; $("#f-note").textContent = f.note; $("#f-brief").textContent = f.brief; $("#f-mp4").href = `video/${f.id}.mp4`; $("#f-src").href = `https://github.com/hammadashraf96/daylong/blob/main/films/${f.id}.js`; B.forEach((b) => b.setAttribute("aria-pressed", b.dataset.id === f.id)); });
p.addEventListener("time", () => { r.value = p.t; o.textContent = p.t.toFixed(2) + " s"; r.setAttribute("aria-valuetext", p.t.toFixed(1) + " seconds"); });
r.addEventListener("input", () => { if (p.playing) p.pause(); p.seek(+r.value); });
B.forEach((b) => b.addEventListener("click", () => { history.replaceState(null, "", "#" + b.dataset.id); p.setList([byId[b.dataset.id]], p.playing ? 0 : byId[b.dataset.id].poster); }));
addEventListener("hashchange", () => { const f = FILMS.find((x) => x.id === location.hash.slice(1)); if (f) p.setList([f], 0); });
const flip = (id, f) => $(id).addEventListener("click", (e) => { const on = e.currentTarget.getAttribute("aria-pressed") !== "true"; e.currentTarget.setAttribute("aria-pressed", on); f(on); p.draw(); });
flip("#slow", (on) => { p.speed = on ? 0.25 : 1; p.cue(); }); flip("#work", (on) => (p.workings = on));
$("#copy").addEventListener("click", async (e) => { const b = e.currentTarget; try { await navigator.clipboard.writeText(p.film.brief); b.textContent = "Copied"; } catch { b.textContent = "Could not copy. Select the text instead."; } setTimeout(() => (b.textContent = "Copy the brief"), 1800); });
p.seek(still ? p.film.poster : 0); wire(p); window.daylong = p;
