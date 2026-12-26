import { byId } from "./films/index.js?v=77aee419"; import { DUR, vals } from "./films/kit.js?v=77aee419"; import { Player, wire, paint, still } from "./player.js?v=77aee419";
import { clean, films, fill, first, fonts, loadImage, loadImages, loadMusic } from "./template.js?v=77aee419";
const $ = (s) => document.querySelector(s), MAX = 12, strip = $("#strip"), form = $("#slots"), F = form.elements, SITE = "https://hammadashraf96.github.io/daylong/";
// a link carries the order, words and colours; pictures and sound only travel in the saved file
const q = new URLSearchParams(location.search), read = () => { const r = { v: {} }; for (const [k, x] of q) { const [id, key] = k.split("."); if (!key) r[k] = x; else if (Object.hasOwn(byId, id)) (r.v[id] ??= {})[key] = byId[id].fields?.some((d) => d.key === key && d.type === "check") ? x === "1" : x; } r.cut = q.get("cut")?.split("."); return clean(r); };
const shapes = [...document.querySelectorAll("[data-shape]")];
let S = read(), music = null, rec = null, sel = 0; fill(S);
const p = new Player($("canvas"), films(S)), say = (m) => { $("#msg").textContent = m; };
const link = () => { const u = new URLSearchParams({ cut: S.cut.join(".") }); if (S.tall) u.set("tall", 1); if (S.disc !== clean().disc) u.set("disc", S.disc); for (const id of new Set(S.cut)) for (const d of byId[id].fields || []) { const x = S.v[id][d.key]; if (d.type !== "image" && x !== first(d)) u.set(`${id}.${d.key}`, d.type === "check" ? +x : x); } history.replaceState(null, "", "?" + u); };
const mark = () => [...strip.children].forEach((l, i) => (i === p.index ? l.setAttribute("aria-current", "true") : l.removeAttribute("aria-current")));
const btn = (label, glyph, off, f) => { const b = document.createElement("button"); b.type = "button"; b.textContent = glyph; b.setAttribute("aria-label", label); b.disabled = off; b.addEventListener("click", f); return b; };
const list = () => {
  link(); const n = S.cut.length; $("#len").textContent = `${n} ${n === 1 ? "film" : "films"}, ${n * DUR} seconds${n === MAX ? ". That is the most it holds." : ""}`;
  strip.replaceChildren(...S.cut.map((k, i) => { const f = byId[k], l = document.createElement("li"), s = btn(`Edit ${f.title}`, f.time ? `${f.time} ${f.title}` : f.title, false, () => { if (p.playing) p.pause(); choose(i); if (matchMedia("(max-width: 900px)").matches) p.canvas.scrollIntoView({ behavior: still ? "auto" : "smooth" }); }); s.className = "name"; s.setAttribute("aria-pressed", i === sel); const mv = (d) => () => { [S.cut[i], S.cut[i + d]] = [S.cut[i + d], S.cut[i]]; show(i + d); strip.children[i + d].querySelectorAll("button")[d < 0 ? 1 : 2].focus(); };
    l.append(s, btn(`Move ${f.title} earlier`, "↑", i === 0, mv(-1)), btn(`Move ${f.title} later`, "↓", i === n - 1, mv(1)), btn(`Remove ${f.title}`, "×", n === 1, () => { S.cut.splice(i, 1); show(Math.min(i, n - 2)); })); return l; }));
  document.querySelectorAll(".bank button").forEach((b) => (b.disabled = n >= MAX)); tint(); mark();
};
// recolours the list in place: rebuilding it here would swallow the click that left the field
const tint = () => [...strip.children].forEach((l, i) => { const f = byId[S.cut[i]]; l.style.cssText = `--b:${f.bg};--i:${f.ink}`; });
// the placeholders of the film being edited
const panel = () => {
  const id = S.cut[sel], f = byId[id]; $("#which").textContent = f.title; $("#none").hidden = !!f.fields;
  $("#fields").replaceChildren(...(f.fields || []).map((d) => {
    const l = document.createElement("label"), long = d.max > 90, x = document.createElement(long ? "textarea" : "input"), get = () => S.v[id][d.key]; x.name = d.key; x.autocomplete = "off"; if (d.max) x.maxLength = d.max; if (!long) x.type = { image: "file", color: "color", check: "checkbox" }[d.type] || "text"; else x.rows = 3;
    const seek = () => { if (p.playing) p.pause(); p.seek(sel * DUR + (d.at ?? f.poster)); }, keep = (v) => { S = clean({ ...S, v: { ...S.v, [id]: { ...S.v[id], [d.key]: v } } }); fill(S); redraw(); };
    x.addEventListener("focus", seek);
    if (d.type === "check") { l.className = "tick"; x.checked = get(); l.append(x, " " + d.label); x.addEventListener("change", () => { keep(x.checked); link(); }); return l; }
    l.append(d.label, x);
    if (d.type !== "image") { x.value = get(); x.addEventListener("input", () => keep(x.value)); x.addEventListener("change", () => { x.value = get(); link(); tint(); }); return l; }
    x.accept = "image/*"; const w = document.createElement("div"), rm = btn(`Remove ${d.label}`, "Remove picture", false, () => { S.v[id][d.key] = x.value = ""; vals[id][d.key] = null; rm.hidden = true; redraw(); say("Picture removed."); x.focus(); }); rm.className = "btn line"; rm.hidden = !get(); w.className = "pic"; w.append(l, rm);
    x.addEventListener("change", () => take(x, "image", 8, async (u, file) => { const im = await loadImage(u); S.v[id][d.key] = u; vals[id][d.key] = im; rm.hidden = false; if (id === "card") { S.v.card.fit = vals.card.fit = F.fit.checked = /png|svg/.test(file.type); } redraw(); })); return w;
  }));
};
const choose = (i) => { sel = i; [...strip.children].forEach((l, k) => l.firstChild.setAttribute("aria-pressed", k === i)); panel(); p.seek(i * DUR + (p.playing ? 0 : byId[S.cut[i]].poster)); };
const show = (at = 0) => { sel = at; list(); p.setList(films(S), at * DUR + (p.playing ? 0 : byId[S.cut[at]].poster)); panel(); mark(); };
const sync = () => { p.canvas.classList.toggle("tall", S.tall); shapes.forEach((b) => b.setAttribute("aria-pressed", (b.dataset.shape === "tall") === S.tall)); p.size(); F.disc.value = S.disc; F.fx.checked = S.fx; $("#nomusic").hidden = !S.music; };
const redraw = () => { p.draw(); paint(p.film); };
shapes.forEach((b) => b.addEventListener("click", () => { S.tall = b.dataset.shape === "tall"; fill(S); sync(); redraw(); link(); }));
form.addEventListener("submit", (e) => e.preventDefault());
F.disc.addEventListener("input", () => { S.disc = F.disc.value; fill(S); redraw(); link(); });
F.fx.addEventListener("change", () => { S.fx = p.fx = F.fx.checked; p.cue(); });
const url = (f) => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = no; r.readAsDataURL(f); });
// reads a picked file, tries it, and only then keeps it
const take = async (input, kind, mb, use) => { const f = input.files[0]; if (!f) return; if (f.size > mb * 1048576) { input.value = ""; return say(`That file is over ${mb} MB. Try a smaller one.`); } try { const u = await url(f); if (!u.startsWith(`data:${kind}/`)) throw 0; await use(u, f); say(`${f.name} is in.`); } catch { input.value = ""; say(`This browser could not read ${f.name}. Try a ${kind === "image" ? "PNG or JPG" : "MP3 or WAV"}.`); } };
F.music.addEventListener("change", () => take(F.music, "audio", 15, async (u) => { p.music = music = await loadMusic(u); S.music = u; p.tune(); sync(); }));
$("#nomusic").addEventListener("click", () => { S.music = F.music.value = ""; p.music = music = null; p.tune(); sync(); say("Music removed."); F.music.focus(); });

