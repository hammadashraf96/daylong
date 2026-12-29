// Makes the video frame by frame instead of filming the screen: every picture is drawn, compressed and put in the file,
// however long that takes, so a slow phone gives the same video as a fast computer. The file itself is written by mp4.js.
import { mp4 } from "./mp4.js?v=84842c89"; import { Player } from "./player.js?v=84842c89"; import { play as playCues } from "./films/sound.js?v=84842c89"; import { song, clip } from "./films/kit.js?v=84842c89";
const RATE = 48000, LONGEST = 300; // longer than five minutes, the sound alone would fill a phone's memory
// lets the page breathe without waiting: timers slow down to one a second in a hidden tab, messages do not
const breathe = () => new Promise((ok) => { const c = new MessageChannel(); c.port1.onmessage = () => { c.port1.close(); ok(); }; c.port2.postMessage(0); });

// what this browser can write, best first. Only the pair every phone and video editor opens, unless `any` asks for more.
export async function ready({ w, h, fps, seconds = 0, any = false }) {
  if (typeof VideoEncoder === "undefined" || typeof AudioEncoder === "undefined" || typeof OfflineAudioContext === "undefined" || seconds > LONGEST) return null;
  const v = { width: w, height: h, framerate: fps, bitrate: Math.round((seconds > 90 ? 9e6 : 14e6) * (fps > 30 ? 1.4 : 1)), latencyMode: "quality" }, a = { sampleRate: RATE, numberOfChannels: 2 };
  const first = async (Kind, list) => { for (const c of list) try { if ((await Kind.isConfigSupported(c)).supported) return c; } catch { /* this one is not known here */ } return null; };
  const video = await first(VideoEncoder, ["avc1.64002A", "avc1.640028", "avc1.4D402A", "avc1.4D4028", "avc1.42E02A", "avc1.42E028"].filter((c) => fps < 31 || c.endsWith("2A")).map((codec) => ({ ...v, codec, avc: { format: "avc" } })));
  const sound = await first(AudioEncoder, [{ ...a, codec: "mp4a.40.2", bitrate: 192000, aac: { format: "aac" } }, ...(any ? [{ ...a, codec: "opus", bitrate: 160000 }] : [])]);
  return video && sound ? { video, sound } : null;
}

// all the sound of the video, mixed ahead of time: each film's own noises, and the customer's music under them
async function mix(player, music, fx) {
  const long = player.length, ac = new OfflineAudioContext(2, Math.ceil(long * RATE), RATE), at = player.edges;
  if (fx) player.list.forEach((f, i) => { const g = ac.createGain(); g.gain.value = 0.8; g.gain.setTargetAtTime(0, at[i + 1], 0.02); g.connect(ac.destination); playCues(ac, g, f.cues, at[i]); });
  if (music) { const s = ac.createBufferSource(), g = ac.createGain(); g.gain.value = 0.7; if (song.to) { g.gain.setValueAtTime(0.7, Math.max(0, long - 0.6)); g.gain.linearRampToValueAtTime(0, long); } s.buffer = music; s.loop = true; s.loopStart = song.from; s.loopEnd = song.from + clip(); s.connect(g).connect(ac.destination); s.start(0, song.from); }
  return ac.startRendering();
}

