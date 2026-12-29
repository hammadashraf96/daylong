// the 404 page: the disc has some weight here. Pick it up, throw it, and it bounces and rolls down the hill like anything else.
(() => {
  const c = document.querySelector(".lost canvas"), land = document.querySelector(".land"), g = c.getContext("2d"), still = matchMedia("(prefers-reduced-motion: reduce)").matches, R = 44;
  let W = 0, H = 0, top = 0, hill = 0, x = 0, y = R + 20, vx = 4, vy = 0, squash = 0, held = false;
  // the ground's height under any point: the same curve as in style.css and land.js
  const ground = (px) => top + hill * (1 - Math.sqrt(Math.max(0, 1 - ((px / W - 0.5) / 0.54) ** 2))), slope = (px) => (ground(px + 2) - ground(px - 2)) / 4;
  const draw = () => { g.clearRect(0, 0, W, H); const a = Math.atan(slope(x)); g.save(); g.translate(x, y); g.rotate(a); g.scale(1 + squash, 1 - squash); g.fillStyle = "#FFC83D"; g.beginPath(); g.arc(0, 0, R, 0, 7); g.fill(); g.restore(); };
  const size = () => { const d = devicePixelRatio || 1, b = c.getBoundingClientRect(), i = document.createElement("i"); i.style.cssText = "position:absolute;height:var(--hill)"; land.append(i); hill = i.offsetHeight; i.remove(); W = b.width; H = b.height; top = land.getBoundingClientRect().top - b.top; c.width = W * d; c.height = H * d; g.setTransform(d, 0, 0, d, 0, 0); x = x ? Math.min(W - R, x) : W * 0.42; if (still) y = Math.min(y > R + 20 ? y : 1e9, ground(x) - R); draw(); };
  const at = (e) => { const b = c.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; }, keep = () => { x = Math.max(R, Math.min(W - R, x)); y = Math.max(R, y); };
  c.addEventListener("pointerdown", (e) => { const [a, b] = at(e); if (Math.hypot(a - x, b - y) > R * 1.7) return; held = true; c.setPointerCapture(e.pointerId); });
  c.addEventListener("pointermove", (e) => { if (!held) return; const [a, b] = at(e); vx = (a - x) * 0.7; vy = (b - y) * 0.7; x = a; y = b; keep(); if (still) draw(); });
  for (const n of ["pointerup", "pointercancel"]) addEventListener(n, () => { if (held && still) { y = ground(x) - R; draw(); } held = false; });
  // the keyboard can throw it too
  c.addEventListener("keydown", (e) => { const k = { ArrowLeft: [-9, -7], ArrowRight: [9, -7], ArrowUp: [0, -17], " ": [0, -17] }[e.key]; if (!k) return; e.preventDefault(); if (still) { x += k[0] * 6; keep(); y = ground(x) - R; draw(); } else { vx += k[0]; vy += k[1]; } });
  addEventListener("resize", size); size(); document.fonts?.ready.then(size); if (still) return;
  const step = () => {
    vy += 0.6; x += vx; y += vy; vx *= 0.997; if (x < R) { x = R; vx = Math.abs(vx) * 0.7; } if (x > W - R) { x = W - R; vx = -Math.abs(vx) * 0.7; } if (y < R) { y = R; vy = Math.abs(vy) * 0.7; }
    const s = slope(x), n = Math.hypot(1, s), nx = s / n, ny = -1 / n, deep = R - (ground(x) - y) / n; // how far it has sunk into the hill, along the way the hill faces
    if (deep > 0) { x += nx * deep; y += ny * deep; const into = vx * nx + vy * ny; if (into < 0) { const back = into < -1.6 ? 1.74 : 1; if (into < -1.6) squash = Math.min(0.3, -into / 60); vx -= nx * into * back; vy -= ny * into * back; } vx *= 0.992; }
    squash *= 0.86;
  };
  let last = performance.now(), left = 0; const go = (now) => { left = Math.min(80, left + now - last); last = now; for (; left >= 16.6; left -= 16.6) if (!held) step(); draw(); requestAnimationFrame(go); }; requestAnimationFrame(go);
})();
