import { TALL, vals, W, H, CX, CY, R, E, TAU, clamp, lerp, seg, keys, fill, circle, rr, disc } from "./kit.js?v=344f3496";
const BG = "#D4683F", SH = "#8E3520", TOP = "#F7E2CB", LOW = "#E58A62";
// 5 x 7 letters as five columns of hex, lowest bit at the top
const F = Object.fromEntries("0:3E5149453E 1:00427F4000 2:4261514946 3:2141454B31 4:1814127F10 5:2745454539 6:3C4A494930 7:0171090503 8:3649494936 9:064949291E A:7E1111117E B:7F49494936 C:3E41414122 D:7F4141221C E:7F49494941 F:7F09090901 G:3E4149497A H:7F0808087F I:00417F4100 J:2040413F01 K:7F08142241 L:7F40404040 M:7F020C027F N:7F020C107F O:3E4141413E P:7F09090906 Q:3E4151215E R:7F09192946 S:4649494931 T:01017F0101 U:3F4040403F V:1F2040201F W:3F4038403F X:6314081463 Y:0708700807 Z:6151494543".split(" ").map((g) => [g[0], g.slice(2).match(/../g).map((h) => parseInt(h, 16))]));
const grid = (COLS, ROWS, G) => { const pegs = []; for (let j = 0; j < ROWS; j++) for (let i = 0; i < COLS; i++) pegs.push({ i, j, x: CX + (i - (COLS - 1) / 2) * G, y: CY + (j - (ROWS - 1) / 2) * G, d: Math.hypot(i - (COLS - 1) / 2, j - (ROWS - 1) / 2) }); return { COLS, ROWS, G, pegs }; }, WIDE = grid(29, 15, 68), HIGH = grid(25, 45, 57);
const tall = (word, g, { COLS, ROWS }) => { const u = g.i - Math.floor((COLS - (word.length * 6 - 1)) / 2), v = g.j - (ROWS - 7) / 2; return u >= 0 && v >= 0 && v < 7 && u % 6 < 5 && !!((F[word[Math.floor(u / 6)]]?.[u % 6] >> v) & 1); };
export default {
  id: "noon", time: "12:00", hour: 12, title: "Noon", bg: BG, ink: "#3B120A", poster: 3.7,
  note: "The disc is the sun, seen from above. 435 pegs throw their shadows away from it, and the tall ones spell the hour.",
  brief: "Make an 8-second looping film called Noon. Straight-down view of a hot terracotta square covered with an even grid of small round pegs. The yellow disc in the centre is the only light: every peg casts a hard shadow pointing directly away from it, longer when the disc is further off. Pegs rise in a ripple from the centre outwards. The disc then makes one slow loop around the square and all the shadows swing with it. Halfway through, pegs that spell NOON grow taller than the rest and turn pale, so the word is written by height and shadow. The disc comes back to the centre, the pegs sink in a ripple towards it, and the last frame matches the first.",
  fields: [{ key: "word", type: "word", label: "Word made of shadows, up to 4 letters or numbers", max: 4, value: "NOON" }],
  cues: [[0.3, "pad", 131, 0.4, 7], [0.3, "pad", 196, 0.3, 7], ...Array.from({ length: 14 }, (_, i) => [0.45 + i * 0.07, "tick", 900 + i * 70, 0.25]), [2.5, "pluck", 392, 0.4], [2.7, "pluck", 523, 0.4], [2.9, "pluck", 523, 0.4], [3.1, "pluck", 392, 0.4], [5.6, "bell", 262, 0.4], ...Array.from({ length: 14 }, (_, i) => [6.3 + i * 0.06, "tick", 1850 - i * 70, 0.25])],
  draw(c, t) {
    fill(c, BG); const N = TALL ? HIGH : WIDE, k = N.G / 68, late = TALL ? 0.6 : 1;
    const p = seg(t, 1.0, 6.4, E.io), a = -Math.PI / 2 + p * TAU, out = Math.sin(p * Math.PI) ** 0.8;
    const x = CX + Math.cos(a) * (TALL ? 560 : 760) * out, y = CY + Math.sin(a) * (TALL ? 860 : 430) * out + 0, r = lerp(R, 64, out);
    const word = keys(t, [[2.3, 0], [3.2, 1, E.back], [5.5, 1], [6.1, 0]]), P = N.pegs.map((p0) => { const g = { ...p0, on: tall(vals.noon.word, p0, N) }, up = seg(t, 0.3 + g.d * 0.055 * late, 0.75 + g.d * 0.055 * late, E.back) * (1 - seg(t, 6.95 - g.d * 0.045 * late, 7.35 - g.d * 0.045 * late, E.in2)); return { ...g, up, h: up * (g.on ? 1 + word * 1.5 : 1 - word * 0.8) }; });
    c.strokeStyle = SH; c.lineCap = "round";
    for (const g of P) { if (g.up <= 0.01) continue; const dx = g.x - x, dy = g.y - y, d = Math.hypot(dx, dy) || 1, len = Math.min(230, d * 0.135) * g.h; c.lineWidth = (g.on ? 25 + word * 14 : 25 - word * 12) * Math.min(1, g.up) * k; c.beginPath(); c.moveTo(g.x, g.y); c.lineTo(g.x + (dx / d) * len, g.y + (dy / d) * len); c.stroke(); }
    for (const g of P) { if (g.up <= 0.01) continue; const q = g.on ? word : 0, rad = Math.max(0, (12.5 + (g.on ? word * 13 : -word * 6.5)) * g.up * k); circle(c, g.x, g.y, rad, q > 0.5 ? TOP : LOW); }
    return disc(c, x, y, r);
  },
};