// Compresses a whole sound. Returns its pieces and the header the file needs.
async function squeeze(config, sound, alive) {
  const samples = []; let description, bad = null, end = 0; const enc = new AudioEncoder({ error: (e) => (bad = e), output: (c, m) => { description ||= m?.decoderConfig?.description; const data = new Uint8Array(c.byteLength); c.copyTo(data); samples.push({ data, at: c.timestamp }); } }); enc.configure(config);
  const L = sound.getChannelData(0), R = sound.numberOfChannels > 1 ? sound.getChannelData(1) : L, STEP = RATE / 2;
  for (let i = 0; i < L.length && !bad && alive(); i += STEP) { const n = Math.min(STEP, L.length - i), data = new Float32Array(n * 2); data.set(L.subarray(i, i + n)); data.set(R.subarray(i, i + n), n); const a = new AudioData({ format: "f32-planar", sampleRate: RATE, numberOfFrames: n, numberOfChannels: 2, timestamp: Math.round((i / RATE) * 1e6), data }); enc.encode(a); a.close(); end = i + n; while (enc.encodeQueueSize > 8 && !bad) await breathe(); }
  if (!bad) await enc.flush(); if (enc.state !== "closed") enc.close(); if (bad) throw bad;
  const each = config.codec === "opus" ? 960 : 1024; samples.forEach((s) => { s.dur = each; }); return { samples, description, end };
}
// Compressing puts a sliver of silence in front of the sound, a different length in every browser. A click goes in at a known place, and where it comes out says how long the sliver is.
// A browser that cuts it off by itself when it plays the sound back gives no answer; then it is the length that browser's encoder is known for. Opus writes the length in its header.
async function sliver(config) {
  const known = /^Apple/.test(navigator.vendor) ? 2112 : 1024; if (typeof AudioDecoder === "undefined") return known;
  try {
    const AT = 4800, buf = new OfflineAudioContext(2, RATE / 2, RATE).createBuffer(2, RATE / 2, RATE); for (const k of [0, 1]) { const d = buf.getChannelData(k); for (let i = 0; i < 24; i++) d[AT + i] = 0.9 * Math.cos((i / 24) * Math.PI * 4) * (1 - i / 24); }
    const { samples, description } = await squeeze(config, buf, () => true); if (config.codec === "opus") { const b = new Uint8Array(description.buffer || description, description.byteOffset || 0, description.byteLength); return b[10] | (b[11] << 8); } let n = 0, best = 0, where = 0; const dec = new AudioDecoder({ error() {}, output: (a) => { const d = new Float32Array(a.numberOfFrames); a.copyTo(d, { planeIndex: 0, format: "f32-planar" }); d.forEach((v, i) => { if (Math.abs(v) > best) { best = Math.abs(v); where = n + i; } }); n += d.length; a.close(); } });
    dec.configure({ codec: config.codec, sampleRate: RATE, numberOfChannels: 2, description }); samples.forEach((s, i) => dec.decode(new EncodedAudioChunk({ type: "key", timestamp: Math.round(((i * s.dur) / RATE) * 1e6), data: s.data }))); await dec.flush(); dec.close(); const d = where - AT; return best > 0.1 && d > 0 && d < 5000 ? d : known;
  } catch { return known; }
}

// list: the films in order. tell(done 0 to 1) is called as it goes; alive() turning false stops it, and then the answer is null.
export async function film({ list, w, h, fps = 30, music = null, fx = true, any = false, tell = () => {}, alive = () => true }) {
  const c = document.createElement("canvas"); c.width = w; c.height = h; const p = new Player(c, list), seconds = p.length, how = await ready({ w, h, fps, seconds, any }); if (!how) throw new Error("not supported");
  const [front, sound] = await Promise.all([sliver(how.sound), mix(p, music, fx)]); if (!alive()) return null; const heard = await squeeze(how.sound, sound, alive); if (!alive()) return null;
  const frames = Math.max(1, Math.round(seconds * fps)), samples = []; let about = null, bad = null;
  const enc = new VideoEncoder({ error: (e) => (bad = e), output: (k, m) => { about ||= m?.decoderConfig; const data = new Uint8Array(k.byteLength); k.copyTo(data); samples.push({ data, key: k.type === "key", dur: 1, shown: Math.round((k.timestamp * fps) / 1e6) }); } }); enc.configure(how.video);
  for (let i = 0; i < frames && alive() && !bad; i++) {
    p.t = Math.min(seconds - 1e-4, i / fps); p.draw(); const f = new VideoFrame(c, { timestamp: Math.round((i * 1e6) / fps), duration: Math.round(1e6 / fps) }); enc.encode(f, { keyFrame: i % (fps * 2) === 0 }); f.close(); tell(i / frames);
    do await breathe(); while (enc.encodeQueueSize > 3 && alive() && !bad);
  }
  if (alive() && !bad) await enc.flush(); if (enc.state !== "closed") enc.close(); if (bad) throw bad; if (!alive()) return null;
  samples.forEach((s, i) => { s.late = s.shown - i; }); tell(1);
  return new Blob(mp4({ codec: how.video.codec, w, h, scale: fps, description: about?.description, colorSpace: about?.colorSpace, samples }, { codec: how.sound.codec, rate: RATE, channels: 2, bitrate: how.sound.bitrate, description: heard.description, skip: front, samples: heard.samples }), { type: "video/mp4" });
}
