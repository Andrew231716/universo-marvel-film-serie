// Pacchetto E v7.8: aspetto Chiaro/Scuro/Automatico.
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
const app = readFileSync(new URL("../js/app.js", import.meta.url), "utf8");
const css = readFileSync(new URL("../css/style.css", import.meta.url), "utf8");
const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
const sw = readFileSync(new URL("../sw.js", import.meta.url), "utf8");
const init = readFileSync(new URL("../js/theme-init.js", import.meta.url), "utf8");

// theme-init: eseguito davvero con storage e sistema simulati
function runInit(saved, systemLight) {
  const root = { dataset: {}, style: {} };
  const meta = { content: null, setAttribute(k, v) { if (k === "content") this.content = v; } };
  const window = { matchMedia: () => ({ matches: systemLight }) };
  const document = { documentElement: root, querySelector: () => meta };
  const localStorage = { getItem: k => (k === "um-theme" ? saved : null) };
  new Function("window", "document", "localStorage", init)(window, document, localStorage);
  return { root, meta };
}
assert.equal(runInit(null, true).root.dataset.theme, "chiaro", "automatico predefinito segue sistema chiaro");
assert.equal(runInit(null, false).root.dataset.theme, "scuro", "automatico segue sistema scuro");
assert.equal(runInit(null, true).root.dataset.themePref, "automatico");
assert.equal(runInit("chiaro", false).root.dataset.theme, "chiaro", "chiaro forzato");
assert.equal(runInit("scuro", true).root.dataset.theme, "scuro", "scuro forzato");
assert.equal(runInit("boh", true).root.dataset.themePref, "automatico", "valore invalido -> automatico");
assert.equal(runInit("chiaro", false).root.style.colorScheme, "light");
assert.equal(runInit("scuro", true).root.style.colorScheme, "dark");
assert.equal(runInit("chiaro", false).meta.content, "#f6efe3");
assert.equal(runInit("scuro", true).meta.content, "#070a18");

// Niente lampo: theme-init in head prima del CSS, CSP-safe (file esterno)
assert.ok(html.indexOf('src="js/theme-init.js"') > -1);
assert.ok(html.indexOf('src="js/theme-init.js"') < html.indexOf("css/style.css"), "tema prima del CSS");
assert.match(html, /name="color-scheme" content="dark light"/);
assert.ok(!/<script>(?![^>]*src)/.test(html.replace(/<script src=[^>]*>/g, "")), "nessuno script inline (CSP)");

// Selettore in Impostazioni: 3 pulsanti grandi, automatico attivo di partenza
for (const pref of ["chiaro", "scuro", "automatico"])
  assert.match(html, new RegExp(`data-theme-pref="${pref}"`), pref);
assert.match(html, /data-theme-pref="automatico" aria-pressed="true"/);
assert.match(html, /🎨 Aspetto/);
assert.match(html, /id="themeNote"/);
assert.match(css, /\.theme-seg \.seg\{[^}]*min-height:48px/);

// Logica app: predefinito automatico, salvataggio, cambio sistema, meta
assert.match(app, /localStorage\.getItem\("um-theme"\)/);
assert.match(app, /THEME_PREFS\.includes\(v\) \? v : "automatico"/);
assert.match(app, /localStorage\.setItem\("um-theme", themePref\)/);
assert.match(app, /matchMedia\("\(prefers-color-scheme: light\)"\)/);
assert.match(app, /addEventListener\("change", onChange\)/);
assert.match(app, /if \(themePref === "automatico"\) applyTheme\(\)/);
assert.match(app, /root\.dataset\.theme = resolved/);
assert.match(app, /meta\.setAttribute\("content", resolved === "chiaro" \? "#f6efe3" : "#070a18"\)/);
assert.match(app, /initTheme\(\);/);
assert.match(app, /\$\$\("button\[data-theme-pref\]"\)/, "solo pulsanti, mai <html>");
assert.match(app, /b\.addEventListener\("click", \(\) => setThemePref\(b\.dataset\.themePref\)\)/);

// Backup: tema incluso, validato, applicato; vecchi backup -> automatico
assert.match(app, /theme: themePref/);
assert.match(app, /const themeIn = THEME_PREFS\.includes\(obj\.theme\) \? obj\.theme : "automatico"/);
assert.match(app, /theme: themeIn/);
assert.match(app, /setThemePref\(d\.theme \|\| "automatico"\)/);

// Tema chiaro curato: variabili, superfici, controlli, modali, avvisi, dock
assert.match(css, /html\[data-theme="chiaro"\]\{[^}]*--bg:#f6efe3/);
assert.match(css, /html\[data-theme="chiaro"\]\{[^}]*--ink:#211a2e/);
assert.match(css, /html\[data-theme="chiaro"\]\{[^}]*color-scheme:light/);
for (const sel of [".topbar", ".bottomnav", ".settings-panel", ".toolbar", ".overlay-card",
  ".bulk-toast", ".update-banner", ".quiz-opt", ".content-warning", ".continue-watch",
  ".stats-box", ".backup-box", ".seg.active", "select", ".btn-red", ".chip", ".splash"])
  assert.ok(css.includes(`html[data-theme="chiaro"] ${sel}`) || css.includes(`html[data-theme="chiaro"]${sel}`), sel);
// Hero/intestazioni illustrate: velo scuro e testo chiaro preservati
assert.match(css, /html\[data-theme="chiaro"\] \.hero-copy/);
assert.match(css, /html\[data-theme="chiaro"\] \.section-head\.big/);
// Scuro attuale preservato: variabili originali intatte
assert.match(css, /--bg:#070a18; --bg2:#0c1022/);

// Versione
assert.match(html, /style\.css\?v=7\.15/);
assert.match(html, /app\.js\?v=7\.15/);
assert.match(html, /v7\.8 · Aspetto chiaro e scuro/);
assert.match(sw, /um-v7\.15-/);
assert.match(sw, /\?v=7\.15/);
assert.match(sw, /theme-init\.js/);
console.log("OK package E: automatico predefinito, niente lampo, selettore 48px, chiaro curato, backup, v7.8");
