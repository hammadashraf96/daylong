// A customer's version: which films, and what goes in each placeholder (see `fields` in films/*.js).
import { byId } from "./films/index.js?v=77aee419"; import { vals, setDisc, setTall } from "./films/kit.js?v=77aee419";
const START = ["words", "photos", "quote", "logo"], DISC = "#FFC83D";
export const first = (d) => d.value ?? "";
const ok = {
  text: (x, d) => (typeof x === "string" ? x.slice(0, d.max) : first(d)), word: (x, d) => (typeof x === "string" ? x : first(d)).toUpperCase().replace(/[^A-Z0-9 ]/g, "").slice(0, d.max),
  color: (x, d) => (/^#[0-9a-f]{6}$/i.test(x) ? x : first(d)), check: (x, d) => (typeof x === "boolean" ? x : !!d.value), image: (x) => (typeof x === "string" && x.startsWith("data:image/") ? x : ""),
};
// Files and links come from anywhere, so every field is checked before it is used.
export const clean = (raw) => {
  const r = raw && typeof raw === "object" ? raw : {}, cut = (Array.isArray(r.cut) ? r.cut : []).filter((k) => typeof k === "string" && Object.hasOwn(byId, k)).slice(0, 12), v = {};
  // the first saved files and links kept these three films' fields at the top level
  for (const f of Object.values(byId)) if (f.fields) v[f.id] = Object.fromEntries(f.fields.map((d) => [d.key, ok[d.type](r.v?.[f.id]?.[d.key] ?? (/^(card|noon|bus)$/.test(f.id) ? r[d.key] : undefined), d)]));
  return { cut: cut.length ? cut : [...START], disc: ok.color(r.disc, { value: DISC }), fx: r.fx !== false, tall: r.tall === true || r.tall === "1", music: typeof r.music === "string" && r.music.startsWith("data:audio/") ? r.music : "", v };
};
export const films = (s) => s.cut.map((k) => byId[k]);
export const loadImage = (url) => new Promise((yes, no) => { if (!url) return yes(null); const i = new Image(); i.onload = () => (i.width && i.height ? yes(i) : no(new Error("empty picture"))); i.onerror = () => no(new Error("unreadable picture")); i.src = url; });
export const loadMusic = async (url) => (url ? new OfflineAudioContext(2, 1, 48000).decodeAudioData(await (await fetch(url)).arrayBuffer()) : null);
const each = (s, f) => Object.entries(s.v).forEach(([id, v]) => byId[id].fields.forEach((d) => f(id, d, v[d.key])));
export const fill = (s) => { setDisc(s.disc); setTall(s.tall); each(s, (id, d, x) => { if (d.type !== "image") vals[id][d.key] = x; }); };
export const loadImages = (s) => { const w = []; each(s, (id, d, x) => { if (d.type === "image") w.push(loadImage(x).catch(() => null).then((i) => { vals[id][d.key] = i; })); }); return Promise.all(w); };
// a canvas does not wait for fonts, so load them before the first still
export const fonts = () => Promise.all([["Familjen Grotesk", "familjen-grotesk", "400 700"], ["Big Shoulders Display", "big-shoulders-800", "800"], ["Young Serif", "young-serif", "400"]].map(([n, f, weight]) => new FontFace(n, `url(${new URL(`fonts/${f}.woff2`, import.meta.url)})`, { weight }).load().then((x) => document.fonts.add(x)).catch(() => {})));
