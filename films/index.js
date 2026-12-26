import bus from "./bus.js"; import egg from "./egg.js"; import stairs from "./stairs.js"; import noon from "./noon.js";
import soon from "./soon.js"; import home from "./home.js"; import rain from "./rain.js"; import lights from "./lights.js";
export const FILMS = [bus, egg, stairs, noon, soon, home, rain, lights];
export const byId = Object.fromEntries(FILMS.map((f) => [f.id, f]));
