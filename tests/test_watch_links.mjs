// Pulsanti Guarda legali v7.15: solo Disney+/Netflix/Prime/HBO Max,
// link ufficiali, niente schemi custom, nessun aggregatore esterno.
// Titoli senza streaming (es. al cinema): nessun pulsante, testo chiaro.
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
const { watchLinks, watchLinksHtml, DISNEY_EXACT } =
  new Function("esc", app.slice(start, end) + "; return {watchLinks, watchLinksHtml, DISNEY_EXACT};")(esc);
assert.equal(Object.keys(DISNEY_EXACT).length, 60);
const ALLOWED_HOSTS = ["www.disneyplus.com", "www.netflix.com", "www.primevideo.com", "www.hbomax.com"];
const ALLOWED_LABELS = ["▶ Disney+", "▶ Disney+ · cerca il titolo", "▶ Netflix", "▶ Prime Video", "▶ HBO Max"];
let withLinks = 0, withoutLinks = [];
for (const t of titles) {
  const links = watchLinks(t);
  if (links.length) withLinks++; else withoutLinks.push(t.id);
  for (const l of links) {
    const u = new URL(l.url);
    assert.equal(u.protocol, "https:", t.id + " " + l.url);
    assert.ok(ALLOWED_HOSTS.includes(u.hostname), t.id + " host non consentito: " + u.hostname);
    assert.ok(ALLOWED_LABELS.includes(l.label), t.id + " etichetta non consentita: " + l.label);
  }
  const rendered = watchLinksHtml(t);
  for (const l of links) assert.ok(rendered.includes('href="' + l.url + '"'), t.id + " pulsante mancante");
  if (!links.length) {
    assert.ok(!rendered.includes("<a "), t.id + " nessun pulsante morto");
    assert.match(rendered, /Nessun pulsante streaming per ora/, t.id);
  }
}
assert.equal(titles.length, 90);
assert.equal(withLinks, 89, "89 titoli con almeno un pulsante streaming");
assert.deepEqual(withoutLinks, ["avengers-doomsday"], "solo Doomsday (al cinema) senza pulsante");
const byId = id => titles.find(t => t.id === id);
assert.match(watchLinks(byId("iron-man"))[0].url, /disneyplus\.com\/it-it\/movies\/wd\/6aM2a8mZATiu/);
assert.ok(!watchLinks(byId("spider-man-brand-new-day")).some(l => l.label.includes("Disney")));
assert.ok(watchLinks(byId("spider-man-brand-new-day")).some(l => l.label.includes("Prime")));
assert.deepEqual(watchLinks(byId("avengers-doomsday")), []);
assert.match(watchLinksHtml(byId("avengers-doomsday")), /è al cinema/);
// Gli altri servizi restano presenti come prima
const labels = titles.flatMap(t => watchLinks(t).map(l => l.label));
assert.equal(labels.filter(l => l === "▶ Disney+").length, 60);
assert.equal(labels.filter(l => l === "▶ Disney+ · cerca il titolo").length, 27);
assert.equal(labels.filter(l => l === "▶ Netflix").length, 9);
assert.equal(labels.filter(l => l === "▶ Prime Video").length, 10);
assert.equal(labels.filter(l => l === "▶ HBO Max").length, 5);
assert.match(css, /\.watch-link\{[^}]*min-height:44px/);
assert.match(html, /v7\.15 · Pulsanti Guarda semplificati/);
assert.match(html, /v7\.[56] · (fluidità|Continua a guardare)/);
assert.match(sw, /um-v7\.15-/);
console.log("OK watch links v7.15:", titles.length, "titoli,", withLinks, "con pulsante,", withoutLinks.length, "senza (al cinema),", Object.keys(DISNEY_EXACT).length, "link Disney+ esatti");
