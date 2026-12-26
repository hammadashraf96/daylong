import { TALL, CX, CY, vals, R, YELLOW, E, TAU, clamp, lerp, seg, ring, rnd, fill, rr, circle, inkOn, fitText, para, disc } from "./kit.js?v=550afd4e";
const X0 = 210, X1 = 1710, Y0 = 250, Y1 = 830, CUT = 1290, PAPER = "#FBFAF6", INK = "#1D2A26";
// vertical: the slot is at the top, the paper comes down, and the stub is the bottom third
const high = (c, t, v) => {
  const L = 400, B = 1520, T = -270, E1 = 1190, C = 720, raw = clamp((t - 0.7) / 1.15), st = raw * 8, pr = raw >= 1 ? 1 : (Math.floor(st) + E.io(st % 1)) / 8, fallp = seg(t, 6.15, 6.8, E.in), stamp = ring(t, 2.25, 5, 10), tear = seg(t, 5.3, 5.65, E.out), drift = seg(t, 5.55, 6.4, E.in2);
  const half = (y0, y1) => { c.beginPath(); c.rect(0, y0, 1920, y1 - y0); c.clip(); }, paper = () => { rr(c, L, T, B - L, E1 - T, 26, PAPER); circle(c, L, C, 34, v.bg); circle(c, B, C, 34, v.bg); for (let x = L + 60; x < B - 50; x += 30) rr(c, x, C - 3, 15, 6, 3, "#C9C6BB"); };
  if (raw > 0 && fallp < 1) {
    c.save(); if (raw < 1) half(T, 3000); c.translate(0, (E1 - T) * (pr - 1) + fallp * 2300 + stamp * 8);
    c.save(); c.translate(CX, C); c.rotate(-0.012 * tear); c.translate(-CX, -C); half(-900, C); paper(); para(c, v.name.toUpperCase(), L + 80, 60, B - L - 160, 520, 300, INK, { font: "big" }); fitText(c, v.time, L + 82, 440, B - L - 164, 84, INK, "left"); fitText(c, v.place, L + 82, 560, B - L - 164, 60, "#4B5A54", "left"); c.restore();
    c.save(); c.translate(CX + tear * 14 + drift * 120, C + tear * 50 + drift * 1500); c.rotate(tear * 0.05 + drift * 0.5); c.translate(-CX, -C); half(C, 3000); paper(); for (let i = 0; i < 30; i++) rr(c, L + 80 + i * 15, 850, 4 + rnd(i) * 7, 210, 1, INK); c.restore(); c.restore();
  }
  const slot = seg(t, 0.4, 0.7, E.out) * (1 - seg(t, 1.95, 2.25, E.in)); rr(c, CX - 630 * slot, T - 12, 1260 * slot, 24, 12, INK);
  const go = seg(t, 0.35, 0.95, E.out), hit = seg(t, 1.95, 2.25, E.in), home = seg(t, 6.35, 7.4, E.io), r = lerp(lerp(lerp(R, 104, go), 190, hit), R, home), txt = seg(t, 2.2, 2.3) * (1 - seg(t, 6.3, 6.55));
  const d = disc(c, lerp(lerp(CX, 1270, go), CX, home), lerp(lerp(lerp(CY, -440, go), 955, hit) + stamp * 8 + tear * 50 * (1 - home), CY, home), r); if (txt > 0) { c.save(); c.globalAlpha = txt; const k = inkOn(YELLOW); fitText(c, v.day, d.x, d.y + (v.month ? 44 : 4), r * 1.4, v.month ? 205 : 240, k, "center", "big"); fitText(c, v.month, d.x, d.y - 100, r * 1.1, 56, k); c.restore(); } return d;
};
export default {
  id: "ticket", title: "Event ticket", poster: 4.0,
  note: "A ticket prints across the screen, the disc stamps the date, and the stub tears off.",
  fields: [{ key: "name", type: "text", label: "Event", max: 40, value: "Your event name" }, { key: "day", type: "text", label: "Day", max: 2, value: "24" }, { key: "month", type: "text", label: "Month", max: 9, value: "May" }, { key: "time", type: "text", label: "Time", max: 24, value: "Doors 7:30 pm" }, { key: "place", type: "text", label: "Place", max: 48, value: "Venue, street, city" }, { key: "bg", type: "color", label: "Background", value: "#E2694A" }],
  get bg() { return vals.ticket.bg; }, get ink() { return inkOn(vals.ticket.bg); },
  cues: [[0.35, "whoosh", 700, 0.3], ...Array.from({ length: 11 }, (_, i) => [0.7 + i * 0.1, "tick", i % 2 ? 380 : 460, 0.4]), [2.25, "thud", 85, 0.9], [2.27, "wood", 262, 0.5], [2.9, "pluck", 392, 0.3], [5.35, "hiss", 1600, 0.6], [5.45, "hiss", 2200, 0.45], [6.3, "whoosh", 300, 0.35], [7.3, "pluck", 330, 0.4]],
  draw(c, t) {
    const v = vals.ticket; fill(c, v.bg); if (TALL) return high(c, t, v);
    // printed in small pulls, like a real machine
    const raw = clamp((t - 0.7) / 1.15), st = raw * 8, pr = raw >= 1 ? 1 : (Math.floor(st) + E.io(st % 1)) / 8, fallp = seg(t, 6.15, 6.8, E.in), stamp = ring(t, 2.25, 5, 10);
    const tear = seg(t, 5.3, 5.65, E.out), drift = seg(t, 5.55, 6.4, E.in2), edge = (ctx, l, r) => { ctx.beginPath(); ctx.rect(l, -200, r - l, 1500); ctx.clip(); };
    const body = () => { rr(c, X0, Y0, X1 - X0, Y1 - Y0, 26, PAPER); };
    const hole = () => { circle(c, CUT, Y0, 30, v.bg); circle(c, CUT, Y1, 30, v.bg); for (let y = Y0 + 52; y < Y1 - 40; y += 30) rr(c, CUT - 3, y, 6, 15, 3, "#C9C6BB"); };
    if (raw > 0 && fallp < 1) {
      c.save(); c.translate(0, fallp * 1100 + stamp * 8); if (raw < 1) edge(c, X0 - 40, X1); c.translate((X1 - X0) * (1 - pr), 0);
      // the big half
      c.save(); c.rotate(-0.01 * tear); edge(c, 0, CUT); body(); hole(); para(c, v.name.toUpperCase(), X0 + 70, 445, CUT - X0 - 140, 300, 190, INK, { font: "big" }); fitText(c, v.time, X0 + 72, 672, CUT - X0 - 150, 58, INK, "left"); fitText(c, v.place, X0 + 72, 748, CUT - X0 - 150, 44, "#4B5A54", "left"); c.restore();
      // the stub
      c.save(); c.translate(CUT + tear * 46 + drift * 420, 540 + tear * 10 + drift * 900); c.rotate(tear * 0.09 + drift * 0.8); c.translate(-CUT, -540); edge(c, CUT, 1920); body(); hole(); for (let i = 0; i < 26; i++) rr(c, CUT + 64 + i * 11.4, 742, 3 + rnd(i) * 5, 50, 1, INK); c.restore(); c.restore();
    }
    // the slot it prints from
    const slot = seg(t, 0.4, 0.7, E.out) * (1 - seg(t, 1.95, 2.25, E.in)); rr(c, X1 - 12, 540 - 330 * slot, 24, 660 * slot, 12, INK);
    // the disc waits above, stamps, and leaves before the tear carries the stub away
    const go = seg(t, 0.35, 0.95, E.out), hit = seg(t, 1.95, 2.25, E.in), home = seg(t, 6.35, 7.4, E.io), sx = 1500, x2 = lerp(lerp(CX, sx, go), CX, home), y2 = lerp(lerp(CY, 150, go) + hit * 340 + stamp * 8, CY, home), stubx = tear * 46 * (1 - home), r = lerp(lerp(lerp(R, 104, go), 158, hit), R, home), txt = seg(t, 2.2, 2.3) * (1 - seg(t, 6.3, 6.55));
    const d = disc(c, x2 + stubx, y2, r, 1); if (txt > 0) { c.save(); c.globalAlpha = txt; const k = inkOn(YELLOW); fitText(c, v.day, d.x, d.y + (v.month ? 38 : 4), r * 1.4, v.month ? 170 : 200, k, "center", "big"); fitText(c, v.month, d.x, d.y - 84, r * 1.1, 46, k); c.restore(); } return d;
  },
};
