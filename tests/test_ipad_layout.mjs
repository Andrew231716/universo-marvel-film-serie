// v7.14: layout iPad/tablet (screenshot Andrea 19/12/2026).
// Causa: tra 641 e ~1600px il pannello Impostazioni restava in flusso
// nell'header con larghezza intrinseca ~1520px: a 1180px la pagina era
// larga 1627px, Cerca tagliato, nav spezzata, hero enorme.
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
const app = readFileSync(new URL("../js/app.js", import.meta.url), "utf8");
const css = readFileSync(new URL("../css/style.css", import.meta.url), "utf8");
const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
const sw = readFileSync(new URL("../sw.js", import.meta.url), "utf8");

// Fascia tablet presente e DOPO le regole desktop/iPhone che corregge
const tablet = css.indexOf("@media (min-width:641px) and (max-width:1600px)");
assert.ok(tablet > css.indexOf("v7.13"), "blocco tablet dopo v7.13");
const block = css.slice(tablet);
// Header a due righe: marchio+azioni, poi nav
assert.match(block, /\.topbar\{display:grid;grid-template-columns:minmax\(0,1fr\) auto;\s*grid-template-areas:"brand actions" "nav nav"/);
// Nav una riga scorrevole, pulsanti a misura di dito, niente wrap
assert.match(block, /\.mainnav\{grid-area:nav;display:flex;flex-wrap:nowrap;[^}]*overflow-x:auto/);
assert.match(block, /\.mainnav button\{flex:0 0 auto;min-height:44px;[^}]*white-space:nowrap\}/);
// Impostazioni: pulsante visibile, pannello a tendina dentro lo schermo
assert.match(block, /\.settings-btn\{display:inline-flex\}/);
assert.match(block, /\.settings-panel\{display:none;position:absolute;top:calc\(100% \+ 10px\);right:14px;left:auto;z-index:80;\s*width:min\(580px,calc\(100vw - 28px\)\);max-height:calc\(100dvh - 160px\);overflow-y:auto/);
assert.match(block, /\.settings-panel\.open\{display:grid;grid-template-columns:1fr 1fr/);
assert.match(block, /\.settings-panel \.theme-setting\{grid-column:1\/-1/);
assert.match(block, /html\[data-theme="chiaro"\] \.settings-panel\{background:#fffaf0\}/,
  "pannello chiaro resta crema in chiaro (contrasto v7.13 non regredito)");
// Hero proporzionato, niente titolo a 7vw
assert.match(block, /\.hero\{min-height:500px/);
assert.match(block, /\.hero h1\{font-size:clamp\(2\.7rem,5\.2vw,4\.3rem\)\}/);
// Toolbar/banner sotto l'header a due righe
assert.match(block, /\.toolbar\{top:134px\}/);
assert.match(block, /\.offline-banner\{top:calc\(142px/);
// Menu Tutte e modali più larghi su tablet
assert.match(block, /\.menu-grid\{grid-template-columns:repeat\(4,minmax\(0,1fr\)\)\}/);
assert.match(block, /\.overlay-card\{width:min\(820px,100%\)\}/);
// iPad verticale / split view: barra inferiore centrata e limitata, 2 colonne
assert.match(block, /@media \(min-width:641px\) and \(max-width:900px\)/);
assert.match(block, /\.bottomnav\{left:50%;right:auto;transform:translateX\(-50%\);\s*width:min\(720px,calc\(100vw - 24px\)\)\}/);
assert.match(block, /\.cards-3\{grid-template-columns:repeat\(2,minmax\(0,1fr\)\)\}/);
assert.match(block, /\.tools-row\{grid-template-columns:repeat\(2,minmax\(0,1fr\)\)\}/);
assert.match(block, /\.continue-box\{grid-template-columns:280px minmax\(0,1fr\)\}/);
// iPhone invariato: le regole <=640px restano quelle di prima
assert.match(css, /@media \(max-width:640px\)\{\s*\/\* Header: UNA riga bassa/);
assert.ok(!/max-width:640px\)\{[^}]*\.settings-panel\{[^}]*580px/.test(css),
  "pannello iPhone non allargato");
// Testo neutro: su iPad non deve dire iPhone
assert.match(app, /Automatico segue il tuo dispositivo: ora è/);
assert.match(html, /Automatico segue il tuo dispositivo\./);
assert.ok(!app.includes("segue il tuo iPhone"), "niente iPhone nel JS tema");
assert.match(css, /main:focus\{outline:none\}/, "niente linee blu di focus su main");
// Dati intatti: nessuna cancellazione storage introdotta
assert.ok(!/localStorage\.clear|removeItem\(/.test(app.slice(app.indexOf("v7.14"))));
// Versione
assert.match(html, /style\.css\?v=7\.14/);
assert.match(html, /app\.js\?v=7\.14/);
assert.match(html, /v7\.14 · Layout iPad/);
assert.match(html, /id="buildMarker">v7\.14/);
assert.match(sw, /um-v7\.14-/);
assert.match(sw, /\?v=7\.14/);
console.log("OK v7.14 layout iPad: header due righe, nav scorrevole, Impostazioni a tendina, hero proporzionato, iPhone invariato");
