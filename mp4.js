// Writes an MP4 file from pictures and sound that are already compressed. No library: a file is boxes inside boxes,
// each one a length, a four-letter name, and what it holds. The index goes first, so a video starts before it has fully loaded.
const text = (s) => [...s].map((c) => c.charCodeAt(0)), u8 = (...n) => n, u16 = (...n) => n.flatMap((v) => [(v >> 8) & 255, v & 255]), u32 = (...n) => n.flatMap((v) => [(v >>> 24) & 255, (v >>> 16) & 255, (v >>> 8) & 255, v & 255]);
const join = (parts) => { const list = parts.map((p) => (p instanceof Uint8Array ? p : Uint8Array.from(p))), out = new Uint8Array(list.reduce((n, p) => n + p.length, 0)); let at = 0; for (const p of list) { out.set(p, at); at += p.length; } return out; };
const box = (name, ...parts) => { const b = join(parts); return join([u32(b.length + 8), text(name), b]); };
const full = (name, version, flags, ...parts) => box(name, u32(((version << 24) | flags) >>> 0), ...parts);
// long tables of 32-bit numbers, without making a small array for each one
const table = (rows, wide = 1) => { const b = new Uint8Array(4 + rows.length * 4), d = new DataView(b.buffer); d.setUint32(0, rows.length / wide); rows.forEach((v, i) => d.setInt32(4 + i * 4, v | 0)); return b; };
const bytes = (d) => (!d ? new Uint8Array() : d instanceof ArrayBuffer ? new Uint8Array(d) : new Uint8Array(d.buffer, d.byteOffset, d.byteLength));
const FLAT = [0x10000, 0, 0, 0, 0x10000, 0, 0, 0, 0x40000000]; // no turning, no scaling

// runs of equal values: [how many, value, how many, value, ...]
const runs = (list) => { const out = []; for (const v of list) out.at(-1) === v ? out[out.length - 2]++ : out.push(1, v); return out; };
// a length inside the AAC header, seven bits at a time
const desc = (tag, ...parts) => { const b = join(parts), n = b.length; return join([u8(tag, 0x80 | (n >> 21) & 127, 0x80 | (n >> 14) & 127, 0x80 | (n >> 7) & 127, n & 127), b]); };

// what the colours mean, as the encoder reports them; without it some players show the video a little too red or too green
const PRIMARIES = { bt709: 1, bt470bg: 5, smpte170m: 6, bt2020: 9, smpte432: 12 }, CURVES = { bt709: 1, smpte170m: 6, linear: 8, "iec61966-2-1": 13 }, MATRICES = { rgb: 0, bt709: 1, bt470bg: 5, smpte170m: 6, "bt2020-ncl": 9 };
const colours = (c) => (c?.matrix ? [box("colr", text("nclx"), u16(PRIMARIES[c.primaries] ?? 1, CURVES[c.transfer] ?? 1, MATRICES[c.matrix] ?? 1), u8(c.fullRange ? 128 : 0))] : []);

function videoEntry({ codec, w, h, description, colorSpace }) {
  const head = [u32(0), u16(0, 1), u32(0, 0, 0, 0), u16(w, h), u32(0x480000, 0x480000, 0), u16(1), new Uint8Array(32), u16(24, 0xffff)];
  if (codec.startsWith("avc")) return box("avc1", ...head, box("avcC", bytes(description)), ...colours(colorSpace));
  const [, profile = 0, level = 41, depth = 8] = codec.split(".").map(Number); return box("vp09", ...head, full("vpcC", 1, 0, u8(profile, level, (depth << 4) | 2, 1, 1, 1), u16(0)), ...colours(colorSpace));
}
function soundEntry({ codec, rate, channels, description, bitrate = 192000 }) {
  const head = [u32(0), u16(0, 1), u32(0, 0), u16(channels, 16, 0, 0), u32(rate * 65536)], d = bytes(description);
  if (codec.startsWith("mp4a")) return box("mp4a", ...head, full("esds", 0, 0, desc(3, u16(2), u8(0), desc(4, u8(0x40, 0x15, 0, 0, 0), u32(bitrate, bitrate), desc(5, d.length ? d : aac(rate, channels))), desc(6, u8(2)))));
  // Opus keeps its header the other way round, low byte first
  const v = d.length >= 19 ? new DataView(d.buffer, d.byteOffset) : null; return box("Opus", ...head, box("dOps", u8(0, channels), u16(v ? v.getUint16(10, true) : 312), u32(rate), u16(0), u8(0)));
}
// the two bytes that describe plain AAC, for browsers that leave them out
const aac = (rate, channels) => { const i = [96000, 88200, 64000, 48000, 44100, 32000, 24000, 22050, 16000].indexOf(rate); return u8((2 << 3) | (i >> 1), ((i & 1) << 7) | (channels << 3)); };

