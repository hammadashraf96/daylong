import { TALL, CX, CY, vals, R, YELLOW, E, TAU, lerp, seg, ring, fill, rr, inkOn, rise, para, fitText, measure, pic, disc } from "./kit.js?v=1cdc2815";
export default {
  id: "speaker", title: "Meet the speaker", poster: 3.6,
  note: "The disc swells into a halo behind a portrait. For talks, podcasts, teams and classes.",
  fields: [{ key: "photo", type: "image", label: "Portrait" }, { key: "tag", type: "text", label: "Small label", max: 28, value: "This week's guest" }, { key: "name", type: "text", label: "Name", max: 40, value: "Their full name" }, { key: "role", type: "text", label: "What they do", max: 48, value: "Job title, company" }, { key: "bg", type: "color", label: "Background", value: "#8E3B5B" }],
  get bg() { return vals.speaker.bg; }, get ink() { return inkOn(vals.speaker.bg); },
  cues: [[0.35, "whoosh", 200, 0.4], [1.0, "thud", 100, 0.45], [1.25, "pluck", 294, 0.4], [1.55, "pluck", 370, 0.4], [1.85, "pluck", 440, 0.4], [2.15, "pluck", 587, 0.35], [6.3, "whoosh", 400, 0.35], [7.3, "pluck", 294, 0.4]],
  draw(c, t) {
    const v = vals.speaker, ink = this.ink; fill(c, v.bg);
    const o = seg(t, 0.35, 1.05, E.back) * (1 - seg(t, 6.65, 7.5, E.io)), x = lerp(CX, TALL ? CX : 540, o), y = lerp(CY, TALL ? 60 : 560, o), r = lerp(R, TALL ? 470 : 430, o) * (1 + ring(t, 1.05, 1.6, 4) * 0.03), d = disc(c, x, y, r);
    // two arcs turn slowly around the halo
    const arc = seg(t, 1.0, 1.7, E.out) * (1 - seg(t, 6.3, 6.65, E.in)); if (arc > 0) { c.strokeStyle = ink; c.lineWidth = 8; c.lineCap = "round"; for (const [k, a0] of [[1, 0.4], [-1, 3.4]]) { c.beginPath(); c.arc(x, y, r + 46, a0 + t * 0.35 * k, a0 + t * 0.35 * k + 1.5 * arc); c.stroke(); } }
    const up = seg(t, 0.8, 1.55, E.back), dn = seg(t, 6.2, 6.7, E.in); if (up > 0 && dn < 1) { const w = TALL ? 620 : 560, h = 800, px = x - w / 2, py = (TALL ? -310 : 230) + (1 - up + dn) * 900; c.save(); if (TALL) { c.beginPath(); c.moveTo(x - r, -740); c.lineTo(x + r, -740); c.lineTo(x + r, y); c.arc(x, y, r, 0, Math.PI); c.closePath(); c.clip(); } c.beginPath(); c.moveTo(px, py + h + 60); c.lineTo(px, py + w / 2); c.arc(x, py + w / 2, w / 2, Math.PI, TAU); c.lineTo(px + w, py + h + 60); c.closePath(); c.clip(); pic(c, v.photo, px, py, w, h + 60); c.restore(); }
    const L = TALL ? 390 : 1080, TY = TALL ? 640 : 262, WD = TALL ? 1140 : 740, tag = seg(t, 1.2, 1.75, E.expo) * (1 - seg(t, 6.2, 6.5, E.in)); if (v.tag && tag > 0) { const m = measure(c, v.tag, 620, 40); rr(c, L, TY, (m.w + 64) * tag, 80, 40, ink); c.save(); c.beginPath(); c.rect(L, TY, (m.w + 64) * tag, 80); c.clip(); fitText(c, v.tag, L + 32, TY + 41, 620, 40, v.bg, "left"); c.restore(); }
    const n = seg(t, 1.5, 2.4, E.lin) * 12, gone = seg(t, 6.1, 6.45, E.in); if (gone < 1) { c.save(); c.globalAlpha = 1 - gone; c.translate(-gone * 60, 0); para(c, v.name, L, TY + (TALL ? 260 : 278), WD, TALL ? 300 : 340, 168, ink, { font: "serif", n }); c.restore(); }
    rise(c, v.role, L, TY + (TALL ? 470 : 538), WD, TALL ? 64 : 54, seg(t, 2.0, 2.6, E.expo), gone, ink, "left");
    return d;
  },
};
