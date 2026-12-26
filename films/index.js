import bus from "./bus.js?v=f92608c7"; import egg from "./egg.js?v=f92608c7"; import stairs from "./stairs.js?v=f92608c7"; import noon from "./noon.js?v=f92608c7";
import soon from "./soon.js?v=f92608c7"; import home from "./home.js?v=f92608c7"; import rain from "./rain.js?v=f92608c7"; import lights from "./lights.js?v=f92608c7";
import logo from "./logo.js?v=f92608c7"; import words from "./words.js?v=f92608c7"; import photos from "./photos.js?v=f92608c7"; import speaker from "./speaker.js?v=f92608c7"; import numbers from "./numbers.js?v=f92608c7"; import quote from "./quote.js?v=f92608c7";
import sale from "./sale.js?v=f92608c7"; import ticket from "./ticket.js?v=f92608c7"; import count from "./count.js?v=f92608c7"; import app from "./app.js?v=f92608c7"; import beats from "./beats.js?v=f92608c7"; import card from "./card.js?v=f92608c7";
import { vals, keys, E, CX, CY } from "./kit.js?v=f92608c7";
export const FILMS = [bus, egg, stairs, noon, soon, home, rain, lights]; // the day
export const TEMPLATES = [beats, logo, words, photos, speaker, numbers, quote, sale, ticket, count, app, card];
export const byId = Object.fromEntries([...FILMS, ...TEMPLATES].map((f) => [f.id, f]));
// A slow push in, so a finished layout never freezes. It starts and ends at nothing, which keeps the first and last frame.
for (const f of [card, logo, ticket, quote, sale, app, count, words]) { const draw = f.draw; f.draw = (c, t) => { const k = 1 + 0.07 * keys(t, [[0.9, 0], [6.3, 1, E.lin], [7.3, 0]]); c.save(); c.translate(CX, CY); c.scale(k, k); c.translate(-CX, -CY); const d = draw.call(f, c, t); c.restore(); return d; }; }
for (const f of Object.values(byId)) vals[f.id] = Object.fromEntries((f.fields || []).map((d) => [d.key, d.plain ?? d.value ?? null]));
