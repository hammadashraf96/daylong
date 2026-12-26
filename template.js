// A customer's version of the films: which films, and what goes in each placeholder.
import { byId } from "./films/index.js"; import { slots, setDisc } from "./films/kit.js";
export const DEFAULTS = { cut: ["rain", "bus", "noon", "card"], head: "Your headline", sub: "One line about you", word: "NOON", sign: "Your name here", disc: "#FFC83D", bg: "#17262E", fit: false, fx: true, image: "", music: "" };
// files and links come from anywhere, so every field is checked before it is used
export const clean = (raw) => {
  const r = raw && typeof raw === "object" ? raw : {}, d = DEFAULTS, text = (k, n) => (typeof r[k] === "string" ? r[k].slice(0, n) : d[k]), hex = (k) => (/^#[0-9a-f]{6}$/i.test(r[k]) ? r[k] : d[k]), data = (k, kind) => (typeof r[k] === "string" && r[k].startsWith(`data:${kind}/`) ? r[k] : ""), flag = (k) => (typeof r[k] === "boolean" ? r[k] : d[k]);
  const cut = (Array.isArray(r.cut) ? r.cut : []).filter((k) => typeof k === "string" && Object.hasOwn(byId, k)).slice(0, 12);
  return { cut: cut.length ? cut : [...d.cut], head: text("head", 48), sub: text("sub", 80), word: text("word", 4).toUpperCase().replace(/[^A-Z0-9 ]/g, ""), sign: text("sign", 30), disc: hex("disc"), bg: hex("bg"), fit: flag("fit"), fx: flag("fx"), image: data("image", "image"), music: data("music", "audio") };
};
export const films = (s) => s.cut.map((k) => byId[k]);
export const fill = (s) => { for (const k of ["head", "sub", "word", "sign", "bg", "fit"]) slots[k] = s[k]; setDisc(s.disc); };
export const loadImage = (url) => new Promise((ok, no) => { if (!url) return ok(null); const i = new Image(); i.onload = () => (i.width && i.height ? ok(i) : no(new Error("empty picture"))); i.onerror = () => no(new Error("unreadable picture")); i.src = url; });
export const loadMusic = async (url) => (url ? new OfflineAudioContext(2, 1, 48000).decodeAudioData(await (await fetch(url)).arrayBuffer()) : null);
export const setImage = (i) => { slots.image = i; };
