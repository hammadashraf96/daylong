// Turns a picked photo into one small enough to work with. Used for every picture the editor takes.
import { loadImage } from "./template.js?v=66cabef5";
export const IOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (/Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
// phones have little memory, and their video is no sharper than this
export const MOST = matchMedia("(pointer: coarse)").matches ? 1440 : 1920;
// One canvas for everything, emptied after use: an iPhone stops giving out canvases when their total gets too big, at about 35 photos.
const pad = document.createElement("canvas");
export const draw = (w, h, f, type, quality) => { pad.width = w; pad.height = h; const g = pad.getContext("2d"); if (!g) throw new Error("no memory left"); f(g); const u = pad.toDataURL(type, quality); pad.width = pad.height = 0; if (!u.startsWith("data:image/")) throw new Error("no memory left"); return u; };
const url = (f) => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = no; r.readAsDataURL(f); });
// iPhone photos say so in their first bytes, whatever the file is called
const isHeic = async (f) => /^ftyp(hei[cxms]|hev[cxms]|mif1|msf1)/.test(String.fromCharCode(...new Uint8Array(await f.slice(4, 12).arrayBuffer())));
let worker = null, jobs = new Map(), last = 0, rest = 0;
const stop = (why) => { worker?.terminate(); worker = null; jobs.forEach((j) => j.no(new Error(why))); jobs.clear(); };
const heic = (file, most) => new Promise((ok, no) => {
  clearTimeout(rest); if (!worker) { worker = new Worker(new URL("heic/worker.js" + new URL(import.meta.url).search, import.meta.url)); worker.onmessage = ({ data }) => { const j = jobs.get(data.id); jobs.delete(data.id); if (!jobs.size) rest = setTimeout(() => stop("done"), 20000); data.blob ? j?.ok(data.blob) : j?.no(new Error(data.error)); }; worker.onerror = () => stop("decoder failed"); }
  jobs.set(++last, { ok, no }); worker.postMessage({ id: last, file, most });
});
export const shrink = async (f, most = 2400) => {
  let o = URL.createObjectURL(f), i = null;
  try {
    try { i = await loadImage(o); } catch (e) { if (!(await isHeic(f))) throw e; f = await heic(f, most); URL.revokeObjectURL(o); o = URL.createObjectURL(f); i = await loadImage(o); }
    const k = Math.min(1, most / Math.max(i.width, i.height)); if (/svg|gif/.test(f.type) || (k === 1 && f.size < 1.5e6 && /jpe?g|png|webp/.test(f.type))) return await url(f);
    return draw(Math.round(i.width * k), Math.round(i.height * k), (g) => g.drawImage(i, 0, 0, Math.round(i.width * k), Math.round(i.height * k)), most === 2400 && /png|webp|avif/.test(f.type) ? (f.type === "image/png" ? f.type : "image/webp") : "image/jpeg", 0.85);
  } finally { if (i) i.src = ""; URL.revokeObjectURL(o); }
};
