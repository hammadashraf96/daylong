import bus from "./bus.js?v=84842c89"; import egg from "./egg.js?v=84842c89"; import stairs from "./stairs.js?v=84842c89"; import noon from "./noon.js?v=84842c89";
import soon from "./soon.js?v=84842c89"; import home from "./home.js?v=84842c89"; import rain from "./rain.js?v=84842c89"; import lights from "./lights.js?v=84842c89";
import logo from "./logo.js?v=84842c89"; import words from "./words.js?v=84842c89"; import photos from "./photos.js?v=84842c89"; import speaker from "./speaker.js?v=84842c89"; import numbers from "./numbers.js?v=84842c89"; import quote from "./quote.js?v=84842c89";
import sale from "./sale.js?v=84842c89"; import ticket from "./ticket.js?v=84842c89"; import count from "./count.js?v=84842c89"; import app from "./app.js?v=84842c89"; import beats from "./beats.js?v=84842c89"; import card from "./card.js?v=84842c89";
import { vals, keys, E, CX, CY } from "./kit.js?v=84842c89";
export const FILMS = [bus, egg, stairs, noon, soon, home, rain, lights]; // the day
export const TEMPLATES = [beats, logo, words, photos, speaker, numbers, quote, sale, ticket, count, app, card];
export const byId = Object.fromEntries([...FILMS, ...TEMPLATES].map((f) => [f.id, f]));
// A slow push in, so a finished layout never freezes. It starts and ends at nothing, which keeps the first and last frame.
for (const f of [card, logo, ticket, quote, sale, app, count, words]) { const draw = f.draw; f.draw = (c, t) => { const k = 1 + 0.07 * keys(t, [[0.9, 0], [6.3, 1, E.lin], [7.3, 0]]); c.save(); c.translate(CX, CY); c.scale(k, k); c.translate(-CX, -CY); const d = draw.call(f, c, t); c.restore(); return d; }; }
for (const f of Object.values(byId)) vals[f.id] = Object.fromEntries((f.fields || []).map((d) => [d.key, d.plain ?? d.value ?? null]));
