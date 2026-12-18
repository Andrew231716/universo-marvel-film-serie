// Pacchetto G tappa 2 v7.11: percorso unico Universo completo (MCU + Altri universi).
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
const app = readFileSync(new URL("../js/app.js", import.meta.url), "utf8");
const css = readFileSync(new URL("../css/style.css", import.meta.url), "utf8");
const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
const sw = readFileSync(new URL("../sw.js", import.meta.url), "utf8");
const window = {};
new Function("window", readFileSync(new URL("../js/data-titles.js", import.meta.url), "utf8"))(window);
const titles = window.MARVEL_TITLES;
assert.equal(titles.length, 90, "90 titoli in totale");
assert.equal(titles.filter(t => t.universe === "MCU").length, 64, "64 MCU");
assert.equal(titles.filter(t => t.universe !== "MCU").length, 26, "26 Altri universi");

// Ordine completo estratto ed eseguito davvero sui dati veri
const start = app.indexOf("function completeTitles");
const end = app.indexOf("/* Fine logica pura percorso completo */");
assert.ok(start > -1 && end > start, "completeTitles presente");
const completeTitles = new Function(app.slice(start, end) + "; return completeTitles;")();
const full = completeTitles(titles);
assert.equal(full.length, 90, "percorso completo: tutti i 90 titoli");
assert.equal(new Set(full.map(t => t.id)).size, 90, "nessun duplicato");
// Anno di prima uscita non decrescente; raggruppati nell'anno del primo titolo
for (let i = 1; i < full.length; i++)
  assert.ok(full[i].year >= full[i - 1].year, `ordine per anno: ${full[i - 1].id} -> ${full[i].id}`);
assert.equal(full[0].id, "x-men-animata", "si parte dal 1992 (X-Men animata)");
assert.equal(full[1].id, "blade-trilogia", "Blade (1998) secondo");
assert.equal(full.findIndex(t => t.id === "iron-man"), 8, "Iron Man dopo i titoli pre-MCU");
// A parità di anno: MCU in ordine di uscita prima degli Altri universi
const y2015 = full.filter(t => t.year === 2015).map(t => t.id);
assert.deepEqual(y2015.slice(0, 2), ["avengers-age-ultron", "ant-man"], "2015: prima MCU");
assert.ok(y2015.indexOf("daredevil-netflix") > y2015.indexOf("ant-man"), "2015: Altri dopo MCU");
// Deterministico e non muta l'input
assert.deepEqual(completeTitles(titles).map(t => t.id), full.map(t => t.id));
assert.equal(titles[0].id, "iron-man", "input non mutato");

// Prossimo passo e blocco sul percorso completo (logica pura Pacchetto C)
const cStart = app.indexOf("function continueState");
const cEnd = app.indexOf("/* Fine logica pura Pacchetto C */");
const { continueState, bulkUntilIds, bulkChanged } =
  new Function(app.slice(cStart, cEnd) + "; return {continueState, bulkUntilIds, bulkChanged};")();
let st = continueState(full, new Set());
assert.equal(st.next.id, "x-men-animata");
assert.equal(st.total, 90);
st = continueState(full, new Set(full.slice(0, 9).map(t => t.id)));
assert.equal(st.next.id, full[9].id, "prossimo dopo i primi 9");
const until = bulkUntilIds(full, "iron-man");
assert.equal(until.length, 9, "visti fino a Iron Man = lui + 8 precedenti (pre-MCU inclusi)");
assert.ok(until.includes("blade-trilogia") && until.includes("x-men-fox"));
assert.equal(bulkChanged(until, new Set(["iron-man"]), true).length, 8, "già visti esclusi dal conteggio");

// Percorso scelto ovunque: tab, Continua, routing, salvataggio, backup
assert.match(html, /data-path="completo"[^>]*>Universo completo</, "tab Universo completo in Percorsi");
assert.match(html, /id="pathSummary"/, "riepilogo progressi percorso");
assert.match(app, /completo: "Universo completo: tutti i 90 titoli/, "criterio dichiarato in app");
assert.match(app, /Non è un ordine ufficiale/, "onestà sull'ordine");
assert.match(app, /else if \(mode === "completo"\) list = completeTitles\(TITLES\.filter\(t => !isUpcoming\(t\)\)\)/,
  "Continua esclude gli in arrivo");
assert.match(app, /completo: "Universo completo \(MCU \+ Altri universi\)"/, "etichetta Continua");
assert.match(app, /<option value="completo"[^>]*>Universo completo<\/option>/, "selettore Continua");
assert.match(app, /Hai visto tutto l'Universo completo/, "caso completato dedicato");
assert.match(app, /\["uscita", "cronologico", "essenziale", "personaggio", "completo"\]\.includes\(savedPath\)/,
  "percorso completo salvato e ricaricato");
assert.match(app, /\["uscita","cronologico","essenziale","personaggio","completo"\]\.includes\(path\)/,
  "routing #/percorsi?percorso=completo");
assert.match(app, /\["uscita", "cronologico", "essenziale", "personaggio", "completo"\]\.includes\(obj\.path\) \? obj\.path : "uscita"/,
  "backup: completo accettato, vecchi backup -> percorso predefinito esistente");

// Blocco coerente: da Percorsi/scheda segue il percorso completo, non solo Altri/MCU
const bulk = app.slice(app.indexOf("function bulkContext"), app.indexOf("document.addEventListener(\"click\"", app.indexOf("function bulkContext")));
assert.match(bulk, /if \(context === "percorsi"\)\s*return \{ list: orderedTitles\(currentPath\)/, "blocco da Percorsi = percorso scelto");
assert.match(bulk, /currentPath === "completo"/, "blocco da scheda segue Universo completo");
assert.match(app, /snapshotProgress\(\)/, "Annulla con snapshot intatto");

// Percorsi: prossimo evidenziato, etichetta universo/fase, tempo stimato, vai al prossimo
const rp = app.slice(app.indexOf("function renderPath"), app.indexOf("function updateProgress"));
assert.match(rp, /path-next/, "prossimo passo evidenziato");
assert.match(rp, /▶ Prossimo passo/, "badge prossimo passo");
assert.match(rp, /MCU · Fase/, "etichetta MCU/fase per riga");
assert.match(rp, /Altri universi/, "etichetta Altri universi per riga");
assert.match(rp, /titoli guardabili visti/, "progressi visti/guardabili");
assert.match(rp, /tempo stimato per finire/, "tempo stimato");
assert.match(rp, /hiddenNote\(hiddenN\)/, "filtro spiritismo dichiarato nel riepilogo");
assert.match(rp, /whyText\(t\)/, "anti-spoiler nelle righe");
assert.match(rp, /contentWarningHtml\(t\)/, "avvisi contenuti nelle righe");
assert.match(app, /data-path-next/, "vai al prossimo passo");
assert.match(app, /expandToIndex\("percorsi", idx\)/, "espande i blocchi fino al prossimo");
assert.match(css, /\.path-list li\.path-next\{/, "evidenza prossimo in CSS");
assert.match(css, /html\[data-theme="chiaro"\] \.path-summary/, "riepilogo in tema chiaro");
assert.match(css, /#pathTabs \.seg\{min-height:44px;/, "tab a misura di dito");

// Versione coerente
assert.match(html, /style\.css\?v=7\.12/);
assert.match(html, /app\.js\?v=7\.12/);
assert.match(html, /v7\.11 · Universo completo/);
assert.match(sw, /um-v7\.12-/);
assert.match(sw, /\?v=7\.12/);
console.log("OK package G2: Universo completo 90 titoli ordine dichiarato, prossimo/blocco, Continua, routing/backup, v7.11");
