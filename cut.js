import "./land.js?v=66cabef5"; import { film as make, ready } from "./save.js?v=66cabef5"; import { byId } from "./films/index.js?v=66cabef5"; import { vals, clip } from "./films/kit.js?v=66cabef5"; import { Player, wire, paint, still, lag } from "./player.js?v=66cabef5";
import { clean, films, fill, first, fonts, loadImage, loadImages, loadMusic, parcel } from "./template.js?v=66cabef5"; import { PLAIN } from "./films/beats.js?v=66cabef5"; import { shrink, MOST, IOS } from "./photo.js?v=66cabef5"; import { timeline, clock } from "./timeline.js?v=66cabef5"; import { findBeats, readWords } from "./beat.js?v=66cabef5";
const $ = (s) => document.querySelector(s), MAX = 12, strip = $("#strip"), form = $("#slots"), F = form.elements, SITE = "https://hammadashraf96.github.io/daylong/";
// a link carries the order, words and colours; pictures and sound only travel in the saved file
const q = new URLSearchParams(location.search), read = () => { const r = { v: {} }; for (const [k, x] of q) { const [id, key] = k.split("."); if (!key) r[k] = x; else if (Object.hasOwn(byId, id)) (r.v[id] ??= {})[key] = byId[id].fields?.some((d) => d.key === key && d.type === "check") ? x === "1" : x; } r.cut = q.get("cut")?.split("."); return clean(r); };
const shapes = [...document.querySelectorAll("[data-shape]")];
let S = read(), music = null, rec = null, sel = 0; fill(S);
const p = new Player($("canvas"), films(S)), say = (m) => { $("#msg").textContent = m; };
const link = () => { const u = new URLSearchParams({ cut: S.cut.join(".") }); if (S.tall) u.set("tall", 1); if (S.disc !== clean().disc) u.set("disc", S.disc); for (const id of new Set(S.cut)) for (const d of byId[id].fields || []) { const x = S.v[id][d.key]; if (d.type !== "image" && x !== first(d) && d.type !== "images") u.set(`${id}.${d.key}`, d.type === "check" ? +x : x); } history.replaceState(null, "", "?" + u); };
const mark = () => [...strip.children].forEach((l, i) => (i === p.index ? l.setAttribute("aria-current", "true") : l.removeAttribute("aria-current")));
const btn = (label, glyph, off, f) => { const b = document.createElement("button"); b.type = "button"; b.textContent = glyph; b.setAttribute("aria-label", label); b.disabled = off; b.addEventListener("click", f); return b; };
const list = () => {
  link(); const n = S.cut.length; $("#len").textContent = `${n} ${n === 1 ? "film" : "films"}, ${p.length < 100 ? `${+p.length.toFixed(1)} seconds` : `${clock(p.length)} minutes`}${n === MAX ? ". That is the most it holds." : ""}`;
  strip.replaceChildren(...S.cut.map((k, i) => { const f = byId[k], l = document.createElement("li"), s = btn(`Edit ${f.title}`, f.time ? `${f.time} ${f.title}` : f.title, false, () => { if (p.playing) p.pause(); choose(i); if (matchMedia("(max-width: 900px)").matches) p.canvas.scrollIntoView({ behavior: still ? "auto" : "smooth" }); }); s.className = "name"; s.setAttribute("aria-pressed", i === sel); const mv = (d) => () => { [S.cut[i], S.cut[i + d]] = [S.cut[i + d], S.cut[i]]; show(i + d); strip.children[i + d].querySelectorAll("button")[d < 0 ? 1 : 2].focus(); };
    l.append(s, btn(`Move ${f.title} earlier`, "↑", i === 0, mv(-1)), btn(`Move ${f.title} later`, "↓", i === n - 1, mv(1)), btn(`Remove ${f.title}`, "×", n === 1, () => { S.cut.splice(i, 1); show(Math.min(i, n - 2)); })); return l; }));
  document.querySelectorAll(".bank button").forEach((b) => (b.disabled = n >= MAX)); tint(); mark();
};
// recolours the list in place: rebuilding it here would swallow the click that left the field
const tint = () => [...strip.children].forEach((l, i) => { const f = byId[S.cut[i]]; l.style.cssText = `--b:${f.bg};--i:${f.ink}`; });
// an iPhone turns its photos into JPG by itself unless HEIC is asked for; elsewhere the file window hides them unless it is
const PHOTOS = IOS ? "image/*" : "image/*,.heic,.heif";
// the placeholders of the film being edited
const panel = () => {
  const id = S.cut[sel], f = byId[id]; $("#which").textContent = f.title; $("#none").hidden = !!f.fields;
  $("#fields").replaceChildren(...(f.fields || []).filter((d) => d.type !== "images" && !["once", "match", "noball", "each"].includes(d.key) /* these are in the timeline */).map((d) => {
    const l = document.createElement("label"), long = d.max > 90, x = document.createElement(long ? "textarea" : "input"), get = () => S.v[id][d.key]; x.name = d.key; x.autocomplete = "off"; if (d.max) x.maxLength = d.max; if (!long) x.type = { image: "file", color: "color", check: "checkbox" }[d.type] || "text"; else x.rows = 3;
    const seek = () => { if (p.playing) p.pause(); let a = sel; while (f.joins && S.cut[a - 1] === id) a--; p.seek(p.edges[a] + (d.at ?? f.poster)); }, keep = (v) => { S = clean({ ...S, v: { ...S.v, [id]: { ...S.v[id], [d.key]: v, ...(d.key === "calm" && v ? { each: false } : {}) /* they ask for opposite things */ } } }); fill(S); redraw(); if (d.key === "calm") tl.build(); };
    x.addEventListener("focus", seek);
    if (d.type === "check") { l.className = "tick"; x.checked = get(); l.append(x, " " + d.label); x.addEventListener("change", () => { keep(x.checked); link(); }); return l; }
    l.append(d.label, x);
    if (d.type !== "image") { x.value = get(); x.addEventListener("input", () => keep(x.value)); x.addEventListener("change", () => { x.value = get(); link(); tint(); }); return l; }
    x.accept = PHOTOS; const mine = f.fields.filter((y) => y.type === "image"), rest = mine.slice(mine.indexOf(d) + 1); x.multiple = rest.length > 0; const w = document.createElement("div"), rm = btn(`Remove ${d.label}`, "Remove picture", false, () => { turn(x); S.v[id][d.key] = x.value = ""; vals[id][d.key] = null; rm.hidden = true; redraw(); say("Picture removed."); x.focus(); }); rm.className = "btn line"; rm.hidden = !get(); w.className = "pic"; w.append(l, rm);
    x.addEventListener("change", async () => {
      const files = [...x.files].slice(0, rest.length + 1), fresh = turn(x), slots = [d, ...rest], bad = []; let k = 0;
      for (const file of files) { const ok = await take(x, "image", 25, async (u) => { const im = await loadImage(u); if (!fresh()) return; const key = slots[k++].key; S.v[id][key] = u; vals[id][key] = im; if (id === "card") { S.v.card.fit = vals.card.fit = F.fit.checked = /png|svg/.test(file.type); } }, file, fresh); if (!fresh()) return; if (!ok) bad.push(file.name); }
      if (k) rm.hidden = false; if (files.length > 1) { if (S.cut[sel] === id) panel(); say(`${k} ${k === 1 ? "picture is" : "pictures are"} in.${bad.length ? ` This browser could not use ${bad.join(", ")}.` : ""}`); } redraw();
    }); return w;
  }));
  if ((f.fields || []).filter((d) => d.type === "image").length > 1) $("#fields").prepend(Object.assign(document.createElement("p"), { className: "how wide", textContent: "You can pick several pictures at once. They fill the places after the one you press." }));
};
// a good moment to show while it is paused; a short crop may end before it
const poster = (i) => p.edges[i] + (p.playing ? 0 : Math.min(byId[S.cut[i]].poster, (p.edges[i + 1] - p.edges[i]) / 2));
const choose = (i) => { sel = i; [...strip.children].forEach((l, k) => l.firstChild.setAttribute("aria-pressed", k === i)); panel(); p.seek(poster(i)); };
const show = (at = 0) => { sel = at; p.list = films(S); list(); p.setList(p.list, poster(at)); panel(); mark(); tl.build(); };
// after the sound, its crop or its beats change, the video has a new length
const refit = (t) => { fill(S); list(); if (t != null) p.seek(Math.min(t, p.length - 0.01)); redraw(); tl.build(); };
const sync = () => { p.canvas.classList.toggle("tall", S.tall); shapes.forEach((b) => b.setAttribute("aria-pressed", (b.dataset.shape === "tall") === S.tall)); p.size(); F.disc.value = S.disc; F.fx.checked = S.fx; $("#nomusic").hidden = $("#songbox").hidden = !S.music; $("#nowords").hidden = !S.words.length; F.from.value = +S.from.toFixed(1); F.to.value = +(S.to || S.dur).toFixed(1); };
const redraw = () => { p.draw(); paint(p.film); };
shapes.forEach((b) => b.addEventListener("click", () => { S.tall = b.dataset.shape === "tall"; fill(S); sync(); redraw(); link(); }));
form.addEventListener("submit", (e) => e.preventDefault());
F.disc.addEventListener("input", () => { S.disc = F.disc.value; fill(S); redraw(); link(); });
F.fx.addEventListener("change", () => { S.fx = p.fx = F.fx.checked; p.cue(); });
// a slow file must not replace one picked after it: each pick or removal takes a turn, and only the latest counts
const turn = (x) => { const n = (x.turn = (x.turn || 0) + 1); return () => x.turn === n; };
const url = (f) => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = no; r.readAsDataURL(f); });
// reads a picked file, tries it, and only then keeps it
const take = async (input, kind, mb, use, f = input.files[0], fresh = turn(input)) => { if (!f) return false; if (f.size > mb * 1048576) { input.value = ""; say(`${f.name} is over ${mb} MB. Try a smaller one.`); return false; } try { if (kind === "audio" && !f.type.startsWith("audio/")) throw 0; const u = kind === "image" ? await shrink(f) : await url(f); if (!fresh()) return true; await use(u, f, fresh); if (fresh()) say(`${f.name} is in.`); return true; } catch { if (!fresh()) return true; input.value = ""; say(`This browser could not read ${f.name}. Try a ${kind === "image" ? "PNG or JPG" : "MP3 or WAV"}.`); return false; } };
// many devices do not know that .opus is sound, so they send it without a type
const sound = (f) => (f && !f.type.startsWith("audio/") && /\.(opus|ogg|oga)$/i.test(f.name) ? new File([f], f.name, { type: "audio/ogg" }) : f);
F.music.addEventListener("change", () => take(F.music, "audio", 30, async (u, _, fresh) => { const m = await loadMusic(u); if (!fresh()) return; p.music = music = m; S.music = u; S.from = 0; S.dur = m.duration; S.to = m.duration; taps = []; clearTimeout(later); $("#beat").textContent = "Finding the beat…"; sync(); await new Promise((k) => setTimeout(k, 30)); if (!fresh()) return; hear(); p.seek(0); sync(); }, sound(F.music.files[0])));
// the beats, for "Photos on the beat". Tapping along corrects them.
let taps = [], late = 0, later = 0, gen = 0; const hear = () => { const r = findBeats(music, taps); S.beats = r.beats; S.dur = music.duration; refit(); /* no seek: it would restart the song under someone tapping along */ $("#beat").textContent = r.sure ? `${r.bpm} beats a minute.` : "No steady beat found. Press the button and tap along to set one."; };
// the first press starts the song, on click, because iPhones allow sound only then; later taps are timed on press
const tap = (e) => { if (!p.song) return; /* one delay for the whole run: the browser keeps changing its guess, which would bend the tempo */ if (!taps.length) late = lag(p.ac); const x = S.from + (Math.max(0, p.ac.currentTime - p.zero - late - Math.max(0, performance.now() - e.timeStamp) / 1000) % clip()); if (taps.length && (x < taps.at(-1) || x - taps.at(-1) > 3)) taps = []; taps.push(x); clearTimeout(later); if (taps.length > 3) later = setTimeout(hear, 350); else $("#beat").textContent = `${4 - taps.length} more…`; };
$("#tap").addEventListener("click", async () => { if (p.song) return; taps = []; if (!p.sound) await p.setSound(true); p.play(); $("#beat").textContent = "Now tap on every beat."; }); $("#tap").addEventListener("pointerdown", tap); $("#tap").addEventListener("keydown", (e) => { if (!e.repeat && /^( |Enter)$/.test(e.key)) tap(e); });
// keeps the part of the sound between two moments, at least 2 seconds of it
const crop = (from, to, what, done = true) => { const D = S.dur, least = Math.min(2, D); if (what === "from") from = Math.max(0, Math.min(from, to - least)); else if (what === "to") to = Math.min(D, Math.max(to, from + least)); S.from = Math.round(from * 100) / 100; S.to = Math.min(D, Math.round(to * 100) / 100); F.from.value = +S.from.toFixed(1); F.to.value = +S.to.toFixed(1); if (done) refit(what === "to" ? Math.max(0, p.length - 3) : 0); else tl.cropper(); };
F.from.addEventListener("change", () => crop(+F.from.value || 0, S.to || S.dur, "from")); F.to.addEventListener("change", () => crop(S.from, +F.to.value || S.dur, "to"));
$("#pics").accept = PHOTOS;
// pictures, any number at once. They go in after the ones already there.
const pics = (l) => { vals.beats.pics = l; S.v.beats.pics = l.map(({ im, ...q }) => q); if (vals.beats.match) { list(); p.seek(Math.min(p.t, p.length - 0.01)); } p.draw(); };
$("#pics").addEventListener("change", async (e) => {
  const files = [...e.target.files], bad = []; let full = false; const at = S.cut.indexOf("beats"), g0 = gen; let n = 0; if (!files.length) return; if (at < 0) { if (S.cut.length >= MAX) return tl.note("Remove a film first, to make room for the pictures."); S.cut.push("beats"); show(S.cut.length - 1); } else if (S.cut[sel] !== "beats") choose(at);
  for (const f of files) { if (vals.beats.pics.length >= 600) { full = true; break; } tl.note(`Adding ${n + bad.length + 1} of ${files.length}…`); try { if (f.size > 60 * 1048576 || f.type.startsWith("video/")) throw 0; const src = await shrink(f, MOST), im = await loadImage(src); if (gen !== g0) return; /* another file was opened meanwhile */ if (!im) throw 0; pics([...vals.beats.pics, { ...PLAIN, src, im }]); n++; if (n % 10 === 0) tl.build(); } catch { bad.push(f.name); } }
  e.target.value = ""; /* only now: emptying it earlier can take the files away on a phone */ tl.build(); redraw(); tl.stat(`${n} ${n === 1 ? "picture is" : "pictures are"} in. ${full ? "600 is the most it holds. " : ""}${bad.length ? `This browser could not use ${bad.length > 5 ? `${bad.length} of them` : bad.join(", ")}. ` : ""}`);
});
F.words.addEventListener("change", async () => { const f = F.words.files[0]; if (!f) return; try { const w = clean({ words: readWords(await f.text()) }).words; if (!w.length) throw 0; S.words = w; fill(S); sync(); redraw(); say(`${S.words.length} words from ${f.name} are in. They show in Photos on the beat.`); } catch { F.words.value = ""; say(`${f.name} has no words with times in it. Use a WhisperX .json, or a .srt or .vtt file.`); } });
$("#nowords").addEventListener("click", () => { S.words = []; F.words.value = ""; fill(S); sync(); redraw(); say("Words removed."); F.words.focus(); });
$("#nomusic").addEventListener("click", () => { turn(F.music); taps = []; clearTimeout(later); S.music = F.music.value = ""; S.beats = []; S.from = S.to = 0; S.dur = 96; p.music = music = null; refit(0); p.tune(); sync(); say("Music removed."); F.music.focus(); });