// track: { scale, entry, samples: [{ data, dur, late?, key? }], w?, h?, skip? }, times in units of 1/scale second.
// late is how long after its place in the file a picture is shown; skip is sound the encoder put in front that nobody should hear.
function trackBox(t, id, places) {
  const len = t.samples.reduce((n, s) => n + s.dur, 0), film = Math.round(((len - (t.skip || 0)) / t.scale) * 1000), sound = !t.w, late = t.samples.some((s) => s.late), keys = t.samples.flatMap((s, i) => (s.key ? [i + 1] : []));
  // how many samples sit in each stretch of the file, written only when the number changes
  const stretch = []; places.forEach((p, i) => { if (stretch.at(-2) !== p.count) stretch.push(i + 1, p.count, 1); });
  return box("trak", full("tkhd", 0, 3, u32(0, 0, id, 0, film, 0, 0), u16(0, 0, sound ? 0x100 : 0, 0), u32(...FLAT), u32((t.w || 0) * 65536, (t.h || 0) * 65536)),
    box("edts", full("elst", 0, 0, u32(1, film, t.skip || 0), u16(1, 0))),
    box("mdia", full("mdhd", 0, 0, u32(0, 0, t.scale, len), u16(0x55c4, 0)), full("hdlr", 0, 0, u32(0), text(sound ? "soun" : "vide"), u32(0, 0, 0), text("Daylong\0")),
      box("minf", sound ? full("smhd", 0, 0, u16(0, 0)) : full("vmhd", 0, 1, u16(0, 0, 0, 0)), box("dinf", full("dref", 0, 0, u32(1), full("url ", 0, 1))),
        box("stbl", full("stsd", 0, 0, u32(1), t.entry), full("stts", 0, 0, table(runs(t.samples.map((s) => s.dur)), 2)), ...(late ? [full("ctts", 1, 0, table(runs(t.samples.map((s) => s.late || 0)), 2))] : []),
          ...(keys.length && keys.length < t.samples.length ? [full("stss", 0, 0, table(keys))] : []), full("stsc", 0, 0, table(stretch, 3)), full("stsz", 0, 0, u32(0), table(t.samples.map((s) => s.data.byteLength))), full("stco", 0, 0, table(places.map((p) => p.at)))))));
}

// Gives the parts of the file in order, ready for new Blob(parts). Pictures and sound take turns, half a second each.
export function mp4(video, sound) {
  const tracks = [{ ...video, scale: video.scale, entry: videoEntry(video) }, ...(sound ? [{ ...sound, scale: sound.rate, entry: soundEntry(sound) }] : [])], places = tracks.map(() => []), body = [];
  const next = tracks.map(() => ({ i: 0, t: 0 })); for (let edge = 0.5; next.some((n, k) => n.i < tracks[k].samples.length); edge += 0.5) tracks.forEach((t, k) => { const n = next[k], from = n.i; while (n.i < t.samples.length && n.t / t.scale < edge) { n.t += t.samples[n.i].dur; body.push(t.samples[n.i].data); n.i++; } if (n.i > from) places[k].push({ count: n.i - from, size: t.samples.slice(from, n.i).reduce((s, x) => s + x.data.byteLength, 0), turn: body.length }); });
  const start = box("ftyp", text("isom"), u32(512), text("isomiso2avc1mp41")), long = Math.max(...tracks.map((t) => (t.samples.reduce((n, s) => n + s.dur, 0) - (t.skip || 0)) / t.scale)), index = () => box("moov", full("mvhd", 0, 0, u32(0, 0, 1000, Math.round(long * 1000), 0x10000), u16(0x100, 0), u32(0, 0), u32(...FLAT), new Uint8Array(24), u32(tracks.length + 1)), ...tracks.map((t, k) => trackBox(t, k + 1, places[k])));
  // the index holds addresses that depend on its own size, which does not change: measure it once, then write it for real
  const size = (places.flat().forEach((p) => (p.at = 0)), index().length); let at = start.length + size + 8; for (const p of places.flat().sort((a, b) => a.turn - b.turn)) { p.at = at; at += p.size; }
  return [start, index(), join([u32(at - start.length - size), text("mdat")]), ...body];
}
