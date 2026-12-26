// shared by the tools: a tiny static server and a browser
import http from "node:http"; import fs from "node:fs"; import path from "node:path"; import { createRequire } from "node:module";
export const ROOT = path.resolve(import.meta.dirname ?? path.dirname(new URL(import.meta.url).pathname), "..");
// SAFARI=1 runs the tests in WebKit, the engine Safari uses
export const SAFARI = !!process.env.SAFARI;
// the version tools/pages.py put on every import
export const VER = fs.readFileSync(ROOT + "/cut.js", "utf8").match(/\?v=\w+/)[0];
const T = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".webp": "image/webp", ".woff2": "font/woff2", ".mp4": "video/mp4", ".png": "image/png" };
export const serve = () => new Promise((ok) => { const s = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split("?")[0]).replace(/^\/daylong/, ""); if (p.endsWith("/")) p += "index.html"; const f = path.join(ROOT, p); if (!f.startsWith(ROOT) || !fs.existsSync(f)) { r.writeHead(404, { "content-type": "text/html" }); return r.end(fs.existsSync(ROOT + "/404.html") ? fs.readFileSync(ROOT + "/404.html") : ""); } r.writeHead(200, { "content-type": T[path.extname(f)] || "application/octet-stream" }); fs.createReadStream(f).pipe(r); }); s.listen(0, "127.0.0.1", () => ok({ url: `http://127.0.0.1:${s.address().port}/daylong/`, close: () => s.close() })); });
export const browser = async () => { const { chromium, webkit } = createRequire(process.env.PLAYWRIGHT_FROM || import.meta.url)("playwright-core"); const b = await (SAFARI ? webkit : chromium).launch({ executablePath: (SAFARI ? process.env.WEBKIT : process.env.CHROME) || undefined }), ctx = b.newContext.bind(b); b.newContext = async (o) => { const x = await ctx(o); await x.addInitScript(`window.VER = "${VER}"`); return x; }; b.newPage = async (o) => (await b.newContext(o)).newPage(); return b; };
