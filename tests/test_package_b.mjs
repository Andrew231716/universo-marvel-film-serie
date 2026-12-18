// Pacchetto B v7.5: fluidità — liste a blocchi, sezioni pigre, immagini vicine.
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
const app = readFileSync(new URL("../js/app.js", import.meta.url), "utf8");
const art = readFileSync(new URL("../js/art.js", import.meta.url), "utf8");
const css = readFileSync(new URL("../css/style.css", import.meta.url), "utf8");
const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
const sw = readFileSync(new URL("../sw.js", import.meta.url), "utf8");

// Logica blocchi estratta e provata davvero
const start = app.indexOf("const PAGE_SIZE");
const end = app.indexOf("function applyPendingReveal");
const { PAGE_SIZE, shownCount, pageSlice, resetPage, expandToIndex, moreHtml } =
  new Function(app.slice(start, end) + "; return {PAGE_SIZE, shownCount, pageSlice, resetPage, expandToIndex, moreHtml};")();
assert.deepEqual(PAGE_SIZE, { timeline: 12, personaggi: 24, collegamenti: 20, percorsi: 20, altri: 12 });
const list = Array.from({ length: 64 }, (_, i) => i);
assert.equal(pageSlice("timeline", list).length, 12);
shownCount.timeline += PAGE_SIZE.timeline;
assert.equal(pageSlice("timeline", list).length, 24);
resetPage("timeline");
assert.equal(pageSlice("timeline", list).length, 12, "filtro/ricerca ripartono dal primo blocco");
// Ricerca oltre il primo blocco: espande fino all'elemento
expandToIndex("timeline", 63);
assert.ok(shownCount.timeline >= 64);
assert.match(moreHtml("personaggi", 77), /Mostrati 24 di 77/);
assert.match(moreHtml("personaggi", 77), /data-more="personaggi"/);
assert.match(moreHtml("altri", 12), /Mostrati 12 di 12/);
assert.doesNotMatch(moreHtml("altri", 12), /Mostra altri/);

// Ogni lista lunga è a blocchi con contenitore Mostra altri
for (const id of ["timelineMore", "charMore", "linkMore", "pathMore", "altriMore"])
  assert.ok(html.includes(`id="${id}"`), id);
for (const key of ["timeline", "personaggi", "collegamenti", "percorsi", "altri"])
  assert.ok(app.includes(`pageSlice("${key}"`), key);
assert.match(app, /revealTitleInLists/);
assert.match(app, /revealCharInList/);

// Sezioni renderizzate solo quando aperte: init non le disegna tutte
assert.match(app, /function ensureView\(view\)/);
assert.match(app, /renderedViews\.add\("home"\)/);
const initTail = app.slice(app.indexOf("setOrder(order);"), app.indexOf('document.addEventListener("DOMContentLoaded", init)'));
assert.doesNotMatch(initTail, /renderCharacters|renderGraph|renderLinkList|renderPhases|renderAltri|renderPath/);
const features = app.slice(app.indexOf("function initFeatures()"), app.indexOf("/* ================= Fase 2"));
assert.doesNotMatch(features, /renderQuiz\(\)|renderStats\(\)/);

// Immagini: lazy + async ovunque, osservatore vicino allo schermo, spazio riservato
assert.match(art, /rootMargin: "200px"/);
assert.ok((art.match(/loading="lazy" decoding="async"/g) || []).length >= 5);
assert.match(css, /content-visibility:auto/);
assert.match(css, /\.more-btn\{min-height:52px/);

// Versione coerente
assert.match(html, /style\.css\?v=7\.[56]/);
assert.match(html, /app\.js\?v=7\.[56]/);
assert.match(html, /v7\.5 · Fluidità/);
assert.match(sw, /um-v7\.[56]-/);
assert.match(sw, /\?v=7\.[56]/);
console.log("OK package B: blocchi, espansione ricerca, sezioni pigre, immagini vicine, v7.5");
