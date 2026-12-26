// Small motion kit. Every film is a pure function of time on a 1920 x 1080 canvas, so it can be
// scrubbed, looped, cut together and rendered to video from the same code.
// Vertical films look at the same drawing through a taller window: x 240 to 1680, y -740 to 1820, same centre, same disc.
// Apps cover the edges, so words stay inside x 360 to 1540, y -450 to 1330.
export let TALL = false;
export const setTall = (on) => { TALL = on; };
export const VIEW = { get w() { return TALL ? 1440 : W; }, get h() { return TALL ? 2560 : H; } };
export const look = (g, k) => g.setTransform(k, 0, 0, k, TALL ? -240 * k : 0, TALL ? 740 * k : 0);
export const W = 1920, H = 1080, CX = 960, CY = 540, R = 90, DUR = 8;
export let YELLOW = "#FFC83D";
// What a customer can change, by film id. Films read this while drawing; index.js sets the starting values from each film's `fields`.
export const vals = {};
// The song the "beats" film follows. beats: [[second, how hard 0 to 1], ...], words: [[start, end, word], ...], from: where in the song the video starts.
// to: where the kept part ends; 0 in files saved before the sound could be cropped, whose films all last 8 seconds.
// at, start, len: where the film being drawn sits in its run of films, set by the player. Until there is a song, a steady 120 a minute.
const STEADY = Array.from({ length: 192 }, (_, i) => [i / 2, [1, 0.3, 0.6, 0.3, 0.8, 0.3, 0.6, 0.5][(i + 7) % 8]]);
export const song = { id: 0, own: false, beats: STEADY, words: [], dur: 96, from: 0, to: 0, at: 0, start: 0, len: 8 };
export const clip = () => (song.to || song.dur) - song.from; // seconds of sound that are kept
export const setSong = (o) => { Object.assign(song, o, { id: song.id + 1 }); if (!song.beats.length) Object.assign(song, { beats: STEADY, dur: 96 }); };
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
// white or near-black, whichever has more contrast on this colour
export const inkOn = (hex) => { const [r, g, b] = [1, 3, 5].map((i) => { const v = parseInt(hex.slice(i, i + 2), 16) / 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }), l = r * 0.2126 + g * 0.7152 + b * 0.0722; return 1.05 / (l + 0.05) > (l + 0.05) / 0.0686 ? "#FFFFFF" : "#17262E"; };
const FONT = { sans: [700, '"Familjen Grotesk"'], big: [800, '"Big Shoulders Display"'], serif: [400, '"Young Serif"'] }, setFont = (c, n, f) => { c.font = `${FONT[f][0]} ${n}px ${FONT[f][1]}, ${f === "serif" ? "ui-serif, serif" : "ui-sans-serif, system-ui, sans-serif"}`; };
// one line of text, made smaller if it would run past the width. Returns the width and size it used.
export const measure = (c, s, width, size, font = "sans") => { setFont(c, size, font); const w = c.measureText(s).width, k = w > width ? width / w : 1; if (k < 1) setFont(c, size * k, font); return { w: w * k, size: size * k }; };
export const fitText = (c, s, x, y, width, size, col, align = "center", font) => { const m = measure(c, s, width, size, font); c.fillStyle = col; c.textAlign = align; c.textBaseline = "middle"; c.fillText(s, x, y); return m; };
// the same, rising out of its own line (up 0 to 1) and dropping back (out 0 to 1)
export const rise = (c, s, x, y, width, size, up, out, col, align, font) => { if (!s || up <= 0 || out >= 1) return; c.save(); c.beginPath(); c.rect(-W, y - size * 0.62, W * 3, size * 1.24); c.clip(); fitText(c, s, x, y + (1 - up + out) * size * 1.3, width, size, col, align, font); c.restore(); };
// a paragraph in a box: wraps, shrinks until it fits, and shows the first `n` words (a fraction fades the next one in)
export const para = (c, s, x, y, width, height, size, col, { font = "sans", align = "left", n = 1e9 } = {}) => {
  const words = s.split(/\s+/).filter(Boolean); let rows, sp; for (; ; size *= 0.94) { setFont(c, size, font); sp = c.measureText(" ").width; rows = [{ w: -sp, words: [] }]; for (const w of words) { const m = c.measureText(w).width; let r = rows[rows.length - 1]; if (r.words.length && r.w + sp + m > width) rows.push((r = { w: -sp, words: [] })); r.words.push([w, r.w + sp]); r.w += sp + m; } if (size < 14 || (rows.length * size * 1.2 <= height && rows.every((r) => r.w <= width))) break; }
  c.fillStyle = col; c.textAlign = "left"; c.textBaseline = "middle"; const top = y - ((rows.length - 1) * size * 1.2) / 2, a = c.globalAlpha; let i = 0; rows.forEach((r, k) => r.words.forEach(([w, dx]) => { const p = clamp(n - i++); if (p <= 0) return; c.globalAlpha = a * p; c.fillText(w, x + dx - (align === "center" ? r.w / 2 : 0), top + k * size * 1.2 + (1 - E.out(p)) * size * 0.35); })); c.globalAlpha = a; return { rows: rows.length, size };
};
// a headline: one rising line when wide, wrapped over several when tall
export const title = (c, s, x, y, width, height, size, up, out, col, font) => { if (!TALL) return rise(c, s, x, y, width, size, up, out, col, "center", font); if (!s || out >= 1) return; c.save(); c.globalAlpha *= 1 - out; para(c, s, x, y, width, height, size, col, { font, align: "center", n: up * (s.split(/\s+/).length + 0.01) }); c.restore(); };
// the customer's picture, filling a box or shown whole; until there is one, a small landscape stands in
export const pic = (c, im, x, y, w, h, fit = false) => {
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
  if (im) { const k = (fit ? Math.min : Math.max)(w / im.width, h / im.height); c.drawImage(im, x + (w - im.width * k) / 2, y + (h - im.height * k) / 2, im.width * k, im.height * k); }
  else { const s = Math.min(w, h); c.fillStyle = "#BFD3DC"; c.fillRect(x, y, w, h); circle(c, x + w * 0.7, y + h * 0.3, s * 0.11, "#F4F7F5"); for (const [px, r, col] of [[0.18, 0.62, "#86A6B2"], [0.86, 0.74, "#6D919F"], [0.46, 0.5, "#577C8B"]]) { c.fillStyle = col; c.beginPath(); c.moveTo(x + w * px - w * r, y + h); c.lineTo(x + w * px, y + h * (1.06 - r * 0.8)); c.lineTo(x + w * px + w * r, y + h); c.fill(); } }
  c.restore();
};
// the disc: stretch > 1 is tall, < 1 is squashed; volume is kept
export const disc = (c, x, y, r, stretch = 1, rot = 0) => { at(c, x, y, rot, 1 / stretch, stretch, () => circle(c, 0, 0, r, YELLOW)); return { x, y, r }; };
