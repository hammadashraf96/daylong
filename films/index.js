import bus from "./bus.js?v=550afd4e"; import egg from "./egg.js?v=550afd4e"; import stairs from "./stairs.js?v=550afd4e"; import noon from "./noon.js?v=550afd4e";
import soon from "./soon.js?v=550afd4e"; import home from "./home.js?v=550afd4e"; import rain from "./rain.js?v=550afd4e"; import lights from "./lights.js?v=550afd4e";
import logo from "./logo.js?v=550afd4e"; import words from "./words.js?v=550afd4e"; import photos from "./photos.js?v=550afd4e"; import speaker from "./speaker.js?v=550afd4e"; import numbers from "./numbers.js?v=550afd4e"; import quote from "./quote.js?v=550afd4e";
import sale from "./sale.js?v=550afd4e"; import ticket from "./ticket.js?v=550afd4e"; import count from "./count.js?v=550afd4e"; import app from "./app.js?v=550afd4e"; import card from "./card.js?v=550afd4e";
import { vals } from "./kit.js?v=550afd4e";
export const FILMS = [bus, egg, stairs, noon, soon, home, rain, lights]; // the day
export const TEMPLATES = [logo, words, photos, speaker, numbers, quote, sale, ticket, count, app, card];
export const byId = Object.fromEntries([...FILMS, ...TEMPLATES].map((f) => [f.id, f]));
for (const f of Object.values(byId)) vals[f.id] = Object.fromEntries((f.fields || []).map((d) => [d.key, d.plain ?? d.value ?? null]));
