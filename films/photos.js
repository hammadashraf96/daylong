import { TALL, W, H, CX, CY, vals, R, E, lerp, clamp, seg, keys, fill, rr, inkOn, fitText, pic, mix, circle, disc } from "./kit.js?v=2901f01a";
const IN = [0.8, 2.15, 3.5, 4.85], OUT = 6.25, TILT = [-0.035, 0.03, -0.02, 0.04];
export default {
  id: "photos", title: "Photo slideshow", poster: 2.9,
  note: "Four photos on a fridge door. The disc is the magnet that lets one go and catches the next.",
  fields: [...[1, 2, 3, 4].flatMap((n) => [{ key: "p" + n, type: "image", label: `Photo ${n}`, at: IN[n - 1] + 0.9 }, { key: "c" + n, type: "text", label: `Caption ${n}`, max: 40, value: ["Your first photo", "The second one", "And a third", "Save the best for last"][n - 1], at: IN[n - 1] + 0.9 }]), { key: "bg", type: "color", label: "Background", value: "#6FA39A" }],
  get bg() { return vals.photos.bg; }, get ink() { return inkOn(vals.photos.bg); },
  cues: [...IN.flatMap((a, i) => [[a - 0.05, "whoosh", 400 + i * 60, 0.3], [a + 0.3, "wood", [330, 392, 440, 523][i], 0.6], [a + 0.32, "tick", 900, 0.4]]), [OUT, "whoosh", 260, 0.35], [7.2, "pluck", 330, 0.4]],
  draw(c, t) {
    const v = vals.photos, MY = TALL ? -200 : 176, PH = TALL ? 1400 : 836, FLOOR = TALL ? 1560 : 1000, HX = TALL ? 1590 : 1700; fill(c, v.bg);
    // the fridge: a door seam and a handle
    const door = seg(t, 0.3, 0.9, E.out) * (1 - seg(t, 6.6, 7.2, E.in)), dk = mix(v.bg, "#0B1B1B", 0.22), lt = mix(v.bg, "#FFFFFF", 0.3); if (door > 0) { c.fillStyle = dk; c.fillRect(0, FLOOR + (1 - door) * (TALL ? 300 : 120), W, 8); rr(c, HX + (1 - door) * 260, 250, 44, 520, 22, dk); rr(c, HX - 8 + (1 - door) * 260, 242, 44, 520, 22, lt); }
    const hang = seg(t, 0.35, 0.8), home = seg(t, 6.7, 7.5), my = lerp(lerp(CY, MY, hang), CY, home), r = lerp(lerp(R, 58, hang), R, home);
    for (let i = 0; i < 4; i++) {
      const a = IN[i], next = i < 3 ? IN[i + 1] - 0.12 : OUT; if (t < a || t > next + 0.75) continue;
      const p = seg(t, a, a + 0.32, E.out), k = t - a - 0.3, swing = k > 0 ? Math.exp(-k * 2.6) * Math.cos(k * 8.5) * 0.075 * (i % 2 ? 1 : -1) : 0, f = clamp((t - next) / 0.75), side = i % 2 ? 1 : -1;
      c.save(); c.translate(CX + side * (1 - p) * 500 + side * f * 130, MY + (1 - p) * (TALL ? 2100 : 1000) + f * f * (TALL ? 2300 : 1250)); c.rotate(TILT[i] + swing + side * ((1 - p) * 0.5 + f * 0.55));
      c.globalAlpha = 0.18; rr(c, -528, -56, 1080, PH, 10, "#0B1B1B"); c.globalAlpha = 1; rr(c, -540, -70, 1080, PH, 8, "#FFFFFF"); pic(c, v["p" + (i + 1)], -504, -34, 1008, PH - 176); if (v["c" + (i + 1)]) fitText(c, v["c" + (i + 1)], 0, PH - 140, 960, 62, "#22312F", "center", "serif"); c.restore();
    }
    // the magnet lifts off just before each swap and snaps back
    let lift = 0; IN.forEach((a) => { lift = Math.max(lift, keys(t, [[a - 0.2, 0], [a - 0.05, 1, E.out], [a + 0.18, 1], [a + 0.3, 0, E.in2]])); }); if (t > OUT - 0.2 && t < OUT + 0.5) lift = Math.max(lift, Math.sin(Math.PI * clamp((t - OUT + 0.2) / 0.7)));
    if (hang > 0.5 && home < 0.5) { c.globalAlpha = 0.25; circle(c, CX + 8 + lift * 22, my + 12 + lift * 34, r, "#0B1B1B"); c.globalAlpha = 1; }
    return disc(c, CX, my, r * (1 + lift * 0.22));
  },
};
