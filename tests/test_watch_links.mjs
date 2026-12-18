// Pulsanti Guarda legali: provider giusti, link ufficiali, niente schemi custom.
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
const app = readFileSync(new URL("../js/app.js", import.meta.url), "utf8");
const css = readFileSync(new URL("../css/style.css", import.meta.url), "utf8");
const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
const sw = readFileSync(new URL("../sw.js", import.meta.url), "utf8");
const window = {};
new Function("window", readFileSync(new URL("../js/data-titles.js", import.meta.url), "utf8"))(window);
const titles = window.MARVEL_TITLES;
const esc = s => String(s);
const start = app.indexOf("function watchWhere");
const end = app.indexOf("/* ---------- Dettagli");
const { watchLinks, DISNEY_EXACT } = new Function("esc", app.slice(start, end) + "; return {watchLinks, DISNEY_EXACT};")(esc);
assert.equal(Object.keys(DISNEY_EXACT).length, 60);
for (const t of titles) {
  const links = watchLinks(t);
  assert.ok(links.length >= 1, t.id);
  for (const l of links) assert.match(l.url, /^https:\/\/(www\.disneyplus\.com|www\.netflix\.com|www\.primevideo\.com|www\.hbomax\.com|www\.justwatch\.com)\//, t.id + " " + l.url);
  assert.ok(links.some(l => l.label.includes("JustWatch")), t.id);
}
const byId = id => titles.find(t => t.id === id);
assert.match(watchLinks(byId("iron-man"))[0].url, /disneyplus\.com\/it-it\/movies\/wd\/6aM2a8mZATiu/);
assert.ok(!watchLinks(byId("spider-man-brand-new-day")).some(l => l.label.includes("Disney")));
assert.ok(watchLinks(byId("spider-man-brand-new-day")).some(l => l.label.includes("Prime")));
assert.deepEqual(watchLinks(byId("avengers-doomsday")).map(l => l.label), ["JustWatch Italia"]);
assert.match(css, /\.watch-link\{[^}]*min-height:44px/);
assert.match(html, /v7\.[56] · (fluidità|Continua a guardare)/);
assert.match(sw, /um-v7\.[56]/);
console.log("OK watch links:", titles.length, "titoli,", Object.keys(DISNEY_EXACT).length, "link Disney+ esatti");
