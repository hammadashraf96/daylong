import { TALL, CX, CY, R, YELLOW, vals, E, TAU, clamp, lerp, seg, fill, rr, inkOn, rise, pic } from "./kit.js?v=d758a2c9";
export default {
  id: "logo", title: "Logo reveal", poster: 3.4,
  note: "The disc drops, flattens into a line, and your logo climbs out of it.",
  fields: [{ key: "logo", type: "image", label: "Logo" }, { key: "bare", type: "check", label: "No logo, just the name", value: false }, { key: "name", type: "text", label: "Brand name", max: 32, value: "Your brand" }, { key: "line", type: "text", label: "Tagline", max: 60, value: "What you do, in a few words" }, { key: "bg", type: "color", label: "Background", value: "#0F4C5C" }],
  get bg() { return vals.logo.bg; }, get ink() { return inkOn(vals.logo.bg); },
  cues: [[0.3, "whoosh", 500, 0.25], [1.0, "thud", 90, 0.8], [1.02, "bell", 196, 0.3], [1.5, "pluck", 330, 0.4], [1.65, "pluck", 392, 0.4], [1.8, "pluck", 494, 0.4], [2.1, "pluck", 659, 0.35], [6.3, "whoosh", 300, 0.3], [7.1, "pluck", 330, 0.4]],
  draw(c, t) {
    const v = vals.logo; fill(c, v.bg);
    const LY = TALL ? 620 : 610, WD = TALL ? 1140 : 1500, up = Math.sin(Math.PI * clamp((t - 0.25) / 0.45)) * -170, drop = seg(t, 0.7, 1.0, E.in2), back = seg(t, 6.7, 7.5, E.io), flat = seg(t, 1.0, 1.45, E.expo) * (1 - seg(t, 6.6, 7.05, E.io));
    // the landing sends rings out across the floor
    c.strokeStyle = this.ink; for (let i = 0; i < 4; i++) { const p = clamp((t - 1.0 - i * 0.11) / 1.5); if (p <= 0 || p >= 1) continue; c.globalAlpha = (1 - p) * 0.35; c.lineWidth = 10 * (1 - p) + 1; c.beginPath(); c.ellipse(CX, LY, E.out(p) * (560 + i * 190), E.out(p) * (150 + i * 52), 0, 0, TAU); c.stroke(); } c.globalAlpha = 1;
    const out = seg(t, 6.15, 6.6, E.in), a = seg(t, 1.35, 2.1, E.back);
    if (!v.bare && a > 0 && out < 1) { c.save(); c.beginPath(); c.rect(0, -740, 1920, LY + 740); c.clip(); const hgt = TALL ? 560 : 330, y = LY - 40 - hgt + (1 - a + out) * (hgt + 80);
      if (v.logo) pic(c, v.logo, CX - 500, y, 1000, hgt, true);
      else { const k = hgt / 330; for (const [x, h, r] of [[-150, 330, 45], [-45, 230, 45], [60, 290, 45]]) rr(c, CX + x * k, y + (330 - h) * k, 90 * k, h * k, r * k, this.ink); }
      c.restore(); }
    rise(c, v.name, CX, LY + (v.bare ? -130 : TALL ? 150 : 112), WD, v.bare ? 230 : TALL ? 190 : 130, seg(t, 1.75, 2.4, E.expo), seg(t, 6.1, 6.45, E.in), this.ink);
    rise(c, v.line, CX, LY + (v.bare ? 80 : TALL ? 300 : 226), WD, v.bare || TALL ? 64 : 52, seg(t, 2.0, 2.65, E.expo), seg(t, 6.0, 6.35, E.in), this.ink);
    const y = lerp(lerp(CY, LY, drop), CY, back) + up, w = lerp(R * 2, 860, flat), h = lerp(R * 2, 12, flat);
    rr(c, CX - w / 2, y - h / 2, w, h, h / 2, YELLOW); return { x: CX, y, r: h / 2 };
  },
};
