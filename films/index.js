import bus from "./bus.js"; import egg from "./egg.js"; import stairs from "./stairs.js"; import noon from "./noon.js";
import soon from "./soon.js"; import home from "./home.js"; import rain from "./rain.js"; import lights from "./lights.js";
import logo from "./logo.js"; import words from "./words.js"; import photos from "./photos.js"; import speaker from "./speaker.js"; import numbers from "./numbers.js"; import quote from "./quote.js";
import sale from "./sale.js"; import ticket from "./ticket.js"; import count from "./count.js"; import app from "./app.js"; import card from "./card.js";
import { vals } from "./kit.js";
export const FILMS = [bus, egg, stairs, noon, soon, home, rain, lights]; // the day
export const TEMPLATES = [logo, words, photos, speaker, numbers, quote, sale, ticket, count, app, card];
export const byId = Object.fromEntries([...FILMS, ...TEMPLATES].map((f) => [f.id, f]));
for (const f of Object.values(byId)) vals[f.id] = Object.fromEntries((f.fields || []).map((d) => [d.key, d.plain ?? d.value ?? null]));
