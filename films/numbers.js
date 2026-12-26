import { TALL, CX, CY, vals, R, YELLOW, E, clamp, lerp, seg, ring, fill, rr, inkOn, title, rise, fitText, mix, disc } from "./kit.js?v=638f4e3b";
const T = [1.1, 2.0, 2.9, 3.8], LOW = 46, r = 54;
// "1,250+" counts up as a number and keeps what is around it
export const parse = (s) => { const m = s.match(/\d[\d,]*(?:\.\d+)?/); if (!m) return null; const dec = (m[0].split(".")[1] || "").length; return { n: parseFloat(m[0].replace(/,/g, "")), show: (p, n) => s.slice(0, m.index) + (n * p).toLocaleString("en-US", { minimumFractionDigits: dec, maximumFractionDigits: dec, useGrouping: m[0].includes(",") }) + s.slice(m.index + m[0].length) }; };
export default {
  id: "numbers", title: "Four numbers", poster: 4.9,
  note: "The disc hops along a bar chart and each bar shoots up as it lands. Bar heights follow your numbers.",
  fields: [{ key: "head", type: "text", label: "Heading", max: 48, value: "Our year in numbers" }, ...[["82%", "came back"], ["240", "new members"], ["36", "events"], ["150", "volunteers"]].flatMap(([n, l], i) => [{ key: "n" + (i + 1), type: "text", label: `Number ${i + 1}`, max: 10, value: n }, { key: "l" + (i + 1), type: "text", label: `What it counts`, max: 18, value: l }]), { key: "bg", type: "color", label: "Background", value: "#23408E" }],
  get bg() { return vals.numbers.bg; }, get ink() { return inkOn(vals.numbers.bg); },
  cues: [[0.4, "whoosh", 400, 0.3], ...T.flatMap((a, i) => [[a, "wood", [262, 330, 392, 523][i], 0.6], [a + 0.05, "slide", [500, 560, 620, 700][i], 0.15, 0.4]]), [4.5, "bell", 262, 0.25], [6.3, "whoosh", 300, 0.35], [7.3, "pluck", 392, 0.4]],
  draw(c, t) {
    const v = vals.numbers, ink = this.ink, X = TALL ? [525, 815, 1105, 1395] : [450, 790, 1130, 1470], BASE = TALL ? 1130 : 900, BW = TALL ? 250 : 260; fill(c, v.bg);
    const N = [1, 2, 3, 4].map((k) => parse(v["n" + k])), top = Math.max(...N.map((n) => n?.n || 0)) || 1, down = seg(t, 6.3, 6.85, E.in);
    const hgt = (i, tt) => { const full = 170 + (TALL ? 700 : 330) * (N[i] ? N[i].n / top : 0.3); return (LOW + (full - LOW) * E.back(clamp((tt - T[i]) / 0.5))) * (1 - down); };
    title(c, v.head, CX, TALL ? -230 : 150, TALL ? 1140 : 1500, 330, TALL ? 150 : 92, seg(t, 0.6, 1.3, E.expo), seg(t, 6.1, 6.45, E.in), ink);
    const sh = [0.28, 0.4, 0.28, 0.4]; for (let i = 0; i < 4; i++) { const up = seg(t, 0.45 + i * 0.08, 0.9 + i * 0.08, E.back), h = hgt(i, t) * up, on = seg(t, T[i], T[i] + 0.15) * (1 - seg(t, 6.2, 6.4)); if (h > 0.5) rr(c, X[i] - BW / 2, BASE - h, BW, h, 18, mix(v.bg, ink, sh[i])); if (on > 0) { c.save(); c.globalAlpha = on; const p = E.out(clamp((t - T[i]) / 0.7)); fitText(c, N[i] ? N[i].show(p, N[i].n) : v["n" + (i + 1)], X[i], BASE - h + 80, BW - 30, 92, ink, "center", "big"); c.restore(); } rise(c, v["l" + (i + 1)], X[i], BASE + 56, BW + (TALL ? 20 : 50), 42, seg(t, T[i] + 0.1, T[i] + 0.6, E.expo), seg(t, 6.1, 6.4, E.in), ink); }
    // the ball: down to bar 1, ride up, hop, ride up, ...
    const top0 = (i, tt) => BASE - hgt(i, tt) - r; let x = CX, y = CY, s = 1, rad = R; const p0 = clamp((t - 0.45) / (T[0] - 0.45)); x = lerp(CX, X[0], p0); y = lerp(CY, top0(0, T[0]), p0) - Math.sin(Math.PI * p0) * 220; rad = lerp(R, r, p0);
    for (let i = 0; i < 4; i++) { if (t < T[i]) break; x = X[i]; y = top0(i, t); s = 1 - 0.3 * Math.sin(Math.PI * clamp((t - T[i]) / 0.2)); y += (1 - s) * r; if (i < 3) { const a = T[i] + 0.42, p = clamp((t - a) / (T[i + 1] - a)); if (p > 0) { x = lerp(X[i], X[i + 1], p); y = lerp(top0(i, t), top0(i + 1, T[i + 1]), p) - Math.sin(Math.PI * p) * 170; s = 1 + 0.12 * Math.sin(Math.PI * p); } } else if (t > 4.5 && t < 6.2) y -= Math.abs(Math.sin((t - 4.5) * 5.54)) * 60 * Math.exp(-(t - 4.5) * 0.9); }
    const b = seg(t, 6.35, 7.4, E.io); if (b > 0) { x = lerp(x, CX, b); y = lerp(y, CY, b); rad = lerp(r, R, b); s = lerp(s, 1, b); }
    return disc(c, x, y, rad, s);
  },
};
