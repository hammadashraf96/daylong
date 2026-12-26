import { TALL, CX, CY, R, YELLOW, E, TAU, clamp, lerp, seg, keys, ring, fill, circle, rr, at, disc } from "./kit.js?v=57a4fef2";
const BG = "#B7A4E3", INK = "#3A1746", COFFEE = "#5B2A1C", W0 = 84;
// letters are drawn as thick strokes, so they can sag like rope. y runs from -150 (top) to 150 (baseline)
const arc = (x, y, r, a, b, n = 18) => Array.from({ length: n + 1 }, (_, i) => { const u = lerp(a, b, i / n); return [x + Math.cos(u) * r, y + Math.sin(u) * r]; });
const S = [...arc(0, -52, 60, -0.35, -Math.PI * 1.5, 20).map(([x, y]) => [x * 1.45, y]), ...arc(0, 52, 60, -Math.PI / 2, Math.PI * 0.89, 20).map(([x, y]) => [x * 1.45, y]).slice(1)];
const N1 = [[-105, 112], [-105, 40], [-105, -40], [-105, -112]];
const N2 = [[-105, 112], ...Array.from({ length: 8 }, (_, i) => [-105, 100 - i * 14]), ...arc(0, -7, 105, -Math.PI, 0, 22), ...Array.from({ length: 9 }, (_, i) => [105, 5 + i * 13.4])];
const stroke = (c, pts, p, w, col) => { if (p <= 0) return; let L = 0; const D = pts.map((q, i) => (i ? (L += Math.hypot(q[0] - pts[i - 1][0], q[1] - pts[i - 1][1])) : 0)), end = L * p; c.strokeStyle = col; c.lineWidth = w; c.lineCap = c.lineJoin = "round"; c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) { if (D[i] <= end) c.lineTo(pts[i][0], pts[i][1]); else { const k = (end - D[i - 1]) / (D[i] - D[i - 1]); c.lineTo(lerp(pts[i - 1][0], pts[i][0], k), lerp(pts[i - 1][1], pts[i][1], k)); break; } } c.stroke(); };
// sag: the top sinks, the middle bulges, the whole thing leans. up: stretched tall
const sag = (pts, s, lean, up) => pts.map(([x, y]) => { const h = (150 - y) / 300; return [x * (1 + s * 0.3 - up * 0.1) + Math.sin(h * Math.PI) * s * 34 * Math.sign(x || 1) + lean * h * h * 150, 150 - (150 - y) * (1 - s * 0.52 + up * 0.32)]; });
export default {
  id: "soon", time: "15:00", hour: 15, title: "Soon", bg: BG, ink: "#2E1038", poster: 4.2,
  note: "The disc is the first o in a word you tell yourself at three in the afternoon. The word gives up, yawns, and gets coffee.",
  brief: "Make an 8-second looping film called Soon: kinetic type about the mid-afternoon slump. Lilac background, very thick rounded lettering in dark plum. Open on a yellow disc in the centre; it rolls left and becomes the first o of the word soon while the other letters draw themselves on as single strokes. The word stands straight for a moment, then slowly slumps: the s leans, the second o sags into a puddle shape, the legs of the n buckle. The second o then yawns wide open. One drop of coffee falls into it. It gulps, and a jolt travels outwards through the letters, which spring up taller than before and shiver. The letters un-draw and the disc rolls back to the centre.",
  cues: [[0.35, "whoosh", 300, 0.25], [0.95, "pluck", 262, 0.45], [1.1, "pluck", 330, 0.45], [1.25, "pluck", 392, 0.45], [2.3, "slide", 392, 0.35, 1.5], [3.75, "yawn", 180, 0.45, 1.1], [4.98, "drop", 900, 0.5], [5.2, "thud", 100, 0.5], [5.28, "pluck", 523, 0.5], [5.34, "pluck", 659, 0.5], [5.4, "pluck", 784, 0.5], [6.4, "whoosh", 500, 0.3], [7.3, "pluck", 262, 0.4]],
  draw(c, t) {
    fill(c, BG);
    const go = seg(t, 0.3, 1.15, E.io), home = seg(t, 6.6, 7.55, E.io), out = go * (1 - home), BASE = CY + 170;
    const slump = (d) => keys(t, [[2.15 + d, 0], [3.7 + d * 0.5, 1, E.io], [5.2 + d * 0.3, 1], [5.34 + d * 0.3, 0, E.out]]);
    const jolt = (d) => { const a = 5.24 + d * 0.3; return t < a ? 0 : Math.exp(-(t - a) * 3.4) * Math.cos((t - a) * 24) ; };
    const buzz = t > 5.3 && t < 6.5 ? Math.sin(t * 95) * 3.2 * (1 - seg(t, 5.5, 6.5, E.lin)) : 0;
    const on = (a) => seg(t, a, a + 0.62, E.io) * (1 - seg(t, 6.25 + (a - 0.9) * 0.3, 6.85, E.io));
    // a vertical frame is narrower than the word, so the whole scene steps back a little
    const k = TALL ? lerp(1, 0.84, out) : 1, top = TALL ? -996 : -30; c.save(); c.translate(CX, CY); c.scale(k, k); c.translate(-CX, -CY);
    // s
    at(c, CX - 500 + buzz, BASE - 150, 0, 1, 1, () => stroke(c, sag(S, slump(0.1) * 0.62, slump(0.1) * 0.9, jolt(0.25)), on(0.85), W0, INK));
    // n
    at(c, CX + 510 - buzz + slump(0.2) * 46, BASE - 150, 0, 1, 1, () => { const s = slump(0.2), u = jolt(0.25), p = on(1.1); stroke(c, sag(N1, s, s * 0.35, u), p > 0 ? clamp(p * 2.4) : 0, W0, INK); stroke(c, sag(N2, s, s * 0.35, u), p, W0, INK); });
    // second o: sags, yawns, gulps
    const s = slump(0), u = jolt(0), yawn = keys(t, [[3.75, 0], [4.5, 1, E.io], [4.98, 1.08], [5.1, 0, E.in2]]), gulp = ring(t, 5.1, 3, 8), p = on(1.0);
    const rx = 112 * (1 + s * 0.28 + yawn * 0.34 - u * 0.12 + gulp * 0.12), ry = 112 * (1 - s * 0.42 + yawn * 0.95 + u * 0.28 - gulp * 0.12), ox = CX + 172 + buzz, oy = BASE - 38 - ry;
    if (p > 0) { if (yawn > 0.2) { c.save(); c.beginPath(); c.ellipse(ox, oy, rx, ry, 0, 0, TAU); c.clip(); c.fillStyle = "#6C2A5C"; c.fillRect(ox - 200, oy - 400, 400, 800); c.fillStyle = "#D9505F"; c.beginPath(); c.ellipse(ox, oy + ry * 0.95, rx * 0.95, ry * 0.5 * clamp(yawn), 0, 0, TAU); c.fill(); const ty = oy - ry + 30; rr(c, ox - 74, ty - 20, 70, 20 + 46 * clamp(yawn), 12, "#FFF9EE"); rr(c, ox + 4, ty - 20, 70, 20 + 46 * clamp(yawn), 12, "#FFF9EE"); c.restore(); } c.strokeStyle = INK; c.lineWidth = W0; c.lineCap = "round"; c.beginPath(); c.ellipse(ox, oy, rx, ry, 0, -Math.PI / 2, -Math.PI / 2 + TAU * Math.min(0.9999, p)); c.stroke(); }
    // the drop
    const dp = clamp((t - 4.5) / 0.52); if (dp > 0 && dp < 1) { const hang = seg(t, 4.5, 4.68, E.out), fallp = clamp((t - 4.68) / 0.34), y = top + hang * 90 + fallp * fallp * (oy - 70 - top); at(c, ox, y, 0, 1, 1 + fallp * 0.25, () => { c.fillStyle = COFFEE; c.beginPath(); c.moveTo(0, -78); c.bezierCurveTo(12, -40, 40, -18, 40, 12); c.arc(0, 12, 40, 0, Math.PI); c.bezierCurveTo(-40, -18, -12, -40, 0, -78); c.fill(); circle(c, -14, 14, 9, "#A8674F"); }); }
    // the disc
    const s1 = slump(0.05), hop = Math.max(0, jolt(0.12)) * 60, r = lerp(R, 152, out), x = lerp(CX, CX - 168 + s1 * 26, out) + buzz * out, y = lerp(CY, BASE + 4 - 152, out) - hop + s1 * out * 22;
    const d = disc(c, x, y, r, 1 - s1 * out * 0.15 + hop / 400); c.restore(); return d;
  },
};
