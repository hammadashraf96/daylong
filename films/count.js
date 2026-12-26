import { TALL, CX, CY, vals, R, YELLOW, E, TAU, clamp, lerp, seg, fill, inkOn, fitText, title, rise, mix, circle } from "./kit.js?v=2e48c5f3";
const A = 0.8, D = 0.8, END = A + 5 * D;
export default {
  id: "count", title: "Countdown", poster: 2.2,
  note: "Five, four, three, two, one. Then the disc fills the screen with your news.",
  fields: [{ key: "head", type: "text", label: "The news", max: 28, value: "We are open", at: 5.8 }, { key: "sub", type: "text", label: "Line under it", max: 60, value: "Come and say hello", at: 5.8 }, { key: "bg", type: "color", label: "Background", value: "#3A2470" }],
  get bg() { return vals.count.bg; }, get ink() { return inkOn(vals.count.bg); },
  cues: [[0.35, "whoosh", 300, 0.3], ...[0, 1, 2, 3, 4].flatMap((i) => [[A + i * D, "wood", 330 + i * 40, 0.7], [A + i * D, "thud", 100, 0.35], [A + (i + 0.5) * D, "tick", 700, 0.3]]), [END - 0.05, "whoosh", 300, 0.5], [END + 0.1, "bell", 262, 0.5], [END + 0.12, "bell", 330, 0.35], [END + 0.14, "bell", 392, 0.35], [6.5, "whoosh", 500, 0.35], [7.3, "pluck", 392, 0.4]],
  draw(c, t) {
    const v = vals.count; fill(c, v.bg);
    const ro = seg(t, 0.35, A, E.back), big = seg(t, END - 0.08, END + 0.4, E.in), back = seg(t, 6.55, 7.35, E.io), RR = TALL ? 520 : 380, FULL = TALL ? 1560 : 1180;
    if (t < A) { const r = lerp(R, RR, ro); circle(c, CX, CY, r, YELLOW); return { x: CX, y: CY, r }; }
    if (t < END) {
      const i = Math.floor((t - A) / D), p = (t - A) / D - i, kick = 1 + 0.05 * Math.exp(-p * 9) * Math.cos(p * 30); circle(c, CX, CY, RR * kick, mix(v.bg, this.ink, 0.16));
      // the disc is a clock face that empties once a second
      c.fillStyle = YELLOW; c.beginPath(); c.moveTo(CX, CY); c.arc(CX, CY, RR * kick, -Math.PI / 2 + TAU * E.io(p), Math.PI * 1.5); c.closePath(); c.fill();
      const h = RR * kick * 0.74; circle(c, CX, CY, h, v.bg); c.save(); c.beginPath(); c.arc(CX, CY, h, 0, TAU); c.clip(); const up = E.expo(clamp(p / 0.35)), out = E.in(clamp((p - 0.82) / 0.18)); fitText(c, String(5 - i), CX, CY + (26 + (1 - up) * 560 - out * 560) * (RR / 380), RR * 1.5, 520 * (RR / 380), this.ink, "center", "big"); c.restore();
      if (t > END - 0.08) circle(c, CX, CY, big * FULL, YELLOW); return { x: CX, y: CY, r: RR };
    }
    if (big < 1) { circle(c, CX, CY, RR, mix(v.bg, this.ink, 0.16)); circle(c, CX, CY, RR * 0.74, v.bg); }
    const r = lerp(Math.max(RR * 0.2, big * FULL), R, back); circle(c, CX, CY, r, YELLOW); const k = inkOn(YELLOW), g = seg(t, 6.3, 6.6, E.in);
    title(c, v.head, CX, TALL ? 400 : v.sub ? 500 : CY, TALL ? 1100 : 1640, 760, TALL ? 400 : 230, seg(t, END + 0.2, END + 0.8, E.expo), g, k, "big"); rise(c, v.sub, CX, TALL ? 880 : 690, TALL ? 1140 : 1500, 66, seg(t, END + 0.45, END + 1.0, E.expo), g, k); return { x: CX, y: CY, r };
  },
};