const save = (blob, name) => { const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); };
// pictures the customer has not replaced yet
const left = () => { const m = [...new Set(S.cut)].flatMap((id) => (byId[id].fields || []).filter((d) => d.type === "image" && id !== "card" && !S.v[id][d.key] && !S.v[id].bare).map((d) => `${byId[id].title}: ${d.label}`)); return m.length ? ` Still using our example picture for ${m.join(", ")}.` : ""; };
$("#web").addEventListener("click", () => {
  const json = JSON.stringify(S).replace(/</g, "\\u003c");
  save(new Blob([`<!doctype html>\n<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>My film</title>\n<style>html,body{margin:0;height:100%;background:#000}canvas{display:block;${S.tall ? "height:100vh;max-width:100%;margin:auto;aspect-ratio:9/16" : "width:100%;aspect-ratio:16/9"};cursor:pointer}button{position:fixed;right:12px;bottom:12px;font:600 14px system-ui,sans-serif;padding:8px 14px;min-height:44px;border:0;border-radius:99px;background:#fff;color:#111;cursor:pointer}</style></head>\n<body><canvas width="${S.tall ? 1080 : 1920}" height="${S.tall ? 1920 : 1080}" tabindex="0" role="button" aria-label="Film. Press to play or pause."></canvas><button type="button" aria-pressed="false">Sound off</button>\n<script type="application/json" id="daylong">${json}</script>\n<script type="module" src="${SITE}embed.js"></script></body></html>\n`], { type: "text/html" }), "my-film.html");
  $("#code").textContent = `<iframe src="my-film.html" title="My film" style="width:100%;${S.tall ? "max-width:420px;aspect-ratio:9/16" : "aspect-ratio:16/9"};border:0" allow="autoplay"></iframe>`; $("#how").hidden = false; say("Saved my-film.html." + left());
});
$("#copycode").addEventListener("click", async (e) => { const b = e.currentTarget; try { await navigator.clipboard.writeText($("#code").textContent); b.textContent = "Copied"; } catch { b.textContent = "Select the code instead"; } setTimeout(() => (b.textContent = "Copy the code"), 1800); });
$("#open").addEventListener("change", async (e) => { const f = e.target.files[0]; e.target.value = ""; if (!f) return; try { const n = clean(JSON.parse(new DOMParser().parseFromString(await f.text(), "text/html").getElementById("daylong").textContent)), m = await loadMusic(n.music); await loadImages(n); S = n; p.music = music = m; p.fx = S.fx; fill(S); sync(); show(); say(`Opened ${f.name}.`); } catch { say(`${f.name} is not a film saved from this page.`); } });

