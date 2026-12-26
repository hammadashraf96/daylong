import { TALL, CX, CY, R, YELLOW, E, TAU, clamp, lerp, seg, keys, ring, fill, circle, rr, line, at, disc } from "./kit.js?v=77aee419";
const BG = "#E9EFF1", INK = "#17324D";
// lines run on eight directions from the middle; u is one step
const u = 92, L = [
  ["#E4573D", [[1, 0], [3, 0], [5, -2], [8, -2]]], ["#2F7FD0", [[1, 1], [3, 3], [6, 3], [7.4, 4.4]]], ["#1F9B72", [[0, 1], [0, 3], [-2, 5], [-4, 5]]], ["#8A4FB5", [[-1, 1], [-2.2, 2.2], [-6, 2.2], [-8, 4.2]]],
  ["#EF8A2B", [[-1, 0], [-5, 0], [-6, -1], [-8.6, -1]]], ["#D6418A", [[-1, -1], [-3, -3], [-5, -3], [-5.9, -3.9]]], ["#17324D", [[0, -1], [0, -2.6], [1.3, -3.9], [3.4, -3.9]]], ["#22A7B8", [[1, -1], [2.4, -2.4], [2.4, -2.41], [6.2, -4.1]]],
];
L[7][1] = [[1, -1], [2.6, -2.6], [4.6, -2.6], [5.8, -3.8]]; L[0][1] = [[1, 0], [4, 0], [5, -1], [8.6, -1]];
const make = (at) => L.map(([col, p]) => { const pts = [[0, 0], ...p].map(at); let len = 0; const d = pts.map((q, i) => (i ? (len += Math.hypot(q[0] - pts[i - 1][0], q[1] - pts[i - 1][1])) : 0)); return { col, pts, d, len }; });
// the vertical map is the same one turned on its side, and larger
const LINES = make(([x, y]) => [CX + x * u, CY + y * u]), HIGH = make(([x, y]) => [CX + y * u * 1.3, CY + x * u * 1.3]);
const pos = (l, s) => { const v = clamp(s, 0, l.len); for (let i = 1; i < l.pts.length; i++) if (v <= l.d[i] + 0.001) { const k = (v - l.d[i - 1]) / (l.d[i] - l.d[i - 1] || 1), a = l.pts[i - 1], b = l.pts[i]; return [lerp(a[0], b[0], k), lerp(a[1], b[1], k), i]; } const e = l.pts[l.pts.length - 1]; return [...e, l.pts.length - 1]; };
const part = (l, a, b) => { const A = pos(l, a), B = pos(l, b), o = [[A[0], A[1]]]; for (let i = A[2]; i < B[2]; i++) o.push(l.pts[i]); o.push([B[0], B[1]]); return o; };
const START = (i) => 0.45 + i * 0.09, ARR = (i) => 4.35 + i * 0.13;
export default {
  id: "home", time: "17:30", hour: 17.5, title: "Home time", bg: BG, ink: INK, poster: 4.9,
  note: "The disc is the busiest station on the map. Eight lines grow out of it, eight trains leave, eight houses switch on.",
  brief: "Make an 8-second looping film called Home time in the style of a transit map: pale background, thick coloured lines that only turn in 45-degree steps. Open on a yellow disc in the centre, which is the interchange. Eight lines shoot out from it one after another, each a different colour, and white station dots pop on as each line passes. The disc pulses and sends a short white train down every line. Trains slow at each station and speed up between them. When a train reaches the end of its line a small house pops up and its window switches on, with a note for each house so the arrivals play a tune. Then the lines reel back into the disc, taking the houses with them.",
  cues: [...LINES.map((_, i) => [START(i), "tick", 500 + i * 90, 0.35]), [2.1, "hum", 82, 0.4, 2.3], [2.15, "bell", 392, 0.35], ...LINES.map((_, i) => [ARR(i), "pluck", [523, 659, 587, 784, 659, 880, 784, 1047][i], 0.5]), [6.35, "whoosh", 400, 0.4], [7.35, "thud", 130, 0.4]],
  draw(c, t) {
    fill(c, BG);
    const z = keys(t, [[0.4, 1.25], [2.2, 1, E.out], [6.2, 0.96, E.lin], [7.3, 1, E.io]]);
    // blocks of town behind the map
    c.save(); c.translate(CX, CY); c.scale(z, z); c.translate(-CX, -CY);
    const town = seg(t, 0.5, 1.6) * (1 - seg(t, 6.5, 7.3));
    // a river, wiping on
    if (town > 0) { c.save(); c.beginPath(); const river = [[-150, 880], [420, 880], [620, 680], [1290, 680], [1560, 950], [2100, 950]]; if (TALL) c.rect(-200, -1100, 2400, 3300 * town); else c.rect(-200, -200, 2400 * town, 1600); c.clip(); line(c, TALL ? river.map(([x, y]) => [CX + (y - CY) * 1.3, CY + (x - CX) * 1.6]) : river, 74, "#CFE1EA"); c.restore(); }
    (TALL ? HIGH : LINES).forEach((l, i) => {
      const g = seg(t, START(i), START(i) + 1.05, E.io), back = seg(t, 6.3 + i * 0.04, 7.15 + i * 0.04, E.in2), end = l.len * g * (1 - back); if (end < 4) return;
      line(c, part(l, 0, end), 26, l.col);
      const arr = ARR(i), hp = seg(t, arr - 0.12, arr + 0.3, E.back) * (1 - seg(t, 7.0, 7.2, E.in));
      const N = 4, S = (k) => lerp(210, l.len, k / N);
      for (let k = 0; k <= N; k++) { const s = S(k); if (s > end + 1) continue; const q = pos(l, s), a = E.back(clamp((end - s) / 60 + (g >= 1 ? 1 : 0))); circle(c, q[0], q[1], (k === N ? 25 : 17) * a, l.col); circle(c, q[0], q[1], (k === N ? 15 : 9.5) * a, "#FFFFFF"); }
      if (hp > 0) { const q = pos(l, end), up = q[1] < CY ? -1 : -1; at(c, q[0], q[1] - 24, 0, hp, hp, () => { c.fillStyle = INK; c.beginPath(); c.moveTo(-54, -58); c.lineTo(0, -106); c.lineTo(54, -58); c.closePath(); c.fill(); c.lineJoin = "round"; c.lineWidth = 12; c.strokeStyle = INK; c.stroke(); rr(c, -42, -62, 84, 62, 6, INK); const w = seg(t, arr + 0.12, arr + 0.24, E.out); rr(c, -15, -48, 30, 32, 4, w > 0 ? YELLOW : "#33506C"); }); }
      // the train: four hops between stations, easing at each one
      const go = clamp((t - 2.15 - i * 0.05) / (arr - 2.15 - i * 0.05)); if (go > 0 && go < 1) { const n = N + 1, f = go * n, k = Math.floor(f), from = k === 0 ? 0 : S(k - 1), s = lerp(from, S(k), E.io(f - k) * 0.75 + (f - k) * 0.25), tail = Math.max(0, s - 92); line(c, part(l, tail, s), 40, l.col); line(c, part(l, tail, s), 26, "#FFFFFF"); if (s > 60) line(c, part(l, Math.max(tail, s - 6), s), 14, INK); }
    });
    c.restore();
    const pulse = 1 + 0.16 * ring(t, 2.12, 2.4, 5) + 0.05 * ring(t, 7.3, 3, 6) - 0.1 * Math.sin(Math.PI * clamp((t - 0.25) / 0.3)) , ringp = clamp((t - 2.15) / 0.6);
    const collar = seg(t, 0.4, 0.8, E.back) * (1 - seg(t, 7.0, 7.4, E.in)); circle(c, CX, CY, (R + 22) * collar, INK);
    if (ringp > 0 && ringp < 1) { c.globalAlpha = 1 - ringp; c.strokeStyle = INK; c.lineWidth = 8; c.beginPath(); c.arc(CX, CY, R + 30 + E.out(ringp) * 130, 0, TAU); c.stroke(); c.globalAlpha = 1; }
    return disc(c, CX, CY, R * pulse);
  },
};
