// Finds the beats in a song. Runs in the browser, so the song is never uploaded.
// 1. how much each moment is louder than the one before, per pitch band  2. the spacing that repeats best  3. the chain of beats that fits both
const N = 512, HOP = 128, BANDS = 24, lerpAt = (a, i) => { const k = Math.floor(i); return (a[k] || 0) + ((a[k + 1] || 0) - (a[k] || 0)) * (i - k); };
const COS = Float32Array.from({ length: N / 2 }, (_, k) => Math.cos((-2 * Math.PI * k) / N)), SIN = Float32Array.from({ length: N / 2 }, (_, k) => Math.sin((-2 * Math.PI * k) / N));
const fft = (re, im) => {
  for (let i = 1, j = 0; i < N; i++) { let b = N >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; } }
  for (let len = 2; len <= N; len <<= 1) { const st = N / len; for (let k = 0; k < len / 2; k++) { const c = COS[k * st], s = SIN[k * st]; for (let i = k; i < N; i += len) { const j = i + len / 2, x = re[j] * c - im[j] * s, y = re[j] * s + im[j] * c; re[j] = re[i] - x; im[j] = im[i] - y; re[i] += x; im[i] += y; } } }
};
// jumps in loudness, about 94 a second: `all` for finding beats, `low` for how hard the drum hits
const jumps = (buf) => {
  const step = Math.max(1, Math.round(buf.sampleRate / 12000)), sr = buf.sampleRate / step, ch = Array.from({ length: buf.numberOfChannels }, (_, i) => buf.getChannelData(i)), n = Math.floor(Math.min(buf.length, buf.sampleRate * 600) / step), x = new Float32Array(n);
  for (let i = 0; i < n; i++) { let s = 0; for (const d of ch) for (let k = 0; k < step; k++) s += d[i * step + k]; x[i] = s / (ch.length * step); }
  const F = Math.max(0, Math.floor((n - N) / HOP)), all = new Float32Array(F), low = new Float32Array(F), win = Float32Array.from({ length: N }, (_, i) => 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / N)), edge = Array.from({ length: BANDS + 1 }, (_, i) => Math.round(1 + i + (N / 2 - 2 - BANDS) * (i / BANDS) ** 2.2)), re = new Float32Array(N), im = new Float32Array(N); let old = new Float32Array(BANDS), now = new Float32Array(BANDS);
  for (let f = 0; f < F; f++) { for (let i = 0; i < N; i++) { re[i] = x[f * HOP + i] * win[i]; im[i] = 0; } fft(re, im); for (let b = 0; b < BANDS; b++) { let e = 0; for (let k = edge[b]; k < edge[b + 1]; k++) e += Math.hypot(re[k], im[k]); now[b] = Math.log1p(4 * e); if (f) { const d = Math.max(0, now[b] - old[b]); all[f] += d; if (b < 6) low[f] += d; } } [old, now] = [now, old]; }
  // against the average of the second around it, so quiet parts count too
  const fps = sr / HOP, half = Math.round(fps / 2), out = new Float32Array(F); let sum = 0, a = 0, z = 0, sq = 0; for (let f = 0; f < F; f++) { while (z < F && z <= f + half) sum += all[z++]; while (a < f - half) sum -= all[a++]; out[f] = Math.max(0, all[f] - sum / (z - a)); sq += out[f] ** 2; }
  const sd = Math.sqrt(sq / (F || 1)); if (sd > 0) for (let f = 0; f < F; f++) out[f] = Math.min(6, out[f] / sd); return { on: out, low, fps, sd };
};
// the loudest moment of each slice, 0 to 1, for drawing the sound
export const peaks = (buf, rate) => { const n = Math.ceil(buf.duration * rate), d = buf.getChannelData(0), s = d.length / n; let top = 0.01; const w = Float32Array.from({ length: n }, (_, i) => { let m = 0; for (let k = Math.floor(i * s); k < (i + 1) * s; k += 4) m = Math.max(m, Math.abs(d[k] || 0)); top = Math.max(top, m); return m; }); return w.map((v) => v / top); };
const memo = new WeakMap();
// `taps`: seconds at which a person tapped along, for songs it gets wrong. Returns { beats: [[second, how hard 0 to 1], ...], bpm, sure }
export const findBeats = (buf, taps = []) => {
  if (!memo.has(buf)) memo.set(buf, jumps(buf)); const { on, low, fps, sd } = memo.get(buf), F = on.length, dur = buf.duration; let P = 0, sure = false, phase = 0;
  if (taps.length > 3) { const n = taps.length, gaps = taps.slice(1).map((t, i) => t - taps[i]).sort((a, b) => a - b), g = gaps[gaps.length >> 1], k = taps.map((t) => Math.round((t - taps[0]) / g)), mk = k.reduce((a, b) => a + b) / n, mt = taps.reduce((a, b) => a + b) / n, slope = k.reduce((s, v, i) => s + (v - mk) * (taps[i] - mt), 0) / k.reduce((s, v) => s + (v - mk) ** 2, 0); P = slope; phase = mt - mk * slope; sure = true; }
  else if (sd > 0.02) { const r = (lag) => { let s = 0; for (let i = 0; i + lag < F; i++) s += on[i] * on[i + lag]; return s / Math.max(1, F - lag); }, top = Math.ceil(fps * 4.2), R = Float32Array.from({ length: Math.min(top, F) }, (_, i) => r(i)); let best = 0, mean = 0; for (const v of R) mean += v / R.length;
    for (let l = fps * 0.3; l < fps * 1.05; l += 0.1) { const v = (lerpAt(R, l) + 0.6 * lerpAt(R, l * 2) + 0.4 * lerpAt(R, l * 4) - 2 * mean) * Math.exp(-0.5 * (Math.log2(l / fps / 0.5) / 0.9) ** 2); if (v > best) { best = v; P = l / fps; } } sure = best > 0.35 * R[0]; }
  if (!(P >= 0.2 && P <= 3)) { P = 0.5; sure = false; }
  let at = [];
  if (sd > 0.02 && F > P * fps * 4) { const L = P * fps, C = new Float32Array(F), from = new Int32Array(F).fill(-1), a = Math.round(L * 0.5), z = Math.round(L * 2); for (let i = 0; i < F; i++) { let m = 0, w = -1; for (let j = Math.max(0, i - z); j <= i - a; j++) { const v = C[j] - 60 * Math.log((i - j) / L) ** 2; if (v > m) { m = v; w = j; } } C[i] = on[i] + m; from[i] = w; }
    let e = F - 1; for (let i = Math.max(0, Math.floor(F - L)); i < F; i++) if (C[i] > C[e]) e = i; for (; e >= 0; e = from[e]) at.push((e * HOP + N * 0.62) / (HOP * fps)); at.reverse();
    // tapped between the beats it chose: it was on the off beat
    if (taps.length > 3) { const off = taps.map((t) => { const b = at.reduce((p, q) => (Math.abs(q - t) < Math.abs(p - t) ? q : p), 1e9); return Math.abs(b - t); }).sort((p, q) => p - q)[taps.length >> 1]; if (off > P * 0.3) at = at.map((t) => t + P / 2); }
  } else for (let t = ((phase % P) + P) % P; t < dur; t += P) at.push(t);
  const hit = at.map((t) => { const i = Math.round(t * fps - 2); let m = 0; for (let k = i - 4; k <= i + 4; k++) m = Math.max(m, (low[k] || 0) + (on[k] || 0) * 0.3); return m; }), rank = [...hit].sort((a, b) => a - b), top = rank[Math.floor(rank.length * 0.95)] || 1;
  return { beats: at.filter((t) => t < dur).map((t, i) => [+t.toFixed(3), +Math.min(1, hit[i] / top).toFixed(2)]), bpm: Math.round(60 / P), sure };
};
// Words with their times: WhisperX .json, or a .srt / .vtt subtitle file. Returns [[start, end, word], ...]
export const readWords = (text) => {
  const out = [], spread = (a, z, s) => { const w = s.replace(/<[^>]*>/g, "").split(/\s+/).filter(Boolean), d = (z - a) / (w.length || 1); w.forEach((x, i) => out.push([a + i * d, a + (i + 1) * d, x])); };
  if (/^\s*[{[]/.test(text)) { const j = JSON.parse(text), seg = Array.isArray(j) ? j : j.segments || []; for (const s of seg) if (s.words?.length) { let last = +s.start || 0; for (const w of s.words) { const a = Number.isFinite(w.start) ? w.start : last, z = Number.isFinite(w.end) ? w.end : a + 0.2; /* WhisperX gives no time to words such as "2014" */ out.push([a, z, String(w.word ?? w.text ?? "").trim()]); last = z; } } else if (s.text) spread(+s.start, +s.end, String(s.text)); }
  else { const sec = (s) => s.replace(",", ".").split(":").reduce((a, b) => a * 60 + +b, 0); for (const part of text.replace(/\r/g, "").split(/\n\s*\n/)) { const m = part.match(/([\d:.,]+)\s*-->\s*([\d:.,]+)[^\n]*\n([\s\S]+)/); if (m) spread(sec(m[1]), sec(m[2]), m[3]); } }
  if (!out.length) throw new Error("no words with times"); return out;
};
