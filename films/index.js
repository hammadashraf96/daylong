import bus from "./bus.js"; import egg from "./egg.js"; import stairs from "./stairs.js"; import noon from "./noon.js";
import soon from "./soon.js"; import home from "./home.js"; import rain from "./rain.js"; import lights from "./lights.js"; import card from "./card.js";
export const FILMS = [bus, egg, stairs, noon, soon, home, rain, lights];
// the card is a template, not part of the day, so it is only in this list
export const byId = Object.fromEntries([...FILMS, card].map((f) => [f.id, f]));
