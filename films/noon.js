import { W, H, CX, CY, R, E, TAU, clamp, lerp, seg, keys, fill, circle, rr, disc } from "./kit.js";
const BG = "#D4683F", SH = "#8E3520", TOP = "#F7E2CB", LOW = "#E58A62";
const F = { N: ["10001", "11001", "10101", "10101", "10011", "10001", "10001"], O: ["01110", "10001", "10001", "10001", "10001", "10001", "01110"] };
const COLS = 29, ROWS = 15, G = 68, pegs = [];
for (let j = 0; j < ROWS; j++) for (let i = 0; i < COLS; i++) { const u = i - 3, v = j - 4, L = "NOON"[Math.floor(u / 6)], k = u % 6; const on = u >= 0 && v >= 0 && v < 7 && L && k < 5 && F[L][v][k] === "1"; pegs.push({ x: CX + (i - (COLS - 1) / 2) * G, y: CY + (j - (ROWS - 1) / 2) * G, on: !!on, d: Math.hypot(i - (COLS - 1) / 2, j - (ROWS - 1) / 2) }); }
export default {
  id: "noon", time: "12:00", hour: 12, title: "Noon", bg: BG, ink: "#3B120A", poster: 3.7,
  note: "The disc is the sun, seen from above. 435 pegs throw their shadows away from it, and the tall ones spell the hour.",
  brief: "Make an 8-second looping film called Noon. Straight-down view of a hot terracotta square covered with an even grid of small round pegs. The yellow disc in the centre is the only light: every peg casts a hard shadow pointing directly away from it, longer when the disc is further off. Pegs rise in a ripple from the centre outwards. The disc then makes one slow loop around the square and all the shadows swing with it. Halfway through, pegs that spell NOON grow taller than the rest and turn pale, so the word is written by height and shadow. The disc comes back to the centre, the pegs sink in a ripple towards it, and the last frame matches the first.",
  cues: [[0.3, "pad", 131, 0.4, 7], [0.3, "pad", 196, 0.3, 7], ...Array.from({ length: 14 }, (_, i) => [0.45 + i * 0.07, "tick", 900 + i * 70, 0.25]), [2.5, "pluck", 392, 0.4], [2.7, "pluck", 523, 0.4], [2.9, "pluck", 523, 0.4], [3.1, "pluck", 392, 0.4], [5.6, "bell", 262, 0.4], ...Array.from({ length: 14 }, (_, i) => [6.3 + i * 0.06, "tick", 1850 - i * 70, 0.25])],
  draw(c, t) {
    fill(c, BG);
    const p = seg(t, 1.0, 6.4, E.io), a = -Math.PI / 2 + p * TAU, out = Math.sin(p * Math.PI) ** 0.8;
    const x = CX + Math.cos(a) * 760 * out, y = CY + Math.sin(a) * 430 * out + 0, r = lerp(R, 64, out);
    const word = keys(t, [[2.3, 0], [3.2, 1, E.back], [5.5, 1], [6.1, 0]]), P = pegs.map((g) => { const up = seg(t, 0.3 + g.d * 0.055, 0.75 + g.d * 0.055, E.back) * (1 - seg(t, 6.95 - g.d * 0.045, 7.35 - g.d * 0.045, E.in2)); return { ...g, up, h: up * (g.on ? 1 + word * 1.5 : 1 - word * 0.8) }; });
    c.strokeStyle = SH; c.lineCap = "round";
    for (const g of P) { if (g.up <= 0.01) continue; const dx = g.x - x, dy = g.y - y, d = Math.hypot(dx, dy) || 1, len = Math.min(230, d * 0.135) * g.h; c.lineWidth = (g.on ? 25 + word * 14 : 25 - word * 12) * Math.min(1, g.up); c.beginPath(); c.moveTo(g.x, g.y); c.lineTo(g.x + (dx / d) * len, g.y + (dy / d) * len); c.stroke(); }
    for (const g of P) { if (g.up <= 0.01) continue; const q = g.on ? word : 0, rad = Math.max(0, (12.5 + (g.on ? word * 13 : -word * 6.5)) * g.up); circle(c, g.x, g.y, rad, q > 0.5 ? TOP : LOW); }
    return disc(c, x, y, r);
  },
};
