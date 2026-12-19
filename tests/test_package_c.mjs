// Pacchetto C v7.6: Continua a guardare vero + visti in blocco con Annulla.
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
const app = readFileSync(new URL("../js/app.js", import.meta.url), "utf8");
const css = readFileSync(new URL("../css/style.css", import.meta.url), "utf8");
const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
const sw = readFileSync(new URL("../sw.js", import.meta.url), "utf8");
const window = {};
new Function("window", readFileSync(new URL("../js/data-titles.js", import.meta.url), "utf8"))(window);
const titles = window.MARVEL_TITLES;
const mcu = titles.filter(t => t.universe === "MCU").sort((a, b) => a.release - b.release);

// Logica pura estratta e provata davvero
const start = app.indexOf("function continueState");
const end = app.indexOf("/* Fine logica pura Pacchetto C */");
const { continueState, bulkUntilIds, bulkChanged } =
  new Function(app.slice(start, end) + "; return {continueState, bulkUntilIds, bulkChanged};")();

// Nessun progresso: si inizia dal primo titolo del percorso
let st = continueState(mcu, new Set());
assert.equal(st.next.id, "iron-man");
assert.equal(st.seen, 0);
// Avanti nei progressi: niente più «Inizia da qui: Iron Man»
st = continueState(mcu, new Set(mcu.slice(0, 10).map(t => t.id)));
assert.equal(st.next.id, mcu[10].id);
assert.equal(st.seen, 10);
// Buchi nei visti: il prossimo è il primo non visto, conteggio vero
st = continueState(mcu, new Set([mcu[0].id, mcu[2].id, mcu[5].id]));
assert.equal(st.next.id, mcu[1].id);
assert.equal(st.seen, 3);
// Tutto visto: nessun prossimo
st = continueState(mcu, new Set(mcu.map(t => t.id)));
assert.equal(st.next, null);
assert.equal(st.seen, st.total);

// «Visti fino a qui»: lui e tutti i precedenti, nell'ordine dichiarato
const until = bulkUntilIds(mcu, mcu[4].id);
assert.deepEqual(until, mcu.slice(0, 5).map(t => t.id));
assert.deepEqual(bulkUntilIds(mcu, "non-esiste"), []);
// Conteggio cambiati: già visti esclusi, in entrambi i sensi (fase vista/non vista)
assert.deepEqual(bulkChanged(until, new Set([mcu[0].id, mcu[1].id]), true), until.slice(2));
assert.deepEqual(bulkChanged(until, new Set([mcu[0].id, mcu[1].id]), false), until.slice(0, 2));
assert.deepEqual(bulkChanged(until, new Set(until), true), []);
// Fase intera dai dati veri: Fase 1 guardabile completa
const fase1 = mcu.filter(t => t.phase === 1);
assert.ok(fase1.length >= 6);
assert.equal(bulkChanged(fase1.map(t => t.id), new Set(), true).length, fase1.length);

// Scheda Home: Guarda in evidenza, Segna visto rapido, spoiler rispettato
const cont = app.slice(app.indexOf("function renderContinue"), app.indexOf("/* ---------- 2. Recap"));
assert.match(cont, /Continua a guardare/);
assert.match(cont, /watchLinksHtml\(next\)/, "Guarda nella scheda Home");
assert.match(cont, /✓ Segna visto/);
assert.match(cont, /whyText\(next\)/, "testo anti-spoiler, non why grezzo");
assert.doesNotMatch(cont, /next\.why/);
assert.match(cont, /Esplora Altri universi/, "caso completato");
assert.match(cont, /orderedTitles\(currentPath\)/, "percorso scelto salvato");
assert.match(app, /localStorage\.setItem\("um-path", currentPath\)/);

// Blocco ovunque serve + conferma conteggio + Annulla con snapshot
for (const ctx of ["timeline", "percorsi", "altri", "scheda"])
  assert.ok(app.includes(`"${ctx}"`), ctx);
assert.match(app, /data-bulk-until/);
assert.match(app, /data-bulk-phase/);
assert.match(app, /Segna Fase \$\{p\.phase\} come vista/);
assert.match(app, /Segna Fase \$\{p\.phase\} come non vista/);
assert.match(app, /confirm\(confirmText\.replace\("\{n\}"/);
assert.match(app, /snapshotProgress\(\)/);
assert.match(app, /bulkUndoSnapshot/);
assert.match(html, /id="bulkToast"/);
assert.match(html, /id="bulkUndo"/);
// Sincronizzazione immediata di tutte le superfici
const refresh = app.slice(app.indexOf("function refreshWatchedUI"), app.indexOf("/* ---------- Timeline"));
for (const fn of ["renderTimeline", "renderPath", "updateProgress", "renderStats", "renderPhases", "renderAltri", "renderContinue", "renderBadges", "renderMyList", "renderCompare"])
  assert.ok(refresh.includes(fn), fn);
// Titoli in arrivo esclusi da Continua e blocco
assert.match(app, /orderedTitles\(currentPath\)/);
assert.match(app, /watchableMcu\(\)\.filter\(t => t\.phase === phase\)/);
assert.match(app, /if \(!t \|\| isUpcoming\(t\)\) return;/);

// Misure a dito e versione coerente
assert.match(css, /\.bulk-btn\{[^}]*min-height:44px/);
assert.match(css, /\.bulk-toast\{position:fixed/);
assert.match(html, /style\.css\?v=7\.14/);
assert.match(html, /app\.js\?v=7\.14/);
assert.match(html, /v7.6 · Continua a guardare/);
assert.match(sw, /um-v7\.14-/);
assert.match(sw, /\?v=7\.14/);
console.log("OK package C: prossimo titolo, casi limite, blocco fino a qui/fase, conferma+Annulla, spoiler, v7.6");
