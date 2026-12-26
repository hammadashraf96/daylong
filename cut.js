import { byId } from "./films/index.js"; import { DUR } from "./films/kit.js"; import { Player, wire, paint, still } from "./player.js";
import { DEFAULTS, clean, films, fill, loadImage, loadMusic, setImage } from "./template.js";
const $ = (s) => document.querySelector(s), MAX = 12, strip = $("#strip"), form = $("#slots"), F = form.elements, SITE = "https://hammadashraf96.github.io/daylong/", WORDS = ["head", "sub", "word", "sign", "disc", "bg"];
// a link carries the order, words and colours; the picture and sound only travel in the saved file
const q = new URLSearchParams(location.search), read = () => clean({ ...Object.fromEntries(WORDS.filter((k) => q.has(k)).map((k) => [k, q.get(k)])), cut: q.get("cut")?.split(".") });
let S = read(), music = null, rec = null; fill(S);
const p = new Player($("canvas"), films(S)), say = (m) => { $("#msg").textContent = m; };
const link = () => { const u = new URLSearchParams({ cut: S.cut.join(".") }); WORDS.forEach((k) => S[k] !== DEFAULTS[k] && u.set(k, S[k])); history.replaceState(null, "", "?" + u); };
const mark = () => [...strip.children].forEach((l, i) => (i === p.index ? l.setAttribute("aria-current", "true") : l.removeAttribute("aria-current")));
const btn = (label, glyph, off, f) => { const b = document.createElement("button"); b.type = "button"; b.textContent = glyph; b.setAttribute("aria-label", label); b.disabled = off; b.addEventListener("click", f); return b; };
const list = () => {
  link(); const n = S.cut.length; $("#len").textContent = `${n} ${n === 1 ? "film" : "films"}, ${n * DUR} seconds${n === MAX ? ". That is the most it holds." : ""}`;
  strip.replaceChildren(...S.cut.map((k, i) => { const f = byId[k], l = document.createElement("li"), s = document.createElement("span"); l.style.cssText = `--b:${f.bg};--i:${f.ink}`; s.textContent = k === "card" ? f.title : `${f.time} ${f.title}`; const mv = (d) => () => { [S.cut[i], S.cut[i + d]] = [S.cut[i + d], S.cut[i]]; show(i + d); strip.children[i + d].querySelectorAll("button")[d < 0 ? 0 : 1].focus(); };
    l.append(s, btn(`Move ${f.title} earlier`, "↑", i === 0, mv(-1)), btn(`Move ${f.title} later`, "↓", i === n - 1, mv(1)), btn(`Remove ${f.title}`, "×", n === 1, () => { S.cut.splice(i, 1); show(Math.min(i, S.cut.length - 1)); })); return l; }));
  document.querySelectorAll(".bank button").forEach((b) => (b.disabled = n >= MAX));
  // a placeholder only works when its film is in the cut
  form.querySelectorAll("[data-film]").forEach((l) => { const off = !S.cut.includes(l.dataset.film); l.querySelector("input").disabled = off; l.title = off ? `Add ${byId[l.dataset.film].title} to use this` : ""; }); mark();
};
const show = (at = 0) => { list(); p.setList(films(S), at * DUR + (p.playing ? 0 : byId[S.cut[at]].poster)); mark(); };
const sync = () => { for (const k of WORDS) F[k].value = S[k]; F.fit.checked = S.fit; F.fx.checked = S.fx; $("#noimage").hidden = !S.image; $("#nomusic").hidden = !S.music; };
const redraw = () => { fill(S); p.fx = S.fx; p.draw(); if (p.film.id === "card") paint(p.film); };
// going to a field shows the film it changes, at the moment it can be seen
form.addEventListener("focusin", (e) => { const k = e.target.closest("[data-film]")?.dataset.film, i = S.cut.indexOf(k); if (i < 0 || !/^(text|color)$/.test(e.target.type)) return; p.pause(); p.seek(i * DUR + byId[k].poster); });
form.addEventListener("submit", (e) => e.preventDefault());
form.addEventListener("input", (e) => { const t = e.target; if (t.type === "file") return; S = clean({ ...S, [t.name]: t.type === "checkbox" ? t.checked : t.value }); redraw(); if (t.name === "fx") p.cue(); });
form.addEventListener("change", (e) => { if (e.target.type !== "file") { sync(); list(); } });
const url = (f) => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = no; r.readAsDataURL(f); });
const pickFile = (name, kind, mb, use) => F[name].addEventListener("change", async () => { const f = F[name].files[0]; if (!f) return; if (f.size > mb * 1048576) { F[name].value = ""; return say(`That file is over ${mb} MB. Try a smaller one.`); } try { const u = await url(f); if (!u.startsWith(`data:${kind}/`)) throw 0; await use(u, f); S[name] = u; sync(); redraw(); say(`${f.name} is in.`); } catch { F[name].value = ""; say(`This browser could not read ${f.name}. Try a ${kind === "image" ? "PNG or JPG" : "MP3 or WAV"}.`); } });
pickFile("image", "image", 8, async (u, f) => { setImage(await loadImage(u)); S.fit = /png|svg/.test(f.type); const i = S.cut.indexOf("card"); if (i >= 0 && !p.playing) p.seek(i * DUR + byId.card.poster); });
pickFile("music", "audio", 15, async (u) => { p.music = music = await loadMusic(u); p.tune(); });
$("#noimage").addEventListener("click", () => { S.image = F.image.value = ""; setImage(null); sync(); redraw(); say("Picture removed."); F.image.focus(); });
$("#nomusic").addEventListener("click", () => { S.music = F.music.value = ""; p.music = music = null; p.tune(); sync(); say("Music removed."); F.music.focus(); });

