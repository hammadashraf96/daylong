import { TALL, CX, CY, vals, R, YELLOW, E, TAU, clamp, lerp, seg, keys, ring, fill, rr, at, circle, inkOn, para, fitText, pic, disc } from "./kit.js?v=daf11c47";
const PW = 470, PH = 940, TAP = [1.75, 2.75, 3.75], SPOT = [[-90, -210], [100, 20], [-40, 260]];
export default {
  id: "app", title: "App promo", poster: 4.6,
  note: "The disc is a fingertip. Every tap on the phone brings out one thing your app or website does.",
  fields: [{ key: "screen", type: "image", label: "Screenshot, tall" }, { key: "name", type: "text", label: "App or website", max: 28, value: "Your app" }, { key: "f1", type: "text", label: "First feature", max: 40, value: "Book in two taps" }, { key: "f2", type: "text", label: "Second feature", max: 40, value: "See what is free today" }, { key: "f3", type: "text", label: "Third feature", max: 40, value: "Get a nudge before it starts" }, { key: "bg", type: "color", label: "Background", value: "#D5CDEB" }],
  get bg() { return vals.app.bg; }, get ink() { return inkOn(vals.app.bg); },
  cues: [[0.4, "whoosh", 220, 0.4], [1.0, "thud", 110, 0.4], ...TAP.flatMap((a, i) => [[a, "drop", 700 + i * 120, 0.6], [a + 0.08, "pluck", [392, 494, 587][i], 0.45]]), [4.6, "bell", 392, 0.2], [6.3, "whoosh", 400, 0.35], [7.3, "pluck", 392, 0.4]],
  draw(c, t) {
    const v = vals.app, ink = this.ink, PX = TALL ? CX : 1420, PY = TALL ? 250 : CY, L = TALL ? 430 : 160, FY = TALL ? 860 : 540, FG = TALL ? 130 : 140, spot = SPOT.map(([x, y]) => [PX + x, PY + y]); fill(c, v.bg);
    const up = seg(t, 0.45, 1.15, E.back), out = seg(t, 6.2, 6.8, E.in), press = TAP.reduce((s, a) => s + ring(t, a, 3, 9), 0);
    if (up > 0 && out < 1) at(c, PX, PY + (1 - up + out) * (TALL ? 2100 : 1150), (1 - up) * 0.25 - press * 0.012, 1, 1, () => {
      c.globalAlpha = 0.16; rr(c, -PW / 2 + 22, -PH / 2 + 30, PW, PH, 74, "#120B26"); c.globalAlpha = 1; rr(c, -PW / 2, -PH / 2, PW, PH, 74, "#17151F"); rr(c, -PW / 2 + 18, -PH / 2 + 18, PW - 36, PH - 36, 58); c.save(); c.clip();
      const x = -PW / 2 + 18, y = -PH / 2 + 18, w = PW - 36, h = PH - 36; if (v.screen) pic(c, v.screen, x, y, w, h); else { c.fillStyle = "#FFFFFF"; c.fillRect(x, y, w, h); pic(c, null, x, y, w, 330); rr(c, x + 30, y + 370, 250, 34, 10, "#3B3650"); rr(c, x + 30, y + 422, 170, 22, 8, "#B9B4C9"); for (let i = 0; i < 3; i++) { rr(c, x + 30, y + 484 + i * 130, w - 60, 108, 20, "#EDEAF5"); rr(c, x + 50, y + 504 + i * 130, 68, 68, 16, "#A79BCB"); rr(c, x + 140, y + 516 + i * 130, 180 - i * 30, 18, 8, "#3B3650"); rr(c, x + 140, y + 546 + i * 130, 120, 14, 7, "#B9B4C9"); } }
      c.restore(); rr(c, -62, -PH / 2 + 34, 124, 32, 16, "#17151F"); });
    const g = seg(t, 6.1, 6.45, E.in); if (g < 1) { c.save(); c.globalAlpha = 1 - g; c.translate(-g * 70, 0); para(c, v.name, TALL ? CX : L, TALL ? -350 : 290, TALL ? 1140 : 900, TALL ? 190 : 250, 170, ink, { align: TALL ? "center" : "left", n: seg(t, 1.0, 1.6, E.lin) * 6 });
      TAP.forEach((a, i) => { const s = v["f" + (i + 1)], p = seg(t, a + 0.05, a + 0.55, E.back); if (!s || p <= 0) return; const y = FY + i * FG; circle(c, L + 36, y, 34 * p, ink); c.save(); c.globalAlpha *= clamp(p); c.strokeStyle = v.bg; c.lineWidth = 9; c.lineCap = c.lineJoin = "round"; const k = seg(t, a + 0.3, a + 0.55); c.beginPath(); c.moveTo(L + 22, y + 1); c.lineTo(L + lerp(22, 32, Math.min(1, k * 2)), lerp(y + 1, y + 12, Math.min(1, k * 2))); if (k > 0.5) c.lineTo(L + lerp(32, 51, k * 2 - 1), lerp(y + 12, y - 11, k * 2 - 1)); if (k > 0) c.stroke(); fitText(c, s, L + 100 + (1 - p) * 60, y, 790, 62, ink, "left"); c.restore(); }); c.restore(); }
    TAP.forEach((a, i) => { const p = clamp((t - a) / 0.6); if (p > 0 && p < 1) { c.globalAlpha = 1 - p; c.strokeStyle = YELLOW; c.lineWidth = 12 * (1 - p) + 2; c.beginPath(); c.arc(...spot[i], 40 + E.out(p) * 120, 0, TAU); c.stroke(); c.globalAlpha = 1; } });
    // the fingertip: hover, dip on each tap, wait, go home
    const k = (j) => [[0.5, j ? CY : CX], [1.45, spot[0][j], E.io], [2.0, spot[0][j]], [2.5, spot[1][j], E.io], [3.0, spot[1][j]], [3.5, spot[2][j], E.io], [6.4, spot[2][j]], [7.4, j ? CY : CX, E.io]], dip = TAP.reduce((s, a) => Math.max(s, Math.sin(Math.PI * clamp((t - a + 0.12) / 0.26))), 0), r = keys(t, [[0.5, R], [1.4, 44], [6.4, 44], [7.4, R]]) * (1 - dip * 0.28);
    const x = keys(t, k(0)), y = keys(t, k(1)); if (t > 1 && t < 6.9) { c.globalAlpha = 0.25; circle(c, x + 8, y + 12 * (1 - dip), r, "#120B26"); c.globalAlpha = 1; } return disc(c, x, y, r);
  },
};
