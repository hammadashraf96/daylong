import { W, CX, CY, R, slots, E, TAU, lerp, seg, ring, fill, fitText, disc } from "./kit.js";
// The template card: the disc opens around the customer's picture, and their words rise under it.
const dark = (hex) => { const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)); return r * 0.299 + g * 0.587 + b * 0.114 < 140; };
const rise = (c, s, y, size, a, b, t, col) => { const up = seg(t, a, a + 0.7, E.expo), out = seg(t, b, b + 0.35, E.in); if (!s || up <= 0 || out >= 1) return; c.save(); c.beginPath(); c.rect(0, y - size * 0.62, W, size * 1.24); c.clip(); fitText(c, s, CX, y + (1 - up) * size * 1.3 + out * size * 1.3, 1640, size, col); c.restore(); };
export default {
  id: "card", time: "Card", title: "Your card", poster: 3.6,
  get bg() { return slots.bg; }, get ink() { return dark(slots.bg) ? "#FFFFFF" : "#17262E"; },
  cues: [[0.35, "whoosh", 300, 0.35], [0.95, "thud", 130, 0.4], [1.15, "pluck", 392, 0.45], [1.3, "pluck", 523, 0.45], [1.8, "pluck", 659, 0.4], [6.4, "whoosh", 400, 0.3], [7.3, "pluck", 392, 0.4]],
  draw(c, t) {
    fill(c, slots.bg);
    const words = slots.head || slots.sub, open = seg(t, 0.35, 1.05, E.back) * (1 - seg(t, 6.6, 7.5, E.io)), r = lerp(R, slots.image ? 270 : 150, open) * (1 + ring(t, 1.05, 2, 5) * 0.04), y = lerp(CY, words ? (slots.image ? 385 : 330) : CY, open);
    const d = disc(c, CX, y, r), im = slots.image, show = seg(t, 0.75, 1.25, E.out) * (1 - seg(t, 6.45, 6.8, E.in));
    if (im && show > 0) { const q = r - 16, box = slots.fit ? q * 1.36 : q * 2, k = (slots.fit ? Math.min : Math.max)(box / im.width, box / im.height) * lerp(1.12, 1, show); c.save(); c.globalAlpha = show; c.beginPath(); c.arc(CX, y, q, 0, TAU); c.clip(); c.drawImage(im, CX - (im.width * k) / 2, y - (im.height * k) / 2, im.width * k, im.height * k); c.restore(); }
    const top = slots.image ? 770 : 620; rise(c, slots.head, top, 128, 1.1, 6.2, t, this.ink); rise(c, slots.sub, top + 118, 54, 1.45, 6.1, t, this.ink);
    return d;
  },
};
