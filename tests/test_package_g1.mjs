// Pacchetto G tappa 1 v7.10: menu completo col pollice.
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
const app = readFileSync(new URL("../js/app.js", import.meta.url), "utf8");
const css = readFileSync(new URL("../css/style.css", import.meta.url), "utf8");
const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
const sw = readFileSync(new URL("../sw.js", import.meta.url), "utf8");

const VIEWS = ["home","timeline","personaggi","collegamenti","fasi","percorsi","mia-lista","planner","quiz","traguardi","confronto","altri","uscite","aiuto"];
// Foglio menu con tutte le 14 sezioni, icone+etichette
const sheet = html.slice(html.indexOf('id="menuSheet"'), html.indexOf('id="bulkToast"'));
assert.ok(sheet.length > 500, "foglio menu presente");
for (const v of VIEWS) assert.ok(sheet.includes(`data-nav="${v}"`), "menu contiene " + v);
assert.equal((sheet.match(/data-nav=/g) || []).length, 14, "esattamente 14 voci menu");
for (const label of ["Home","Timeline","Personaggi","Collegamenti","Fasi &amp; Saghe","Percorsi","La mia lista","Maratona","Quiz","Traguardi","Confronto","Altri universi","Prossime uscite","Aiuto &amp; Novità"])
  assert.ok(sheet.includes(label), "etichetta " + label);
assert.match(html, /id="menuBtn"[^>]*aria-haspopup="dialog"[^>]*aria-expanded="false"[^>]*aria-controls="menuSheet"/);
assert.match(html, /id="menuSheet"[^>]*role="dialog"[^>]*aria-modal="true"/);
assert.match(html, /id="menuClose"[^>]*aria-label="Chiudi il menu"/);
assert.match(html, /id="menuSearch"/, "ricerca accessibile dal menu");
// Barra inferiore: 5 scorciatoie mantenute + Tutte
const bottom = html.slice(html.indexOf('class="bottomnav"'), html.indexOf('id="menuSheet"'));
for (const v of ["home","timeline","personaggi","collegamenti","percorsi"])
  assert.ok(bottom.includes(`data-nav="${v}"`), "scorciatoia " + v);
assert.ok(bottom.includes('id="menuBtn"') && bottom.includes("<span>Tutte</span>"), "pulsante Tutte");
// Apertura/chiusura, Escape, backdrop, ricerca, nessuna trappola cronologia
assert.match(app, /function openMenuSheet\(\)/);
assert.match(app, /function closeMenuSheet\(\)/);
assert.match(app, /initMenuSheet\(\);/);
assert.match(app, /e\.key === "Escape" && !\$\("#menuSheet"\)\?\.hidden/);
assert.match(app, /e\.target\.id === "menuSheet"/);
assert.match(app, /menuSearch.*closeMenuSheet\(\); openSearch\(\)/s);
assert.ok(!/menuSheet[\s\S]{0,400}pushState/.test(app), "menu non crea voci cronologia");
// Sezione attuale evidenziata anche nel foglio e pulsante Tutte fuori dalle 5
assert.match(app, /\$\$\("\[data-nav\]"\)\.forEach/);
assert.match(app, /menuBtn\.classList\.toggle\("active", !\["home","timeline","personaggi","collegamenti","percorsi"\]\.includes\(view\)\)/);
assert.match(app, /closeMenuSheet\(\);/, "show chiude il menu");
// CSS: griglia, pulsanti grandi, safe-area, chiaro, splash breve non bloccante
assert.match(css, /\.menu-grid\{display:grid;grid-template-columns:repeat\(3,1fr\)/);
assert.match(css, /\.menu-grid button\{min-height:76px/);
assert.match(css, /\.menu-sheet\{[^}]*env\(safe-area-inset-bottom\)/);
assert.match(css, /\.menu-card\{[^}]*overflow-y:auto[^}]*-webkit-overflow-scrolling:touch/);
assert.match(css, /html\[data-theme="chiaro"\] \.menu-card/);
assert.match(css, /\.splash\{animation:splash-out \.45s ease \.4s forwards;pointer-events:none\}/);
// Versione
assert.match(html, /style\.css\?v=7\.15/);
assert.match(html, /app\.js\?v=7\.15/);
assert.match(html, /v7\.10 · Menu completo col pollice/);
assert.match(sw, /um-v7\.15-/);
assert.match(sw, /\?v=7\.15/);
console.log("OK package G1: menu 14 sezioni col pollice, 5 scorciatoie + Tutte, splash breve, v7.10");