const save = (blob, name) => { const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); };
// pictures the customer has not replaced yet
const left = () => { const m = [...new Set(S.cut)].flatMap((id) => (byId[id].fields || []).filter((d) => (d.type === "images" ? !S.v[id][d.key].length : d.type === "image" && id !== "card" && !S.v[id][d.key]) && !S.v[id].bare).map((d) => `${byId[id].title}: ${d.label}`)); return m.length ? ` Still using our example picture for ${m.join(", ")}.` : ""; };
$("#web").addEventListener("click", () => {
  let json; try { json = JSON.stringify(S).replace(/</g, "\\u003c"); } catch { return say("That is too much for one file. Save it as a video, or remove some pictures."); } const mb = Math.round(json.length / 1048576);
  save(new Blob([`<!doctype html>\n<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>My film</title>\n<style>html,body{margin:0;height:100%;background:#000}canvas{display:block;${S.tall ? "height:100vh;max-width:100%;margin:auto;aspect-ratio:9/16" : "width:100%;aspect-ratio:16/9"};cursor:pointer}button{position:fixed;right:12px;bottom:12px;font:600 14px system-ui,sans-serif;padding:8px 14px;min-height:44px;border:0;border-radius:99px;background:#fff;color:#111;cursor:pointer}</style></head>\n<body><canvas width="${S.tall ? 1080 : 1920}" height="${S.tall ? 1920 : 1080}" tabindex="0" role="button" aria-label="Film. Press to play or pause."></canvas><button type="button" aria-pressed="false">Sound off</button>\n<script type="application/json" id="daylong">${json}</script>\n<script type="module" src="${SITE}embed.js"></script></body></html>\n`], { type: "text/html" }), "my-film.html");
  $("#code").textContent = `<iframe src="my-film.html" title="My film" style="width:100%;${S.tall ? "max-width:420px;aspect-ratio:9/16" : "aspect-ratio:16/9"};border:0" allow="autoplay"></iframe>`; $("#how").hidden = false; say(`Saved my-film.html.${mb > 20 ? ` It is ${mb} MB, which is slow to open on a web page. A video is smaller.` : ""}` + left());
});
$("#copycode").addEventListener("click", async (e) => { const b = e.currentTarget; try { await navigator.clipboard.writeText($("#code").textContent); b.textContent = "Copied"; } catch { b.textContent = "Select the code instead"; } setTimeout(() => (b.textContent = "Copy the code"), 1800); });
$("#open").addEventListener("change", async (e) => { const f = e.target.files[0]; e.target.value = ""; if (!f) return; const fresh = turn(e.target); try { const n = clean(JSON.parse(new DOMParser().parseFromString(await f.text(), "text/html").getElementById("daylong").textContent)), m = await loadMusic(n.music); if (!fresh()) return; await loadImages(n); if (!fresh()) return; turn(F.music); clearTimeout(later); gen++; S = n; p.music = music = m; p.fx = S.fx; taps = []; fill(S); show(); if (music && !S.beats.length) hear(); sync(); say(`Opened ${f.name}.`); } catch { if (!fresh()) return; say(`${f.name} is not a film saved from this page.`); } });

