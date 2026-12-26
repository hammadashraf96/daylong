// the 404 page: a disc with some weight that you can pick up and throw
(() => {
  const c = document.querySelector(".lost canvas"), g = c.getContext("2d"), still = matchMedia("(prefers-reduced-motion: reduce)").matches; let W, H, x = 0, y = 90, vx = 5, vy = 0, r = 44, hold = false, sq = 0;
  const size = () => { const d = devicePixelRatio || 1; W = c.clientWidth; H = c.clientHeight; c.width = W * d; c.height = H * d; g.setTransform(d, 0, 0, d, 0, 0); if (!x) x = W * 0.3; if (still) { y = H - r; draw(); } };
  const draw = () => { g.clearRect(0, 0, W, H); const s = 1 + sq; g.save(); g.translate(x, y); g.scale(s, 1 / s); g.fillStyle = "#FFC83D"; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); g.restore(); };
  const at = (e) => { const b = c.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
  c.addEventListener("pointerdown", (e) => { const [a, b] = at(e); if (Math.hypot(a - x, b - y) > r * 1.7) return; hold = true; c.setPointerCapture(e.pointerId); });
  c.addEventListener("pointermove", (e) => { if (!hold) return; const [a, b] = at(e); vx = (a - x) * 0.7; vy = (b - y) * 0.7; x = a; y = b; if (still) draw(); }); addEventListener("pointerup", () => (hold = false));
  addEventListener("resize", size); size(); if (still) return;
  const go = () => { if (!hold) { vy += 0.6; x += vx; y += vy; vx *= 0.995; if (y > H - r) { y = H - r; if (vy > 1.5) sq = Math.min(0.4, vy / 45); vy *= -0.74; vx *= 0.985; } if (y < r) { y = r; vy *= -0.7; } if (x < r) { x = r; vx *= -0.8; } if (x > W - r) { x = W - r; vx *= -0.8; } } sq *= 0.82; draw(); requestAnimationFrame(go); }; go();
})();
