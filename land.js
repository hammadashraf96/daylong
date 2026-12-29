// The ground at the foot of every page is one wide curve, with the sun standing on it.
const land = document.querySelector(".land"), sun = land.querySelector(".sun"); let W = 0, H = 0;
export const measure = () => { const p = document.createElement("i"); p.style.cssText = "position:absolute;height:var(--hill)"; land.append(p); W = land.clientWidth; H = p.offsetHeight; p.remove(); };
// how far below the top of the curve the ground is, u of the way across. The curve is half an ellipse, 8% wider than the page, as in style.css.
const drop = (u) => H * (1 - Math.sqrt(Math.max(0, 1 - ((u - 0.5) / 0.54) ** 2)));
// puts a thing on the ground, turned to stand up straight there
export const stand = (el, u) => { el.style.transform = `translate(${u * W}px, ${drop(u)}px) rotate(${Math.atan2(drop(u + 0.002) - drop(u - 0.002), 0.004 * W)}rad)`; };
export const roll = (u) => stand(sun, u);
// on every page but the first, the sun is where the visitor's own day is: five in the morning on the left, midnight on the right
if (!document.body.classList.contains("watch")) {
  const now = () => { const d = new Date(), h = d.getHours() + d.getMinutes() / 60; roll(h < 5 ? 0.94 : 0.06 + ((h - 5) / 19) * 0.88); };
  new ResizeObserver(() => { measure(); now(); }).observe(land); setInterval(now, 60000);
}
