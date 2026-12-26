// node tools/still.mjs [film ...]   draws every frame at 30 a second and lists where the picture stops moving.
// A picture that holds for more than three quarters of a second looks like a slide (the pause on the disc between films is shorter). TALL=1 checks the vertical shape.
import { serve, browser } from "./lib.mjs";
const s = await serve(), b = await browser(), p = await b.newPage(); await p.goto(s.url + "tools/blank.html");
const rows = await p.evaluate(async ([only, tall]) => {
  const V = window.VER, { byId } = await import("/films/index.js" + V), { look, VIEW, setTall } = await import("/films/kit.js" + V), { fonts } = await import("/template.js" + V); await fonts(); setTall(tall);
  const c = document.createElement("canvas"); c.width = VIEW.w / 4; c.height = VIEW.h / 4; const g = c.getContext("2d", { willReadFrequently: true }), out = [];
  for (const f of Object.values(byId)) { if (only.length && !only.includes(f.id)) continue; let old, from = 0, worst = [0, 0], held = 0;
    for (let i = 0; i <= 240; i++) { look(g, 0.25); f.draw(g, i / 30); const d = g.getImageData(0, 0, c.width, c.height).data; let n = 0; if (old) for (let k = 0; k < d.length; k += 4) if (Math.abs(d[k] - old[k]) + Math.abs(d[k + 1] - old[k + 1]) + Math.abs(d[k + 2] - old[k + 2]) > 6) n++; if (n > 12) { if (i - 1 - from > worst[1] - worst[0]) worst = [from, i - 1]; from = i; } else if (old) held++; old = d; }
    if (240 - from > worst[1] - worst[0]) worst = [from, 240]; out.push([f.id, +((worst[1] - worst[0]) / 30).toFixed(2), +(worst[0] / 30).toFixed(2), Math.round(held / 2.4)]); }
  return out; }, [process.argv.slice(2), !!process.env.TALL]);
for (const [id, len, at, pct] of rows.sort((a, b) => b[1] - a[1])) console.log(`${len > 0.75 ? "HOLDS" : "ok   "} ${id.padEnd(9)} longest still ${len} s, from ${at} s; still for ${pct}% of the film`);
await b.close(); s.close();
