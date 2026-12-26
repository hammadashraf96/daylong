// Every sound is made here from oscillators and noise. A cue is [time, instrument, pitch in Hz, level, length].
let noiseBuf;
const noise = (ac) => { if (noiseBuf?.sampleRate !== ac.sampleRate) { noiseBuf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const d = noiseBuf.getChannelData(0); let s = 22222; for (let i = 0; i < d.length; i++) { s = (s * 16807) % 2147483647; d[i] = (s / 2147483647) * 2 - 1; } } const n = ac.createBufferSource(); n.buffer = noiseBuf; n.loop = true; return n; };
const env = (ac, out, t, a, peak, d) => { const g = ac.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d); g.connect(out); return g; };
const swell = (ac, out, t, len, peak, a = 0.3) => { const g = ac.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(peak, t + len * a); g.gain.linearRampToValueAtTime(0, t + len); g.connect(out); return g; };
const osc = (ac, type, f, t, end, to, slide) => { const o = ac.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(slide[0], t + slide[1]); o.connect(to); o.start(t); o.stop(end); return o; };
const hiss = (ac, type, f, q, t, end, to, slide) => { const n = noise(ac), b = ac.createBiquadFilter(); b.type = type; b.frequency.setValueAtTime(f, t); b.Q.value = q; if (slide) slide.forEach(([v, at]) => b.frequency.exponentialRampToValueAtTime(v, t + at)); n.connect(b); b.connect(to); n.start(t); n.stop(end); return n; };
const I = {
  pluck: (a, o, t, f, v) => [osc(a, "triangle", f, t, t + 0.9, env(a, o, t, 0.004, v * 0.5, 0.7)), osc(a, "sine", f * 2, t, t + 0.5, env(a, o, t, 0.003, v * 0.16, 0.3))],
  wood: (a, o, t, f, v) => [osc(a, "sine", f, t, t + 0.4, env(a, o, t, 0.002, v * 0.7, 0.26)), osc(a, "sine", f * 3.93, t, t + 0.12, env(a, o, t, 0.001, v * 0.25, 0.07))],
  bell: (a, o, t, f, v) => [1, 2.01, 2.76, 5.4].map((m, i) => osc(a, "sine", f * 2 * m, t, t + 2, env(a, o, t, 0.002, (v * 0.3) / (i + 1), 1.6 / (i * 0.6 + 1)))),
  clang: (a, o, t, f, v) => [1, 1.51, 2.32, 3.17].map((m, i) => osc(a, "triangle", f * m, t, t + 0.7, env(a, o, t, 0.002, (v * 0.35) / (i + 1), 0.5 / (i + 1)))),
  thud: (a, o, t, f, v) => [osc(a, "sine", f * 1.8, t, t + 0.4, env(a, o, t, 0.002, v, 0.24), [f * 0.55, 0.16])],
  boing: (a, o, t, f, v) => [osc(a, "triangle", f, t, t + 0.9, env(a, o, t, 0.01, v * 0.6, 0.7), [f * 3.4, 0.5])],
  slide: (a, o, t, f, v, d) => [osc(a, "triangle", f, t, t + d, swell(a, o, t, d, v * 0.35), [f * 0.4, d])],
  yawn: (a, o, t, f, v, d) => { const lp = a.createBiquadFilter(); lp.type = "bandpass"; lp.Q.value = 2; lp.frequency.setValueAtTime(350, t); lp.frequency.linearRampToValueAtTime(950, t + d * 0.5); lp.frequency.linearRampToValueAtTime(300, t + d); lp.connect(swell(a, o, t, d, v * 0.7)); return [osc(a, "sawtooth", f * 1.3, t, t + d, lp, [f * 0.7, d])]; },
  drop: (a, o, t, f, v) => [osc(a, "sine", f * 0.5, t, t + 0.2, env(a, o, t, 0.004, v * 0.6, 0.13), [f * 1.8, 0.09])],
  tick: (a, o, t, f, v) => [osc(a, "square", f, t, t + 0.05, env(a, o, t, 0.001, v * 0.25, 0.03))],
  hum: (a, o, t, f, v, d) => { const lp = a.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = f * 5; lp.connect(swell(a, o, t, d, v * 0.3)); return [osc(a, "sawtooth", f, t, t + d, lp, [f * 1.4, d]), osc(a, "sawtooth", f * 1.01, t, t + d, lp, [f * 1.4, d])]; },
  pad: (a, o, t, f, v, d) => { const g = swell(a, o, t, d, v * 0.16, 0.25); return [1, 1.004, 2].map((m) => osc(a, "sine", f * m, t, t + d, g)); },
  whoosh: (a, o, t, f, v) => [hiss(a, "bandpass", f, 1.2, t, t + 0.5, swell(a, o, t, 0.5, v * 0.7, 0.5), [[f * 5, 0.25], [f * 1.5, 0.5]])],
  hiss: (a, o, t, f, v) => [hiss(a, "highpass", f, 0.5, t, t + 0.35, env(a, o, t, 0.02, v * 0.35, 0.28))],
  page: (a, o, t, f, v) => [hiss(a, "bandpass", f, 0.8, t, t + 0.3, swell(a, o, t, 0.28, v * 0.8, 0.6))],
  sizzle: (a, o, t, f, v, d) => [hiss(a, "highpass", f, 0.5, t, t + d, swell(a, o, t, d, v * 0.22, 0.15))],
  rain: (a, o, t, f, v, d) => [hiss(a, "lowpass", f, 0.3, t, t + d, swell(a, o, t, d, v * 0.18, 0.12))],
};
// play cues that fall in [from, 8) of a film that began (or would have begun) at ac time t0. Returns the running sources.
export const play = (ac, out, cues, t0, from = 0) => cues.flatMap(([at, ins, f, v, d = 1]) => (at < from ? [] : I[ins](ac, out, t0 + at, f, v, d)));
