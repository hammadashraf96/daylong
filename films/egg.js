import { TALL, CX, CY, R, YELLOW, E, TAU, clamp, lerp, seg, keys, ring, rnd, fill, circle, rr, at, disc } from "./kit.js?v=1cdc2815";
const BG = "#A9D3DF", PAN = "#24313A", PAN2 = "#33434E", WHITE = "#FFFDF6", CRUST = "#C98544", BREAD = "#F0C98A", PLATE = "#F4F7F5";
// a soft-edged egg white: a closed curve whose radius wanders with angle and time
const white = (c, r, t, col, jig = 1) => { c.fillStyle = col; c.beginPath(); const n = 72, P = []; for (let i = 0; i < n; i++) { const a = (i / n) * TAU, w = 1 + 0.11 * Math.sin(a * 3 + 0.6) + 0.07 * Math.sin(a * 5 + 2 + Math.sin(t * 3) * 0.3) + 0.016 * jig * Math.sin(a * 11 + t * 17); P.push([Math.cos(a) * r * w, Math.sin(a) * r * w]); } P.forEach((p, i) => { const q = P[(i + 1) % n], m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; i ? c.quadraticCurveTo(p[0], p[1], m[0], m[1]) : c.moveTo(m[0], m[1]); }); const p = P[0], q = P[1]; c.quadraticCurveTo(p[0], p[1], (p[0] + q[0]) / 2, (p[1] + q[1]) / 2); c.fill(); };
export default {
  id: "egg", time: "07:00", hour: 7, title: "Sunny side", bg: BG, ink: "#17262E", poster: 5.75,
  note: "The disc is a yolk. A pan arrives under it, the egg gets tossed, and toast lines up like sun rays.",
  brief: "Make an 8-second looping film called Sunny side. Seen from straight above, flat colour, pale blue table. Open on a yellow disc in the centre: it is a yolk. An iron pan slides in under it and overshoots a little; egg white spreads out from the yolk with a wobbling edge and small bubbles. The pan dips back, then tosses: the egg rises towards the camera, turns over once and lands with a jelly wobble on a plate that has replaced the pan. Twelve strips of toast shoot in from the edges and stop around it like sun rays, one after the other, and turn like a clock. Everything is then pulled back into the yolk, ending on the opening disc.",
  cues: [[0.3, "whoosh", 260, 0.35], [0.72, "clang", 196, 0.35], [0.95, "sizzle", 5000, 0.22, 1.9], [2.85, "whoosh", 420, 0.4], [3.72, "thud", 120, 0.6], [3.74, "clang", 392, 0.2], ...Array.from({ length: 12 }, (_, i) => [4.3 + i * 0.075, "wood", [523, 587, 659, 784, 880, 784, 659, 784, 880, 1047, 880, 1047][i], 0.4]), [6.55, "whoosh", 500, 0.35], [7.3, "pluck", 523, 0.45]],
  draw(c, t) {
    fill(c, BG);
    // table cloth stripes, quiet
    c.globalAlpha = 0.35 * seg(t, 0.2, 0.9) * (1 - seg(t, 6.6, 7.4)); for (let i = 0; i < 13; i++) { c.fillStyle = "#C6E4EC"; c.fillRect(i * 160 - 20, TALL ? -740 : 0, 70, TALL ? 2560 : 1080); } c.globalAlpha = 1;
    const toss = clamp((t - 2.9) / 0.85), air = Math.sin(toss * Math.PI), jelly = ring(t, 3.75, 2.6, 3.4);
    // pan: in from the right, dip, flick, away
    const px = keys(t, [[0.25, 1900], [0.75, -46, E.out], [1.0, 0], [2.45, 0], [2.8, 70, E.io], [2.98, -60, E.out], [3.15, -30], [3.5, 1900, E.in2]]), pr = keys(t, [[0.25, 0.7], [0.8, -0.04, E.out], [1.05, 0], [2.4, 0], [2.8, 0.06], [3.0, -0.05], [3.6, 0.5, E.in2]]);
    if (t > 0.2 && t < 3.65) at(c, CX + px, CY, pr + 0.32, 1, 1, () => { c.globalAlpha = 0.16; circle(c, 26, 34, 400, "#17262E"); c.globalAlpha = 1; rr(c, 340, -42, 640, 84, 42, PAN); rr(c, 860, -16, 76, 32, 16, BG); circle(c, 0, 0, 400, PAN); circle(c, 0, 0, 358, PAN2); circle(c, 0, 0, 340, "#2B3943"); });
    // plate drops in while the egg is up
    const pl = seg(t, 3.3, 3.68, E.back) * (1 - seg(t, 6.75, 7.2, E.in)), ps = 1 + jelly * 0.02;
    if (pl > 0) at(c, CX, CY, 0, pl * ps, pl * ps, () => { c.globalAlpha = 0.14; circle(c, 18, 26, 372, "#17262E"); c.globalAlpha = 1; circle(c, 0, 0, 370, PLATE); circle(c, 0, 0, 300, "#E0E8E7"); circle(c, 0, 0, 290, PLATE); });
    // toast
    const turn = keys(t, [[5.3, 0], [5.75, TAU / 12, E.back], [5.9, TAU / 12], [6.35, TAU / 6, E.back]]);
    for (let i = 0; i < 12; i++) { const a = -Math.PI / 2 + (i * TAU) / 12 + turn, s = 4.05 + i * 0.075, inn = seg(t, s, s + 0.3, E.out), out = seg(t, 6.5 + i * 0.012, 7.0 + i * 0.012, E.antic), knock = ring(t, s + 0.28, 5, 9) * 14; if (inn <= 0 || out >= 1) continue; const d = lerp(1250, 445, inn) - knock - out * 445, z = 1 - out * 0.8; at(c, CX + Math.cos(a) * d, CY + Math.sin(a) * d, a, z, z, () => { c.globalAlpha = 0.13; rr(c, -72, -20, 168, 60, 14, "#17262E"); c.globalAlpha = 1; rr(c, -84, -30, 168, 60, 15, CRUST); rr(c, -74, -21, 148, 42, 9, BREAD); for (let k = 0; k < 5; k++) circle(c, -56 + k * 28, -8 + rnd(i, k) * 16, 3.4, "#DDAF6C"); }); }
    // egg
    const grow = seg(t, 0.85, 1.75, E.back), gone = seg(t, 6.7, 7.3, E.in), wr = 232 * grow * (1 - gone);
    const flip = Math.cos(toss * TAU), z = 1 + air * 0.55, sx = z * (1 + jelly * 0.07), sy = z * Math.max(0.05, Math.abs(flip)) * (1 - jelly * 0.07);
    const slide = t < 3 ? px * (t > 1 ? 0.55 : 0) : 0, x = CX + slide * (1 - toss), y = CY - air * 90, under = flip < 0;
    if (wr > 8) {
      if (air > 0.02) { c.globalAlpha = 0.14 * air; circle(c, CX, CY + 40, 210, "#17262E"); c.globalAlpha = 1; }
      at(c, x, y, toss * 0.5, sx, sy, () => { white(c, wr * 1.035, t, under ? "#C98F4E" : t < 3 ? "#E9DDC0" : "#E3DCC6"); white(c, wr, t, under ? "#F3DDAE" : WHITE);
        if (t > 1.2 && t < 2.8) for (let i = 0; i < 16; i++) { const a = rnd(i) * TAU, ph = (t * 1.6 + rnd(i, 2)) % 1, rr2 = wr * (0.72 + rnd(i, 3) * 0.24); c.globalAlpha = (1 - ph) * 0.9; circle(c, Math.cos(a) * rr2, Math.sin(a) * rr2, 4 + ph * 13, "#EDE3C9"); circle(c, Math.cos(a) * rr2, Math.sin(a) * rr2, 2 + ph * 9, WHITE); c.globalAlpha = 1; } });
    }
    const beat = 1 + 0.05 * ring(t, 0.95, 2, 4) + 0.06 * jelly + ring(t, 7.28, 3, 7) * 0.12;
    if (under) return { x, y, r: R * z };
    at(c, x, y, toss < 1 ? toss * 0.5 : 0, sx, sy, () => { circle(c, 0, 0, R * beat, YELLOW); const g = grow * (1 - gone); if (g > 0) { c.globalAlpha = 0.85 * clamp(g); at(c, -34, -34, -0.7, 1, 0.55, () => circle(c, 0, 0, 17, "#FFF3CF")); c.globalAlpha = 1; } });
    return { x, y, r: R * z };
  },
};
