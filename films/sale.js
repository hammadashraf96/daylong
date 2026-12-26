import { TALL, CX, CY, vals, R, YELLOW, E, TAU, lerp, seg, ring, fill, rr, line, inkOn, rise, para, fitText, measure, pic } from "./kit.js?v=2901f01a";
// a circle whose edge turns into sticker teeth as k goes 0 to 1
const sticker = (c, r, k) => { c.beginPath(); for (let i = 0; i <= 160; i++) { const a = (i / 160) * TAU, q = r * (1 + k * 0.055 * Math.cos(a * 20)); i ? c.lineTo(Math.cos(a) * q, Math.sin(a) * q) : c.moveTo(q, 0); } c.closePath(); c.fillStyle = YELLOW; c.fill(); };
export default {
  id: "sale", title: "Sale", poster: 4.3,
  note: "A product shot, the old price crossed out, and the disc slapped on as the offer sticker.",
  fields: [{ key: "photo", type: "image", label: "Product photo" }, { key: "name", type: "text", label: "Product", max: 36, value: "Your product" }, { key: "was", type: "text", label: "Old price", max: 12, value: "$40" }, { key: "now", type: "text", label: "New price", max: 12, value: "$28" }, { key: "badge", type: "text", label: "Sticker", max: 24, value: "This week only" }, { key: "cta", type: "text", label: "What to do next", max: 32, value: "Order at yoursite.com" }, { key: "bg", type: "color", label: "Background", value: "#C5D8F0" }],
  get bg() { return vals.sale.bg; }, get ink() { return inkOn(vals.sale.bg); },
  cues: [[0.35, "whoosh", 600, 0.35], [0.6, "whoosh", 250, 0.35], [1.15, "thud", 120, 0.4], [1.75, "thud", 80, 0.85], [1.76, "clang", 330, 0.25], [2.5, "pluck", 330, 0.35], [2.95, "hiss", 2500, 0.35], [3.25, "bell", 392, 0.4], [3.7, "pluck", 587, 0.35], [6.3, "whoosh", 400, 0.35], [7.3, "pluck", 392, 0.4]],
  draw(c, t) {
    const v = vals.sale, ink = this.ink, DY = TALL ? 310 : 0, PW = TALL ? 1080 : 800, WD = TALL ? 1120 : 780; fill(c, v.bg);
    const a = seg(t, 0.6, 1.2, E.back), out = seg(t, 6.25, 6.75, E.in), slap = ring(t, 1.75, 4, 9);
    if (a > 0 && out < 1) { c.save(); c.translate((TALL ? CX : 500) - (1 - a + out) * (TALL ? 1500 : 1100), TALL ? 0 : CY); c.rotate(-0.035 + slap * 0.03); c.globalAlpha = 0.14; rr(c, 16 - PW / 2, -404, PW, 840, 36, "#0B1B2B"); c.globalAlpha = 1; rr(c, -PW / 2, -420, PW, 840, 36); c.save(); c.clip(); pic(c, v.photo, -PW / 2, -420, PW, 840); c.restore(); c.restore(); }
    const L = TALL ? 420 : 1020, g = seg(t, 6.1, 6.45, E.in); if (g < 1) { c.save(); c.globalAlpha = 1 - g; para(c, v.name, L, 270 + DY, WD, 210, TALL ? 130 : 112, ink, { n: seg(t, 1.2, 1.8, E.lin) * 9 }); c.restore(); }
    const wasUp = seg(t, 2.3, 2.8, E.expo); rise(c, v.was, L, 450 + DY, 700, 92, wasUp, g, ink, "left"); if (v.was) { const w = measure(c, v.was, 700, 92).w, k = seg(t, 2.95, 3.15, E.out) * (1 - g); if (k > 0) line(c, [[L - 12, 466 + DY], [L - 12 + (w + 24) * k, 466 + DY - 36 * k]], 12, "#D6322B"); }
    const pop = seg(t, 3.2, 3.6, E.back) * (1 - g); if (v.now && pop > 0) { c.save(); c.translate(L, 670 + DY); c.scale(pop, pop); fitText(c, v.now, 0, 0, WD, 270, ink, "left", "big"); c.restore(); }
    const b = seg(t, 3.65, 4.15, E.expo) * (1 - g); if (v.cta && b > 0) { const w = measure(c, v.cta, 680, 46).w + 80; c.save(); c.beginPath(); c.rect(L, 860 + DY, w * b, 96); c.clip(); rr(c, L, 860 + DY, w, 96, 48, ink); fitText(c, v.cta, L + 40, 909 + DY, 680, 46, v.bg, "left"); c.restore(); }
    // up and away from the table, then slapped down on the corner of the photo
    const lift = seg(t, 0.35, 1.1, E.out), hit = seg(t, 1.45, 1.75, E.in), back = seg(t, 6.6, 7.5, E.io), k = hit * (1 - back), x = lerp(CX, TALL ? 1370 : 800, k), y = lerp(CY, TALL ? -330 : 215, k), r = lerp(R, TALL ? 215 : 178, k) * (1 + (lift - hit) * 0.9 * (hit < 1 ? 1 : 0) + slap * 0.06), rot = -0.2 * k + (1 - hit) * lift * -0.8;
    c.save(); c.translate(x, y); if (hit > 0) { c.globalAlpha = 0.16 * k; c.save(); c.translate(10, 14); c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fillStyle = "#0B1B2B"; c.fill(); c.restore(); c.globalAlpha = 1; } c.rotate(rot * (1 - back)); sticker(c, r, Math.min(1, lift) * (1 - back));
    const txt = seg(t, 1.5, 1.75) * (1 - seg(t, 6.5, 6.8)); if (v.badge && txt > 0) { c.globalAlpha = txt; para(c, v.badge, 0, 4, r * 1.36, r * 1.2, 74, inkOn(YELLOW), { align: "center" }); } c.restore();
    return { x, y, r };
  },
};