// plain "video/mp4" is last: some browsers put VP9 in it, which video editors reject
const TYPES = ["video/mp4;codecs=avc1.640028,mp4a.40.2", "video/mp4;codecs=avc1.42E01F,mp4a.40.2", "video/webm;codecs=vp9,opus", "video/webm", "video/mp4"];
// Some Safari versions record an empty picture. Looks at one frame at time t; if the browser will not show it, gives the video the benefit of the doubt.
const blank = (blob, t) => new Promise((ok) => { const v = document.createElement("video"), u = URL.createObjectURL(blob), end = (x) => { clearTimeout(wait); URL.revokeObjectURL(u); ok(x); }, wait = setTimeout(() => end(false), 4000); v.muted = v.playsInline = true; v.preload = "auto"; v.onerror = () => end(false); v.onloadeddata = () => { v.currentTime = t; };
  v.onseeked = () => { const c = document.createElement("canvas"); c.width = c.height = 48; const g = c.getContext("2d"); g.drawImage(v, 0, 0, 48, 48); const d = g.getImageData(0, 0, 48, 48).data; end(d.every((x, i) => Math.abs(x - d[i % 4]) < 12)); }; v.src = u; });
$("#video").addEventListener("click", async (e) => {
  const b = e.currentTarget; if (rec) return rec.cancel();
  const type = window.MediaRecorder && HTMLCanvasElement.prototype.captureStream && TYPES.find((t) => MediaRecorder.isTypeSupported(t)); if (!type) return say("This browser cannot record video. Update it, or try Chrome, Edge or Safari on a computer.");
  p.pause(); const c = document.createElement("canvas"); c.width = S.tall ? 1080 : 1920; c.height = S.tall ? 1920 : 1080; const r = new Player(c, films(S)); r.loop = false; r.fx = S.fx; r.music = music; r.ac = new AudioContext(); r.out = r.ac.createMediaStreamDestination(); await r.setSound(true); r.seek(0);
  const lock = [...form.elements, ...document.querySelectorAll(".strip button, .bank button, #shuffle, #open, [data-shape]")].map((x) => [x, x.disabled]); lock.forEach(([x]) => (x.disabled = true));
  const m = new MediaRecorder(new MediaStream([...c.captureStream(30).getTracks(), ...r.out.stream.getTracks()]), { mimeType: type, videoBitsPerSecond: 12e6 }), parts = []; let dead = false; m.ondataavailable = (x) => x.data.size && parts.push(x.data);
  m.onstop = async () => { r.ac.close(); rec = null; lock.forEach(([x, d]) => (x.disabled = d)); b.textContent = "Save as video"; if (dead) return say("Recording cancelled."); if (!parts.length) return say("This browser did not record anything. Update it, or try Chrome or Edge on a computer."); const ext = type.includes("mp4") ? "mp4" : "webm", film = new Blob(parts, { type: type.split(";")[0] }); save(film, "my-film." + ext); if (await blank(film, byId[S.cut[0]].poster)) return say("The saved video looks blank. Some browser versions do this. Update this one, or use Chrome or Edge."); say(`Saved my-film.${ext}.${ext === "webm" ? " This browser records WebM. If your video editor will not open it, use Chrome or Edge." : ""}`); };
  m.onerror = () => { dead = true; r.pause(); };
  rec = { cancel() { dead = true; r.pause(); if (m.state !== "inactive") m.stop(); } };
  // hiding the tab pauses the film, so the recording waits too
  r.addEventListener("state", () => { if (m.state === "inactive") return; if (r.playing) { if (m.state === "paused") m.resume(); } else if (dead || r.t >= r.length - 0.01) setTimeout(() => m.state !== "inactive" && m.stop(), 150); else m.pause(); });
  r.addEventListener("time", () => { b.textContent = `Stop (${Math.floor(r.t)} of ${r.length} s)`; }); say("Recording. Keep this tab open." + left()); m.start(1000); r.play();
});

p.addEventListener("film", () => { paint(p.film); mark(); });
document.querySelectorAll(".bank button").forEach((b) => b.addEventListener("click", () => { S.cut.push(b.dataset.id); show(S.cut.length - 1); }));
$("#shuffle").addEventListener("click", () => { const was = S.cut.join(); for (let n = 0; n < 9 && S.cut.join() === was; n++) S.cut = S.cut.map((k) => [Math.random(), k]).sort((a, b) => a[0] - b[0]).map((x) => x[1]); show(); });
$("#share").addEventListener("click", async (e) => { const b = e.currentTarget; try { await navigator.clipboard.writeText(location.href); b.textContent = "Link copied"; } catch { b.textContent = "Copy it from the address bar"; } setTimeout(() => (b.textContent = "Copy a link"), 1800); });
sync(); show(); fonts().then(() => p.draw()); wire(p); if (!still) p.seek(0); window.daylong = p;