const save = (blob, name) => { const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); };
$("#web").addEventListener("click", () => {
  const json = JSON.stringify(S).replace(/</g, "\\u003c");
  save(new Blob([`<!doctype html>\n<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>My film</title>\n<style>html,body{margin:0;height:100%;background:#000}canvas{display:block;width:100%;aspect-ratio:16/9;cursor:pointer}button{position:fixed;right:12px;bottom:12px;font:600 14px system-ui,sans-serif;padding:8px 14px;min-height:44px;border:0;border-radius:99px;background:#fff;color:#111;cursor:pointer}</style></head>\n<body><canvas width="1920" height="1080" tabindex="0" role="button" aria-label="Film. Press to play or pause."></canvas><button type="button" aria-pressed="false">Sound off</button>\n<script type="application/json" id="daylong">${json}</script>\n<script type="module" src="${SITE}embed.js"></script></body></html>\n`], { type: "text/html" }), "my-film.html");
  $("#code").textContent = `<iframe src="my-film.html" title="My film" style="width:100%;aspect-ratio:16/9;border:0" allow="autoplay"></iframe>`; $("#how").hidden = false; say("Saved my-film.html.");
});
$("#copycode").addEventListener("click", async (e) => { const b = e.currentTarget; try { await navigator.clipboard.writeText($("#code").textContent); b.textContent = "Copied"; } catch { b.textContent = "Select the code instead"; } setTimeout(() => (b.textContent = "Copy the code"), 1800); });
$("#open").addEventListener("change", async (e) => { const f = e.target.files[0]; e.target.value = ""; if (!f) return; try { const n = clean(JSON.parse(new DOMParser().parseFromString(await f.text(), "text/html").getElementById("daylong").textContent)), [i, m] = await Promise.all([loadImage(n.image), loadMusic(n.music)]); S = n; setImage(i); p.music = music = m; p.fx = S.fx; fill(S); sync(); show(); say(`Opened ${f.name}.`); } catch { say(`${f.name} is not a film saved from this page.`); } });

// plain "video/mp4" is last: some browsers put VP9 in it, which video editors reject
const TYPES = ["video/mp4;codecs=avc1.640028,mp4a.40.2", "video/mp4;codecs=avc1.42E01F,mp4a.40.2", "video/webm;codecs=vp9,opus", "video/webm", "video/mp4"];
$("#video").addEventListener("click", async (e) => {
  const b = e.currentTarget; if (rec) return rec.cancel();
  const type = window.MediaRecorder && HTMLCanvasElement.prototype.captureStream && TYPES.find((t) => MediaRecorder.isTypeSupported(t)); if (!type) return say("This browser cannot record video. Try Chrome or Edge on a computer.");
  p.pause(); const c = document.createElement("canvas"); c.width = 1920; c.height = 1080; const r = new Player(c, films(S)); r.loop = false; r.fx = S.fx; r.music = music; r.ac = new AudioContext(); r.out = r.ac.createMediaStreamDestination(); await r.setSound(true); r.seek(0);
  const lock = [...form.elements, ...document.querySelectorAll(".strip button, .bank button, #shuffle, #open")].map((x) => [x, x.disabled]); lock.forEach(([x]) => (x.disabled = true));
  const m = new MediaRecorder(new MediaStream([...c.captureStream(30).getTracks(), ...r.out.stream.getTracks()]), { mimeType: type, videoBitsPerSecond: 12e6 }), parts = []; let dead = false; m.ondataavailable = (x) => x.data.size && parts.push(x.data);
  m.onstop = () => { r.ac.close(); rec = null; lock.forEach(([x, d]) => (x.disabled = d)); b.textContent = "Save as video"; if (dead) return say("Recording cancelled."); const ext = type.includes("mp4") ? "mp4" : "webm"; save(new Blob(parts, { type: type.split(";")[0] }), "my-film." + ext); say(`Saved my-film.${ext}.${ext === "webm" ? " This browser records WebM. If your video editor will not open it, use Chrome or Edge." : ""}`); };
  m.onerror = () => { dead = true; r.pause(); };
  rec = { cancel() { dead = true; r.pause(); if (m.state !== "inactive") m.stop(); } };
  // hiding the tab pauses the film, so the recording waits too
  r.addEventListener("state", () => { if (m.state === "inactive") return; if (r.playing) { if (m.state === "paused") m.resume(); } else if (dead || r.t >= r.length - 0.01) setTimeout(() => m.state !== "inactive" && m.stop(), 150); else m.pause(); });
  r.addEventListener("time", () => { b.textContent = `Stop (${Math.floor(r.t)} of ${r.length} s)`; }); say("Recording. Keep this tab open."); m.start(1000); r.play();
});

p.addEventListener("film", () => { paint(p.film); mark(); });
document.querySelectorAll(".bank button").forEach((b) => b.addEventListener("click", () => { S.cut.push(b.dataset.id); show(S.cut.length - 1); }));
$("#shuffle").addEventListener("click", () => { const was = S.cut.join(); for (let n = 0; n < 9 && S.cut.join() === was; n++) S.cut = S.cut.map((k) => [Math.random(), k]).sort((a, b) => a[0] - b[0]).map((x) => x[1]); show(); });
$("#share").addEventListener("click", async (e) => { const b = e.currentTarget; try { await navigator.clipboard.writeText(location.href); b.textContent = "Link copied"; } catch { b.textContent = "Copy it from the address bar"; } setTimeout(() => (b.textContent = "Copy a link"), 1800); });
sync(); show(); document.fonts.load('700 50px "Familjen Grotesk"').then(() => p.draw()); wire(p); if (!still) p.seek(0); window.daylong = p;
