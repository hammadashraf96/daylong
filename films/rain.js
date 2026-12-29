import { TALL, W, H, CX, CY, R, YELLOW, E, TAU, clamp, lerp, seg, keys, ring, rnd, fill, circle, rr, at } from "./kit.js?v=84842c89";
const BG = "#3D4F6E", WET = "#4A5E80", COLS = ["#E4573D", "#7FC4B8", "#F3A9B4", "#2B3650", "#5B7FC7", "#EFE8DA", "#8C5AA8", "#2F8F74"];
const shade = { "#FFC83D": ["#F2B21F", "#FFD96F"], "#E4573D": ["#CC4630", "#EE7A63"] };
// an umbrella from above: eight panels, scalloped edge. open 0 = plain circle, 1 = full canopy
const brolly = (c, x, y, r, rot, open, col) => at(c, x, y, rot, 1, 1, () => {
  const [dk, lt] = shade[col] || ["rgba(0,0,0,.13)", "rgba(255,255,255,.16)"], n = 8, P = (i, k = 1) => [Math.cos((i / n) * TAU) * r * k, Math.sin((i / n) * TAU) * r * k];
  const edge = () => { c.beginPath(); for (let i = 0; i < n; i++) { const a = P(i), b = P(i + 1), m = P(i + 0.5, lerp(1.0824, 0.86, open)); i || c.moveTo(a[0], a[1]); c.quadraticCurveTo(m[0], m[1], b[0], b[1]); } c.closePath(); };
  edge(); c.fillStyle = col; c.fill();
  if (open > 0.02) { c.save(); edge(); c.clip(); c.globalAlpha *= open; for (let i = 0; i < n; i += 2) { const a = P(i, 1.2), b = P(i + 1, 1.2); c.fillStyle = dk; c.beginPath(); c.moveTo(0, 0); c.lineTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.fill(); } c.strokeStyle = lt; c.lineWidth = 4; for (let i = 0; i < n; i++) { const a = P(i); c.beginPath(); c.moveTo(0, 0); c.lineTo(a[0], a[1]); c.stroke(); } circle(c, 0, 0, 9, "#1F2A40"); c.restore(); }
});
const shoes = (c, x, y, dir, t, ph, r, a = 1) => { if (a <= 0) return; for (const s of [-1, 1]) { const st = Math.sin(t * 9 + ph + (s > 0 ? Math.PI : 0)); at(c, x, y, dir, 1, 1, () => rr(c, st * r * 0.62 * a + r * 0.32 - 22, s * r * 0.2 - 13, 52, 26, 13, "#1C2537")); } };
const people = (n, y0, h) => Array.from({ length: n }, (_, i) => ({ x0: rnd(i) * 3000, y: y0 + ((i * 0.618) % 1) * h, v: 620 + rnd(i, 2) * 180, r: 92 + rnd(i, 3) * 26, col: COLS[i % COLS.length], ph: rnd(i, 4) * 6 })).filter((p) => p.col !== "#E4573D"), WIDE = people(40, 70, 950), HIGH = people(90, -700, 2480);
export default {
  id: "rain", time: "20:00", hour: 20, title: "Two umbrellas", bg: BG, ink: "#F1EFE6", poster: 5.05,
  note: "The disc opens into an umbrella walking against the crowd. It meets a red one, and one umbrella turns out to be enough.",
  brief: "Make an 8-second looping film called Two umbrellas, seen from directly above a wet street at night, muted blue. Open on a yellow disc in the centre. It snaps open into an eight-panel umbrella. Rain falls away from the camera as short streaks and leaves rings on the ground. A crowd of umbrellas in other colours streams from right to left while the yellow one walks the other way; the crowd bends around it. Only shoes show at the edge of each umbrella, stepping in time. The crowd thins out, a red umbrella arrives and stops. The two bump gently. The red one folds and its owner steps under the yellow one, which makes room. The rain stops, the umbrella spins once and folds back into the opening disc.",
  cues: [[0.3, "whoosh", 700, 0.4], [0.45, "thud", 160, 0.4], [0.4, "rain", 2400, 0.3, 6], ...Array.from({ length: 8 }, (_, i) => [0.9 + i * 0.36, "tick", i % 2 ? 420 : 340, 0.22]), [1.0, "pad", 147, 0.3, 5.5], [1.0, "pad", 220, 0.25, 5.5], [4.5, "thud", 140, 0.4], [4.55, "pluck", 440, 0.4], [4.75, "pluck", 587, 0.4], [5.35, "whoosh", 600, 0.3], [5.65, "pluck", 740, 0.45], [6.7, "whoosh", 500, 0.35], [7.35, "bell", 587, 0.35]],
  draw(c, t) {
    fill(c, BG);
    const open = keys(t, [[0.3, 0], [0.5, 1.12, E.out], [0.62, 0.96], [0.72, 1], [6.95, 1], [7.4, 0, E.io]]), walk = seg(t, 0.8, 1.4) * (1 - seg(t, 3.9, 4.4)), rain = seg(t, 0.4, 1.0) * (1 - seg(t, 5.9, 6.7)), dist = keys(t, [[0.8, 0], [1.6, 160, E.in2], [3.8, 920, E.lin], [4.4, 1040, E.out2]]);
    // paving
    c.fillStyle = WET; const seen = seg(t, 0.35, 1) * (1 - seg(t, 6.6, 7.3)); c.globalAlpha = seen * 0.5; for (let j = TALL ? -5 : 0; j < (TALL ? 12 : 7); j++) for (let i = 0; i < 10; i++) { const x = ((i * 280 + Math.abs(j % 2) * 140 - dist) % 2800 + 2800) % 2800 - 400; rr(c, x, j * 170 - 40, 262, 152, 10, WET); } c.globalAlpha = 1;
    // rings
    c.lineWidth = 4; for (let i = 0; i < (TALL ? 100 : 46); i++) { const T = 0.8, k = Math.floor((t + rnd(i)) / T), p = ((t + rnd(i)) / T) % 1, x = rnd(i, k + 1) * 2100 - 90, y = rnd(i, k + 50) * (TALL ? 2600 : 1180) - (TALL ? 760 : 50); c.globalAlpha = (1 - p) * 0.55 * rain; c.strokeStyle = "#A9BEDD"; c.beginPath(); c.arc(x - walk * p * 300, y, 6 + p * 44, 0, TAU); c.stroke(); } c.globalAlpha = 1;
    const grow = 1 + (open > 0 ? open * 0.62 : 0), r = R * grow, bob = Math.sin(t * 9) * 0.05 * walk;
    // crowd, bending around the middle
    for (const p of TALL ? HIGH : WIDE) { const x = CX + 1080 + p.x0 - (t - 0.7) * p.v * 1.55; if (x < -300 || x > W + 300) continue; const dx = x - CX, dy0 = p.y - CY || 1, near = Math.exp(-(((dx - (t > 3.4 ? 130 : 0) * clamp(t - 3.4)) / (330 + 170 * clamp(t - 3.4))) ** 2)), need = r + p.r + 26, y = CY + dy0 + Math.sign(dy0) * Math.max(0, need - Math.abs(dy0)) * near; shoes(c, x, y, Math.PI, t, p.ph, p.r); c.globalAlpha = 0.2; circle(c, x + 14, y + 20, p.r, "#101828"); c.globalAlpha = 1; brolly(c, x, y, p.r, p.ph + Math.sin(t * 9 + p.ph) * 0.07, 1, p.col); }
    // the red one
    const rx = keys(t, [[3.1, W + 260], [4.45, CX + 292, E.out2], [5.3, CX + 292], [5.85, CX + 84, E.io]]), bump = ring(t, 4.45, 2, 5) * 16, ro = 1 - seg(t, 5.0, 5.4, E.in2), under = seg(t, 5.35, 5.85), rw = seg(t, 3.1, 3.2) * (1 - seg(t, 4.3, 4.5)) + seg(t, 5.3, 5.4) * (1 - seg(t, 5.75, 5.9));
    const yx = CX - bump, mk = keys(t, [[5.3, 0], [5.8, 1, E.back], [6.6, 1], [7.2, 0]]), yr = r * (1 + mk * 0.16), spin = keys(t, [[6.5, 0], [7.45, TAU / 2, E.io]]) + bob;
    if (t > 3 && t < 7.1) { if (ro > 0.03) { shoes(c, rx + bump, CY, Math.PI, t, 1, 110, rw); c.globalAlpha = 0.2; circle(c, rx + 14, CY + 20, 134 * ro, "#101828"); c.globalAlpha = 1; }
      if (ro < 0.99) { shoes(c, rx, CY, Math.PI, t, 1, 70, rw); rr(c, rx - 42, CY - 60, 84, 120, 42, "#C94A6A"); circle(c, rx - 6, CY, 34, "#5B3326"); }
      if (ro > 0.03) brolly(c, rx + bump, CY, 134 * ro, 0.3 + Math.sin(t * 9) * 0.05 * rw, 1, "#E4573D"); }
    if (open > 0.3) { shoes(c, yx, CY, 0, t, 0, r, walk); c.globalAlpha = 0.22 * clamp(open); circle(c, yx + 16, CY + 24, yr, "#101828"); c.globalAlpha = 1; }
    brolly(c, yx, CY, yr, spin, clamp(open), YELLOW);
    // streaks fall away from the camera towards the middle
    c.strokeStyle = "#DCE7F7"; c.lineCap = "round"; for (let i = 0; i < 60; i++) { const T = 0.42, u = (t + rnd(i, 9)) / T, k = Math.floor(u), p = u % 1, a = rnd(i, k + 3) * TAU, d = 420 + rnd(i, k + 8) * 900, q = d * (1.5 - p * 0.55), l = 74 * (1 - p); c.globalAlpha = 0.5 * rain * (1 - p * 0.6); c.lineWidth = 5 * (1 - p * 0.6); c.beginPath(); c.moveTo(CX + Math.cos(a) * q, CY + Math.sin(a) * q * 0.8); c.lineTo(CX + Math.cos(a) * (q + l), CY + Math.sin(a) * (q + l) * 0.8); c.stroke(); } c.globalAlpha = 1;
    return { x: yx, y: CY, r: yr };
  },
};
