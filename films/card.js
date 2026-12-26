import { TALL, W, CX, CY, R, vals, E, TAU, lerp, seg, ring, fill, inkOn, title, rise, disc } from "./kit.js?v=f92608c7";
// The disc opens around the customer's picture, and their words rise under it.
export default {
  id: "card", title: "Title card", poster: 3.6,
  note: "The disc opens around your picture. Good as a last shot after any film.",
  fields: [{ key: "head", type: "text", label: "Headline", max: 48, value: "Your headline" }, { key: "sub", type: "text", label: "Line under it", max: 80, value: "One line about you" }, { key: "image", type: "image", label: "Picture or logo" }, { key: "fit", type: "check", label: "Show the whole picture instead of filling the disc", value: false }, { key: "bg", type: "color", label: "Background", value: "#17262E" }],
  get bg() { return vals.card.bg; }, get ink() { return inkOn(vals.card.bg); },
  cues: [[0.35, "whoosh", 300, 0.35], [0.95, "thud", 130, 0.4], [1.15, "pluck", 392, 0.45], [1.3, "pluck", 523, 0.45], [1.8, "pluck", 659, 0.4], [6.4, "whoosh", 400, 0.3], [7.3, "pluck", 392, 0.4]],
  draw(c, t) {
    const v = vals.card, im = v.image; fill(c, v.bg);
    const words = v.head || v.sub, open = seg(t, 0.35, 1.05, E.back) * (1 - seg(t, 6.6, 7.5, E.io)), r = lerp(R, (im ? 270 : 150) * (TALL ? 1.6 : 1), open) * (1 + ring(t, 1.05, 2, 5) * 0.04), y = lerp(CY, words ? (TALL ? (im ? 80 : 200) : im ? 385 : 330) : CY, open);
    const d = disc(c, CX, y, r), show = seg(t, 0.75, 1.25, E.out) * (1 - seg(t, 6.45, 6.8, E.in));
    if (im && show > 0) { const q = r - 16, box = v.fit ? q * 1.36 : q * 2, k = (v.fit ? Math.min : Math.max)(box / im.width, box / im.height) * lerp(1.12, 1, show); c.save(); c.globalAlpha = show; c.beginPath(); c.arc(CX, y, q, 0, TAU); c.clip(); c.drawImage(im, CX - (im.width * k) / 2, y - (im.height * k) / 2, im.width * k, im.height * k); c.restore(); }
    const top = TALL ? (im ? 790 : 720) : im ? 770 : 620, WD = TALL ? 1140 : 1640; title(c, v.head, CX, top, WD, 360, TALL ? 170 : 128, seg(t, 1.1, 1.8, E.expo), seg(t, 6.2, 6.55, E.in), this.ink); rise(c, v.sub, CX, top + (TALL ? 260 : 118), WD, TALL ? 64 : 54, seg(t, 1.45, 2.15, E.expo), seg(t, 6.1, 6.45, E.in), this.ink);
    return d;
  },
};
