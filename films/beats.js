import { TALL, CX, CY, R, YELLOW, vals, song, clip, E, TAU, clamp, lerp, seg, mix, fill, rr, circle, line, inkOn, measure, fitText, pic, disc } from "./kit.js?v=49fd2fcf";
// Photos change on the beats of the customer's song. Without a song it plays its own drum loop.
// Several of these in a row are one long film: `song.at` is how far this one starts into the run, `song.len` how long the run is.
const CLOSE = 0.85, HOW = ["punch", "right", "bands", "up", "hole", "left"];
// what a customer can choose for each picture: how it comes in, and how it looks while it shows
export const INS = { auto: "Automatic", punch: "Zoom out", dive: "Zoom through", pop: "Grow from the middle", shrink: "Shrink away", spin: "Spin", flip: "Flip", right: "Slide from the right", left: "Slide from the left", up: "Slide from below", down: "Slide from above", corner: "Slide from the corner", drop: "Drop and bounce", swing: "Swing in", meet: "Meet in the middle", doors: "Doors open", wipe: "Wipe across", slant: "Diagonal wipe", clock: "Clock", blinds: "Blinds", bands: "Strips", check: "Checkerboard", hole: "Circle", diamond: "Diamond", star: "Star", heart: "Heart", fade: "Fade", black: "Dip to black", flash: "Flash", glitch: "Glitch", four: "Four at once", cut: "Straight cut" };
export const LOOKS = { none: "Normal", near: "Slow zoom in", away: "Slow zoom out", driftr: "Drift to the right", driftl: "Drift to the left", sway: "Sway", pulse: "Pulse on each beat", shake: "Shake on each beat", calm: "Hold still", bw: "Black and white", old: "Old photo", warm: "Warm", cool: "Cool", vivid: "Strong colours", tint: "Tinted with the disc colour", negative: "Negative", edges: "Dark edges", tv: "TV lines", frame: "White frame", cinema: "Cinema bars", mirror: "Mirror" };
// x and y move the picture, in parts of its frame. cells: the framing of each of the four when it leads "four at once"; none means each keeps its own.
export const PLAIN = { in: "auto", look: "none", hold: 1, fit: false, zoom: 1, x: 0, y: 0, cells: null, texts: [] };
// where a text can sit, and how big it is
export const SPOTS = { tl: "Top left", tc: "Top", tr: "Top right", ml: "Middle left", mc: "Middle", mr: "Middle right", bl: "Bottom left", bc: "Bottom", br: "Bottom right" }, SIZES = { s: "Small", m: "Medium", l: "Large" };
const SETS = [["#F2A65A", "#EE6C4D", "#3D405B"], ["#3A86A8", "#8ECAE6", "#F4F1DE"], ["#6A994E", "#386641", "#F2E8CF"], ["#7B2D5B", "#C9527A", "#FFD6BA"], ["#264653", "#2A9D8F", "#E9C46A"], ["#4A4E8C", "#9A8FC4", "#F2E9E4"], ["#D1495B", "#EDAE49", "#00798C"], ["#1D3557", "#457B9D", "#F1FAEE"]];
let memo = { key: "" };
// one picture per beat: the pictures, not the sound, decide how long the film is
export const matched = () => vals.beats.match && song.own && vals.beats.pics.length > 0;
// the time the disc takes to close at the end; without it the last picture stays to the end
const tail = () => (vals.beats.noball ? 0 : CLOSE);
// how many changes a picture stays for; "one frame per beat" overrules it
const stay = (q) => (vals.beats.each ? 1 : q?.hold || 1);
const holds = () => vals.beats.pics.reduce((m, q) => m + stay(q), 0);
// the beats of a run that starts `base` seconds into the video, and the ones a photo may change on: never closer than 0.36 s, or three a second with one on every beat, because faster can make people ill
const count = (base, len) => {
  const C = clip(), kept = song.beats.filter(([t]) => t >= song.from && t < song.from + C), beats = []; for (let lap = Math.floor(base / C); lap * C < base + len; lap++) for (const [t, s] of kept) { const x = t - song.from + lap * C - base; if (x > 0.3 && x < len - tail() - 0.15) beats.push({ t: x, s }); }
  // without the disc to open from, the first picture is there from the start and leaves on the first beat
  if (vals.beats.noball) beats.unshift({ t: 0, s: 0.5 }); else if (!beats.length || beats[0].t > 0.95) beats.unshift({ t: 0.5, s: 0.5 });
  const gaps = song.beats.slice(1).map((b, i) => b[0] - song.beats[i][0]).sort((a, b) => a - b), gap = gaps[gaps.length >> 1] || 0.5, each = vals.beats.each, least = each ? 1 / 3 : Math.max(0.36, gap * (vals.beats.calm && !matched() ? 1.9 : 0.9)); let last = -9;
  return { beats, fast: gap < (each ? 1 / 3 : 0.36), slots: beats.filter((b) => b.t - last >= least && ((last = b.t), true)) };
};
// how long a run has to be to give every picture its beat: the disc closes on the beat after the last one
export const need = (base) => { const m = holds(); for (let len = 16; len < 7200; len *= 2) { const { slots } = count(base, len); if (slots.length > m) return slots[m].t + tail(); } return 3600; };
// every beat of the run in its own time: { t, s (how hard), cut (photo number, or none), how, big }
export const plan = () => {
  const have = vals.beats.pics || [], n = have.length || SETS.length, key = [song.id, song.start, song.len, vals.beats.calm, vals.beats.once, vals.beats.match, vals.beats.noball, vals.beats.each].join(); if (memo.key === key && memo.have === have) return memo;
  const base = song.start, C = clip(), { beats, slots, fast } = count(base, song.len), hard = beats.map((b) => b.s).sort((a, b) => b - a)[Math.floor(beats.length / 5)] ?? 1; let big = -9, k = 0, h = 0, wait = 0, room = 0, done = 0;
  // how many pictures fit: what the chosen ones take, then one change each
  for (let j = 0; j < slots.length; room++) j += stay(have[room]);
  // without repeats, too few pictures are spread over the whole sound; one that stays longer keeps its larger share
  const sum = holds(), each = vals.beats.each, once = ((vals.beats.once && !each) || matched()) && have.length > 0, spread = once && sum < slots.length;
  // never two flashes closer than a second
  slots.forEach((b, j) => { if (spread ? j < Math.floor((done * slots.length) / sum) : wait > 0) { wait--; return; } const o = have[k % n] || PLAIN, auto = o.in === "auto"; wait = stay(o) - 1; done += stay(o); b.cut = k; b.how = !k ? "first" : auto ? HOW[h++ % HOW.length] : o.in; if (k && ((auto && b.s >= hard && b.s > 0) || o.in === "flash") && b.t - big > 1.4) { b.big = true; big = b.t; if (auto && n > 3 && h % 2 && !once && !each) b.how = "four"; } k++; });
  // words in groups short enough to read at a glance
  const lines = []; for (let lap = Math.floor(base / C); lap * C < base + song.len; lap++) for (const [a, z, w] of song.words) { if (z <= song.from || a >= song.from + C) continue; const s = a - song.from + lap * C - base, e = z - song.from + lap * C - base; if (e < 0.6 || s > song.len - CLOSE) continue; const l = lines[lines.length - 1]; if (l && s - l.end < 0.7 && l.words.length < 4 && l.text.length + w.length < 22 && !/[.,!?;:]$/.test(l.text)) { l.words.push([s, w]); l.text += " " + w; l.end = e; } else lines.push({ from: s, end: e, text: w, words: [[s, w]] }); }
  return (memo = { key, beats, cuts: beats.filter((b) => b.how), lines, have, n, room, fast, end: song.len - (vals.beats.noball ? 0 : 0.3) });
};
// the texts of one frame. Those in the same spot stand under each other, and shrink together until they fit. `low` is how far down they may go.
const texts = (c, q, since, low) => {
  const L = TALL ? 360 : 100, W = TALL ? 1080 : 1720, top = TALL ? -430 : 70; let i = 0;
  for (const spot of Object.keys(SPOTS)) {
    const mine = q.texts.filter((x) => x.at === spot && x.t.trim()); if (!mine.length) continue; const [row, col] = spot, width = col === "c" ? W : W * 0.47; let rows, tall, k = 1;
    for (; ; k *= 0.92) { rows = []; tall = 0; for (const x of mine) { const size = { s: 58, m: 92, l: 150 }[x.size] * k; let line = ""; const put = () => { rows.push({ s: line, size, x, y: tall + size * 0.56 }); tall += size * 1.12; }; for (const w of x.t.trim().split(/\s+/)) { const more = line ? `${line} ${w}` : w; if (line && measure(c, more, 1e9, size, "big").w > width) { put(); line = w; } else line = more; } put(); tall += size * 0.2; } if (tall <= low - top || k < 0.2) break; }
    const y0 = row === "t" ? top : row === "b" ? low - tall : (top + low - tall) / 2, x0 = col === "l" ? L : col === "r" ? L + W : L + W / 2; let was = null;
    for (const r of rows) { if (r.x !== was) { was = r.x; i++; } const up = seg(since, 0.04 + i * 0.05, 0.22 + i * 0.05, E.out); if (up <= 0) continue; c.save(); c.globalAlpha *= up; const y = y0 + r.y + (1 - up) * r.size * 0.4, m = measure(c, r.s, width, r.size, "big"); /* an outline keeps it readable on any picture */ c.textAlign = { l: "left", c: "center", r: "right" }[col]; c.textBaseline = "middle"; c.lineJoin = "round"; c.lineWidth = m.size * 0.16; c.strokeStyle = inkOn(r.x.color); c.strokeText(r.s, x0, y); c.fillStyle = r.x.color; c.fillText(r.s, x0, y); c.restore(); }
  }
};
// stand-in pictures, each one different so the changes can be seen
const scene = (c, i, x, y, w, h) => {
  const [a, b, d] = SETS[i % 8], s = Math.min(w, h), X = x + w / 2, Y = y + h / 2; c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.fillStyle = a; c.fillRect(x, y, w, h);
  if (i % 4 === 0) { circle(c, X + s * 0.2, Y - s * 0.08, s * 0.26, d); for (let k = 0; k < 3; k++) { c.fillStyle = k % 2 ? a : b; c.beginPath(); c.ellipse(X + (k - 1) * w * 0.3, y + h * (0.95 + k * 0.05), w * 0.55, h * 0.3, 0, 0, TAU); c.fill(); } }
  else if (i % 4 === 1) for (let k = 0; k < 9; k++) line(c, Array.from({ length: 25 }, (_, q) => [x - 20 + ((w + 40) * q) / 24, y + (h * (k + 0.5)) / 9 + Math.sin(q * 0.8 + k) * s * 0.035]), s * 0.05, k % 3 ? b : d);
  else if (i % 4 === 2) for (let k = 0; k < 5; k++) { const bw = w / 5; c.fillStyle = k % 2 ? d : b; const bh = h * [0.5, 0.74, 0.4, 0.62, 0.85][k]; c.fillRect(x + k * bw, y + h - bh, bw + 1, bh); }
  else for (let k = 6; k > 0; k--) circle(c, X - s * 0.16, Y + s * 0.1, s * 0.16 * k, [a, b, d][k % 3]);
  c.restore();
};
const film = {
  id: "beats", title: "Photos on the beat", poster: 3.22, joins: true,
  note: "Add your photos and a song, as many and as long as you like. The beats are found for you, and the photos change on them. Choose an effect for each one, or leave it to the song. The hardest beats get the biggest moves, and the disc bounces in time.",
  fields: [{ key: "pics", type: "images", label: "Pictures", value: [] }, { key: "title", type: "text", label: "Title", max: 32, value: "Your title" }, { key: "calm", type: "check", label: "Calmer: change the photo on every second beat", value: false }, { key: "once", type: "check", label: "Do not repeat pictures", value: false }, { key: "match", type: "check", label: "Fit the music to the pictures", value: false }, { key: "noball", type: "check", label: "Remove the ball", value: false }, { key: "each", type: "check", label: "One frame per beat", value: false }, { key: "bg", type: "color", label: "Background", value: "#2B1B3D" }],
  get bg() { return vals.beats.bg; }, get ink() { return inkOn(vals.beats.bg); },
  // the customer's song brings its own drums
  get cues() { return song.own ? [] : Array.from({ length: 15 }, (_, i) => i * 0.5 + 0.5).flatMap((t, i) => [[t, "thud", i % 2 ? 150 : 72, i % 2 ? 0.45 : 0.9], [t + 0.25, "hiss", 7000, 0.35], ...(i % 2 ? [[t, "hiss", 2400, 0.8]] : []), ...[0, 0.25].map((d, k) => [t + d, "pluck", [131, 131, 156, 175, 131, 131, 196, 175][(i * 2 + k) % 8], 0.5])]); },
  draw(c, t) {
    const v = vals.beats, P = plan(), T = t + song.at, L = song.len, X = TALL ? 240 : 0, Y = TALL ? -740 : 0, FW = TALL ? 1440 : 1920, FH = TALL ? 2560 : 1080, start = P.cuts[0].t, ink = inkOn(v.bg); fill(c, v.bg);
    const art = (n, x, y, w, h, q = P.have[n % P.n]) => { if (!P.have.length) return scene(c, n % P.n, x, y, w, h); const im = P.have[n % P.n].im; if (!q.fit && q.zoom === 1 && !q.x && !q.y) return pic(c, im, x, y, w, h);
      // zoomed out or fitted, the parts a full screen would cut off show, on the background colour
      const k = (q.fit ? Math.min : Math.max)(w / im.width, h / im.height) * q.zoom, iw = im.width * k, ih = im.height * k; c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.fillStyle = v.bg; c.fillRect(x, y, w, h); c.drawImage(im, x + (w - iw) / 2 + q.x * w, y + (h - ih) / 2 + q.y * h, iw, ih); c.restore(); };
    let i = -1, b = -1; while (P.cuts[i + 1]?.t <= T) i++; while (P.beats[b + 1]?.t <= T) b++;
    const now = P.cuts[i], beat = P.beats[b], next = P.beats[b + 1], close = v.noball ? 0 : seg(T, L - CLOSE, L - 0.3, E.io), open = v.noball ? 1 : seg(T, start, start + 0.42, E.out);
    if (now && close < 1) {
      // the disc opens into the first photo and closes over the last one
      const far = TALL ? 1500 : 1120; c.save(); if (open < 1 || close > 0) { c.beginPath(); c.arc(CX, CY, lerp(lerp(R, far, open), R * 0.9, close), 0, TAU); c.clip(); }
      const since = T - beat.t, wait = clamp((T - now.t) / ((P.cuts[i + 1]?.t ?? L) - now.t)), hit = Math.exp(-since * 9) * (0.4 + beat.s * 0.6), side = i % 2 ? 1 : -1, big = now.big ? Math.exp(-(T - now.t) * 7) : 0;
      const HW = FW / 2, HH = FH / 2, coat = (op, color, a = 1) => { const was = c.globalAlpha; c.globalCompositeOperation = op; c.globalAlpha = was * a; c.fillStyle = color; c.fillRect(-HW, -HH, FW, FH); c.globalAlpha = was; c.globalCompositeOperation = "source-over"; };
      // looks that change the colours, or fold the picture
      const wash = (look) => { if (look === "bw" || look === "tint" || look === "old") coat("saturation", "#808080"); if (look === "tint") coat("multiply", YELLOW); else if (look === "old") { coat("multiply", "#F0D2A0"); coat("screen", "#3A2410"); } else if (look === "warm") coat("soft-light", "#FF9A3C", 0.75); else if (look === "cool") coat("soft-light", "#3D86FF", 0.5); else if (look === "vivid") { coat("saturation", "#FF0000", 0.45); coat("soft-light", "#FFFFFF", 0.15); } else if (look === "negative") coat("difference", "#FFFFFF"); };
      // looks laid over the picture, which stay put while it moves
      const cover = (look, z) => { c.scale(z, z); if (look === "edges") { const far = Math.hypot(HW, HH), g = c.createRadialGradient(0, 0, far * 0.35, 0, 0, far); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(0,0,0,0.88)"); c.fillStyle = g; c.fillRect(-HW, -HH, FW, FH); } else if (look === "tv") { c.fillStyle = "rgba(0,0,0,0.34)"; c.beginPath(); for (let y = -HH; y < HH; y += 18) c.rect(-HW, y, FW, 8); c.fill(); } else if (look === "frame") { const e = Math.min(FW, FH) * 0.055; c.strokeStyle = "#FFFFFF"; c.lineWidth = e * 2; c.strokeRect(-HW, -HH, FW, FH); } else { const e = FH * (TALL ? 0.16 : 0.12); c.fillStyle = "#000000"; c.fillRect(-HW, -HH, FW, e); c.fillRect(-HW, HH - e, FW, e); } c.restore(); };
      // every photo drifts while it waits and jumps a little on each beat
      const fold = (n) => { art(n, -FW / 2, -FH / 2, FW, FH); c.save(); c.beginPath(); c.rect(0, -FH / 2, FW / 2 + 1, FH); c.clip(); c.scale(-1, 1); art(n, -FW / 2, -FH / 2, FW, FH); c.restore(); };
      const shot = (n, dx = 0, dy = 0, z = 1, rot = 0) => { const { look, fit } = P.have[n % P.n] || PLAIN, w = n === now.cut ? wait : 1; c.save(); c.translate(X + FW / 2 + dx, Y + FH / 2 + dy); if (rot) c.rotate(rot); if (big) c.rotate(Math.sin((T - now.t) * 40) * big * 0.012); if (look === "shake") { const s = Math.exp(-since * 7); c.translate(Math.sin(since * 61) * s * 34, Math.cos(since * 47) * s * 26); }
        const over = /^(edges|tv|frame|cinema)$/.test(look); if (over) { c.save(); c.beginPath(); c.rect((-FW / 2) * z, (-FH / 2) * z, FW * z, FH * z); c.clip(); }
        const slide = look === "driftr" ? w - 0.5 : look === "driftl" ? 0.5 - w : 0; if (slide) c.translate(slide * FW * 0.14 * z, 0); if (look === "sway") c.rotate(Math.sin((w - 0.5) * Math.PI) * 0.035); if (look === "pulse") { const s = 1 + (fit ? -0.1 : 0.14) * Math.exp(-since * 6); c.scale(s, s); } if (fit) { c.fillStyle = v.bg; c.fillRect((-FW / 2) * z, (-FH / 2) * z, FW * z, FH * z); } /* a fitted picture only ever moves inwards, so nothing is cut off */ const k = z * (fit ? (look === "near" ? 0.85 + w * 0.15 : look === "away" ? 1 - w * 0.15 : look === "calm" ? 1 : 1 - hit * 0.03) : look === "calm" ? 1 : look === "near" ? 1.06 + w * 0.22 : look === "away" ? 1.28 - w * 0.22 : slide || /^drift/.test(look) ? 1.16 : look === "sway" ? 1.1 : 1.045 + wait * 0.05 + hit * 0.05) * (look === "shake" && !fit ? 1.06 : 1); c.scale(k, k); if (look !== "calm" && !fit) c.translate(side * (wait - 0.5) * FW * 0.018, 0); if (look === "mirror") fold(n); else art(n, -FW / 2, -FH / 2, FW, FH); wash(look); c.restore(); if (over) cover(look, z); };
      // four at once, one after the other
      const four = (n, t0, w, dx = 0, dy = 0) => { for (let k = 0; k < 4; k++) { const o = seg(T, t0 + k * 0.03, t0 + 0.22 + k * 0.03, E.expo); if (o <= 0) continue; const tw = FW / 2, th = FH / 2, own = P.have[n % P.n]?.cells?.[k] || P.have[(n + k) % P.n], z = o * (own?.fit ? 1 - hit * 0.03 : (1 + hit * 0.03) * (1.02 + w * 0.05)); /* one unit over each edge, or a thin line shows between them */ c.save(); c.translate(X + dx + tw * ((k % 2) + 0.5), Y + dy + th * ((k >> 1) + 0.5)); c.beginPath(); c.rect((-tw / 2) * o - 1, (-th / 2) * o - 1, tw * o + 2, th * o + 2); c.clip(); if (own?.fit) { c.fillStyle = v.bg; c.fillRect(-tw, -th, tw * 2, th * 2); } c.scale(z, z); art(n + k, -tw / 2, -th / 2, tw, th, own); c.restore(); } };
      const was = P.cuts[i - 1], back = (dx, dy) => (was.how === "four" ? four(was.cut, was.t, 1, dx, dy) : shot(now.cut - 1, dx, dy));
      const p = seg(T, now.t, now.t + 0.3, E.expo), q = 1 - p, n = now.cut;
      const o = seg(T, now.t, now.t + 0.34, E.io), mx = X + FW / 2, my = Y + FH / 2, about = (f, sx, sy = sx) => { c.save(); c.translate(mx, my); c.scale(sx, sy); c.translate(-mx, -my); f(0, 0); c.restore(); };
      const halves = (far, f) => { for (const d of [-1, 1]) { const dx = (far(d) * FW) / 2; c.save(); c.beginPath(); c.rect(d < 0 ? X + dx : mx + dx - 1, Y, FW / 2 + 1, FH); c.clip(); f(dx); c.restore(); } };
      const poly = (pts) => { pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); }, grid = TALL ? [4, 7] : [7, 4];
      // the new picture shows inside a shape that grows until it covers the screen
      const SHAPES = {
        wipe: () => c.rect(X, Y, FW * o, FH), slant: () => { const s = FH * 0.45, e = X + (FW + s) * o; poly([[X - s, Y], [e, Y], [e - s, Y + FH], [X - 2 * s, Y + FH]]); }, clock: () => { c.moveTo(mx, my); c.arc(mx, my, far, -Math.PI / 2, -Math.PI / 2 + TAU * o); c.closePath(); },
        blinds: () => { for (let k = 0; k < 8; k++) c.rect(X, Y + (k * FH) / 8, FW, (FH / 8) * o + (o === 1 ? 1 : 0)); }, check: () => { const [gx, gy] = grid, w = FW / gx, h = FH / gy; for (let a = 0; a < gx; a++) for (let b = 0; b < gy; b++) { const u = clamp(o * 2 - ((a + b) % 2)); if (u > 0) c.rect(X + a * w + (w * (1 - u)) / 2 - 0.5, Y + b * h + (h * (1 - u)) / 2 - 0.5, w * u + 1, h * u + 1); } },
        diamond: () => { const s = ((FW + FH) / 2) * 1.03 * o; poly([[mx, my - s], [mx + s, my], [mx, my + s], [mx - s, my]]); }, star: () => { const s = far * 2.5 * o ** 1.4; poly(Array.from({ length: 10 }, (_, k) => { const a = -Math.PI / 2 + (k * Math.PI) / 5, d = k % 2 ? s * 0.45 : s; return [mx + Math.cos(a) * d, my + Math.sin(a) * d]; })); },
        heart: () => { const s = far * 3.4 * o ** 1.8; c.moveTo(mx, my - s * 0.34); c.bezierCurveTo(mx + s * 0.25, my - s * 0.85, mx + s, my - s * 0.7, mx + s, my - s * 0.15); c.bezierCurveTo(mx + s, my + s * 0.35, mx + s * 0.4, my + s * 0.65, mx, my + s); c.bezierCurveTo(mx - s * 0.4, my + s * 0.65, mx - s, my + s * 0.35, mx - s, my - s * 0.15); c.bezierCurveTo(mx - s, my - s * 0.7, mx - s * 0.25, my - s * 0.85, mx, my - s * 0.34); c.closePath(); },
      };
      if (T - now.t > 0.36 && now.how !== "four") shot(n);
      else if (now.how === "first") shot(n, 0, 0, 1 + q * 0.25);
      else if (now.how === "punch") shot(n, 0, 0, 1 + q * 0.45);
      else if (/^(right|left|up|down)$/.test(now.how)) { const d = /left|down/.test(now.how) ? -1 : 1, up = /up|down/.test(now.how); back(up ? 0 : -d * p * FW, up ? -d * p * FH : 0); /* a few faint copies behind it read as speed */ for (let k = 3; k >= 0; k--) { c.globalAlpha = k ? 0.3 : 1; const o = q + k * 0.09 * q; shot(n, up ? 0 : d * o * FW * 1.06, up ? d * o * FH * 1.06 : 0); } c.globalAlpha = 1; }
      else if (now.how === "bands") { back(); for (let k = 0; k < 4; k++) { const o = 1 - seg(T, now.t + k * 0.025, now.t + 0.24 + k * 0.025, E.expo), w = FW / 4; c.save(); c.beginPath(); c.rect(X + k * w, Y + (k % 2 ? 1 : -1) * o * FH, w + 1, FH); c.clip(); shot(n, 0, (k % 2 ? 1 : -1) * o * FH); c.restore(); } }
      else if (now.how === "hole") { back(); c.save(); c.beginPath(); c.arc(CX, CY, p * far, 0, TAU); c.clip(); shot(n, 0, 0, 1 + q * 0.2); c.restore(); }
      else if (now.how === "pop") { back(); shot(n, 0, 0, Math.max(0.01, seg(T, now.t, now.t + 0.34, E.back))); }
      else if (now.how === "spin") { back(); shot(n, 0, 0, 1 + q * 0.9, q * -1.1); }
      else if (now.how === "fade") { back(); c.globalAlpha = seg(T, now.t, now.t + 0.3, E.lin); shot(n); c.globalAlpha = 1; }
      else if (now.how === "four") { back(); four(n, now.t, wait); }
      else if (now.how === "dive") { shot(n, 0, 0, 0.7 + o * 0.3); c.globalAlpha = 1 - o; about(back, 1 + o * 1.6); c.globalAlpha = 1; }
      else if (now.how === "shrink") { shot(n); about(back, Math.max(0.001, 1 - o)); }
      else if (now.how === "flip") about(o < 0.5 ? back : () => shot(n), Math.max(0.001, Math.abs(Math.cos(Math.PI * o))), 1);
      else if (now.how === "corner") { back(); shot(n, q * FW, q * FH); }
      else if (now.how === "drop") { back(); const u = seg(T, now.t, now.t + 0.35, E.lin), y = u < 0.5 ? 1 - 4 * u * u : u < 0.8 ? 0.16 * (1 - ((u - 0.65) / 0.15) ** 2) : 0.04 * (1 - ((u - 0.9) / 0.1) ** 2); shot(n, 0, -Math.max(0, y) * FH); }
      else if (now.how === "swing") { back(); c.save(); c.translate(X, Y); c.rotate((o - 1) * 1.6); c.translate(-X, -Y); shot(n); c.restore(); }
      else if (now.how === "meet") { back(); halves((d) => d * (1 - o), (dx) => shot(n, dx)); }
      else if (now.how === "doors") { shot(n); halves((d) => d * o, (dx) => back(dx, 0)); }
      else if (now.how === "black") { if (o < 0.5) back(); else shot(n); c.globalAlpha = 1 - Math.abs(2 * o - 1); fill(c, "#000000"); c.globalAlpha = 1; }
      else if (now.how === "glitch") { const l = seg(T, now.t, now.t + 0.32, E.lin), step = Math.floor(l * 8), rnd = (k) => { const s = Math.sin(k * 127.1 + step * 311.7) * 43758.5; return s - Math.floor(s); }; if (l < 0.4) back(); else shot(n); for (let k = 0; k < 9; k++) { c.save(); c.beginPath(); c.rect(X, Y + (k * FH) / 9, FW, FH / 9 + 1); c.clip(); const dx = (rnd(k) - 0.5) * (1 - l) * FW * 0.34; if (rnd(k + 20) < l + 0.25) shot(n, dx); else back(dx, 0); c.restore(); } }
      else if (SHAPES[now.how]) { back(); c.save(); c.beginPath(); SHAPES[now.how](); c.clip(); shot(n); c.restore(); }
      else shot(n);
      if (now.big) { c.globalAlpha = 0.4 * Math.exp(-(T - now.t) * 11); fill(c, YELLOW); c.globalAlpha = 1; }
      const words = P.have[now.cut % P.n]; if (words?.texts.length) texts(c, words, T - now.t, P.lines.length || v.title.trim() ? (TALL ? 940 : 720) : TALL ? 1310 : 1010);
      c.restore();
    }
    // the plate: the words being said, or the title
    const l = P.lines.length ? P.lines.find((x, k) => T >= x.from - 0.06 && T < Math.max(x.end + 0.35, Math.min(P.lines[k + 1]?.from - 0.06 || 0, x.end + 0.8)) && !(T >= P.lines[k + 1]?.from - 0.06)) : null, text = l ? l.text : P.lines.length ? "" : v.title.trim(), PY = TALL ? 1150 : 905, PH = TALL ? 180 : 150, MW = TALL ? 1060 : 1500, A = Math.max(start + 0.12, l ? l.from - 0.06 : 0), up = seg(T, A, A + (l ? 0.16 : 0.4), E.out) * (1 - seg(T, L - CLOSE - 0.12, L - CLOSE + 0.16, E.in));
    if (text && up > 0) { const y = PY + (1 - up) * (l ? 40 : 500), m = measure(c, text, MW, TALL ? 116 : 96, "big"), w = m.w + 110; c.globalAlpha = l ? up : 1; rr(c, CX - w / 2, y - PH / 2, w, PH, 26, v.bg); if (!l) fitText(c, text, CX, y + 6, MW, TALL ? 116 : 96, ink, "center", "big"); else { c.textAlign = "left"; c.textBaseline = "middle"; let x = CX - m.w / 2; const gap = c.measureText(" ").width; for (const [s, word] of l.words) { const on = clamp((T - s + 0.05) / 0.07); c.fillStyle = mix(v.bg, ink, 0.4 + 0.6 * on); c.fillText(word, x, y + 6 - Math.sin(Math.PI * clamp((T - s + 0.05) / 0.2)) * 9); x += c.measureText(word).width + gap; } } c.globalAlpha = 1; }
    if (v.noball) return { x: CX, y: CY, r: R };
    // the disc lands on every beat
    const land = P.lines.length || v.title.trim() ? PY - PH / 2 - 56 : PY + 40, a = beat?.t ?? 0, z = next?.t ?? L - CLOSE + 0.1, u = clamp((T - a) / (z - a)), spot = (k) => [-1, 0, 1, 0][((k % 4) + 4) % 4] * 170, hop = beat ? 4 * u * (1 - u) * Math.min(TALL ? 420 : 250, (z - a) * (TALL ? 760 : 480)) : 0, flat = beat ? 1 - 0.3 * Math.exp(-(T - a) * 16) - 0.2 * seg(T, z - 0.05, z, E.in) : 1 - 0.12 * seg(T, start - 0.2, start);
    const go = seg(T, start, start + 0.4, E.io) * (1 - close), r = lerp(R, 56, go), x = lerp(CX, CX + lerp(spot(b), spot(b + 1), u), go), y = lerp(CY, land - hop, go) + (1 - flat) * r * 0.6 * go;
    if (go > 0.3 && close === 0) { c.globalAlpha = 0.22 * go * (1 - hop / 700); c.fillStyle = "#0B1B1B"; c.beginPath(); c.ellipse(x, land + r - 2, r * 0.9, 10, 0, 0, TAU); c.fill(); c.globalAlpha = 1; }
    return disc(c, x, y, r, close > 0 ? lerp(flat, 1, close) : flat);
  },
};
export default film;
// one effect on a sample picture, for the effects panel. It borrows the film's settings for one drawing and puts everything back.
// The change itself takes a third of a second in a real video, too quick to compare, so here it plays slowly with a pause on each side.
const LAP = 2.4, SHOW = 4, QUICK = /^(punch|right|left|up|down|corner|bands|hole|spin|pop)$/ /* these do most of their moving at the very start, so that part is stretched most */, SLOW = (s, how) => (s < 0.9 ? 0.4 + s / 3 : s < 2.7 ? 0.7 + ((s - 0.9) / 1.8) ** (QUICK.test(how) ? 2.6 : 1) * 0.37 : 1.07 + (s - 2.7) * 0.08), BEATS = [[0.7, 0.8], [1.2, 0.5], [1.7, 0.5]];
export const preview = (c, kind, value, time, ims, frozen) => {
  const mine = vals.beats, was = { ...song }, held = memo, lap = Math.floor(time / SHOW), how = kind === "look" ? "cut" : value === "auto" ? HOW[lap % HOW.length] : value;
  try {
    vals.beats = { ...mine, title: "", noball: true, calm: false, once: false, match: false, each: false, pics: ims.map((im, i) => ({ ...PLAIN, im, ...(i === 1 ? { in: how, look: kind === "look" ? value : "none", hold: 8 } : {}) })) };
    Object.assign(song, { id: -1, own: true, beats: BEATS, words: [], dur: LAP, from: 0, to: LAP, start: 0, at: 0, len: LAP }); memo = { key: "" };
    // a look is about the picture while it shows, so it skips the one before
    film.draw(c, frozen ? (kind === "look" ? 1.23 : 0.84) : kind === "look" ? 0.7 + ((time / 2) % (LAP - 0.7)) : SLOW(time % SHOW, how));
  } finally { vals.beats = mine; Object.assign(song, was); memo = held; }
};
