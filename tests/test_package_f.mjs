// Pacchetto F v7.9: navigazione vera e offline completo.
import { readFileSync, existsSync } from "node:fs";
import assert from "node:assert/strict";
const app = readFileSync(new URL("../js/app.js", import.meta.url), "utf8");
const art = readFileSync(new URL("../js/art.js", import.meta.url), "utf8");
const css = readFileSync(new URL("../css/style.css", import.meta.url), "utf8");
const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
const sw = readFileSync(new URL("../sw.js", import.meta.url), "utf8");
const manifest = readFileSync(new URL("../manifest.webmanifest", import.meta.url), "utf8");

// parseRoute/buildRoute eseguiti davvero, estratti da app.js
const start = app.indexOf("const VIEWS =");
const end = app.indexOf("function paramsForView");
assert.ok(start > -1 && end > start, "router presente");
const byId = new Map([["iron-man", {}], ["agatha-all-along", {}]]);
const charById = new Map([["tony-stark", {}]]);
const PHASES = [{ phase: 1 }, { phase: 2 }];
const { VIEWS, parseRoute, buildRoute } = new Function("byId", "charById", "PHASES",
  app.slice(start, end) + "\nreturn { VIEWS, parseRoute, buildRoute };")(byId, charById, PHASES);
assert.equal(VIEWS.length, 14, "14 sezioni con indirizzo");
for (const v of VIEWS) assert.equal(parseRoute("#/" + v).view, v, v);
let r = parseRoute("#/timeline/titolo/iron-man");
assert.deepEqual([r.view, r.modalType, r.modalId], ["timeline", "titolo", "iron-man"]);
r = parseRoute("#/personaggi/personaggio/tony-stark");
assert.deepEqual([r.view, r.modalType, r.modalId], ["personaggi", "personaggio", "tony-stark"]);
r = parseRoute("#/fasi/fase/2");
assert.equal(r.phase, 2);
r = parseRoute("#/percorsi?percorso=cronologico&n=40");
assert.equal(r.params.get("percorso"), "cronologico");
assert.equal(r.params.get("n"), "40");
assert.equal(parseRoute("#/boh").view, "home", "sezione ignota -> home");
assert.equal(parseRoute("#/timeline/titolo/inesistente").modalType, null, "scheda ignota ignorata");
assert.equal(buildRoute(parseRoute("#/timeline/titolo/iron-man")), "#/timeline/titolo/iron-man");
assert.equal(buildRoute(parseRoute("#/fasi/fase/2")), "#/fasi/fase/2");

// Indietro/avanti/ricarica: popstate, scroll restore, link diretto scheda
assert.match(app, /addEventListener\("popstate"/);
assert.match(app, /addEventListener\("hashchange"/);
assert.match(app, /history\.pushState/);
assert.match(app, /history\.replaceState/);
assert.match(app, /sessionStorage\.setItem\("um-scroll:"/);
assert.match(app, /function requestCloseModal\(\) \{\s*if \(currentRoute\.modalType && routeIdx > 0\) \{ history\.back\(\); return; \}/);
assert.match(app, /Link diretto a una scheda: prima la sezione sotto/);
assert.match(app, /initRoute\(\);/);
assert.match(app, /paramsForView\(view\)/);
assert.match(app, /applyParams\(route\.view, route\.params\)/);
for (const k of ["ordine", "fase", "tipo", "da-vedere", "ruolo", "gruppo", "percorso", "personaggio"])
  assert.ok(app.includes(`"${k}"`), "parametro " + k);
assert.match(app, /shownCount\[key\] > PAGE_SIZE\[key\].*p\.set\("n"/s, "blocchi Mostra altri nell'indirizzo");
assert.match(app, /syncRouteParamsSoon\(\); \}\);/, "ricerca sincronizzata con calma");
assert.match(manifest, /#\/timeline/);
assert.ok(!manifest.includes("?view="), "scorciatoie manifest con hash");

// Offline: immagini principali, limite, risparmio dati, banner, segnaposto
assert.match(art, /function offlineAssets\(\)/);
assert.match(art, /raster-missing/);
assert.match(art, /Illustrazione non disponibile offline/);
const assetsStart = art.indexOf("const SCENES =");
const assetsEnd = art.indexOf("const io =");
const offlineAssets = new Function(art.slice(art.indexOf("const RASTER_PORTRAITS"), art.indexOf("const esc =")) +
  art.slice(assetsStart, assetsEnd) + "\nreturn offlineAssets;")();
const list = offlineAssets();
assert.equal(list.length, 111, "111 illustrazioni principali");
assert.equal(new Set(list).size, 111, "nessun duplicato");
for (const p of list) assert.ok(existsSync(new URL("../" + p, import.meta.url)), "esiste " + p);
assert.match(app, /OFFLINE_IMAGE_LIMIT = 140/);
assert.match(app, /conn\.saveData/);
assert.match(app, /caches\.open\("um-images-v1"\)/);
assert.match(app, /requestIdleCallback/);
assert.match(html, /id="offlineBanner"/);
assert.match(html, /Sei offline/);
assert.match(html, /111 illustrazioni principali/);
assert.match(html, /11 MB/);
assert.match(html, /risparmio dati/);
assert.match(css, /\.offline-banner\{/);
assert.match(css, /img\.raster-missing\{/);
assert.match(css, /html\[data-theme="chiaro"\] \.offline-banner/);

// Service worker: cache immagini separata, niente attivazione a metà sessione
assert.match(sw, /um-v7\.11-/);
assert.match(sw, /IMAGE_CACHE = "um-images-v1"/);
assert.match(sw, /IMAGE_CACHE_MAX = 140/);
assert.match(sw, /k !== CACHE_VERSION && k !== IMAGE_CACHE/, "cache immagini sopravvive");
assert.ok(!/\.then\(\(\) => self\.skipWaiting\(\)\)/.test(sw), "niente skipWaiting automatico");
assert.match(sw, /SKIP_WAITING/);
assert.match(app, /postMessage\(\{ type: "SKIP_WAITING" \}\)/);
assert.match(app, /controllerchange/);
assert.match(html, /Più tardi/);
assert.match(html, /v7\.9 · Navigazione vera e offline completo/);
assert.match(html, /style\.css\?v=7\.11/);
assert.match(html, /app\.js\?v=7\.11/);
console.log("OK package F: 14 indirizzi, schede/fase, indietro/ricarica, offline 111 immagini limite 140, aggiornamento su tocco, v7.9");