// plain "video/mp4" is last: some browsers put VP9 in it, which video editors reject
const TYPES = ["video/mp4;codecs=avc1.640028,mp4a.40.2", "video/mp4;codecs=avc1.42E01F,mp4a.40.2", "video/webm;codecs=vp9,opus", "video/webm", "video/mp4"];
// Some Safari versions record an empty picture. Looks at one frame at time t; if the browser will not show it, gives the video the benefit of the doubt.
const blank = (blob, t) => new Promise((ok) => { const v = document.createElement("video"), u = URL.createObjectURL(blob), end = (x) => { clearTimeout(wait); URL.revokeObjectURL(u); ok(x); }, wait = setTimeout(() => end(false), 4000); v.muted = v.playsInline = true; v.preload = "auto"; v.onerror = () => end(false); v.onloadeddata = () => { v.currentTime = t; };
  v.onseeked = () => { const c = document.createElement("canvas"); c.width = c.height = 48; const g = c.getContext("2d"); g.drawImage(v, 0, 0, 48, 48); const d = g.getImageData(0, 0, 48, 48).data; end(d.every((x, i) => Math.abs(x - d[i % 4]) < 12)); }; v.src = u; });
// everything that could change the film is locked while it is being saved
const lock = () => { const all = [...form.elements, ...document.querySelectorAll(".timeline :is(button, input, select), .strip button, .bank button, #shuffle, #open, #smooth, [data-shape]")].map((x) => [x, x.disabled]); all.forEach(([x]) => (x.disabled = true)); return () => { rec = null; all.forEach(([x, d]) => (x.disabled = d)); tl.tools(); $("#video").textContent = "Save as video"; }; };
const done = async (blob, ext) => { save(blob, "my-film." + ext); if (await blank(blob, byId[S.cut[0]].poster)) return say("The saved video looks blank. Some browser versions do this. Update this one, or use Chrome or Edge."); say(`Saved my-film.${ext}.${ext === "webm" ? " This browser makes WebM. If your video editor will not open it, use Chrome or Edge." : ""}`); };
const frame = () => (S.tall ? { w: 1080, h: 1920 } : { w: 1920, h: 1080 });
$("#video").addEventListener("click", async (e) => {
  const b = e.currentTarget; if (rec) return rec.cancel(); p.pause(); const free = lock(), any = !!window.anyFormat; let live = true; rec = { cancel() { live = false; } }; b.textContent = "Stop"; const fps = $("#smooth").checked ? 60 : 30;
  // one picture at a time where the browser can; otherwise film the preview as it plays
  if (await ready({ ...frame(), fps, seconds: p.length, any })) try {
    say("Making the video. You can use other tabs, but keep this one open." + left()); let shown = -1; const blob = await make({ list: films(S), ...frame(), fps, any, music, fx: S.fx, alive: () => live, tell: (v) => { const n = Math.floor(v * 100); if (n !== shown) b.textContent = `Stop (${(shown = n)}% done)`; } });
    free(); p.draw(); return blob ? await done(blob, "mp4") : say("Stopped. Nothing was saved.");
  } catch (x) { console.warn("Filming it instead:", x); }
  if (!live) { free(); return say("Stopped. Nothing was saved."); } filmed(b, free);
});
async function filmed(b, free) {
  const type = window.MediaRecorder && HTMLCanvasElement.prototype.captureStream && TYPES.find((t) => MediaRecorder.isTypeSupported(t)); if (!type) { free(); return say("This browser cannot save video. Update it, or try Chrome, Edge or Safari on a computer."); }
  const c = document.createElement("canvas"); c.width = frame().w; c.height = frame().h; const r = new Player(c, films(S)); r.loop = false; r.fx = S.fx; r.music = music; r.ac = new AudioContext(); r.out = r.ac.createMediaStreamDestination(); await r.setSound(true); r.seek(0);
  const m = new MediaRecorder(new MediaStream([...c.captureStream(30).getTracks(), ...r.out.stream.getTracks()]), { mimeType: type, videoBitsPerSecond: r.length > 90 ? 8e6 : 12e6 /* long ones are kept in memory until they are saved */ }), parts = []; let dead = false; m.ondataavailable = (x) => x.data.size && parts.push(x.data);
  m.onstop = async () => { r.ac.close(); free(); if (dead) return say("Stopped. Nothing was saved."); if (!parts.length) return say("This browser did not save anything. Update it, or try Chrome or Edge on a computer."); await done(new Blob(parts, { type: type.split(";")[0] }), type.includes("mp4") ? "mp4" : "webm"); };
  m.onerror = () => { dead = true; r.pause(); };
  rec = { cancel() { dead = true; r.pause(); if (m.state !== "inactive") m.stop(); } };
  // hiding the tab pauses the film, so the recording waits too
  r.addEventListener("state", () => { if (m.state === "inactive") return; if (r.playing) { if (m.state === "paused") m.resume(); } else if (dead || r.t >= r.length - 0.01) setTimeout(() => m.state !== "inactive" && m.stop(), 150); else m.pause(); });
  r.addEventListener("time", () => { b.textContent = `Stop (${clock(r.t)} of ${clock(r.length)})`; }); say("Recording as it plays, because this browser cannot make it any other way. Keep this tab open." + left()); m.start(1000); r.play();
}
// say beforehand which way it will go
ready({ ...frame(), fps: 30, any: !!window.anyFormat }).then((ok) => { if (!ok) { $("#howsaved").textContent = "Recording happens in real time in this browser, so keep this tab open until it finishes."; $("#smooth").closest("label").hidden = true; } });

