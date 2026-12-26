import { TALL, vals, fitText, W, CX, CY, R, YELLOW, E, TAU, clamp, lerp, seg, keys, ring, rnd, fill, circle, rr, line, at, disc } from "./kit.js?v=550afd4e";
const BG = "#12363D", FAR = "#1B4850", MID = "#0C282E", ROAD = "#081D22", BODY = "#E4573D", GLASS = "#F6E3B4", DARK = "#0A2127";
const GY = 850; // road line
// how far the street has rolled by time t (the bus holds the middle of the frame)
const roll = (t) => 1900 * (keys(t, [[1.1, 0], [2.0, 0.42, E.in2], [3.7, 1, E.out2]])) + 3000 * seg(t, 5.7, 7.3, E.in2);
export default {
  id: "bus", time: "05:00", hour: 5, title: "First bus", bg: BG, ink: "#F3EBD6", poster: 4.75,
  note: "The disc is a headlight. The bus grows backwards out of it, brakes for one person, and leaves.",
  brief: "Make an 8-second looping film called First bus. Flat side view, dark blue-green street before dawn, one red bus. Open on a yellow disc in the centre of the frame. It shrinks and drops to become the headlight; the bus body stretches out backwards from it and its windows light up one at a time. The street rolls past in three layers at different speeds. The bus brakes: the body leans forward past its stop, then settles back. One person hops on and the bus dips on its springs. It leaves with a small lean backwards first. The camera stays with the headlight, which grows back into the opening disc.",
  // plain: what the film shows when it is not being used as a template
  fields: [{ key: "sign", type: "text", label: "Name on the side of the bus", max: 30, value: "Your name here", plain: "" }],
  cues: [[0.35, "whoosh", 200, 0.3], ...[0, 1, 2, 3, 4, 5].map((i) => [1.25 + i * 0.09, "pluck", [262, 294, 330, 392, 440, 523][i], 0.35]), [1.2, "hum", 62, 0.5, 2.5], [3.45, "hiss", 3000, 0.25], [3.9, "hiss", 1800, 0.18], [4.35, "pluck", 392, 0.4], [4.62, "thud", 90, 0.5], [4.78, "pluck", 523, 0.4], [5.35, "hiss", 1800, 0.15], [5.6, "hum", 70, 0.55, 1.8], [7.35, "bell", 523, 0.35]],
  draw(c, t) {
    const s = roll(t), show = seg(t, 0.35, 1.3, E.out) * (1 - seg(t, 7.0, 7.5, E.in2));
    fill(c, BG);
    const drop = (1 - show) * (TALL ? 2700 : 760);
    // far blocks
    for (let i = 0; i < 26; i++) { const w = 150 + rnd(i) * 130, x = ((i * 230 - s * 0.18) % 5980 + 5980) % 5980 - 500, h = (180 + rnd(i, 2) * 300) * (TALL ? 2.2 : 1); rr(c, x, GY - h + drop, w, h + 300, 6, FAR);
      for (let k = 0; k < 3; k++) if (rnd(i, k + 5) > 0.72) rr(c, x + 30 + k * 36, GY - h + 40 + drop + rnd(i, k) * 60, 16, 24, 2, "#D9B45A"); }
    // near trees and lamps
    for (let i = 0; i < 12; i++) { const x = ((i * 520 - s * 0.55) % 6240 + 6240) % 6240 - 500, k = 90 + rnd(i, 3) * 60; rr(c, x - 7, GY - 210 + drop, 14, 230, 4, MID); circle(c, x, GY - 250 + drop, k, MID); circle(c, x + k * 0.6, GY - 205 + drop, k * 0.65, MID); }
    c.fillStyle = ROAD; c.fillRect(0, GY + drop, W, TALL ? 1100 : 400);
    for (let i = 0; i < 14; i++) { const x = ((i * 260 - s) % 3640 + 3640) % 3640 - 400; rr(c, x, GY + 122 + drop, 130, 12, 6, "#28535B"); }
    // bus stop rolls in with the road
    const sx = 1540 + 1900 - s, stop = () => { rr(c, sx, GY - 330 + drop, 12, 330, 4, "#7FA6A4"); rr(c, sx - 34, GY - 400 + drop, 80, 80, 40, "#F3EBD6"); rr(c, sx - 14, GY - 374 + drop, 40, 26, 6, BODY); };
    // headlight path: centre, down to the nose, and back
    const p = seg(t, 0.35, 1.05, E.io), q = seg(t, 7.08, 7.8, E.io), away = p - q;
    const lean = keys(t, [[1.1, 0], [1.35, -0.018, E.out], [2.6, 0], [3.4, 0.03, E.in2], [3.72, 0.034], [3.95, -0.012, E.io], [4.15, 0], [5.35, 0], [5.7, -0.034, E.out], [6.8, -0.01]]);
    const dip = ring(t, 4.62, 2.6, 5) * 16 + (t > 1.3 && t < 7 ? Math.sin(t * 34) * 1.4 : 0);
    const len = 960 * seg(t, 0.8, 1.55, E.back) * (1 - seg(t, 6.75, 7.15, E.in)), nose = 1440, top = 420;
    const hx = lerp(CX, nose - 48, away), hy = lerp(CY, 742, away) + dip * away, r = lerp(R, 26, away);
    if (len > 60) {
      const x0 = nose - len, k = len / 960;
      // beam
      const b = seg(t, 1.35, 1.7, E.out) * (1 - seg(t, 6.8, 7.1));
      if (b > 0) { const g = c.createLinearGradient(nose, 0, nose + 620, 0); g.addColorStop(0, YELLOW + Math.round(107 * b).toString(16).padStart(2, "0")); g.addColorStop(1, YELLOW + "00"); c.fillStyle = g; c.beginPath(); c.moveTo(nose - 40, 726 + dip); c.lineTo(nose + 640, 620); c.lineTo(nose + 640, GY + 90); c.lineTo(nose - 40, 762 + dip); c.fill(); }
      at(c, nose - 480, GY - 40, lean, 1, 1, () => {
        c.translate(-(nose - 480), -(GY - 40)); c.translate(0, dip);
        rr(c, x0, top, len, 370, 44, BODY); rr(c, x0, 700, len, 16, 0, "#B93F2B");
        rr(c, x0 + 36, top + 20, Math.max(0, len - 200), 16, 8, "#C94A33");
        if (vals.bus.sign && k > 0.6) fitText(c, vals.bus.sign, x0 + 44, 663, 670 * k, 52, "#FFF3DC", "left");
        // windows light one by one, back to front; a head in some
        for (let i = 0; i < 5; i++) { const wx = x0 + 44 * k + i * 140 * k, on = seg(t, 1.25 + i * 0.09, 1.45 + i * 0.09, E.out); rr(c, wx, 486, 120 * k, 140, 16, DARK);
          c.save(); rr(c, wx, 486, 120 * k, 140, 16); c.clip(); c.globalAlpha = on; c.fillStyle = GLASS; c.fillRect(wx, 486, 130, 140); c.globalAlpha = 1;
          if (i === 1 || i === 3) { const nod = seg(t, 1.6 + i * 0.1, 1.95 + i * 0.1, E.back); const hb = Math.sin(t * 5 + i) * 3 + lean * 900; circle(c, wx + 60 + hb, 640 - nod * 62, 27, DARK); rr(c, wx + 22 + hb * 0.5, 664 - nod * 56, 76, 90, 30, DARK); }
          // the new passenger walks to window 4
          if (i === 4) { const w = seg(t, 4.75, 5.35, E.out); if (w > 0) { const bx = lerp(150, 60, w); circle(c, wx + bx, 578 - Math.abs(Math.sin(w * 9)) * 9, 27, "#23606B"); rr(c, wx + bx - 38, 608, 76, 90, 30, "#23606B"); } }
          c.restore(); }
        // door
        const open = seg(t, 3.95, 4.2, E.out) * (1 - seg(t, 5.2, 5.45, E.in2)), dx = nose - 206; if (k > 0.9) { rr(c, dx, 486, 104, 290, 12, GLASS); const dw = 50 * (1 - open * 0.78); rr(c, dx, 486, dw, 290, 10, "#2C6670"); rr(c, dx + 104 - dw, 486, dw, 290, 10, "#2C6670"); }
        rr(c, nose - 82, 486, 66 * k, 130, 18, "#BFE0DC"); 
      });
      const wr = 58 * seg(t, 1.05, 1.5, E.back) * (1 - seg(t, 6.75, 7.0, E.in2));
      for (const wx of [nose - 780 * k, nose - 270]) { circle(c, wx, GY - 34, wr * 1.16, "#A93825"); circle(c, wx, GY - 30, wr, "#06161A"); at(c, wx, GY - 30, s / 58, 1, 1, () => { circle(c, 0, 0, wr * 0.48, "#8FB3B0"); for (let i = 0; i < 5; i++) circle(c, Math.cos(i * TAU / 5) * wr * 0.3, Math.sin(i * TAU / 5) * wr * 0.3, wr * 0.07, "#06161A"); }); }
    }
    // the passenger waits at the stop, then hops
    const hop = clamp((t - 4.35) / 0.32), px0 = sx - 250, gone = t > 4.67;
    const waiting = () => { if (!gone && sx < W + 300 && sx > 0) { const crouch = seg(t, 4.15, 4.35, E.out) * (1 - seg(t, 4.35, 4.42)), x = lerp(px0, nose - 154, hop), y = GY + 26 * (1 - hop) - Math.sin(hop * Math.PI) * 90 - hop * 70; at(c, x, y, hop * 0.12, 1 + crouch * 0.16, 1 - crouch * 0.2, () => { rr(c, -34, -150, 68, 150, 30, "#23606B"); circle(c, 0, -182, 30, "#F0C9A0"); rr(c, -34, -216, 62, 26, 13, "#F3EBD6"); rr(c, 22, -110, 34, 60, 10, "#D9B45A"); }); } };
    if (sx > -300 && sx < W + 400) stop();
    if (away > 0.7) circle(c, hx, hy, r + 9, "#8F2F1F");
    const at0 = disc(c, hx, hy, r, 1 + 0.35 * Math.sin(Math.PI * clamp((t - 0.35) / 0.7)) * 0.5); waiting(); return at0;
  },
};
