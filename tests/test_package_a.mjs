// Pacchetto A v7.4: date uscite, in-arrivo automatico, Guarda in alto, conteggi.
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
const app = readFileSync(new URL("../js/app.js", import.meta.url), "utf8");
const css = readFileSync(new URL("../css/style.css", import.meta.url), "utf8");
const window = {};
new Function("window", readFileSync(new URL("../js/data-titles.js", import.meta.url), "utf8"))(window);
const titles = window.MARVEL_TITLES;
const doomsday = titles.find(t => t.id === "avengers-doomsday");
assert.equal(doomsday.releaseDate, "2026-12-16");

const start = app.indexOf("function dayDiff");
const end = app.indexOf("const store =");
const TITLES = titles, mcu = titles.filter(t => t.universe === "MCU");
const { dayDiff, releaseWhen, isUpcoming, countsLabel } =
  new Function("TITLES", "mcu", app.slice(start, end) + "; return {dayDiff, releaseWhen, isUpcoming, countsLabel};")(TITLES, mcu);

// Bug audit: 17 dicembre, uscita 16 dicembre -> uscito ieri, NON "esce oggi!"
assert.equal(releaseWhen("2026-12-16", new Date(2026, 11, 17, 23, 30)), "uscito ieri");
assert.equal(releaseWhen("2026-12-16", new Date(2026, 11, 16, 0, 5)), "esce oggi!");
assert.equal(releaseWhen("2026-12-16", new Date(2026, 11, 15, 23, 55)), "esce domani!");
assert.equal(dayDiff("2026-12-18", new Date(2026, 11, 16, 12)), 2);
assert.equal(releaseWhen("2026-12-10", new Date(2026, 11, 17)), "già uscito da 7 giorni");

// In arrivo automatico: prima sì, dal giorno dell'uscita no
assert.equal(isUpcoming(doomsday, new Date(2026, 11, 15)), true);
assert.equal(isUpcoming(doomsday, new Date(2026, 11, 16)), false);
assert.equal(isUpcoming(doomsday, new Date(2026, 11, 17)), false);

// Conteggi spiegati coerenti coi dati veri
assert.equal(mcu.length, 64);
assert.equal(titles.length, 90);
assert.match(countsLabel(), /titoli MCU guardabili/);
assert.match(countsLabel(), /90 in totale con Altri universi/);

// Guarda subito sotto il titolo: where-box prima di sinossi e scheda personale
const openTitle = app.slice(app.indexOf("function openTitle"), app.indexOf("function charWatchList"));
assert.ok(openTitle.indexOf("where-box") < openTitle.indexOf("lead-sm"), "Guarda prima della sinossi");
assert.ok(openTitle.indexOf("where-box") < openTitle.indexOf("personalTitleHtml"), "Guarda prima della scheda personale");
assert.match(app, /apre direttamente la pagina di questo titolo/);
assert.match(app, /cerca il titolo nell'app/);

// Backup con condivisione + messaggio dove finisce
assert.match(app, /navigator\.canShare\(\{ files: \[file\] \}\)/);
assert.match(app, /app File, in Download/);

// CSS: chip 44px, filtro personaggi libero, protagonista davanti
assert.match(css, /\.chip\{display:inline-flex;align-items:center;min-height:44px/);
assert.match(css, /#roleFilter\{flex:1 1 100%;flex-wrap:wrap;overflow-x:visible\}/);
assert.match(css, /\.cover-lead\{z-index:2\}/);
console.log("OK package A: date, in-arrivo automatico, Guarda in alto, conteggi, backup, CSS");
