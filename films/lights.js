import { TALL, W, H, CX, CY, R, E, TAU, clamp, lerp, seg, keys, ring, rnd, fill, circle, rr, line, at, disc } from "./kit.js?v=57a4fef2";
const BG = "#231D4F", WARM = ["#F2A65A", "#E8875B", "#F0B97A", "#D9739A", "#F2A65A", "#7E9BE0"], DK = "#2C1B3D", OFF = "#2F2963";
const CW = 330, CH = 330, WW = 226, WH = 236, NX = 6;
// what is going on in each window
const life = [
  (c, t) => { rr(c, -100, 60, 200, 60, 8, DK); rr(c, -40, -8, 90, 70, 10, DK); circle(c, -52, 6 , 26, DK); c.fillStyle = DK; c.beginPath(); c.moveTo(-74, -8); c.lineTo(-68, -36); c.lineTo(-52, -18); c.lineTo(-36, -36); c.lineTo(-30, -8); c.fill(); c.strokeStyle = DK; c.lineWidth = 12; c.lineCap = "round"; c.beginPath(); c.moveTo(48, 50); c.quadraticCurveTo(92, 40, 80 + Math.sin(t * 4) * 18, -20 + Math.cos(t * 4) * 8); c.stroke(); }, // cat
  (c, t) => { const s = Math.sin(t * 8.4), x = s * 14; line(c, [[x, 120], [x + s * 8, 40]], 50, DK); circle(c, x + s * 12, -20, 28, DK); line(c, [[x, 34], [x - 44, 0], [x - 60, -46 + s * 22]], 15, DK); line(c, [[x, 34], [x + 48, 6], [x + 60, -46 - s * 22]], 15, DK); }, // dancing
  (c) => { rr(c, -34, 62, 68, 60, 8, DK); for (let i = -2; i < 3; i++) at(c, 0, 64, i * 0.45, 1, 1, () => { c.fillStyle = DK; c.beginPath(); c.ellipse(0, -62, 16, 58, 0, 0, TAU); c.fill(); }); }, // plant
  (c, t) => { c.globalAlpha *= 0.5 + 0.35 * Math.sin(t * 23) * Math.sin(t * 9); c.fillStyle = "#CFE3FF"; c.fillRect(-120, -130, 240, 260); c.globalAlpha = 1; rr(c, -70, 70, 140, 60, 26, DK); circle(c, -26, 50, 26, DK); circle(c, 34, 56, 24, DK); }, // television
  (c) => { for (let j = 0; j < 3; j++) { rr(c, -96, -36 + j * 62, 192, 8, 3, DK); for (let i = 0; i < 8; i++) if (rnd(i, j) > 0.18) rr(c, -90 + i * 23, -36 + j * 62 - 28 - rnd(i, j + 3) * 14, 17, 30 + rnd(i, j + 3) * 14, 2, DK); } }, // books
  (c, t) => { rr(c, -80, 6, 160, 100, 12, "rgba(255,255,255,.28)"); for (let i = 0; i < 3; i++) { const x = Math.sin(t * (1 + i * 0.3) + i * 2) * 48, d = Math.cos(t * (1 + i * 0.3) + i * 2) > 0 ? 1 : -1; at(c, x, 32 + i * 24, 0, d, 1, () => { c.fillStyle = DK; c.beginPath(); c.ellipse(0, 0, 15, 8, 0, 0, TAU); c.fill(); c.beginPath(); c.moveTo(-10, 0); c.lineTo(-24, -9); c.lineTo(-24, 9); c.fill(); }); } rr(c, -90, 106, 180, 20, 4, DK); }, // fish
];
const block = (NY, far) => { const wins = []; for (let j = -NY; j <= NY; j++) for (let i = -NX; i <= NX; i++) { const id = (j + NY) * 13 + i + NX, d = Math.hypot(i, j); if (d) wins.push({ i, j, id, d, kind: (id * 5 + Math.floor(id / 13) * 2) % 6, col: WARM[(id * 7 + j + 3) % 6], on: rnd(id, 4) > 0.16, off: 3.7 + (1 - d / far) * 0.9 + rnd(id, 7) * 0.75 }); } return wins; }, wins = block(3, 6.7), HIGH = block(9, 10.8);
export default {
  id: "lights", time: "23:00", hour: 23, title: "Lights out", bg: BG, ink: "#F3ECFF", poster: 2.95,
  note: "The disc is a lamp in one window of ninety-one. The camera backs away, the building goes to bed, and one person is still reading.",
  brief: "Make an 8-second looping film called Lights out. Flat front view of an apartment building at night in deep violet; the wall is the same colour as the background, so only windows show. Open on a yellow disc in the centre: a hanging lamp. Pull the camera straight back to reveal the lamp is in one window among ninety-one. Each lit window is warm and holds one small loop: a cat flicking its tail, someone dancing, a plant, a flickering television, bookshelves, a fish tank. Then the windows go dark one at a time from the edges inwards, each with a soft click on a falling scale, until only the centre window is lit and its reader turns a page. Push back in to the lamp until it matches the opening frame.",
  cues: [[0.35, "pad", 110, 0.4, 7], [0.35, "pad", 165, 0.3, 7], [0.4, "whoosh", 180, 0.35], ...wins.filter((w) => w.on).map((w) => [w.off, "tick", 1500 - (w.off - 3.7) * 600, 0.16]), ...[0, 1, 2, 3, 4].map((i) => [3.8 + i * 0.4, "pluck", [659, 587, 523, 440, 392][i], 0.32]), [5.75, "page", 3000, 0.2], [6.0, "whoosh", 200, 0.3], [7.3, "bell", 330, 0.3]],
  draw(c, t) {
    fill(c, BG);
    const z = Math.exp(keys(t, [[0.3, Math.log(4.6)], [2.35, Math.log(0.46), E.io], [5.2, Math.log(0.5), E.lin], [7.55, Math.log(4.6), E.io]])), room = seg(t, 0.35, 1.1) * (1 - seg(t, 6.75, 7.5));
    const ly = -56, lift = (y) => CY + (y - ly * 1) * z; // the lamp stays on the optical centre
    // a vertical frame is tall enough to show the next floors at the start and end, so they fade there
    const near = TALL ? seg(t, 0.3, 0.75) * (1 - seg(t, 7.0, 7.45)) : 1;
    at(c, CX, CY, 0, z, z, () => {
      c.translate(0, -ly);
      for (const w of TALL ? HIGH : wins) { const x = w.i * CW, y = w.j * CH; if (Math.abs(x) * z > CX + 200 * z || Math.abs(y) * z > (TALL ? 1280 : CY) + 260 * z) continue; const lit = w.on ? (t < w.off ? 1 : 1 - seg(t, w.off, w.off + 0.07, E.out)) : 0;
        c.globalAlpha = near; rr(c, x - WW / 2, y - WH / 2, WW, WH, 10, OFF);
        if (lit > 0) { c.save(); rr(c, x - WW / 2, y - WH / 2, WW, WH, 10); c.clip(); c.globalAlpha = lit * near; c.fillStyle = w.col; c.fillRect(x - WW / 2, y - WH / 2, WW, WH); c.translate(x, y); life[w.kind](c, t + w.id); c.restore(); }
        c.globalAlpha = near; rr(c, x - WW / 2 - 14, y + WH / 2 - 2, WW + 28, 14, 5, "#3B347A"); }
      // the reader's window
      c.globalAlpha = room; c.save(); rr(c, -WW / 2, -WH / 2, WW, WH, 10); c.clip(); c.fillStyle = "#EE9B52"; c.fillRect(-WW / 2, -WH / 2, WW, WH); circle(c, 0, ly, 78, "#F4B062"); 
      line(c, [[0, -140], [0, ly - 18]], 3, DK); rr(c, -92, 82, 184, 50, 10, "#A8443F"); 
      const nod = Math.sin(t * 1.7) * 1.5; rr(c, -72, 34, 60, 80, 24, DK); circle(c, -40, 18 + nod, 21, DK); line(c, [[-34, 62], [4, 74], [22, 62]], 11, DK); 
      const pg = seg(t, 5.55, 5.95, E.io); at(c, 26, 62, 0.1, 1, 1, () => { c.fillStyle = "#FFF6E4"; c.beginPath(); c.moveTo(0, 6); c.lineTo(-30, -4); c.lineTo(-30, -34); c.lineTo(0, -24); c.lineTo(30, -34); c.lineTo(30, -4); c.fill(); if (pg > 0 && pg < 1) { const q = Math.cos(pg * Math.PI); c.fillStyle = "#E6D3B4"; c.beginPath(); c.moveTo(0, 6); c.lineTo(30 * q, -4 - 16 * Math.sin(pg * Math.PI)); c.lineTo(30 * q, -34 - 16 * Math.sin(pg * Math.PI)); c.lineTo(0, -24); c.fill(); } });
      c.restore(); rr(c, -WW / 2 - 14, WH / 2 - 2, WW + 28, 14, 5, "#3B347A"); c.globalAlpha = 1;
    });
    return disc(c, CX, CY, (R / 4.6) * z);
  },
};
