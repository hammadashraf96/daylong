import { W, H, CX, CY, R, E, TAU, clamp, lerp, seg, keys, ring, fill, circle, rr, line, at, disc } from "./kit.js?v=0e00cbb8";
const BG = "#237B5C", INK = "#0E3B2D", PAPER = "#F2F5E8", RED = "#E2553B", BLUE = "#1F4FA3", PINK = "#F3A9B4";
// hops: each lands on the next thing down. beat = 0.68 s
const B = 0.68, T0 = 0.9, SX = 330, SY = 200, N = 8, Z = 1.45, r = R / Z;
const land = (i) => T0 + i * B;
const top = (i) => ({ x: i * SX, y: i * SY });
const ball = (t) => { // position in the world, plus stretch
  if (t < T0) { const p = clamp((t - 0.35) / (T0 - 0.35)); return { x: lerp(0, 0, p), y: -r - 420 * (1 - p * p), s: 1 + 0.22 * p }; }
  const i = Math.min(N - 1, Math.floor((t - T0) / B)), p = (t - land(i)) / B, a = top(i);
  if (i === N - 1) { const q = (t - land(i)) / 1.5; const down = seg(t, land(i), land(i) + 0.22, E.out), up = clamp((t - land(i) - 0.22) / 0.95); return { x: a.x, y: a.y - r + (up > 0 ? 70 - E.out2(up) * 620 : 70 * down), s: up > 0 ? 1 + 0.42 * (1 - up) * Math.min(1, up * 8) : 1 - 0.3 * down }; }
  const h = 190, y = lerp(0, SY, p) - 4 * h * p * (1 - p), v = SY - 4 * h * (1 - 2 * p); // height and speed of the arc
  const sq = p < 0.14 ? 1 - 0.36 * (1 - p / 0.14) : 1 + Math.abs(v) / 3600; return { x: a.x + SX * p, y: a.y - r + y, s: sq, rot: Math.atan2(v, SX) - Math.PI / 2 };
};
const things = [
  (c, k, h) => { rr(c, -150, 0, 300, 230, 14, PAPER); const o = Math.max(0, k) * 130; rr(c, -126 - o * 0, 26, 252, 74, 8, INK); rr(c, -126 - o, 26 + 8, 252, 74, 8, "#D5DEC6"); rr(c, -30 - o, 60, 60, 14, 7, INK); rr(c, -126, 122, 252, 74, 8, "#D5DEC6"); rr(c, -30, 152, 60, 14, 7, INK); },
  (c, k) => { const s = 1 - Math.max(0, k) * 0.3; let y = 0; [[RED, 280, 54], [PAPER, 250, 44], [BLUE, 292, 60], [PINK, 262, 50]].forEach(([col, w, hh], i) => { const q = hh * s; rr(c, -w / 2 + (i % 2 ? 8 : -6), y, w, q, 8, col); rr(c, -w / 2 + (i % 2 ? 26 : 12), y + q * 0.3, 40, q * 0.4, 4, "rgba(255,255,255,.55)"); y += q; }); },
  (c, k) => { const d = Math.max(0, k) * 26; rr(c, -9, -4, 18, 40, 4, INK); rr(c, -30, -14 + d * 0.5, 60, 20, 10, INK); c.fillStyle = "#D7E2DA"; c.beginPath(); c.ellipse(0, 128, 130, 112, 0, Math.PI, TAU); c.fill(); rr(c, -160, 128, 320, 34, 12, INK); c.save(); c.globalAlpha = Math.max(0, k); for (const s of [-1, 1]) for (let i = 0; i < 2; i++) { c.strokeStyle = PAPER; c.lineWidth = 9; c.lineCap = "round"; c.beginPath(); c.arc(0, 60, 180 + i * 36, s > 0 ? -0.5 : Math.PI + 0.1, s > 0 ? -0.1 : Math.PI + 0.5); c.stroke(); } c.restore(); },
  (c, k) => { const d = Math.max(0, k) * 30; rr(c, -160, 46, 320, 130, 20, INK); for (let i = -1; i < 2; i++) { const p = i === 0 ? d : 0; rr(c, i * 96 - 42, 0 + p, 84, 90, 14, i ? "#B9CBB6" : RED); rr(c, i * 96 - 32, 6 + p, 64, 62, 10, i ? PAPER : "#F07A5F"); } },
  (c, k) => { const a = -k * 0.12; at(c, 0, 130, a, 1, 1, () => { rr(c, -170, -130, 340, 26, 13, BLUE); }); rr(c, -14, 20, 28, 170, 8, INK); circle(c, 0, 130 - 118, 20, PAPER); },
  (c, k) => { const s = 1 - Math.max(0, k) * 0.4; rr(c, -120, 0, 240, 150 * s, 24, PINK); rr(c, -120, 0, 240, 34 * s, 16, "#F9CDD3"); rr(c, 96, 38 * s, 74, 74 * s, 30, PINK); rr(c, 116, 56 * s, 34, 38 * s, 14, BG); },
  (c, k) => { const s = Math.max(0, k) * 40; rr(c, -160, s * 0.7, 320, 44, 18, RED); rr(c, -172, 70, 344, 40, 12, "#B63D27"); for (let i = 0; i < 6; i++) rr(c, -130 + i * 48, 48 + s * 0.5, 10, 26 - s * 0.4, 4, INK); },
];
export default {
  id: "stairs", time: "09:00", hour: 9, title: "Down to work", bg: BG, ink: "#F4F8EA", poster: 3.45,
  note: "The disc bounces down a staircase of desk things. Each one plays a note and reacts in its own way.",
  brief: "Make an 8-second looping film called Down to work. Flat side view, office green background. Open on a yellow disc in the centre. It drops, and a desk object slides in just in time to catch it. It hops down a staircase of eight things, one landing every 0.68 seconds: a drawer unit whose drawer pops open, a stack of books that compresses, a desk bell that rings, three keyboard keys, a seesaw plank, a mug, a stapler, and a trampoline. The disc squashes on contact and stretches with speed, keeping its volume. Each landing plays the next note of a rising scale. The camera follows a little late. The trampoline throws the disc up and the camera catches it in the centre, ending on the opening frame.",
  cues: [...[0, 1, 2, 3, 4, 5, 6].map((i) => [land(i), i === 2 ? "bell" : "wood", [262, 294, 330, 392, 440, 523, 587][i], 0.6]), ...[0, 1, 2, 3, 4, 5, 6].map((i) => [land(i), "thud", 110, 0.25]), [land(7), "boing", 130, 0.6], [land(7) + 0.25, "whoosh", 500, 0.4], [7.35, "pluck", 784, 0.4]],
  draw(c, t) {
    fill(c, BG);
    const end = land(7) + 0.22, b = ball(t), follow = seg(t, 0.35, 0.9);
    // the camera trails the ball by a few frames and ignores the small bounce
    const lag = (tt) => { const u = clamp((tt - T0) / B, 0, N - 1); return { x: u * SX, y: u * SY - 70 }; };
    let cx = 0, cy = 0; for (let i = 0; i < 9; i++) { const g = lag(t - i * 0.035); cx += g.x / 9; cy += g.y / 9; }
    const back = seg(t, end + 0.05, 7.45, E.io);
    // background tiles drift slower: pinboard squares
    c.save(); c.translate(CX, CY); c.scale(Z, Z); c.translate(-CX, -CY);
    c.globalAlpha = 0.5 * follow * (1 - back); for (let i = -2; i < 13; i++) for (let j = -2; j < 9; j++) if ((i * 7 + j * 3) % 4 === 0) { const x = i * 260 - cx * 0.35 + 300, y = j * 220 - cy * 0.35 + 100; rr(c, x, y, 150, 110, 10, "#1D6D50"); } c.globalAlpha = 1;
    const ox = CX - cx, oy = CY - cy, fall = back * 900;
    for (let i = 0; i < N; i++) {
      const a = top(i), inn = seg(t, land(i) - 0.55, land(i) - 0.08, E.back), out = i === 7 ? 0 : seg(t, land(i) + 0.75, land(i) + 1.35, E.in), k = t < land(i) ? 0 : Math.exp(-(t - land(i)) * 5) * Math.cos((t - land(i)) * 22);
      if (inn <= 0 || out >= 1) continue;
      const side = i % 2 ? 1 : -1, x = a.x + ox + (1 - inn) * 900 * side, y = a.y + oy + out * 900 + fall;
      if (i < 7) at(c, x, y, (1 - inn) * 0.3 * side, 1, 1, () => things[i](c, k));
      else { const dn = t < land(7) ? 0 : t < end ? 70 * seg(t, land(7), end, E.out) : 70 * Math.exp(-(t - end) * 7) * Math.cos((t - end) * 26); c.strokeStyle = PAPER; c.lineWidth = 18; c.lineCap = "round"; c.beginPath(); c.moveTo(x - 220, y); c.quadraticCurveTo(x, y + dn * 2, x + 220, y); c.stroke(); line(c, [[x - 230, y], [x - 190, y + 200]], 18, INK); line(c, [[x + 230, y], [x + 190, y + 200]], 18, INK); }
      const im = t - land(i); if (im > 0 && im < 0.3) { c.globalAlpha = 1 - im / 0.3; for (let n = 0; n < 6; n++) { const an = Math.PI + (n + 0.5) * Math.PI / 6, d = 90 + im * 380; line(c, [[x + Math.cos(an) * d, y - 6 + Math.sin(an) * d * 0.55], [x + Math.cos(an) * (d + 26), y - 6 + Math.sin(an) * (d + 26) * 0.55]], 7, PAPER); } c.globalAlpha = 1; }
    }
    const rad = r;
    let x = b.x + ox, y = b.y + oy;
    if (t < T0) { const p0 = clamp((t - 0.35) / (T0 - 0.35)), y0 = CY, y1 = -r + CY + 70; const an = -34 * Math.sin(Math.PI * clamp((t - 0.08) / 0.34)); x = CX; y = lerp(y0, y1, p0 * p0) + an; }
    if (t > end) { x = lerp(x, CX, back); y = lerp(y, CY, back); }
    const st = t > end + 1.1 ? 1 : b.s; disc(c, x, y, rad, t < 0.35 ? 1 : lerp(st, 1, t > end ? back : 0), t < T0 || t > end ? 0 : (b.rot || 0) * (b.s > 1 ? 1 : 0)); c.restore(); return { x: CX + (x - CX) * Z, y: CY + (y - CY) * Z, r: R };
  },
};
