// Plays a list of films back to back on a canvas, with live sound. Time is one number, so seeking is free.
import { TALL, VIEW, song, look, DUR, YELLOW, TAU } from "./films/kit.js?v=1cdc2815";
import { play as playCues } from "./films/sound.js?v=1cdc2815";
export const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
export const paint = (f) => { const r = document.documentElement.style; r.setProperty("--bg", f.bg); r.setProperty("--ink", f.ink); document.querySelector('meta[name="theme-color"]')?.setAttribute("content", f.bg); };
// how long sound takes to reach the ear: about a fifth of a second on wireless headphones. Capped, in case a device reports nonsense.
export const lag = (ac) => Math.min(0.4, ac.outputLatency || 0);
export class Player extends EventTarget {
  constructor(canvas, list) {
    super(); Object.assign(this, { canvas, list, t: 0, playing: false, sound: false, speed: 1, fx: true, music: null, workings: false, loop: true, cur: -1, seen: true });
    this.g = canvas.getContext("2d");
    new ResizeObserver(() => requestAnimationFrame(() => this.size())).observe(canvas); /* next frame: resizing inside the callback makes Safari report an error */
    new IntersectionObserver(([e]) => { this.seen = e.isIntersecting; }).observe(canvas);
    document.addEventListener("visibilitychange", () => { if (document.hidden && this.playing) { this.pause(); this.auto = true; } else if (!document.hidden && this.auto) { this.auto = false; this.play(); } });
  }
  size() { const c = this.canvas, w = Math.min(TALL ? 1080 : 1920, Math.round(c.clientWidth * Math.min(2, devicePixelRatio || 1))), h = Math.round((w * VIEW.h) / VIEW.w); if (w && (w !== c.width || h !== c.height)) { c.width = w; c.height = h; this.draw(); } }
  get length() { return this.list.length * DUR; }
  get index() { return Math.min(this.list.length - 1, Math.floor(this.t / DUR)); }
  get film() { return this.list[this.index]; }
  setList(list, t = 0) { this.list = list; this.cur = -1; this.seek(t); }
  say(n) { this.dispatchEvent(new Event(n)); }
  draw() {
    const f = this.film; if (!f) return; const g = this.g, k = this.canvas.width / VIEW.w, t = this.t - this.index * DUR;
    if (f.joins) { let a = this.index, z = a; while (this.list[a - 1] === f) a--; while (this.list[z + 1] === f) z++; song.start = a * DUR; song.at = (this.index - a) * DUR; song.len = (z - a + 1) * DUR; }
    look(g, k); const d = f.draw(g, t);
    if (this.workings) this.drawWorkings(f, t, d);
    if (this.cur !== this.index) { this.cur = this.index; this.say("film"); this.cue(); }
    this.say("time");
  }
  // the path the disc takes, one ring every twelfth of a second, and where it must be at each end
  drawWorkings(f, t, d) {
    const g = this.g; this.ghost ??= new Map(); let P = this.ghost.get(f.id);
    if (!P) { const c = document.createElement("canvas"); c.width = 16; c.height = 9; const q = c.getContext("2d"); P = []; for (let s = 0; s <= DUR; s += 1 / 12) { q.save(); P.push(f.draw(q, s)); q.restore(); } this.ghost.set(f.id, P); }
    g.save(); g.lineWidth = 3; g.strokeStyle = f.ink; P.forEach((p, i) => { const near = Math.abs(i / 12 - t); if (near > 0.9) return; g.globalAlpha = (1 - near / 0.9) * 0.8; g.beginPath(); g.arc(p.x, p.y, p.r, 0, TAU); g.stroke(); });
    g.globalAlpha = 1; g.lineWidth = 5; g.beginPath(); P.forEach((p, i) => (i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y))); g.stroke();
    g.setLineDash([14, 12]); g.lineWidth = 3; g.beginPath(); g.moveTo(960, 400); g.lineTo(960, 680); g.moveTo(820, 540); g.lineTo(1100, 540); g.stroke(); g.setLineDash([]);
    g.fillStyle = YELLOW; g.beginPath(); g.arc(d.x, d.y, 12, 0, TAU); g.fill(); g.strokeStyle = "#111"; g.lineWidth = 4; g.stroke(); g.restore();
  }
  tick = (now) => {
    if (!this.playing) return; const dt = Math.max(0, Math.min(0.1, (now - this.last) / 1000)); /* the first frame can be stamped before play() was called */ this.last = now;
    if (this.seen || this.sound) { let n = this.song && this.speed === 1 && this.ac.state === "running" ? Math.max(this.t, this.ac.currentTime - this.zero - (this.out ? 0 : lag(this.ac))) : this.t + dt * this.speed, /* with a song, its clock leads: the picture may drop frames but never drifts off the beat */ wrap = false; if (n >= this.length) { if (!this.loop) { this.t = this.length - 1e-4; this.draw(); this.pause(); return; } n %= this.length; this.cur = -1; wrap = true; } this.t = n; this.draw(); if (wrap) this.tune(); }
    requestAnimationFrame(this.tick);
  };
  play() { if (this.playing) return; if (!this.loop && this.t >= this.length - 0.01) this.t = 0; if (this.sound && this.ac.state !== "running") this.ac.resume().catch(() => {}); /* iPhones stop the sound after a call or a locked screen */ this.playing = true; this.last = performance.now(); this.cue(); this.tune(); this.say("state"); requestAnimationFrame(this.tick); }
  pause() { this.playing = false; this.hush(); this.tune(); this.say("state"); }
  toggle() { this.auto = false; this.playing ? this.pause() : this.play(); }
  seek(t) { this.t = Math.max(0, Math.min(this.length - 1e-4, t)); this.draw(); this.cue(); this.tune(); }
  hush() { if (this.bus) { const b = this.bus; b.gain.setTargetAtTime(0, this.ac.currentTime, 0.02); setTimeout(() => b.disconnect(), 200); this.bus = null; } }
  cue() { this.hush(); if (!this.sound || !this.playing || this.speed !== 1 || !this.fx) return; const off = this.t - this.index * DUR; this.bus = this.ac.createGain(); this.bus.gain.value = 0.8; this.bus.connect(this.out ?? this.ac.destination); playCues(this.ac, this.bus, this.film.cues, this.ac.currentTime - off + 0.02, off); }
  async setSound(on) { this.sound = on; if (on) { if (navigator.audioSession) navigator.audioSession.type = "playback"; /* or an iPhone on silent plays nothing */ if (!this.ac) { this.ac = new AudioContext(); this.ac.onstatechange = () => this.ac.state === "running" && this.playing && this.tune(); /* after a call the song picks up where the picture is */ } await this.ac.resume(); } this.cue(); this.tune(); this.say("state"); }
  // the customer's own track runs under the whole cut, from the matching point
  tune() { this.song?.stop(); this.song = null; if (!this.music || !this.sound || !this.playing) return; const s = this.ac.createBufferSource(), g = this.ac.createGain(); g.gain.value = 0.7; s.buffer = this.music; s.loop = true; s.connect(g).connect(this.out ?? this.ac.destination); s.start(0, (song.from + this.t) % this.music.duration); this.zero = this.ac.currentTime - this.t; this.song = s; }
}
// buttons that every page's player shares
export const wire = (p, root = document) => {
  const q = (n) => root.querySelector(`[data-do="${n}"]`), pl = q("play"), so = q("sound"), fs = q("full");
  const up = () => { if (pl) { pl.textContent = p.playing ? "Pause" : "Play"; } if (so) { so.textContent = p.sound ? "Sound on" : "Sound off"; so.setAttribute("aria-pressed", p.sound); } };
  pl?.addEventListener("click", () => p.toggle()); so?.addEventListener("click", () => p.setSound(!p.sound)); p.addEventListener("state", up); up();
  p.canvas.addEventListener("click", () => p.toggle());
  if (fs) { if (!p.canvas.requestFullscreen) fs.hidden = true; else fs.addEventListener("click", () => p.canvas.requestFullscreen()); }
  addEventListener("keydown", (e) => { if (e.code === "Space" && !/^(BUTTON|INPUT|A|TEXTAREA)$/.test(e.target.tagName)) { e.preventDefault(); p.toggle(); } });
  if (!still) p.play();
};
