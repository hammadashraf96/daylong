import bus from "./bus.js?v=77aee419"; import egg from "./egg.js?v=77aee419"; import stairs from "./stairs.js?v=77aee419"; import noon from "./noon.js?v=77aee419";
import soon from "./soon.js?v=77aee419"; import home from "./home.js?v=77aee419"; import rain from "./rain.js?v=77aee419"; import lights from "./lights.js?v=77aee419";
import logo from "./logo.js?v=77aee419"; import words from "./words.js?v=77aee419"; import photos from "./photos.js?v=77aee419"; import speaker from "./speaker.js?v=77aee419"; import numbers from "./numbers.js?v=77aee419"; import quote from "./quote.js?v=77aee419";
import sale from "./sale.js?v=77aee419"; import ticket from "./ticket.js?v=77aee419"; import count from "./count.js?v=77aee419"; import app from "./app.js?v=77aee419"; import card from "./card.js?v=77aee419";
import { vals } from "./kit.js?v=77aee419";
export const FILMS = [bus, egg, stairs, noon, soon, home, rain, lights]; // the day
export const TEMPLATES = [logo, words, photos, speaker, numbers, quote, sale, ticket, count, app, card];
export const byId = Object.fromEntries([...FILMS, ...TEMPLATES].map((f) => [f.id, f]));
for (const f of Object.values(byId)) vals[f.id] = Object.fromEntries((f.fields || []).map((d) => [d.key, d.plain ?? d.value ?? null]));
