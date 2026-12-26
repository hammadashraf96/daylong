// Small motion kit. Every film is a pure function of time on a 1920 x 1080 canvas, so it can be
// scrubbed, looped, cut together and rendered to video from the same code.
export const W = 1920, H = 1080, CX = 960, CY = 540, R = 90, DUR = 8;
export let YELLOW = "#FFC83D";
// what a customer can change. Films read these while drawing; template.js fills them in.
export const slots = { head: "", sub: "", word: "NOON", sign: "", bg: "#17262E", image: null, fit: false };
export const setDisc = (hex) => { YELLOW = hex; };
export const TAU = Math.PI * 2;
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, p) => a + (b - a) * p;
export const E = {
  lin: (p) => p,
  in: (p) => p * p * p,
  in2: (p) => p * p,
  out: (p) => 1 - (1 - p) ** 3,
  out2: (p) => 1 - (1 - p) ** 2,
  expo: (p) => (p >= 1 ? 1 : 1 - 2 ** (-10 * p)),
  io: (p) => (p < 0.5 ? 4 * p * p * p : 1 - (-2 * p + 2) ** 3 / 2),
  back: (p) => 1 + 2.4 * (p - 1) ** 3 + 1.4 * (p - 1) ** 2,
  antic: (p) => 2.4 * p * p * p - 1.4 * p * p,
  spring: (p) => (p <= 0 ? 0 : p >= 1 ? 1 : 1 - Math.exp(-6.5 * p) * Math.cos(15 * p) * (1 - p)),
};
// progress of t through [a, b], eased
export const seg = (t, a, b, e = E.io) => e(clamp((t - a) / (b - a)));
// keyframes: [[time, value, easeInto], ...]
export const keys = (t, k) => {
  if (t <= k[0][0]) return k[0][1];
  for (let i = 1; i < k.length; i++) if (t < k[i][0]) return lerp(k[i - 1][1], k[i][1], (k[i][2] || E.io)((t - k[i - 1][0]) / (k[i][0] - k[i - 1][0])));
  return k[k.length - 1][1];
};
// a knock that rings and dies: starts at 0 when t = a
export const ring = (t, a, freq = 5, decay = 6) => (t < a ? 0 : Math.sin((t - a) * freq * TAU) * Math.exp(-(t - a) * decay) * clamp((DUR - t) * 2));
export const rnd = (i, s = 0) => { const x = Math.sin(i * 127.1 + s * 311.7 + 17.3) * 43758.5453; return x - Math.floor(x); };
export const mix = (a, b, p) => {
  const h = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)), x = h(a), y = h(b);
  return `rgb(${x.map((v, i) => Math.round(lerp(v, y[i], clamp(p)))).join(",")})`;
};
export const fill = (c, col) => { c.fillStyle = col; c.fillRect(-W, -H, W * 3, H * 3); };
export const circle = (c, x, y, r, col) => { if (r <= 0) return; c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); };
export const rr = (c, x, y, w, h, r, col) => {
  if (w <= 0 || h <= 0) return; r = Math.min(r, w / 2, h / 2);
  c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
  if (col) { c.fillStyle = col; c.fill(); }
};
export const line = (c, pts, w, col) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = c.lineJoin = "round"; c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.stroke(); };
export const at = (c, x, y, rot, sx, sy, f) => { c.save(); c.translate(x, y); if (rot) c.rotate(rot); c.scale(sx, sy); f(); c.restore(); };
// one line of text, made smaller if it would run past the width
export const fitText = (c, s, x, y, width, size, col, align = "center") => { const f = (n) => `700 ${n}px "Familjen Grotesk", ui-sans-serif, system-ui, sans-serif`; c.font = f(size); const w = c.measureText(s).width; if (w > width) c.font = f((size * width) / w); c.fillStyle = col; c.textAlign = align; c.textBaseline = "middle"; c.fillText(s, x, y); };
// the disc: stretch > 1 is tall, < 1 is squashed; volume is kept
export const disc = (c, x, y, r, stretch = 1, rot = 0) => { at(c, x, y, rot, 1 / stretch, stretch, () => circle(c, 0, 0, r, YELLOW)); return { x, y, r }; };
