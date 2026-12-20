// v7.13: contrasto tema chiaro/scuro (screenshot Andrea 18/12/2026).
// Causa: "superfici vetro" background:var(--glass) dopo gli sfondi dipinti
// cancellava .tool-planner/.tool-quiz/.saga-card; .tool-heroquiz senza sfondo.
// In chiaro vetro crema + testo chiaro = illeggibile.
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
const css = readFileSync(new URL("../css/style.css", import.meta.url), "utf8");
const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
const sw = readFileSync(new URL("../sw.js", import.meta.url), "utf8");

const lum = hex => {
  const c = hex.replace("#", "");
  const f = v => { v = parseInt(v, 16) / 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
  return 0.2126 * f(c.slice(0, 2)) + 0.7152 * f(c.slice(2, 4)) + 0.0722 * f(c.slice(4, 6));
};
const ratio = (a, b) => (Math.max(lum(a), lum(b)) + 0.05) / (Math.min(lum(a), lum(b)) + 0.05);

// Coppie testo/fondo chiave: tutte >= 4.5 (testo normale)
const pairs = [
  ["#f7f3ea", "#14142a", "titolo scheda strumento su fondo scuro"],
  ["#e6e1f5", "#14142a", "testo scheda strumento/saga/intestazione"],
  ["#ffffff", "#c8102e", "pulsante rosso schede"],
  ["#ffffff", "#8f0a24", "pulsante rosso scuro"],
  ["#7c5600", "#f6efe3", "kicker oro scuro su carta chiara"],
  ["#ffe08a", "#14142a", "kicker oro chiaro solo su scuro"],
  ["#c3c8e2", "#0a0e22", "nota mappa collegamenti"],
  ["#ffe08a", "#050714", "anno copertina"],
  ["#211a2e", "#ffe08a", "salta al contenuto chiaro"],
  ["#ffffff", "#b91c1c", "chip spiritismo esplicito"],
  ["#ffffff", "#6d28d9", "chip temi occulti"],
  ["#211a2e", "#f6efe3", "inchiostro chiaro su carta"],
  ["#f7f3ea", "#070a18", "inchiostro scuro su fondo scuro"],
];
for (const [fg, bg, label] of pairs)
  assert.ok(ratio(fg, bg) >= 4.5, `${label}: ${ratio(fg, bg).toFixed(2)} < 4.5`);

// Ogni scheda strumento ha fondo scuro esplicito DOPO la regola vetro
const glassAt = css.indexOf(".continue-box,.planner-box,.quiz-box,.saga-card,.tool-card{");
assert.ok(glassAt > -1, "regola vetro presente");
for (const cls of ["tool-planner", "tool-heroquiz", "tool-mylist", "tool-quiz"]) {
  const at = css.lastIndexOf(`.${cls}{background-image:`);
  assert.ok(at > glassAt, `${cls}: sfondo dopo la regola vetro`);
  assert.match(html, new RegExp(`tool-card ${cls}`), `${cls} in Home`);
}
assert.ok(css.lastIndexOf(".saga-card.infinity{background-image:") > glassAt, "saga infinity dopo vetro");
assert.ok(css.lastIndexOf(".saga-card.multiverse{background-image:") > glassAt, "saga multiverse dopo vetro");
assert.match(css, /\.tool-card,\.saga-card\{background-color:#14142a;color:#f7f3ea\}/);
assert.match(css, /\.section-head\.big\{background-color:#14142a;color:#f7f3ea\}/);
assert.match(css, /\.tool-card \.btn-red,\.saga-card \.btn-red\{color:#fff;background:linear-gradient/);
// Fallback se la scena dipinta non è ancora arrivata / offline
for (const v of ["--bg-battaglia", "--bg-gemme", "--bg-magia", "--bg-multiverso"])
  assert.match(css, new RegExp(`var\\(${v},linear-gradient`), `fallback ${v}`);
// Kicker chiaro: oro scuro di base, oro chiaro solo su superfici scure
assert.match(css, /html\[data-theme="chiaro"\] \.kicker\{color:#7c5600\}/);
assert.match(css, /html\[data-theme="chiaro"\] \.hero \.kicker/);
// Versione
assert.match(html, /style\.css\?v=7\.15/);
assert.match(html, /app\.js\?v=7\.15/);
assert.match(html, /v7\.13 · Contrasto tema chiaro/);
assert.match(sw, /um-v7\.15-/);
console.log("OK contrasto v7.13: schede strumento/saghe fondo scuro vero, coppie >=4.5, kicker/graph/anno/chip corretti");
