import { CX, CY, vals, R, YELLOW, E, TAU, clamp, lerp, seg, fill, rr, inkOn, rise, para, pic } from "./kit.js";
export default {
  id: "quote", title: "Customer quote", poster: 4.4,
  note: "The disc stretches into a speech bubble and the words arrive as if someone is saying them.",
  fields: [{ key: "quote", type: "text", label: "What they said", max: 180, value: "Put a real sentence from a happy customer here. Short ones work best." }, { key: "name", type: "text", label: "Their name", max: 36, value: "Customer name" }, { key: "role", type: "text", label: "Who they are", max: 48, value: "Where they are from" }, { key: "photo", type: "image", label: "Their photo" }, { key: "bare", type: "check", label: "No photo", value: false }, { key: "bg", type: "color", label: "Background", value: "#2F6B4F" }],
  get bg() { return vals.quote.bg; }, get ink() { return inkOn(vals.quote.bg); },
  cues: [[0.35, "whoosh", 260, 0.35], [0.9, "pluck", 262, 0.4], ...Array.from({ length: 11 }, (_, i) => [1.25 + i * 0.17, "wood", [330, 392, 349, 440, 392, 330][i % 6], 0.2]), [3.3, "pluck", 392, 0.4], [3.5, "pluck", 523, 0.4], [6.4, "whoosh", 400, 0.3], [7.3, "pluck", 262, 0.4]],
  draw(c, t) {
    const v = vals.quote; fill(c, v.bg);
    const wide = seg(t, 0.35, 0.85, E.back) * (1 - seg(t, 6.85, 7.4, E.io)), tall = seg(t, 0.6, 1.1, E.back) * (1 - seg(t, 6.6, 7.1, E.io)), w = lerp(R * 2, 1480, wide), h = lerp(R * 2, 560, tall), y = lerp(CY, 400, tall), tail = seg(t, 1.0, 1.35, E.back) * (1 - seg(t, 6.45, 6.7, E.in));
    if (tail > 0) { c.fillStyle = YELLOW; c.beginPath(); c.moveTo(CX - 560, y + h / 2 - 30); c.lineTo(CX - 590, y + h / 2 + 96 * tail); c.lineTo(CX - 420, y + h / 2 - 30); c.fill(); }
    rr(c, CX - w / 2, y - h / 2, w, h, R, YELLOW);
    const words = v.quote.split(/\s+/).filter(Boolean).length, gone = seg(t, 6.25, 6.6); if (gone < 1) { c.save(); c.globalAlpha = 1 - gone; para(c, v.quote, CX - 640, y, 1280, 440, 104, inkOn(YELLOW), { font: "serif", n: clamp((t - 1.15) / 1.95) * (words + 0.01) }); c.restore(); }
    const nx = CX - (v.bare ? 640 : 500), pop = seg(t, 3.15, 3.65, E.back) * (1 - seg(t, 6.2, 6.5, E.in)); if (!v.bare && pop > 0) { const pr = 96 * pop; c.save(); c.beginPath(); c.arc(CX - 634, 890, pr, 0, TAU); c.clip(); pic(c, v.photo, CX - 634 - pr, 890 - pr, pr * 2, pr * 2); c.restore(); }
    rise(c, v.name, nx, 862, 1100, 66, seg(t, 3.3, 3.9, E.expo), seg(t, 6.2, 6.5, E.in), this.ink, "left"); rise(c, v.role, nx, 932, 1100, 44, seg(t, 3.45, 4.05, E.expo), seg(t, 6.15, 6.45, E.in), this.ink, "left");
    return { x: CX, y, r: h / 2 };
  },
};
