// A customer's version: which films, and what goes in each placeholder (see `fields` in films/*.js).
import { byId } from "./films/index.js?v=66cabef5"; import { INS, LOOKS, SPOTS, SIZES } from "./films/beats.js?v=66cabef5"; import { vals, setDisc, setTall, setSong } from "./films/kit.js?v=66cabef5";
const START = ["words", "photos", "quote", "logo"], DISC = "#FFC83D";
export const first = (d) => d.value ?? "";
const spot = (x) => (Number.isFinite(x) && Math.abs(x) <= 4 ? x : 0), frame = (q) => ({ fit: q.fit === true, zoom: num(q.zoom, 3) && q.zoom >= 0.5 ? q.zoom : 1, x: spot(q.x), y: spot(q.y) });
const ok = {
  text: (x, d) => (typeof x === "string" ? x.slice(0, d.max) : first(d)), word: (x, d) => (typeof x === "string" ? x : first(d)).toUpperCase().replace(/[^A-Z0-9 ]/g, "").slice(0, d.max),
  color: (x, d) => (/^#[0-9a-f]{6}$/i.test(x) ? x : first(d)), check: (x, d) => (typeof x === "boolean" ? x : !!d.value), images: (x) => (Array.isArray(x) ? x : []).filter((q) => q && typeof q === "object" && ok.image(q.src)).slice(0, 600).map((q) => ({ src: q.src, in: Object.hasOwn(INS, q.in) ? q.in : "auto", look: Object.hasOwn(LOOKS, q.look) ? q.look : "none", hold: [1, 2, 3, 4, 8].includes(q.hold) ? q.hold : 1, ...frame(q), cells: Array.isArray(q.cells) && q.cells.some(Boolean) ? [0, 1, 2, 3].map((k) => (q.cells[k] && typeof q.cells[k] === "object" ? frame(q.cells[k]) : null)) : null, texts: (Array.isArray(q.texts) ? q.texts : []).filter((x) => x && typeof x.t === "string").slice(0, 12).map((x) => ({ t: x.t.slice(0, 120), at: Object.hasOwn(SPOTS, x.at) ? x.at : "mc", size: Object.hasOwn(SIZES, x.size) ? x.size : "m", color: ok.color(x.color, { value: "#FFFFFF" }) })) })),
  image: (x) => (typeof x === "string" && x.startsWith("data:image/") ? x : ""),
};
// Files and links come from anywhere, so every field is checked before it is used.
const num = (x, max) => Number.isFinite(x) && x >= 0 && x <= max, row = (x, n) => (Array.isArray(x) ? x : []).filter((b) => Array.isArray(b) && b.length === n && num(b[0], 3600) && num(b[1], 3600)).sort((a, b) => a[0] - b[0]).slice(0, 6000);
export const clean = (raw) => {
  const r = raw && typeof raw === "object" ? raw : {}, cut = (Array.isArray(r.cut) ? r.cut : []).filter((k) => typeof k === "string" && Object.hasOwn(byId, k)).slice(0, 12), v = {};
  // the first saved files and links kept these three films' fields at the top level
  for (const f of Object.values(byId)) if (f.fields) v[f.id] = Object.fromEntries(f.fields.map((d) => [d.key, ok[d.type](r.v?.[f.id]?.[d.key] ?? (/^(card|noon|bus)$/.test(f.id) ? r[d.key] : undefined), d)]));
  // the first version of "Photos on the beat" had eight separate places
  if (!v.beats.pics.length) v.beats.pics = ok.images([1, 2, 3, 4, 5, 6, 7, 8].map((n) => ({ src: r.v?.beats?.["p" + n] })));
  const dur = num(r.dur, 3600) && r.dur > 0.5 ? r.dur : 96, from = num(r.from, dur - 0.5) ? r.from : 0, to = num(r.to, dur) && r.to > from + 0.5 ? r.to : 0;
  return { cut: cut.length ? cut : [...START], disc: ok.color(r.disc, { value: DISC }), fx: r.fx !== false, tall: r.tall === true || r.tall === "1", music: typeof r.music === "string" && r.music.startsWith("data:audio/") ? r.music : "", dur, from, to, beats: row(r.beats, 2).map(([t, s]) => [t, Math.min(1, s)]), words: row(r.words, 3).filter((w) => typeof w[2] === "string" && w[2]).map(([a, b, w]) => [a, b, w.slice(0, 40)]), v };
};
export const films = (s) => s.cut.map((k) => byId[k]);
export const loadImage = (url) => new Promise((yes, no) => { if (!url) return yes(null); const i = new Image(); i.onload = () => (i.width && i.height ? yes(i) : no(new Error("empty picture"))); i.onerror = () => no(new Error("unreadable picture")); i.src = url; });
export const loadMusic = async (url) => (url ? new OfflineAudioContext(2, 1, 48000).decodeAudioData(await (await fetch(url)).arrayBuffer()) : null);
const each = (s, f) => Object.entries(s.v).forEach(([id, v]) => byId[id].fields.forEach((d) => f(id, d, v[d.key])));
export const fill = (s) => { setDisc(s.disc); setTall(s.tall); setSong({ own: !!s.music, beats: s.music ? s.beats : [], words: s.words, from: s.from, to: s.music ? s.to : 0, dur: s.dur }); each(s, (id, d, x) => { if (!/^image/.test(d.type)) vals[id][d.key] = x; }); };
export const loadImages = (s) => { const w = []; each(s, (id, d, x) => { if (d.type === "image") w.push(loadImage(x).catch(() => null).then((i) => { vals[id][d.key] = i; })); }); each(s, (id, d, x) => { if (d.type === "images") w.push(Promise.all(x.map((q) => loadImage(q.src).then((im) => ({ ...q, im }), () => null))).then((l) => { vals[id][d.key] = l.filter(Boolean); })); }); return Promise.all(w); };
// a canvas does not wait for fonts, so load them before the first still
export const fonts = () => Promise.all([["Familjen Grotesk", "familjen-grotesk", "400 700"], ["Big Shoulders Display", "big-shoulders-800", "800"], ["Young Serif", "young-serif", "400"]].map(([n, f, weight]) => new FontFace(n, `url(${new URL(`fonts/${f}.woff2`, import.meta.url)})`, { weight }).load().then((x) => document.fonts.add(x)).catch(() => {})));
// hands a song from the beat finder to the editor through this browser's own storage. With a value it puts it there; without, it takes it out.
export const parcel = (value) => new Promise((yes, no) => { const o = indexedDB.open("daylong", 1); o.onupgradeneeded = () => o.result.createObjectStore("song"); o.onerror = () => no(o.error); o.onsuccess = () => { const db = o.result, tx = db.transaction("song", "readwrite"), st = tx.objectStore("song"); let r; if (value) st.put(value, 1); else { r = st.get(1); st.delete(1); } tx.oncomplete = () => { db.close(); yes(r?.result); }; tx.onerror = tx.onabort = () => no(tx.error); }; });
