// Pacchetto D v7.7: avvisi contenuti (spiritismo esplicito / temi occulti).
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
const app = readFileSync(new URL("../js/app.js", import.meta.url), "utf8");
const css = readFileSync(new URL("../css/style.css", import.meta.url), "utf8");
const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
const sw = readFileSync(new URL("../sw.js", import.meta.url), "utf8");
const window = {};
new Function("window", readFileSync(new URL("../js/data-titles.js", import.meta.url), "utf8"))(window);
new Function("window", readFileSync(new URL("../js/data-people.js", import.meta.url), "utf8"))(window);
const titles = window.MARVEL_TITLES, chars = window.MARVEL_CHARACTERS;
assert.equal(titles.length, 90);

// Classificazione estratta e provata davvero
const start = app.indexOf("const CONTENT_WARNING_LEVELS");
const end = app.indexOf("function refreshContentUI");
const esc = s => String(s ?? "");
const api = new Function("esc", app.slice(start, end) +
  "; return {CONTENT_WARNINGS, CHAR_CONTENT_WARNINGS, contentWarning, charContentWarning, isExplicitContent, visibleContent, hiddenExplicitCount, hiddenNote, contentWarningHtml, setHide(v){hideExplicitContent=v;}, setShow(v){showContentWarnings=v;}};")(esc);
const byId = new Map(titles.map(t => [t.id, t]));
const level = id => api.contentWarning(byId.get(id))?.level || null;

// Esplicito: riti / culti / patti veri
for (const id of ["agatha-all-along","moon-knight","werewolf-by-night","ironheart",
  "agents-of-shield","runaways","cloak-dagger","defenders","ghost-rider-film",
  "blade-trilogia","multiverse-madness"])
  assert.equal(level(id), "esplicito", id);
// Temi occulti/spirituali senza sedute esplicite
for (const id of ["wandavision","doctor-strange","black-panther","wakanda-forever",
  "echo","no-way-home","daredevil-netflix","iron-fist","legion","marvel-zombies"])
  assert.equal(level(id), "occulti", id);
// Magia fantasy / cosmico / tecnologia da soli: nessuna etichetta
for (const id of ["iron-man","thor","avengers","guardians-1","loki-s1","eternals",
  "spider-man-homecoming","captain-marvel","ant-man","deadpool-wolverine","big-hero-6"])
  assert.equal(level(id), null, id);
// Recenti non verificati: incertezza dichiarata, niente scene inventate
for (const id of ["avengers-doomsday","visionquest","wonder-man","spider-man-brand-new-day"])
  assert.equal(level(id), "incerto", id);
// Ogni id classificato esiste, livello e motivo validi e brevi
for (const [id, [lv, reason]] of Object.entries(api.CONTENT_WARNINGS)) {
  assert.ok(byId.has(id), id);
  assert.ok(["esplicito","occulti","incerto"].includes(lv), id);
  assert.ok(reason.length > 10 && reason.length < 110, id);
}
const charIds = new Set(chars.map(c => c.id));
for (const id of Object.keys(api.CHAR_CONTENT_WARNINGS)) assert.ok(charIds.has(id), id);
assert.equal(api.charContentWarning(chars.find(c => c.id === "agatha-harkness")).level, "esplicito");
assert.equal(api.charContentWarning(chars.find(c => c.id === "tony-stark")), null);

// Filtro: nasconde solo esplicito, conteggio dichiarato
api.setHide(false);
assert.equal(api.visibleContent(titles).length, 90);
api.setHide(true);
const visible = api.visibleContent(titles);
assert.ok(!visible.some(t => api.isExplicitContent(t)));
assert.ok(visible.some(t => t.id === "wandavision"), "temi occulti restano visibili");
assert.equal(api.hiddenExplicitCount(titles), 90 - visible.length);
assert.match(api.hiddenNote(3), /3 titoli nascosti dal filtro spiritismo esplicito/);
assert.equal(api.hiddenNote(0), "");
// Avvisi spenti: etichetta sparisce, filtro resta indipendente
api.setShow(false);
assert.equal(api.contentWarningHtml(byId.get("agatha-all-along")), "");
api.setShow(true);
assert.match(api.contentWarningHtml(byId.get("agatha-all-along")), /Spiritismo esplicito/);

// Predefiniti: avvisi accesi, nascondi spento; salvati e nel backup
assert.match(app, /um-content-warnings"\) !== "0"/);
assert.match(app, /um-hide-explicit"\) === "1"/);
assert.match(app, /contentWarnings: showContentWarnings/);
assert.match(app, /hideExplicitContent: !!obj\.hideExplicitContent/);
assert.match(html, /id="contentWarningsToggle" checked/);
assert.match(html, /id="hideExplicitToggle">/);
assert.match(html, /Nascondi spiritismo esplicito/);
// Etichetta prima di guardare: scheda, card, percorso, continua, ricerca, personaggio
assert.match(app, /contentWarningHtml\(t\)/);
assert.match(app, /contentWarningHtml\(next\)/, "Continua a guardare");
assert.match(app, /contentWarningText\(t\)/, "ricerca/fasi");
assert.match(app, /charWarningHtml\(c\)/, "scheda personaggio");
const openTitle = app.slice(app.indexOf("function openTitle"), app.indexOf("function charWatchList"));
assert.ok(openTitle.indexOf("contentWarningHtml(t)") < openTitle.indexOf("Dove guardarlo"),
  "avviso sopra Guarda nella scheda");
// Filtro applicato a liste, percorso/continua, ricerca, conteggi dichiarati
for (const fn of ["visibleContent(rawList)", "visibleContent(TITLES.filter", "orderedTitles(currentPath)"])
  assert.ok(app.includes(fn), fn);
assert.match(app, /titoli con spiritismo esplicito sono nascosti dal filtro/);
assert.match(app, /hiddenNote\(hiddenN\)/);
// Misure e versione
assert.match(css, /\.top-check\{[^}]*min-height:44px/);
assert.match(css, /\.content-warning\{/);
assert.match(html, /style\.css\?v=7\.15/);
assert.match(html, /app\.js\?v=7\.15/);
assert.match(html, /v7\.7 · Avvisi contenuti/);
assert.match(sw, /um-v7\.15-/);
assert.match(sw, /\?v=7\.15/);
console.log("OK package D: classificazione prudente, etichette prima di guardare, filtro con conteggi, predefiniti, backup, v7.7");