p.addEventListener("film", () => { paint(p.film); mark(); });
document.querySelectorAll(".bank button").forEach((b) => b.addEventListener("click", () => { S.cut.push(b.dataset.id); show(S.cut.length - 1); }));
$("#shuffle").addEventListener("click", () => { const was = S.cut.join(); for (let n = 0; n < 9 && S.cut.join() === was; n++) S.cut = S.cut.map((k) => [Math.random(), k]).sort((a, b) => a[0] - b[0]).map((x) => x[1]); show(); });
$("#share").addEventListener("click", async (e) => { const b = e.currentTarget; try { await navigator.clipboard.writeText(location.href); b.textContent = "Link copied"; } catch { b.textContent = "Copy it from the address bar"; } setTimeout(() => (b.textContent = "Copy a link"), 1800); });
const tl = timeline({ p, state: () => S, music: () => music, pics, set: (k, on) => { S.v.beats[k] = vals.beats[k] = on; if (k === "each" && on) { S.v.beats.calm = vals.beats.calm = false; panel(); } if (k === "match" && on) S.to ||= S.dur; if (k !== "once") refit(p.t); redraw(); link(); }, crop, choose, busy: () => rec });
sync(); show();
// a song sent over by the beat finder page
if (q.has("song")) try { const o = await parcel(); if (o) { const u = await url(new Blob([o.data], { type: o.type })); p.music = music = await loadMusic(u); S = clean({ ...S, music: u, beats: o.beats, from: o.from, to: music.duration, dur: music.duration }); refit(0); sync(); $("#beat").textContent = `${o.beats.length} beats from the beat finder.`; say(`${String(o.name).slice(0, 80)} is in, with its beats. Now add your photos.`); } } catch { say("The song did not come across. Pick it under Your music or voice."); }
fonts().then(() => p.draw()); wire(p); if (!still) p.seek(0); window.daylong = p;
