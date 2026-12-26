import { FILMS, byId } from "./films/index.js"; import { DUR } from "./films/kit.js"; import { Player, wire, paint, still } from "./player.js";
const $ = (s) => document.querySelector(s), MAX = 12, strip = $("#strip"), START = ["rain", "egg", "home", "soon"];
let ids = (new URLSearchParams(location.search).get("cut") || "").split(".").filter((k) => byId[k]).slice(0, MAX); if (!ids.length) ids = START;
const p = new Player($("canvas"), ids.map((k) => byId[k])), stay = document.createElement("div");
const mark = () => [...strip.children].forEach((l, i) => (i === p.index ? l.setAttribute("aria-current", "true") : l.removeAttribute("aria-current")));
const btn = (label, glyph, off, f) => { const b = document.createElement("button"); b.type = "button"; b.textContent = glyph; b.setAttribute("aria-label", label); b.disabled = off; b.addEventListener("click", f); return b; };
const show = (at = 0) => {
  history.replaceState(null, "", "?cut=" + ids.join(".")); $("#len").textContent = `${ids.length} ${ids.length === 1 ? "film" : "films"}, ${ids.length * DUR} seconds${ids.length === MAX ? ". That is the most it holds." : ""}`;
  strip.replaceChildren(...ids.map((k, i) => { const f = byId[k], l = document.createElement("li"), s = document.createElement("span"); l.style.cssText = `--b:${f.bg};--i:${f.ink}`; s.textContent = `${f.time} ${f.title}`; const mv = (n) => () => { const a = [...ids]; [a[i], a[i + n]] = [a[i + n], a[i]]; ids = a; show(i + n); strip.children[i + n].querySelectorAll("button")[n < 0 ? 0 : 1].focus(); };
    l.append(s, btn(`Move ${f.title} earlier`, "↑", i === 0, mv(-1)), btn(`Move ${f.title} later`, "↓", i === ids.length - 1, mv(1)), btn(`Remove ${f.title}`, "×", ids.length === 1, () => { ids = ids.filter((_, j) => j !== i); show(Math.min(i, ids.length - 1)); })); return l; }));
  document.querySelectorAll(".bank button").forEach((b) => (b.disabled = ids.length >= MAX)); p.setList(ids.map((k) => byId[k]), at * DUR + (p.playing ? 0 : byId[ids[at]].poster)); mark();
};
p.addEventListener("film", () => { paint(p.film); mark(); });
document.querySelectorAll(".bank button").forEach((b) => b.addEventListener("click", () => { ids = [...ids, b.dataset.id]; show(ids.length - 1); }));
$("#shuffle").addEventListener("click", () => { const was = ids.join(); for (let n = 0; n < 9 && ids.join() === was; n++) ids = ids.map((k) => [Math.random(), k]).sort((a, b) => a[0] - b[0]).map((x) => x[1]); show(); });
$("#share").addEventListener("click", async (e) => { const b = e.currentTarget; try { await navigator.clipboard.writeText(location.href); b.textContent = "Link copied"; } catch { b.textContent = "Copy it from the address bar"; } setTimeout(() => (b.textContent = "Copy a link to this cut"), 1800); });
show(); wire(p); if (!still) p.seek(0); window.daylong = p;
