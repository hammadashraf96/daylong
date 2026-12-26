import { TALL, W, H, CX, CY, R, vals, E, clamp, lerp, seg, fill, inkOn, measure, disc } from "./kit.js?v=344f3496";
const words = () => ["w1", "w2", "w3", "w4"].map((k) => vals.words[k].trim()).filter(Boolean), A = 0.75, Z = 6.5;
export default {
  id: "words", title: "Big words", poster: 3.0,
  note: "Up to four words fill the screen, one at a time. The disc is the full stop that knocks each one out.",
  fields: [["w1", "First word", "Fresh", 1.6], ["w2", "Second word", "Fast", 3.0], ["w3", "Third word", "Local", 4.4], ["w4", "Fourth word", "Open now", 5.9]].map(([key, label, value, at]) => ({ key, type: "text", label, max: 16, value, at })).concat([{ key: "bg", type: "color", label: "First colour", value: "#D93A24", at: 1.6 }, { key: "bg2", type: "color", label: "Second colour", value: "#20242E", at: 3.0 }]),
  get bg() { return vals.words.bg; }, get ink() { return inkOn(vals.words.bg); },
  get cues() { const n = words().length || 1, d = (Z - A) / n; return [...words().flatMap((_, i) => [[A + i * d - 0.28, "whoosh", 500, 0.3], [A + i * d + 0.05, "thud", 110, 0.7], [A + i * d + 0.3, "wood", [262, 330, 392, 523][i], 0.55]]), [Z, "whoosh", 300, 0.35], [7.2, "pluck", 392, 0.4]]; },
  draw(c, t) {
    const v = vals.words, L = words(), n = L.length, d = (Z - A) / (n || 1), col = (i) => (i < 0 || i >= n || i % 2 === 0 ? v.bg : v.bg2); fill(c, v.bg); const VH = TALL ? 2560 : H, VT = TALL ? -740 : 0, MW = TALL ? 1060 : 1480, MS = TALL ? 900 : 620;
    // every word has a place for its full stop; the disc hops from one to the next
    const M = L.map((s) => { const m = measure(c, s, MW, MS, "big"); return { ...m, x: CX - (m.w + 150) / 2, dot: CX + (m.w + 150) / 2 - 64, y: CY + m.size * 0.36 - 64 }; });
    const word = (i, shift) => { const m = M[i], a = A + i * d; measure(c, L[i], MW, MS, "big"); c.textAlign = "left"; c.textBaseline = "middle"; c.fillStyle = inkOn(col(i)); let x = m.x; [...L[i]].forEach((ch, k, all) => { const p = seg(t, a - 0.1 + k * 0.035, a + 0.35 + k * 0.035, E.back), w = c.measureText(all.slice(0, k + 1).join("")).width - c.measureText(all.slice(0, k).join("")).width; if (p > 0) { c.save(); c.translate(x + w / 2, CY + m.size * 0.36 + shift); c.scale(1, p); c.fillText(ch, -w / 2, -m.size * 0.36); c.restore(); } x += w; }); };
    for (let i = 0; i <= n; i++) { const s = A + i * d - 0.25, p = seg(t, s, s + 0.36, E.io); if (p <= 0) continue; const next = i === n ? 2 : seg(t, s + d, s + d + 0.36, E.io); if (next === 1) continue; c.save(); c.beginPath(); c.rect(0, VT + VH * (1 - p), W, VH); c.clip(); c.fillStyle = col(i); c.fillRect(0, VT, W, VH); if (i < n) word(i, -(next > 1 ? 0 : next) * VH); c.restore(); }
    let x = CX, y = CY, r = R, s = 1; const P = [{ dot: CX, y: CY, r: R }, ...M.map((m) => ({ ...m, r: 64 })), { dot: CX, y: CY, r: R }];
    for (let i = 0; i < n + 1; i++) { const a = A + i * d + (i === n ? 0 : -0.3), len = i === n ? 0.8 : 0.6, p = clamp((t - a) / len); if (p <= 0) continue; const f = P[i], g = P[i + 1]; x = lerp(f.dot, g.dot, E.out2(p)); y = lerp(f.y, g.y, p) - Math.sin(Math.PI * p) * 260; r = lerp(f.r, g.r, p); s = 1 + 0.22 * Math.sin(Math.PI * p); if (p === 1 && i < n) { const q = clamp((t - a - len) / 0.22); s = 1 - 0.28 * Math.sin(Math.PI * q); y += (1 - s) * r; } }
    return disc(c, x, y, r, s);
  },
};
