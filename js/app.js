"use strict";
/* Universo Marvel — Film & Serie. App statica, dati locali, nessun backend. */
const TITLES = window.MARVEL_TITLES || [];
const PHASES = window.MARVEL_PHASES || [];
const CHARACTERS = window.MARVEL_CHARACTERS || [];
const LINKS = window.MARVEL_LINKS || [];
const byId = new Map(TITLES.map(t => [t.id, t]));
const ART = window.UM_ART;
const leadChars = t => (t.characters || []).map(id => charById.get(id)).filter(Boolean);
const charById = new Map(CHARACTERS.map(c => [c.id, c]));
const mcu = TITLES.filter(t => t.universe === "MCU");
const altri = TITLES.filter(t => t.universe !== "MCU");
/* v7.4 · Date di uscita: confronto per giorno di calendario locale,
   niente mezzogiorno+arrotondamento (ieri diventava "esce oggi!").
   Un titolo "in arrivo" smette da solo di esserlo il giorno dell'uscita
   (releaseDate nei dati) ed entra in progressi e conteggi. */
function dayDiff(dateStr, now = new Date()) {
  const [y, m, d] = String(dateStr).split("-").map(Number);
  const target = Date.UTC(y, m - 1, d);
  const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.round((target - today) / 86400000);
}
function releaseWhen(dateStr, now = new Date()) {
  const days = dayDiff(dateStr, now);
  if (days < -1) return `già uscito da ${-days} giorni`;
  if (days === -1) return "uscito ieri";
  if (days === 0) return "esce oggi!";
  if (days === 1) return "esce domani!";
  return `tra ${days} giorni`;
}
const isUpcoming = (t, now = new Date()) =>
  !!t.upcoming && (!t.releaseDate || dayDiff(t.releaseDate, now) > 0);
const upcomingMcu = () => mcu.filter(t => isUpcoming(t));
/* ---------- v7.7 Pacchetto D: avvisi contenuti ----------
   Criterio prudente, dichiarato in Aiuto: «Spiritismo esplicito» solo
   quando riti, sedute/evocazioni, medium, culti o patti oscuri sono
   presenti in modo esplicito nella storia. «Temi occulti o spirituali»
   per stregoneria, Darkhold, resurrezione mistica, piano ancestrale e
   simili senza sedute esplicite. La magia fantasy ordinaria (Doctor
   Strange, Wanda come supereroina, dèi di Asgard, cosmico) NON viene
   etichettata da sola: conta come vengono usati riti e invocazioni.
   «Da verificare» per titoli recenti/futuri non verificati nella guida:
   meglio dichiarare l'incertezza che inventare scene. Motivi brevi,
   senza rivelare esiti. */
const CONTENT_WARNING_LEVELS = {
  esplicito: { label: "Spiritismo esplicito", icon: "🕯️" },
  occulti: { label: "Temi occulti o spirituali", icon: "🔮" },
  incerto: { label: "Contenuti da verificare", icon: "❔" },
};
const CONTENT_WARNINGS = {
  "wandavision": ["occulti", "Stregoneria, rune e un libro di magia oscura."],
  "moon-knight": ["esplicito", "Culto e rituali legati a divinità egizie."],
  "multiverse-madness": ["esplicito", "Stregoneria, libro di magia oscura ed evocazioni."],
  "werewolf-by-night": ["esplicito", "Cerimonia occulta di caccia ai mostri e licantropo."],
  "agatha-all-along": ["esplicito", "Congrega di streghe, rituale e divinazione."],
  "ironheart": ["esplicito", "Un patto oscuro è al centro della storia."],
  "echo": ["occulti", "Visioni e legame spirituale con gli antenati."],
  "black-panther": ["occulti", "Rito ancestrale e piano degli antenati."],
  "wakanda-forever": ["occulti", "Rito ancestrale e piano degli antenati."],
  "eyes-of-wakanda": ["incerto", "Titolo recente: contenuti spirituali non ancora verificati nella guida."],
  "what-if-s1": ["occulti", "In alcuni episodi: evocazioni, magia oscura e morti viventi."],
  "what-if-s2": ["occulti", "In alcuni episodi: magia oscura e temi soprannaturali."],
  "what-if-s3": ["occulti", "In alcuni episodi: stregoneria e temi soprannaturali."],
  "marvel-zombies": ["occulti", "Morti viventi e magia oscura."],
  "no-way-home": ["occulti", "Un incantesimo rituale ha conseguenze sul multiverso."],
  "doctor-strange": ["occulti", "Magia rituale e invocazione di un'entità di un'altra dimensione."],
  "shang-chi": ["occulti", "Creature mistiche e un'entità che assorbe le anime."],
  "wonder-man": ["incerto", "Titolo recente: contenuti non ancora verificati nella guida."],
  "daredevil-born-again-s2": ["incerto", "Stagione recente: contenuti non ancora verificati nella guida."],
  "punisher-one-last-kill": ["incerto", "Titolo recente: contenuti non ancora verificati nella guida."],
  "spider-man-brand-new-day": ["incerto", "Titolo recente: contenuti non ancora verificati nella guida."],
  "visionquest": ["incerto", "Titolo recente: contenuti non ancora verificati nella guida."],
  "avengers-doomsday": ["incerto", "Dettagli non verificati nella guida: controlla prima di guardarlo."],
  "daredevil-netflix": ["occulti", "In alcune stagioni: resurrezione mistica e culto della Mano."],
  "iron-fist": ["occulti", "Misticismo, culto della Mano e resurrezione."],
  "defenders": ["esplicito", "Rituale di resurrezione della Mano."],
  "agents-of-shield": ["esplicito", "In alcune stagioni: Darkhold, Ghost Rider e temi demoniaci."],
  "x-men-fox": ["occulti", "In alcuni film: culto, possessione e temi soprannaturali."],
  "x-men-97": ["occulti", "In alcuni episodi: temi demoniaci e soprannaturali."],
  "blade-trilogia": ["esplicito", "Vampiri, occultismo e rituale di evocazione."],
  "x-men-animata": ["occulti", "In alcuni episodi: temi soprannaturali."],
  "ghost-rider-film": ["esplicito", "Patto col diavolo e spiriti della vendetta."],
  "daredevil-elektra-film": ["occulti", "Resurrezione e misticismo marziale."],
  "sony-villain": ["occulti", "In alcuni film: vampiro e precognizione."],
  "runaways": ["esplicito", "Rituali sacrificali segreti."],
  "cloak-dagger": ["esplicito", "Rituali e spiriti loa nella storia."],
  "legion": ["occulti", "Piano astrale e presenza che possiede la mente."],
};
const CHAR_CONTENT_WARNINGS = {
  "agatha-harkness": ["esplicito", "Strega legata a congreghe, rituali e divinazione."],
  "marc-spector": ["esplicito", "Legato a un culto e a una divinità egizia."],
  "wanda-maximoff": ["occulti", "Stregoneria e libro di magia oscura in alcuni titoli."],
  "stephen-strange": ["occulti", "Magia rituale fantasy; in alcuni titoli evocazioni."],
  "riri-williams": ["occulti", "La sua serie ruota intorno a un patto oscuro."],
  "maya-lopez": ["occulti", "Legame spirituale con gli antenati."],
  "t-challa": ["occulti", "Rito ancestrale del Wakanda."],
  "shuri": ["occulti", "Rito ancestrale del Wakanda."],
  "danny-rand": ["occulti", "Misticismo e culto della Mano."],
  "matt-murdock": ["occulti", "In alcune serie: resurrezione mistica della Mano."],
  "simon-williams": ["incerto", "Personaggio recente: contenuti non ancora verificati nella guida."],
};
/* Predefiniti: avvisi accesi (Andrea vuole saperlo prima), nascondi
   spento (nessun titolo sparisce senza una sua scelta). */
let showContentWarnings = (() => { try { return typeof localStorage === "undefined" || localStorage.getItem("um-content-warnings") !== "0"; } catch { return true; } })();
let hideExplicitContent = (() => { try { return typeof localStorage !== "undefined" && localStorage.getItem("um-hide-explicit") === "1"; } catch { return false; } })();
const contentWarning = t => {
  const w = t && CONTENT_WARNINGS[t.id];
  return w ? { level: w[0], reason: w[1], ...CONTENT_WARNING_LEVELS[w[0]] } : null;
};
const charContentWarning = c => {
  const w = c && CHAR_CONTENT_WARNINGS[c.id];
  return w ? { level: w[0], reason: w[1], ...CONTENT_WARNING_LEVELS[w[0]] } : null;
};
const isExplicitContent = t => contentWarning(t)?.level === "esplicito";
const visibleContent = list => hideExplicitContent ? list.filter(t => !isExplicitContent(t)) : list;
const hiddenExplicitCount = list => hideExplicitContent ? list.filter(isExplicitContent).length : 0;
const hiddenNote = n => n ? ` · ${n} ${n === 1 ? "titolo nascosto" : "titoli nascosti"} dal filtro spiritismo esplicito` : "";
function contentWarningHtml(t) {
  const w = contentWarning(t);
  if (!w || !showContentWarnings) return "";
  return `<p class="content-warning cw-${w.level}" role="note"><strong>${w.icon} ${esc(w.label)}:</strong> ${esc(w.reason)}</p>`;
}
function contentWarningChip(t) {
  const w = contentWarning(t);
  if (!w || !showContentWarnings) return "";
  return `<span class="chip content-chip cw-${w.level}">${w.icon} ${esc(w.label)}</span>`;
}
function charWarningHtml(c) {
  const w = charContentWarning(c);
  if (!w || !showContentWarnings) return "";
  return `<p class="content-warning cw-${w.level}" role="note"><strong>${w.icon} ${esc(w.label)}:</strong> ${esc(w.reason)}</p>`;
}
const contentWarningText = t => {
  const w = contentWarning(t);
  return w && showContentWarnings ? ` · ${w.icon} ${w.label}` : "";
};
function refreshContentUI() {
  ["timeline", "percorsi", "altri"].forEach(resetPage);
  renderHome(); renderContinue(); renderDaily();
  ifRendered("timeline", renderTimeline);
  ifRendered("personaggi", renderCharacters);
  ifRendered("percorsi", () => { renderPath(); updateProgress(); renderStats(); });
  ifRendered("fasi", renderPhases);
  ifRendered("altri", renderAltri);
  ifRendered("mia-lista", renderMyList);
  ifRendered("planner", () => renderPlannerSaved());
  if (currentModalTitle && !$("#modal").hidden) openTitle(currentModalTitle);
  else if (currentModalChar && !$("#modal").hidden) openCharacter(currentModalChar);
  renderSearch($("#globalSearch").value || "");
}
function setContentPrefs(show, hide) {
  showContentWarnings = !!show; hideExplicitContent = !!hide;
  try {
    localStorage.setItem("um-content-warnings", showContentWarnings ? "1" : "0");
    localStorage.setItem("um-hide-explicit", hideExplicitContent ? "1" : "0");
  } catch {}
  const a = $("#contentWarningsToggle"), b = $("#hideExplicitToggle");
  if (a) a.checked = showContentWarnings;
  if (b) b.checked = hideExplicitContent;
  refreshContentUI();
}
const countsLabel = () => {
  const arrivo = upcomingMcu().length;
  const guardabiliRaw = mcu.length - arrivo;
  const hidden = hiddenExplicitCount(mcu.filter(t => !isUpcoming(t)));
  const guardabili = guardabiliRaw - hidden;
  const base = arrivo
    ? `${guardabili} titoli MCU guardabili + ${arrivo} in arrivo · ${TITLES.length} in totale con Altri universi`
    : `${guardabili} titoli MCU guardabili · ${TITLES.length} in totale con Altri universi`;
  return base + hiddenNote(hidden);
};

const store = {
  get watched() { try { return new Set(JSON.parse(localStorage.getItem("um-watched") || "[]")); } catch { return new Set(); } },
  set watched(s) { try { localStorage.setItem("um-watched", JSON.stringify([...s])); } catch {} },
  get spoiler() { try { return localStorage.getItem("um-spoiler") === "1"; } catch { return false; } },
  set spoiler(v) { try { localStorage.setItem("um-spoiler", v ? "1" : "0"); } catch {} },
};
let watched = store.watched;
/* Livelli spoiler: nessuno (default sicuro) / leggeri / completi.
   Migrazione dal vecchio interruttore: on -> completi, off -> leggeri. */
let spoilerLevel = (() => {
  try {
    const v = localStorage.getItem("um-spoiler-level");
    if (["nessuno", "leggeri", "completi"].includes(v)) return v;
    const old = localStorage.getItem("um-spoiler");
    if (old === "1") return "completi";
    if (old === "0") return "leggeri";
  } catch {}
  return "nessuno";
})();
let spoilerOn = spoilerLevel === "completi";
const spoilerNone = () => spoilerLevel === "nessuno";
let textSize = (() => { try { const v = localStorage.getItem("um-text-size"); return ["piccolo", "normale", "grande"].includes(v) ? v : "normale"; } catch { return "normale"; } })();
function applyTextSize() { document.documentElement.dataset.text = textSize; }

/* v7.8 Pacchetto E: aspetto Chiaro/Scuro/Automatico.
   Predefinito Automatico (segue il dispositivo); js/theme-init.js applica la
   scelta prima del primo disegno, qui il tocco cambia subito e il
   cambio di sistema in Automatico si riflette senza ricaricare. */
const THEME_PREFS = ["chiaro", "scuro", "automatico"];
let themePref = (() => { try { const v = localStorage.getItem("um-theme"); return THEME_PREFS.includes(v) ? v : "automatico"; } catch { return "automatico"; } })();
const systemPrefersLight = () => { try { return typeof matchMedia !== "undefined" && matchMedia("(prefers-color-scheme: light)").matches; } catch { return false; } };
const resolveTheme = pref => (pref === "automatico" ? (systemPrefersLight() ? "chiaro" : "scuro") : pref);
function applyTheme() {
  const resolved = resolveTheme(themePref);
  const root = document.documentElement;
  root.dataset.theme = resolved;
  root.dataset.themePref = themePref;
  root.style.colorScheme = resolved === "chiaro" ? "light" : "dark";
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute("content", resolved === "chiaro" ? "#f6efe3" : "#070a18");
  $$("button[data-theme-pref]").forEach(b => {
    const on = b.dataset.themePref === themePref;
    b.classList.toggle("active", on);
    b.setAttribute("aria-pressed", String(on));
  });
  const note = $("#themeNote");
  if (note) note.textContent = themePref === "automatico"
    ? `Automatico segue il tuo dispositivo: ora è ${resolved}.`
    : `Tema ${themePref} scelto da te: resta così anche se il dispositivo cambia.`;
  return resolved;
}
function setThemePref(pref) {
  themePref = THEME_PREFS.includes(pref) ? pref : "automatico";
  try { localStorage.setItem("um-theme", themePref); } catch {}
  return applyTheme();
}
function initTheme() {
  applyTheme();
  $$("button[data-theme-pref]").forEach(b =>
    b.addEventListener("click", () => setThemePref(b.dataset.themePref)));
  try {
    const mq = matchMedia("(prefers-color-scheme: light)");
    const onChange = () => { if (themePref === "automatico") applyTheme(); };
    if (mq.addEventListener) mq.addEventListener("change", onChange);
    else if (mq.addListener) mq.addListener(onChange);
  } catch {}
}

let episodes = (() => { try { const o = JSON.parse(localStorage.getItem("um-episodes") || "{}"); return (o && typeof o === "object" && !Array.isArray(o)) ? o : {}; } catch { return {}; } })();
function saveEpisodes() { try { localStorage.setItem("um-episodes", JSON.stringify(episodes)); } catch {} }
function episodeCount(t) {
  const m = String(t.duration || "").match(/(\d+)\s*episodi/);
  return m ? +m[1] : null;
}
const isEpisodic = t => ["Serie", "Animazione"].includes(t.type) && episodeCount(t) != null;
function seenEpisodes(t) {
  const total = episodeCount(t);
  if (total == null) return 0;
  if (watched.has(t.id) && !Array.isArray(episodes[t.id])) return total;
  return (episodes[t.id] || []).filter(n => Number.isInteger(n) && n >= 1 && n <= total).length;
}
let currentModalTitle = null, currentModalChar = null, charOrder = "release";
const savedOrder = (() => { try { return localStorage.getItem("um-order"); } catch { return null; } })();
let order = savedOrder === "chrono" ? "chrono" : "release";
const savedPath = (() => { try { return localStorage.getItem("um-path"); } catch { return null; } })();
let currentPath = ["uscita", "cronologico", "essenziale", "personaggio", "completo"].includes(savedPath) ? savedPath : "uscita";
let selectedGraphTitle = null;

const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const norm = s => String(s ?? "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

/* ---------- v7.5 Pacchetto B: fluidità ----------
   Liste a blocchi con «Mostra altri» e sezioni renderizzate solo
   quando vengono aperte la prima volta (prima: 850 immagini e
   7.733 nodi nel DOM già all'avvio, tutte le 14 sezioni insieme). */
const PAGE_SIZE = { timeline: 12, personaggi: 24, collegamenti: 20, percorsi: 20, altri: 12 };
const shownCount = { ...PAGE_SIZE };
const pendingReveal = {}; /* chiave lista -> selettore elemento da evidenziare */
const renderedViews = new Set();
const pageSlice = (key, list) => list.slice(0, shownCount[key]);
function resetPage(key) { shownCount[key] = PAGE_SIZE[key]; }
function expandToIndex(key, index) {
  if (index >= shownCount[key])
    shownCount[key] = Math.ceil((index + 1) / PAGE_SIZE[key]) * PAGE_SIZE[key];
}
function moreHtml(key, total) {
  if (!total) return "";
  const shown = Math.min(shownCount[key], total);
  if (shown >= total)
    return `<p class="more-count muted">Mostrati ${total} di ${total}</p>`;
  return `<div class="more-box"><p class="more-count muted" aria-live="polite">Mostrati ${shown} di ${total}</p>` +
    `<button class="btn btn-red more-btn" type="button" data-more="${key}">Mostra altri</button></div>`;
}
function applyPendingReveal(key) {
  const sel = pendingReveal[key];
  if (!sel) return;
  delete pendingReveal[key];
  const el = document.querySelector(sel);
  if (el) {
    el.classList.add("reveal-flash");
    el.scrollIntoView({ behavior: "smooth", block: "center" });
    setTimeout(() => el.classList.remove("reveal-flash"), 2600);
  }
}
/* Ricerca/scheda che punta a un elemento oltre il primo blocco:
   la lista si espande fino a lui e lo evidenzia quando la apri. */
function revealTitleInLists(id) {
  const t = byId.get(id); if (!t) return;
  if (t.universe === "MCU") {
    const sorted = [...mcu].sort((a, b) => a[order] - b[order]);
    expandToIndex("timeline", sorted.findIndex(x => x.id === id));
    pendingReveal.timeline = `#timelineList [data-open-title="${id}"]`;
    if (renderedViews.has("timeline")) {
      renderTimeline();
      if (!document.querySelector(pendingReveal.timeline)) {
        /* un filtro attivo lo nasconderebbe: lo azzero per farlo trovare */
        ["filterPhase","filterType","filterDuration","filterCharacter","filterMinRating"].forEach(i => { const el = $("#"+i); if (el) el.value = ""; });
        ["filterUnwatched","filterPostCredit","filterFavorites"].forEach(i => { const el = $("#"+i); if (el) el.checked = false; });
        const fs = $("#filterSearch"); if (fs) fs.value = "";
        renderTimeline();
      }
    }
    const path = visibleContent(pathTitles());
    const pi = path.findIndex(x => x.id === id);
    if (pi >= 0) { expandToIndex("percorsi", pi); pendingReveal.percorsi = `#pathList [data-open-title="${id}"]`; ifRendered("percorsi", renderPath); }
  } else {
    const sorted = [...altri].sort((a, b) => a.release - b.release);
    expandToIndex("altri", sorted.findIndex(x => x.id === id));
    pendingReveal.altri = `#altriList [data-open-title="${id}"]`;
    ifRendered("altri", renderAltri);
    const path = visibleContent(pathTitles());
    const pi = path.findIndex(x => x.id === id);
    if (pi >= 0) { expandToIndex("percorsi", pi); pendingReveal.percorsi = `#pathList [data-open-title="${id}"]`; ifRendered("percorsi", renderPath); }
  }
}
function revealCharInList(id) {
  expandToIndex("personaggi", CHARACTERS.findIndex(c => c.id === id));
  pendingReveal.personaggi = `#charGrid [data-open-char="${id}"]`;
  if (renderedViews.has("personaggi")) {
    renderCharacters();
    if (!document.querySelector(pendingReveal.personaggi)) {
      roleFilter = "";
      $$("#roleFilter .seg").forEach(x => x.classList.toggle("active", !x.dataset.role));
      const g = $("#groupFilter"); if (g) g.value = "";
      const cs = $("#charSearch"); if (cs) cs.value = "";
      renderCharacters();
    }
  }
}
document.addEventListener("click", e => {
  const b = e.target.closest("[data-more]");
  if (!b) return;
  const key = b.dataset.more;
  shownCount[key] += PAGE_SIZE[key];
  ({ timeline: renderTimeline, personaggi: renderCharacters, collegamenti: renderLinkList,
     percorsi: renderPath, altri: renderAltri })[key]?.();
  syncRouteParams();
  const next = document.querySelector(`[data-more="${key}"]`);
  (next || document.querySelector(`#view-${key} .more-count`))?.focus?.({ preventScroll: true });
});

const synopsisText = t => spoilerNone() ? "Sinossi nascosta (spoiler: Nessuno). Alzala a Leggeri da ⚙ Impostazioni per leggerla." : t.synopsis;
const whyText = t => spoilerNone() ? "Importanza nella saga nascosta a questo livello spoiler." : t.why;
const powersText = c => spoilerNone() ? "Poteri e abilità nascosti (spoiler: Nessuno)." : c.powers;
const initials = name => name.split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0]).join("").toUpperCase();


/* ---------- v7.9 Pacchetto F: navigazione vera ----------
   Indirizzo per sezione e scheda (hash, robusto su Vercel+PWA):
   #/timeline · #/timeline/titolo/iron-man · #/personaggi/personaggio/tony-stark
   #/fasi/fase/2 · #/percorsi?percorso=cronologico
   Indietro/avanti veri, ricarica sul posto con filtri e blocchi. */
const VIEWS = ["home","timeline","personaggi","collegamenti","fasi","percorsi","mia-lista","planner","quiz","traguardi","confronto","altri","uscite","aiuto"];
let currentRoute = { view: "home", modalType: null, modalId: null, phase: null, params: new URLSearchParams() };
let routeIdx = 0, applyingRoute = false, lastAppliedHash = "";
function parseRoute(hash) {
  const raw = String(hash || "").replace(/^#\/?/, "");
  const [pathPart, queryPart = ""] = raw.split("?");
  const parts = pathPart.split("/").filter(Boolean).map(x => { try { return decodeURIComponent(x); } catch { return x; } });
  const view = VIEWS.includes(parts[0]) ? parts[0] : "home";
  const route = { view, modalType: null, modalId: null, phase: null, params: new URLSearchParams(queryPart) };
  if ((parts[1] === "titolo" && byId.has(parts[2])) || (parts[1] === "personaggio" && charById.has(parts[2]))) {
    route.modalType = parts[1]; route.modalId = parts[2];
  } else if (view === "fasi" && parts[1] === "fase" && PHASES.some(p => p.phase === +parts[2])) {
    route.phase = +parts[2];
  }
  return route;
}
function buildRoute(route) {
  let h = "#/" + route.view;
  if (route.modalType && route.modalId) h += `/${route.modalType}/${encodeURIComponent(route.modalId)}`;
  else if (route.phase) h += `/fase/${route.phase}`;
  const q = route.params?.toString();
  return q ? `${h}?${q}` : h;
}
function paramsForView(view) {
  const p = new URLSearchParams();
  const val = id => $(id)?.value || "";
  const chk = id => !!$(id)?.checked;
  if (view === "timeline") {
    if (order === "chrono") p.set("ordine", "cronologico");
    if (val("#filterPhase")) p.set("fase", val("#filterPhase"));
    if (val("#filterType")) p.set("tipo", val("#filterType"));
    if (val("#filterSearch").trim()) p.set("q", val("#filterSearch").trim());
    if (chk("#filterUnwatched")) p.set("da-vedere", "1");
    if (val("#filterDuration")) p.set("durata", val("#filterDuration"));
    if (val("#filterCharacter")) p.set("personaggio", val("#filterCharacter"));
    if (chk("#filterPostCredit")) p.set("post-credit", "1");
    if (chk("#filterFavorites")) p.set("preferiti", "1");
    if (val("#filterMinRating")) p.set("voto", val("#filterMinRating"));
  } else if (view === "personaggi") {
    if (roleFilter) p.set("ruolo", roleFilter);
    if (val("#groupFilter")) p.set("gruppo", val("#groupFilter"));
    if (val("#charSearch").trim()) p.set("q", val("#charSearch").trim());
  } else if (view === "collegamenti") {
    if (val("#linkTypeFilter")) p.set("tipo", val("#linkTypeFilter"));
    if (val("#linkSearch").trim()) p.set("q", val("#linkSearch").trim());
  } else if (view === "percorsi") {
    p.set("percorso", currentPath);
    if (currentPath === "personaggio" && val("#pathCharacter")) p.set("personaggio", val("#pathCharacter"));
  }
  const key = { timeline: "timeline", personaggi: "personaggi", collegamenti: "collegamenti", percorsi: "percorsi", altri: "altri" }[view];
  if (key && shownCount[key] > PAGE_SIZE[key]) p.set("n", String(shownCount[key]));
  return p;
}
function applyParams(view, params) {
  const setVal = (id, v) => { const el = $(id); if (el && v != null) el.value = v; };
  const setChk = (id, v) => { const el = $(id); if (el) el.checked = !!v; };
  if (view === "timeline") {
    const o = params.get("ordine") === "cronologico" ? "chrono" : "release";
    if (o !== order) setOrder(o); else resetPage("timeline");
    setVal("#filterPhase", params.get("fase") || ""); setVal("#filterType", params.get("tipo") || "");
    setVal("#filterSearch", params.get("q") || ""); setChk("#filterUnwatched", params.get("da-vedere"));
    setVal("#filterDuration", params.get("durata") || ""); setVal("#filterCharacter", params.get("personaggio") || "");
    setChk("#filterPostCredit", params.get("post-credit")); setChk("#filterFavorites", params.get("preferiti"));
    setVal("#filterMinRating", params.get("voto") || "");
  } else if (view === "personaggi") {
    roleFilter = params.get("ruolo") || "";
    $$("#roleFilter .seg").forEach(x => x.classList.toggle("active", (x.dataset.role || "") === roleFilter));
    setVal("#groupFilter", params.get("gruppo") || ""); setVal("#charSearch", params.get("q") || "");
    resetPage("personaggi");
  } else if (view === "collegamenti") {
    setVal("#linkTypeFilter", params.get("tipo") || ""); setVal("#linkSearch", params.get("q") || "");
    resetPage("collegamenti");
  } else if (view === "percorsi") {
    const path = params.get("percorso");
    if (["uscita","cronologico","essenziale","personaggio","completo"].includes(path)) currentPath = path;
    if (params.get("personaggio") && charById.has(params.get("personaggio"))) setVal("#pathCharacter", params.get("personaggio"));
    syncPathTabs(); resetPage("percorsi");
  } else if (view === "altri") resetPage("altri");
  const key = { timeline: "timeline", personaggi: "personaggi", collegamenti: "collegamenti", percorsi: "percorsi", altri: "altri" }[view];
  const n = parseInt(params.get("n") || "", 10);
  if (key && Number.isFinite(n) && n > PAGE_SIZE[key])
    shownCount[key] = Math.min(600, Math.ceil(n / PAGE_SIZE[key]) * PAGE_SIZE[key]);
}
function saveScroll() {
  try {
    sessionStorage.setItem("um-scroll:" + location.hash, String(Math.round(window.scrollY)));
    history.replaceState({ ...(history.state || {}), idx: routeIdx, scrollY: Math.round(window.scrollY) }, "", location.hash || "#/home");
  } catch {}
}
function savedScroll(hash) {
  try { return parseInt(sessionStorage.getItem("um-scroll:" + hash) || "0", 10) || 0; } catch { return 0; }
}
function applyRoute(route, opts = {}) {
  applyingRoute = true;
  currentRoute = route;
  lastAppliedHash = buildRoute(route);
  applyParams(route.view, route.params);
  show(route.view, { fromRoute: true, scrollY: opts.scrollY || 0, phase: route.phase });
  if (route.modalType === "titolo") openTitle(route.modalId, { fromRoute: true });
  else if (route.modalType === "personaggio") openCharacter(route.modalId, { fromRoute: true });
  else if (!$("#modal").hidden) closeModal({ fromRoute: true });
  applyingRoute = false;
}
function navigate(route) {
  const hash = buildRoute(route);
  if (hash === location.hash && !route.modalType) { window.scrollTo({ top: 0, behavior: "auto" }); return; }
  saveScroll();
  routeIdx += 1;
  history.pushState({ idx: routeIdx, scrollY: 0 }, "", hash);
  applyRoute(route, { scrollY: 0 });
}
function syncRouteParams() {
  if (applyingRoute) return;
  currentRoute = { ...currentRoute, params: paramsForView(currentRoute.view) };
  const hash = buildRoute(currentRoute);
  lastAppliedHash = hash;
  try { history.replaceState({ ...(history.state || {}), idx: routeIdx, scrollY: Math.round(window.scrollY) }, "", hash); } catch {}
}
let syncRouteTimer = null;
function syncRouteParamsSoon() { clearTimeout(syncRouteTimer); syncRouteTimer = setTimeout(syncRouteParams, 400); }
function pushModalRoute(type, id) {
  if (applyingRoute) return;
  if (currentRoute.modalType === type && currentRoute.modalId === id) { syncRouteParams(); return; }
  saveScroll();
  const route = { view: document.body.dataset.view || currentRoute.view, modalType: type, modalId: id, phase: null, params: paramsForView(document.body.dataset.view || currentRoute.view) };
  routeIdx += 1;
  history.pushState({ idx: routeIdx, scrollY: Math.round(window.scrollY) }, "", buildRoute(route));
  currentRoute = route; lastAppliedHash = buildRoute(route);
}
function requestCloseModal() {
  if (currentRoute.modalType && routeIdx > 0) { history.back(); return; }
  closeModal();
}
window.addEventListener("popstate", e => {
  routeIdx = Number.isInteger(e.state?.idx) ? e.state.idx : Math.max(0, routeIdx - 1);
  const route = parseRoute(location.hash);
  applyRoute(route, { scrollY: e.state?.scrollY ?? savedScroll(location.hash) });
});
window.addEventListener("hashchange", () => {
  if (location.hash === lastAppliedHash) return; /* già gestito da popstate/push */
  routeIdx += 1;
  applyRoute(parseRoute(location.hash), { scrollY: savedScroll(location.hash) });
});
let scrollSaveTimer = null;
window.addEventListener("scroll", () => {
  clearTimeout(scrollSaveTimer);
  scrollSaveTimer = setTimeout(saveScroll, 300);
}, { passive: true });
function initRoute() {
  const legacy = new URLSearchParams(location.search).get("view");
  let route = parseRoute(location.hash);
  if (!location.hash && VIEWS.includes(legacy)) route = { view: legacy, modalType: null, modalId: null, phase: null, params: new URLSearchParams() };
  if (route.modalType) {
    /* Link diretto a una scheda: prima la sezione sotto, poi la scheda,
       così chiudendo/indietro si torna alla sezione senza uscire. */
    const under = { ...route, modalType: null, modalId: null };
    history.replaceState({ idx: 0, scrollY: 0 }, "", buildRoute(under));
    routeIdx = 1;
    history.pushState({ idx: 1, scrollY: 0 }, "", buildRoute(route));
    applyRoute(route, { scrollY: 0 });
  } else {
    routeIdx = 0;
    history.replaceState({ idx: 0, scrollY: savedScroll(buildRoute(route)) }, "", buildRoute(route));
    applyRoute(route, { scrollY: savedScroll(buildRoute(route)) });
  }
}

/* ---------- Navigazione ---------- */
function show(view, opts = {}) {
  if (!opts.fromRoute && !applyingRoute) {
    navigate({ view, modalType: null, modalId: null, phase: opts.phase || null, params: paramsForView(view) });
    return;
  }
  if (document.body.dataset.view && document.body.dataset.view !== view &&
      !window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
    document.body.classList.remove("portal");
    void document.body.offsetWidth;
    document.body.classList.add("portal");
    setTimeout(() => document.body.classList.remove("portal"), 650);
  }
  document.body.dataset.view = view;
  ensureView(view);
  $$(".view").forEach(v => v.hidden = v.id !== "view-" + view);
  $$("[data-nav]").forEach(b => { const on = b.dataset.nav === view; b.classList.toggle("active", on); if (on) b.setAttribute("aria-current", "page"); else b.removeAttribute("aria-current"); });
  const menuBtn = $("#menuBtn");
  if (menuBtn) menuBtn.classList.toggle("active", !["home","timeline","personaggi","collegamenti","percorsi"].includes(view));
  closeMenuSheet();
  document.body.classList.remove("header-hidden", "settings-open");
  $("#settingsPanel")?.classList.remove("open");
  $("#settingsBtn")?.setAttribute("aria-expanded", "false");
  window.scrollTo({ top: opts.scrollY || 0, behavior: "auto" }); /* ricarica/indietro: torna dove eri */
  if (opts.phase) requestAnimationFrame(() =>
    document.getElementById("fase-" + opts.phase)?.scrollIntoView({ behavior: "auto", block: "start" }));
  $("#main").focus({ preventScroll: true });
  const revealKey = { timeline: "timeline", personaggi: "personaggi", collegamenti: "collegamenti", percorsi: "percorsi", altri: "altri" }[view];
  if (revealKey && pendingReveal[revealKey]) requestAnimationFrame(() => applyPendingReveal(revealKey));
}
/* Ogni sezione si renderizza la prima volta che viene aperta:
   all'avvio esiste solo la Home, non tutte e 14 le sezioni. */
function ensureView(view) {
  if (renderedViews.has(view)) return;
  renderedViews.add(view);
  ({
    timeline: () => renderTimeline(),
    personaggi: () => renderCharacters(),
    collegamenti: () => { renderGraph(); renderLinkList(); },
    fasi: () => renderPhases(),
    percorsi: () => { syncPathTabs(); renderPath(); updateProgress(); renderStats(); renderCustomChars(); renderCustomResult(); },
    "mia-lista": () => renderMyList(),
    planner: () => renderPlannerSaved(),
    quiz: () => { renderHeroQuiz(); renderQuiz(); },
    traguardi: () => renderBadges(),
    confronto: () => renderCompare(),
    altri: () => renderAltri(),
    uscite: () => renderUpcoming(),
  })[view]?.();
}
const ifRendered = (view, fn) => { if (renderedViews.has(view)) fn(); };
document.addEventListener("click", e => {
  const nav = e.target.closest("[data-nav]");
  if (nav) { show(nav.dataset.nav); return; }
  const p = e.target.closest("[data-path]");
  if (p) { currentPath = p.dataset.path; resetPage("percorsi"); syncPathTabs(); ifRendered("percorsi", renderPath); show("percorsi"); }
  const pn = e.target.closest("[data-path-next]");
  if (pn) {
    const list = visibleContent(pathTitles());
    const idx = list.findIndex(t => t.id === pn.dataset.pathNext);
    if (idx >= 0) {
      expandToIndex("percorsi", idx); renderPath(); syncRouteParams();
      document.querySelector(`#pathList [data-open-title="${pn.dataset.pathNext}"]`)
        ?.closest("li")?.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }
});

/* ---------- Home ---------- */
function renderHome() {
  $("#heroScene").innerHTML = ART.heroScene(charById);
  const guideArt = { uscita: "iron-man", cronologico: "captain-america-first-avenger", essenziale: "avengers" };
  $$("[data-guide-art]").forEach(el => {
    const t = byId.get(guideArt[el.dataset.guideArt]);
    if (t) { const [a, b] = leadChars(t); el.innerHTML = ART.cover(t, a, b); }
  });
  const films = mcu.filter(t => t.type === "Film").length;
  const series = mcu.filter(t => t.type !== "Film").length;
  const arrivo = upcomingMcu().length;
  $("#heroStats").innerHTML = [
    [mcu.length - arrivo, arrivo ? `titoli MCU guardabili (+${arrivo} in arrivo)` : "titoli MCU guardabili"],
    [TITLES.length, "titoli in totale con Altri universi"], [films, "film MCU"], [series, "serie e speciali MCU"],
    [CHARACTERS.length, "personaggi"], [LINKS.length, "collegamenti"],
  ].map(([n, l]) => `<div class="stat"><b>${n}</b><span>${l}</span></div>`).join("");
  const saga = (name, cls, desc, heroIds) => {
    const ph = PHASES.filter(p => p.saga === name);
    const strip = heroIds.map(id => charById.get(id)).filter(Boolean)
      .map(c => `<button class="saga-hero" data-open-char="${c.id}" aria-label="Scheda di ${esc(c.name)}">${ART.portrait(c)}</button>`).join("");
    return `<article class="saga-card ${cls}"><h3>${esc(name)}</h3><p>${desc}</p>
      <div class="saga-strip">${strip}</div>
      <div class="phases">${ph.map(p => `<button class="chip" data-goto-phase="${p.phase}">Fase ${p.phase} · ${esc(p.years)}</button>`).join("")}</div></article>`;
  };
  $("#homeSagas").innerHTML =
    saga("Saga dell'Infinito", "infinity", "La nascita degli eroi, la squadra degli Avengers e la minaccia di Thanos con le Gemme dell'Infinito. Si chiude con Endgame.", ["tony-stark","steve-rogers","thor","bruce-banner","natasha-romanoff","clint-barton"]) +
    saga("Saga del Multiverso", "multiverse", "Dopo Endgame il mondo è cambiato: nuovi eroi, universi paralleli che si sfiorano e una minaccia più grande del singolo universo.", ["stephen-strange","wanda-maximoff","loki","peter-parker","carol-danvers","shang-chi"]);
  $$("#homeSagas [data-goto-phase]").forEach(b => b.addEventListener("click", () => {
    show("fasi", { phase: +b.dataset.gotoPhase });
  }));
}

/* ---------- Schede titolo ---------- */
function metaChips(t) {
  const bits = [`<span class="chip dark">${esc(t.type)}</span>`, `<span class="chip dark">${t.year}</span>`];
  if (t.phase) bits.push(`<span class="chip ${t.phase <= 3 ? "red" : "blue"}">Fase ${t.phase}</span>`);
  else bits.push(`<span class="chip gold">Altri universi</span>`);
  if (t.duration && t.duration !== "—") bits.push(`<span class="chip dark">${esc(t.duration)}</span>`);
  if (isUpcoming(t)) bits.push(`<span class="upcoming-tag">In arrivo</span>`);
  const cw = contentWarningChip(t); if (cw) bits.push(cw);
  return bits.join("");
}
function watchedBtn(t) {
  if (isUpcoming(t)) return "";
  const on = watched.has(t.id);
  return `<button class="watched-btn ${on ? "on" : ""}" data-watched="${t.id}" aria-pressed="${on}">${on ? "✓ Visto" : "Segna come visto"}</button>`;
}
function bulkUntilBtn(t, context) {
  if (isUpcoming(t)) return "";
  return `<button class="bulk-btn" type="button" data-bulk-until="${t.id}" data-bulk-context="${context}" aria-label="Segna visti fino a ${esc(t.title)}">✓✓ Visti fino a qui</button>`;
}
function titleCard(t, posLabel, context = "scheda") {
  const [lead, second] = leadChars(t);
  return `<article class="title-card" data-open-title="${t.id}" tabindex="0" role="button" aria-label="Dettaglio: ${esc(t.title)}">
    <div class="tcover">${ART.cover(t, lead, second)}<span class="tcover-year">${t.year}</span></div>
    <div class="tbody">
    ${posLabel ? `<div class="muted small">${esc(posLabel)}</div>` : ""}
    <h3>${esc(t.title)}</h3>
    ${t.original && norm(t.original) !== norm(t.title) ? `<div class="orig">${esc(t.original)}</div>` : ""}
    <div class="meta">${metaChips(t)}</div>
    ${contentWarningHtml(t)}
    <p>${esc(synopsisText(t))}</p>
    <p class="why"><strong>Perché conta:</strong> ${esc(whyText(t))}</p>
    ${isEpisodic(t) ? `<p class="muted small">Episodi visti: ${seenEpisodes(t)}/${episodeCount(t)}</p>` : ""}
    ${t.approx ? `<p class="approx">◐ Collocazione cronologica approssimativa${t.chronoLabel ? " · " + esc(t.chronoLabel) : ""}</p>` : (t.chronoLabel ? `<p class="muted small">Nella storia: ${esc(t.chronoLabel)}</p>` : "")}
    ${personalCardLine(t)}
    <div class="card-foot">${watchedBtn(t)}${bulkUntilBtn(t, context)}${personalBtns(t)}<span class="muted small">Tocca per dettagli →</span></div>
    </div>
  </article>`;
}
document.addEventListener("click", e => {
  const w = e.target.closest("[data-watched]");
  if (w) {
    e.stopPropagation();
    const id = w.dataset.watched;
    const t = byId.get(id);
    if (watched.has(id)) {
      watched.delete(id);
      if (t && isEpisodic(t)) { episodes[id] = []; saveEpisodes(); }
    } else {
      watched.add(id);
      markFirstViewing(id);
      if (t && isEpisodic(t)) { episodes[id] = Array.from({ length: episodeCount(t) }, (_, i) => i + 1); saveEpisodes(); }
    }
    store.watched = watched;
    refreshWatchedUI();
    if (currentModalTitle === id && !$("#modal").hidden) openTitle(id);
    return;
  }
  const card = e.target.closest("[data-open-title]");
  if (card && !e.target.closest("button")) openTitle(card.dataset.openTitle);
  const cc = e.target.closest("[data-open-char]");
  if (cc) openCharacter(cc.dataset.openChar);
});
document.addEventListener("keydown", e => {
  if ((e.key === "Enter" || e.key === " ") && e.target.matches?.("[data-open-title]")) {
    e.preventDefault(); openTitle(e.target.dataset.openTitle);
  }
  if (e.key === "Escape") { requestCloseModal(); $("#searchOverlay").hidden = true; }
});
function refreshWatchedUI() {
  ifRendered("timeline", renderTimeline); ifRendered("percorsi", () => { renderPath(); updateProgress(); renderStats(); });
  ifRendered("fasi", renderPhases); ifRendered("altri", renderAltri);
  renderContinue(); renderDaily(); ifRendered("planner", () => renderPlannerSaved());
  renderBadges(); ifRendered("mia-lista", renderMyList); ifRendered("confronto", renderCompare);
}

/* ---------- Timeline ---------- */
function renderTimeline() {
  const phase = $("#filterPhase").value, type = $("#filterType").value;
  const q = norm($("#filterSearch").value), onlyNew = $("#filterUnwatched").checked;
  const dur = $("#filterDuration")?.value || "", ch = $("#filterCharacter")?.value || "";
  const onlyPc = $("#filterPostCredit")?.checked;
  const onlyFav = $("#filterFavorites")?.checked;
  const minRating = +($("#filterMinRating")?.value || 0);
  const durOk = t => {
    if (!dur) return true;
    const d = durationMin(t);
    if (d == null) return false;
    return dur === "brevi" ? d <= 120 : dur === "medi" ? (d > 120 && d <= 180) : d > 180;
  };
  const rawList = [...mcu].sort((a, b) => a[order] - b[order]);
  const hiddenN = hiddenExplicitCount(rawList);
  let list = visibleContent(rawList);
  list = list.filter(t =>
    (!phase || t.phase === +phase) && (!type || t.type === type) &&
    (!onlyNew || !watched.has(t.id)) && durOk(t) &&
    (!ch || (t.characters || []).includes(ch)) &&
    (!onlyPc || (t.postCredit?.has && ["Alta", "Media"].includes(t.postCredit.importance))) &&
    (!onlyFav || personal.favTitles.includes(t.id)) &&
    (!minRating || (personal.ratings[t.id] || 0) >= minRating) &&
    (!q || norm(t.title + " " + (t.original || "")).includes(q)));
  updateTimelineFilterCount();
  $("#timelineCount").textContent = `${list.length} titoli · ${order === "release" ? "ordine di uscita" : "ordine cronologico nella storia"} · ${countsLabel()}${hiddenN && list.length ? "" : hiddenNote(hiddenN)}`;
  $("#timelineList").innerHTML = pageSlice("timeline", list).map((t, i) => `
    <div class="t-item">
      <div class="t-badge" style="background:${esc(t.color || "#e62429")}">${i + 1}<small>${t.year}</small></div>
      ${titleCard(t, order === "release" ? `Uscita n. ${t.release}` : `Nella storia: ${t.chronoLabel || ""}`, "timeline")}
    </div>`).join("") || `<p class="muted">Nessun titolo con questi filtri. Tocca «Azzera filtri» per ripartire.</p>`;
  $("#timelineMore").innerHTML = moreHtml("timeline", list.length);
}
function setOrder(o) {
  order = o;
  resetPage("timeline");
  try { localStorage.setItem("um-order", o); } catch {}
  $("#orderRelease").classList.toggle("active", o === "release");
  $("#orderChrono").classList.toggle("active", o === "chrono");
  $("#orderRelease").setAttribute("aria-selected", o === "release");
  $("#orderChrono").setAttribute("aria-selected", o === "chrono");
  ifRendered("timeline", renderTimeline);
  if (currentRoute.view === "timeline") syncRouteParams();
}

/* ---------- Personaggi ---------- */
let roleFilter = "";
function charCard(c) {
  return `<button class="char-card" data-open-char="${c.id}" aria-label="Scheda di ${esc(c.name)}">
    <span class="char-portrait">${ART.portrait(c)}</span>
    <span class="char-body">
    <h3>${esc(c.name)}</h3>
    ${c.alias ? `<div class="alias">${esc(c.alias)}</div>` : ""}
    <div class="meta"><span class="chip ${c.role === "Villain" ? "red" : c.role === "Eroe" ? "blue" : "dark"}">${esc(c.role)}</span><span class="chip dark">${esc(c.group)}</span>${personal.favChars.includes(c.id) ? `<span class="chip gold">★ Preferito</span>` : ""}${(() => { const w = charContentWarning(c); return w && showContentWarnings ? `<span class="chip content-chip cw-${w.level}">${w.icon} ${esc(w.label)}</span>` : ""; })()}</div>
    <p>${esc(powersText(c))}</p>
    <p class="muted small">Prima apparizione: ${esc(c.firstLabel)}</p>
    </span>
  </button>`;
}
function renderCharacters() {
  const group = $("#groupFilter").value, q = norm($("#charSearch").value);
  const list = CHARACTERS.filter(c =>
    (!roleFilter || c.role === roleFilter) && (!group || c.group === group) &&
    (!q || norm(c.name + " " + (c.alias || "") + " " + c.group).includes(q)));
  $("#charCount").textContent = `${list.length} personaggi`;
  $("#charGrid").innerHTML = pageSlice("personaggi", list).map(charCard).join("") || `<p class="muted">Nessun personaggio trovato.</p>`;
  $("#charMore").innerHTML = moreHtml("personaggi", list.length);
}

/* ---------- Collegamenti ---------- */
function connectionsOf(id) {
  return {
    out: LINKS.filter(l => l.from === id),
    inn: LINKS.filter(l => l.to === id),
  };
}
function connHtml(l, dir) {
  const other = byId.get(dir === "out" ? l.to : l.from);
  if (!other) return "";
  if (spoilerNone()) return `<div class="conn"><span class="chip gold">${esc(l.type)}</span>
    <p><strong>${dir === "out" ? "→ Prepara" : "← Arriva da"}:</strong>
    <button class="linklike" data-open-title="${other.id}">${esc(other.title)}</button></p>
    <p class="muted">Dettaglio del collegamento nascosto (spoiler: Nessuno).</p></div>`;
  return `<div class="conn">
    <span class="chip gold">${esc(l.type)}</span>
    <p><strong>${dir === "out" ? "→ Prepara" : "← Arriva da"}:</strong>
    <button class="linklike" data-open-title="${other.id}">${esc(other.title)}</button> — ${esc(l.label)}</p>
    ${spoilerOn ? `<p class="muted">${esc(l.explain)}</p>` : `<p class="muted">Spiegazione completa nascosta: alza lo spoiler a Completi per leggerla.</p>`}</div>`;
}
function renderGraph() {
  const counts = new Map();
  LINKS.forEach(l => { counts.set(l.from, (counts.get(l.from) || 0) + 1); counts.set(l.to, (counts.get(l.to) || 0) + 1); });
  const nodes = [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 34)
    .map(([id]) => byId.get(id)).filter(Boolean)
    .sort((a, b) => (a.phase || 9) - (b.phase || 9) || a.release - b.release);
  const W = 980, colW = W / 6, rowH = 64;
  const byPhase = {};
  nodes.forEach(t => { const p = Math.min(Math.max(t.phase || 6, 1), 6); (byPhase[p] ||= []).push(t); });
  const maxRows = Math.max(...Object.values(byPhase).map(a => a.length));
  const H = maxRows * rowH + 70;
  const pos = new Map();
  Object.entries(byPhase).forEach(([p, arr]) => arr.forEach((t, i) =>
    pos.set(t.id, { x: (+p - 0.5) * colW, y: 55 + i * rowH })));
  const edges = LINKS.filter(l => pos.has(l.from) && pos.has(l.to)).map(l => {
    const a = pos.get(l.from), b = pos.get(l.to);
    const hot = selectedGraphTitle && (l.from === selectedGraphTitle || l.to === selectedGraphTitle);
    return `<path class="edge ${hot ? "hot" : ""}" d="M${a.x},${a.y} Q${(a.x + b.x) / 2},${(a.y + b.y) / 2 - 26} ${b.x},${b.y}" fill="none"/>`;
  }).join("");
  const labels = [1, 2, 3, 4, 5, 6].map(p =>
    `<text x="${(p - 0.5) * colW}" y="26" fill="#b8b4c8" font-size="14" font-weight="800" text-anchor="middle">FASE ${p}</text>`).join("");
  const circles = nodes.map(t => {
    const p = pos.get(t.id);
    const short = t.title.length > 26 ? t.title.slice(0, 25) + "…" : t.title;
    return `<g class="node ${selectedGraphTitle === t.id ? "sel" : ""}" data-graph-node="${t.id}" tabindex="0" role="button" aria-label="${esc(t.title)}">
      <circle cx="${p.x}" cy="${p.y}" r="17" fill="${esc(t.color || "#e62429")}"/>
      <text x="${p.x}" y="${p.y + 32}">${esc(short)}</text></g>`;
  }).join("");
  const svg = $("#graph");
  svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
  svg.innerHTML = labels + edges + circles;
  svg.querySelectorAll("[data-graph-node]").forEach(n => {
    const pick = () => selectGraphTitle(n.dataset.graphNode);
    n.addEventListener("click", pick);
    n.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick(); } });
  });
}
function selectGraphTitle(id) {
  selectedGraphTitle = id;
  const li = LINKS.findIndex(l => l.from === id || l.to === id);
  if (li >= 0) expandToIndex("collegamenti", li);
  renderGraph(); ifRendered("collegamenti", renderLinkList);
  const t = byId.get(id); if (!t) return;
  const { out, inn } = connectionsOf(id);
  const [glead, gsecond] = leadChars(t);
  $("#graphDetail").innerHTML = `<div class="detail-cover">${ART.cover(t, glead, gsecond)}</div><h3>${esc(t.title)}</h3>
    <div class="meta">${metaChips(t)}</div>
    <p>${esc(whyText(t))}</p>
    ${inn.length ? `<h4 class="muted">Da dove arrivano i fili</h4>${inn.map(l => connHtml(l, "in")).join("")}` : ""}
    ${out.length ? `<h4 class="muted">Dove portano i fili</h4>${out.map(l => connHtml(l, "out")).join("")}` : ""}
    ${!inn.length && !out.length ? `<p class="muted">Nessun collegamento registrato per questo titolo.</p>` : ""}
    <button class="btn btn-red btn-small" data-open-title="${t.id}">Apri la scheda completa</button>`;
}
function renderLinkList() {
  const type = $("#linkTypeFilter").value, q = norm($("#linkSearch").value);
  const list = LINKS.filter(l => {
    const a = byId.get(l.from), b = byId.get(l.to);
    return (!type || l.type === type) &&
      (!q || norm((a?.title || "") + " " + (b?.title || "") + " " + l.label + " " + l.explain).includes(q));
  });
  $("#linkList").innerHTML = pageSlice("collegamenti", list).map(l => {
    const a = byId.get(l.from), b = byId.get(l.to); if (!a || !b) return "";
    const [la] = leadChars(a), [lb] = leadChars(b);
    return `<article class="link-card">
      <div class="link-covers"><span>${ART.cover(a, la)}</span><span class="link-arrow" aria-hidden="true">→</span><span>${ART.cover(b, lb)}</span></div>
      <span class="chip gold">${esc(l.type)}</span>
      <p class="route"><button class="linklike" data-open-title="${a.id}">${esc(a.title)}</button><span class="arrow">→</span><button class="linklike" data-open-title="${b.id}">${esc(b.title)}</button></p>
      ${spoilerNone() ? `<p class="muted">Dettaglio nascosto (spoiler: Nessuno).</p>` : `<p><strong>${esc(l.label)}</strong></p>${spoilerOn ? `<p>${esc(l.explain)}</p>` : `<p class="muted">Spiegazione completa nascosta (spoiler: Leggeri).</p>`}`}</article>`;
  }).join("") || `<p class="muted">Nessun collegamento con questi filtri.</p>`;
  $("#linkMore").innerHTML = moreHtml("collegamenti", list.length);
}

/* ---------- Fasi ---------- */
function renderPhases() {
  $("#phaseList").innerHTML = PHASES.map(p => {
    const rawTitles = mcu.filter(t => t.phase === p.phase).sort((a, b) => a.release - b.release);
    const hiddenN = hiddenExplicitCount(rawTitles);
    const titles = visibleContent(rawTitles);
    const guardabili = titles.filter(t => !isUpcoming(t));
    const seen = guardabili.filter(t => watched.has(t.id)).length;
    const strip = titles.slice(0, 8).map(t => leadChars(t)[0]).filter(Boolean)
      .filter((c, i, arr) => arr.findIndex(x => x.id === c.id) === i).slice(0, 6)
      .map(c => `<button class="saga-hero" data-open-char="${c.id}" aria-label="Scheda di ${esc(c.name)}">${ART.portrait(c)}</button>`).join("");
    return `<article class="phase-block phase-${p.phase}" id="fase-${p.phase}">
      <div class="phase-strip">${strip}</div>
      <span class="chip ${p.phase <= 3 ? "red" : "blue"}">${esc(p.saga)}</span>
      <h3>Fase ${p.phase} — ${esc(p.name.replace(/^Fase \d+\s*[—-]?\s*/, ""))} <span class="muted" style="font-size:.9rem">${esc(p.years)}</span></h3>
      <p><strong>Obiettivo:</strong> ${esc(p.goal)}</p><p class="muted">${esc(p.summary)}</p>
      <p class="muted small">${guardabili.length} titoli guardabili${titles.length > guardabili.length ? ` + ${titles.length - guardabili.length} in arrivo` : ""} · ${seen} visti${hiddenNote(hiddenN)}</p>
      <div class="phase-actions">
        <button class="bulk-btn" type="button" data-bulk-phase="${p.phase}" data-bulk-mark="1" ${seen === guardabili.length ? "disabled" : ""}>✓✓ Segna Fase ${p.phase} come vista</button>
        <button class="bulk-btn" type="button" data-bulk-phase="${p.phase}" data-bulk-mark="0" ${seen === 0 ? "disabled" : ""}>Segna Fase ${p.phase} come non vista</button>
      </div>
      <div class="phase-titles">${titles.map(t =>
        `<button data-open-title="${t.id}" class="${watched.has(t.id) ? "done" : ""}">${watched.has(t.id) ? "✓ " : ""}${esc(t.title)} (${t.year})${contentWarningText(t)}</button>`).join("")}</div>
    </article>`;
  }).join("");
}

/* ---------- Percorsi ---------- */
const ESSENTIAL = ["iron-man", "captain-america-first-avenger", "avengers", "captain-america-winter-soldier",
  "guardians-1", "avengers-age-ultron", "civil-war", "doctor-strange", "thor-ragnarok", "black-panther",
  "infinity-war", "captain-marvel", "endgame", "wandavision", "loki-s1", "no-way-home",
  "multiverse-madness", "wakanda-forever", "loki-s2", "deadpool-wolverine", "thunderbolts", "fantastic-four-first-steps"];
const PATH_INFO = {
  uscita: "Il percorso consigliato per la prima volta: film e serie nell'ordine in cui sono usciti. Le sorprese arrivano al momento giusto.",
  cronologico: "Gli eventi nell'ordine in cui accadono nella storia. Bello per un secondo giro: alcuni titoli del multiverso restano approssimativi.",
  essenziale: "Solo le tappe fondamentali per capire il quadro generale, senza guardare tutto. Puoi sempre aggiungere il resto dopo.",
  personaggio: "Tutti i titoli chiave di un personaggio, in ordine di uscita. Perfetto se hai un eroe preferito.",
  completo: "Universo completo: tutti i 90 titoli (MCU + Altri universi) in un unico percorso, in ordine di uscita. Criterio dichiarato: conta l'anno di prima uscita; le voci raggruppate (trilogie e saghe, es. Blade o X-Men Fox) stanno nell'anno del primo titolo e contano come una voce sola. A parità di anno vengono prima i titoli MCU nel loro ordine di uscita, poi gli Altri universi. Non è un ordine ufficiale: è un modo semplice e onesto per non perdere niente.",
};
/* v7.11 Pacchetto G tappa 2: ordine completo dichiarato, logica pura.
   Anno di prima uscita; raggruppati nell'anno del primo titolo;
   a parità di anno MCU (ordine di uscita) prima di Altri universi. */
function completeTitles(list) {
  return [...list].sort((a, b) =>
    (a.year - b.year) ||
    ((a.universe === "MCU" ? 0 : 1) - (b.universe === "MCU" ? 0 : 1)) ||
    (a.release - b.release));
}
/* Fine logica pura percorso completo */
function pathTitles() {
  if (currentPath === "uscita") return [...mcu].sort((a, b) => a.release - b.release);
  if (currentPath === "cronologico") return [...mcu].sort((a, b) => a.chrono - b.chrono);
  if (currentPath === "essenziale") return ESSENTIAL.map(id => byId.get(id)).filter(Boolean);
  if (currentPath === "completo") return completeTitles(TITLES);
  const cid = $("#pathCharacter").value;
  const c = charById.get(cid);
  const ids = new Set([...(c?.titles || []),
    ...TITLES.filter(t => (t.characters || []).includes(cid)).map(t => t.id)]);
  return [...ids].map(id => byId.get(id)).filter(Boolean).sort((a, b) => a.release - b.release);
}
function syncPathTabs() {
  try { localStorage.setItem("um-path", currentPath); } catch {}
  $$("#pathTabs .seg").forEach(b => b.classList.toggle("active", b.dataset.path === currentPath));
  $("#pathCharacter").hidden = currentPath !== "personaggio";
}
function renderPath() {
  const rawList = pathTitles();
  const hiddenN = hiddenExplicitCount(rawList);
  $("#pathIntro").textContent = PATH_INFO[currentPath] + (hiddenN ? ` ${hiddenN} ${hiddenN === 1 ? "titolo è nascosto" : "titoli sono nascosti"} dal filtro spiritismo esplicito (⚙ Impostazioni).` : "");
  const list = visibleContent(rawList);
  const guardabili = list.filter(t => !isUpcoming(t));
  const seen = guardabili.filter(t => watched.has(t.id)).length;
  const next = guardabili.find(t => !watched.has(t.id)) || null;
  const remainingList = guardabili.filter(t => !watched.has(t.id));
  const unknownDur = remainingList.filter(t => durationMin(t) == null).length;
  const remaining = remainingList.reduce((sum, t) => sum + (durationMin(t) || 0), 0);
  const pct = guardabili.length ? Math.round(seen / guardabili.length * 100) : 0;
  const summary = $("#pathSummary");
  if (summary) summary.innerHTML = `
    <div class="path-summary-main"><strong>${seen} di ${guardabili.length} titoli guardabili visti (${pct}%)</strong>
    <span class="muted">${next ? `Prossimo passo: <strong>${esc(next.title)}</strong> (${next.year})` : "Percorso completato: hai visto tutti i titoli guardabili. 🎉"} · tempo stimato per finire: <strong>${fmtDuration(remaining)}</strong> <span class="muted">(serie ~45 min/episodio, voci raggruppate ~2 ore a film${unknownDur ? `; ${unknownDur} ${unknownDur === 1 ? "durata non conteggiata" : "durate non conteggiate"}` : ""})</span>${hiddenNote(hiddenN)}</span></div>
    <div class="progress-bar" role="progressbar" aria-label="Progresso del percorso" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}"><div style="width:${pct}%"></div></div>
    ${next ? `<button class="btn btn-red btn-small" type="button" data-path-next="${next.id}">▶ Vai al prossimo passo</button>` : ""}`;
  $("#pathList").innerHTML = pageSlice("percorsi", list).map((t, i) => `
    <li class="${watched.has(t.id) ? "done" : ""}${next && t.id === next.id ? " path-next" : ""}"${next && t.id === next.id ? ' aria-current="step"' : ""}>
      <span class="path-num">${watched.has(t.id) ? "✓" : i + 1}</span>
      <span class="path-cover">${ART.cover(t, leadChars(t)[0])}</span>
      <div class="path-main">
        ${next && t.id === next.id ? `<span class="chip gold path-next-badge">▶ Prossimo passo</span>` : ""}
        <button class="title-link" data-open-title="${t.id}">${esc(t.title)}</button>
        <div class="meta"><span class="chip ${t.universe === "MCU" ? "red" : "gold"}">${t.universe === "MCU" ? `MCU · Fase ${t.phase}` : `Altri universi${t.group ? " · " + esc(t.group) : ""}`}</span>${metaChips(t)}</div>
        ${contentWarningHtml(t)}
        <p class="muted" style="margin:0">${esc(whyText(t))}</p>
      </div>
      <div class="path-actions">${watchedBtn(t)}${bulkUntilBtn(t, "percorsi")}</div>
    </li>`).join("") || `<p class="muted">Nessun titolo in questo percorso.</p>`;
  $("#pathMore").innerHTML = moreHtml("percorsi", list.length);
}
function updateProgress() {
  const raw = mcu.filter(t => !isUpcoming(t));
  const visible = visibleContent(raw);
  const total = visible.length;
  const seen = visible.filter(t => watched.has(t.id)).length;
  const pct = total ? Math.round(seen / total * 100) : 0;
  $("#progressText").textContent = `${seen} di ${total} titoli MCU guardabili visti (${pct}%)`;
  $("#progressSub").textContent = (seen === 0 ? " — segna il primo titolo per iniziare!" :
    pct === 100 ? " — hai visto tutto. Complimenti!" : " — continua così.") + ` (${countsLabel()}.)`;
  $("#progressBar").style.width = pct + "%";
  $("#progressBarWrap").setAttribute("aria-valuenow", pct);
}

/* ---------- Altri universi ---------- */
function renderAltri() {
  const rawList = [...altri].sort((a, b) => a.release - b.release);
  const hiddenN = hiddenExplicitCount(rawList);
  const list = visibleContent(rawList);
  const count = $("#altriCount");
  if (count) count.textContent = `${list.length} voci fuori dalla timeline principale, divise per gruppo con l'ordine consigliato. Separate dall'MCU per non confonderti.${hiddenNote(hiddenN)}`;
  const slice = pageSlice("altri", list);
  let lastGroup = null;
  $("#altriList").innerHTML = slice.map(t => {
    const g = t.group || "Altri universi";
    const head = g !== lastGroup ? `<h3 class="subhead altri-group" style="grid-column:1/-1">${esc(g)}</h3>` : "";
    lastGroup = g;
    return head + titleCard(t, null, "altri");
  }).join("");
  $("#altriMore").innerHTML = moreHtml("altri", list.length);
}
function watchWhere(t) {
  if (t.where) return t.where;
  if (t.id === "avengers-doomsday") return "Al cinema in Italia dal 16 dicembre 2026. In streaming arriverà dopo, su Disney+ (data non annunciata).";
  if (t.id === "spider-man-brand-new-day") return "Non è su Disney+: in Italia è in noleggio/acquisto digitale (es. Prime Video). L'arrivo in abbonamento è atteso su Netflix (negli USA dal 29 dicembre 2026; data italiana da confermare).";
  if (["spider-man-homecoming", "far-from-home", "no-way-home"].includes(t.id))
    return "Disney+ fino al 31 dicembre 2026 secondo le rilevazioni di dicembre 2026 (poi lascia il catalogo); anche su HBO Max e altri servizi. Verifica prima di iniziare la maratona.";
  if (t.id === "spider-man-sony-classici") return "Trilogia Raimi: Prime Video e HBO Max. The Amazing Spider-Man 1-2: Disney+ (fino al 31/12/2026 secondo le rilevazioni) e HBO Max.";
  if (t.id === "venom-sony") return "Primo film su più servizi (Disney+, Netflix, Prime Video secondo le rilevazioni); i seguiti spesso solo a noleggio. Verifica nel catalogo.";
  if (t.universe === "MCU") return "Disney+ (casa ufficiale dei film e delle serie Marvel Studios in Italia).";
  return "Disney+ per la maggior parte dei titoli Marvel fuori MCU (serie Netflix/Defenders, Agents of S.H.I.E.L.D., X-Men). Verifica nel catalogo italiano.";
}

/* v7.3 · Pulsanti "Guarda" legali: link HTTPS ufficiali (universal link iOS).
   Se l'app del servizio è installata su iPhone, iOS la apre sul titolo;
   altrimenti si apre il sito. Niente schemi custom che danno errore senza app.
   ID Disney+ esatti da Wikidata (P7595/P7596/P13902), verificati 17/12/2026:
   60 titoli su 90 vanno dritti alla pagina del titolo. Per gli altri il
   pulsante Disney+ apre Disney+ e va cercato il titolo (nota in scheda). */
const DISNEY_EXACT = {
  "agatha-all-along": "https://www.disneyplus.com/it-it/series/wd/6Nf0RIVHbJnh",
  "agent-carter": "https://www.disneyplus.com/it-it/series/wd/3rh3uclvsNsT",
  "agents-of-shield": "https://www.disneyplus.com/it-it/series/wd/2UT4VQrwpVgi",
  "ant-man-wasp": "https://www.disneyplus.com/it-it/movies/wd/5D7wkVHmlCKU",
  "black-widow": "https://www.disneyplus.com/it-it/movies/wd/3VfTap90rwZC",
  "brave-new-world": "https://www.disneyplus.com/it-it/browse/entity-3064ac7f-ef4d-4f89-b92f-b5524da92a72",
  "cloak-dagger": "https://www.disneyplus.com/it-it/series/wd/4mUMHeti2YCc",
  "daredevil-born-again-s1": "https://www.disneyplus.com/it-it/browse/entity-85e7a914-c8e6-41db-95df-c740dc2cf1b7",
  "daredevil-born-again-s2": "https://www.disneyplus.com/it-it/browse/entity-85e7a914-c8e6-41db-95df-c740dc2cf1b7",
  "daredevil-netflix": "https://www.disneyplus.com/it-it/series/wd/5jKSWL7ZMg50",
  "deadpool-wolverine": "https://www.disneyplus.com/it-it/movies/wd/4TQTHo9Qto2m",
  "defenders": "https://www.disneyplus.com/it-it/series/wd/1vLuQyD9nTYk",
  "echo": "https://www.disneyplus.com/it-it/series/wd/4unBxmuv2B8B",
  "endgame": "https://www.disneyplus.com/it-it/movies/wd/aRbVJUb2h2Rf",
  "eyes-of-wakanda": "https://www.disneyplus.com/it-it/browse/entity-8d16eb3d-b7e5-4c43-abda-a281be4d284a",
  "falcon-winter-soldier": "https://www.disneyplus.com/it-it/series/wd/4gglDBMx8icA",
  "fantastic-four-first-steps": "https://www.disneyplus.com/it-it/browse/entity-2142a7a9-4c49-438d-a492-296c4e08b714",
  "fantastic-four-fox": "https://www.disneyplus.com/it-it/movies/wd/3ctHqNJpmuke",
  "far-from-home": "https://www.disneyplus.com/it-it/movies/wd/3PtrmOKmcLb4",
  "friendly-neighborhood-s1": "https://www.disneyplus.com/it-it/series/wd/7e5MeUbivjlO",
  "guardians-1": "https://www.disneyplus.com/it-it/movies/wd/1S4WM9h3KRR6",
  "guardians-2": "https://www.disneyplus.com/it-it/movies/wd/ZdRX4mMbp1gM",
  "guardians-3": "https://www.disneyplus.com/it-it/movies/wd/1tmc3nPw04S2",
  "guardians-holiday": "https://www.disneyplus.com/it-it/browse/entity-1a15fe60-3236-4242-a699-a4e3392cf112",
  "hawkeye": "https://www.disneyplus.com/it-it/series/wd/11Zy8m9Dkj5l",
  "incredible-hulk": "https://www.disneyplus.com/it-it/movies/wd/2quGBOrSvA2J",
  "inhumans": "https://www.disneyplus.com/it-it/series/wd/6VZXWp9jaYsT",
  "iron-fist": "https://www.disneyplus.com/it-it/series/wd/24YlE6bSZy6E",
  "iron-man": "https://www.disneyplus.com/it-it/movies/wd/6aM2a8mZATiu",
  "iron-man-2": "https://www.disneyplus.com/it-it/movies/wd/lXjCr9QmGGQJ",
  "iron-man-3": "https://www.disneyplus.com/it-it/movies/wd/3s4Ihq7P2c6e",
  "ironheart": "https://www.disneyplus.com/it-it/browse/entity-b2b50b9a-a055-4b31-a609-8ec46f3add98",
  "jessica-jones": "https://www.disneyplus.com/it-it/series/wd/4LX4rNmINp5y",
  "legion": "https://www.disneyplus.com/it-it/browse/entity-ae87e56c-5b3b-44f6-9154-b07c8e60fe6c",
  "loki-s1": "https://www.disneyplus.com/it-it/series/wd/6pARMvILBGzF",
  "loki-s2": "https://www.disneyplus.com/it-it/series/wd/6pARMvILBGzF",
  "luke-cage": "https://www.disneyplus.com/it-it/series/wd/1L458elR85KN",
  "marvel-zombies": "https://www.disneyplus.com/it-it/browse/entity-d274138a-7c29-4ddf-9ea2-2f9d3c1a24a0",
  "moon-knight": "https://www.disneyplus.com/it-it/series/wd/4S3oOF1knocS",
  "ms-marvel": "https://www.disneyplus.com/it-it/series/wd/45BsikoMcOOo",
  "multiverse-madness": "https://www.disneyplus.com/it-it/movies/wd/27EiqSW4jIyH",
  "punisher-netflix": "https://www.disneyplus.com/it-it/series/wd/6JOZHgU6cBS3",
  "punisher-one-last-kill": "https://www.disneyplus.com/it-it/browse/entity-c5b69f75-f159-4749-873d-9a1d1a4eb878",
  "quantumania": "https://www.disneyplus.com/it-it/movies/wd/7OLRMMgd1vkx",
  "runaways": "https://www.disneyplus.com/it-it/series/wd/FrnyN9YoJj46",
  "secret-invasion": "https://www.disneyplus.com/it-it/series/wd/3iHQtD1BDpgN",
  "shang-chi": "https://www.disneyplus.com/it-it/movies/wd/5GyV9sf9Y041",
  "she-hulk": "https://www.disneyplus.com/it-it/series/wd/gPwaYusKqRQh",
  "the-marvels": "https://www.disneyplus.com/it-it/movies/wd/3sAcYG9CeWFw",
  "thor-love-thunder": "https://www.disneyplus.com/it-it/browse/entity-0007d7a0-2515-411e-9294-2de6a7b8d00e",
  "thunderbolts": "https://www.disneyplus.com/it-it/browse/entity-f51dce23-7d8f-490a-9f0c-be1b5432c2a9",
  "visionquest": "https://www.disneyplus.com/it-it/browse/entity-8744ec55-8d14-4631-99b4-c889a2d6013f",
  "wakanda-forever": "https://www.disneyplus.com/it-it/movies/wd/7MAONYZ92wDT",
  "wandavision": "https://www.disneyplus.com/it-it/series/wd/4SrN28ZjDLwH",
  "werewolf-by-night": "https://www.disneyplus.com/it-it/browse/entity-ad2fd4e8-062b-45b9-b2c5-8b8779873e48",
  "what-if-s1": "https://www.disneyplus.com/it-it/series/wd/7672ZVj1ZxU9",
  "what-if-s2": "https://www.disneyplus.com/it-it/series/wd/7672ZVj1ZxU9",
  "what-if-s3": "https://www.disneyplus.com/it-it/series/wd/7672ZVj1ZxU9",
  "wonder-man": "https://www.disneyplus.com/it-it/browse/entity-555c5896-02e4-4873-8fa9-ce090dcd874b",
  "x-men-97": "https://www.disneyplus.com/it-it/series/wd/vc1XIz90ZNH5",
};
function watchLinks(t) {
  const where = watchWhere(t);
  const q = encodeURIComponent((t.original || t.title).replace(/\s*-\s*Stagione \d+$/, ""));
  const links = [];
  if (t.id !== "avengers-doomsday") {
    const hasDisney = where.includes("Disney+") && t.id !== "spider-man-brand-new-day";
    if (hasDisney) {
      const exact = DISNEY_EXACT[t.id];
      links.push({ label: exact ? "▶ Disney+" : "▶ Disney+ · cerca il titolo", url: exact || "https://www.disneyplus.com/it-it" });
    }
    if (where.includes("Netflix")) links.push({ label: "▶ Netflix", url: "https://www.netflix.com/search?q=" + q });
    if (where.includes("Prime Video") || /noleggio/i.test(where))
      links.push({ label: "▶ Prime Video", url: "https://www.primevideo.com/search/ref=atv_nb_sr?phrase=" + q });
    if (where.includes("HBO Max")) links.push({ label: "▶ HBO Max", url: "https://www.hbomax.com/it/it/search?q=" + q });
  }
  return links;
}
function watchLinksHtml(t) {
  const links = watchLinks(t);
  if (!links.length) {
    const msg = t.id === "avengers-doomsday"
      ? "Nessun pulsante streaming per ora: è al cinema. Quando arriverà in streaming in Italia, qui troverai il pulsante del servizio."
      : "Nessun pulsante streaming per ora: non risulta ancora disponibile in streaming in Italia. Quando arriverà su un servizio, qui troverai il pulsante.";
    return `<p class="muted small">${msg}</p>`;
  }
  const exactDisney = !!DISNEY_EXACT[t.id];
  const manualDisney = links.some(l => l.label.includes("cerca il titolo"));
  const note = exactDisney
    ? "Il pulsante Disney+ apre direttamente la pagina di questo titolo: se hai l'app sul telefono si apre l'app, altrimenti il sito."
    : manualDisney
      ? "Il pulsante Disney+ apre Disney+: cerca il titolo nell'app. Se hai l'app sul telefono si apre direttamente, altrimenti si apre il sito."
      : "Se hai l'app del servizio sul telefono, il pulsante la apre direttamente; altrimenti si apre il sito.";
  return `<div class="watch-links" aria-label="Guarda legalmente ${esc(t.title)}">${links.map(l =>
    `<a class="watch-link" href="${l.url}" target="_blank" rel="noopener noreferrer" aria-label="${esc(l.label)}: ${esc(t.title)} (si apre in una nuova scheda)">${esc(l.label)} ↗</a>`).join("")}</div>
    <p class="muted small">${note} La disponibilità può cambiare: controlla sempre nell'app del servizio.</p>`;
}

/* ---------- Dettagli (modal) ---------- */
let lastFocus = null;
function openModal(html) {
  if ($("#modal").hidden) lastFocus = document.activeElement;
  $("#modalContent").innerHTML = html;
  $("#modal").hidden = false;
  $("#modalClose").focus();
}
function closeModal(opts = {}) {
  const wasOpen = !$("#modal").hidden;
  if (wasOpen && !opts.fromRoute && currentRoute.modalType) {
    currentRoute = { ...currentRoute, modalType: null, modalId: null };
    lastAppliedHash = buildRoute(currentRoute);
    try { history.replaceState({ ...(history.state || {}), idx: routeIdx, scrollY: Math.round(window.scrollY) }, "", lastAppliedHash); } catch {}
  }
  $("#modal").hidden = true; currentModalTitle = null; currentModalChar = null;
  if (wasOpen && lastFocus?.focus) lastFocus.focus({ preventScroll: true });
  const key = { timeline: "timeline", personaggi: "personaggi", percorsi: "percorsi", altri: "altri" }[document.body.dataset.view];
  if (wasOpen && key && pendingReveal[key]) requestAnimationFrame(() => applyPendingReveal(key));
}
$("#modalClose").addEventListener("click", requestCloseModal);
$("#modal").addEventListener("click", e => { if (e.target.id === "modal") requestCloseModal(); });

function spoilerBlock(text) {
  if (!text) return "";
  return spoilerOn
    ? `<div class="spoiler-box"><strong>⚠ Spoiler:</strong> ${esc(text)}</div>`
    : `<div class="spoiler-box"><strong>⚠ Nota con spoiler nascosta.</strong> Imposta Spoiler su “Completi” da ⚙ Impostazioni se vuoi leggerla.</div>`;
}
function episodesHtml(t) {
  if (!["Serie", "Animazione"].includes(t.type)) return "";
  const total = episodeCount(t);
  if (total == null) return `<div class="detail-box episodes-box"><h4>Episodi</h4><p class="muted">Numero di episodi non ancora confermato nella guida: per ora segna la serie come vista quando l'hai finita.</p></div>`;
  const seen = new Set(episodes[t.id] || (watched.has(t.id) ? Array.from({ length: total }, (_, i) => i + 1) : []));
  return `<div class="detail-box episodes-box"><h4>Episodi visti: ${seen.size}/${total}</h4>
    <p class="muted small">${esc(t.duration)}. Tocca un episodio per segnarlo. Se li segni tutti, la serie diventa “Vista”.</p>
    <div class="episode-grid">${Array.from({ length: total }, (_, i) => i + 1).map(n =>
      `<button class="episode-btn ${seen.has(n) ? "on" : ""}" data-episode="${t.id}:${n}" aria-pressed="${seen.has(n)}">${seen.has(n) ? "✓ " : ""}Ep. ${n}</button>`).join("")}</div>
    <div class="hero-cta"><button class="btn btn-ghost btn-small" data-episodes-all="${t.id}">Segna tutti</button>
    <button class="btn btn-ghost btn-small" data-episodes-none="${t.id}">Azzera episodi</button></div></div>`;
}
function miniTitleButtons(ids) {
  const list = (ids || []).map(id => byId.get(id)).filter(Boolean);
  return list.length
    ? `<div class="mini-list">${list.map(t => `<button data-open-title="${t.id}"><span class="mini-thumb">${ART.cover(t, leadChars(t)[0])}</span><span>${esc(t.title)} <span class="muted">(${t.year})</span>${contentWarningText(t)}</span></button>`).join("")}</div>`
    : `<p class="muted">—</p>`;
}
function miniCharButtons(list, labelFn) {
  return `<div class="mini-list">${list.map(c => `<button data-open-char="${c.id}"><span class="mini-thumb round">${ART.portrait(c)}</span><span>${esc(c.name)}${labelFn(c)}</span></button>`).join("")}</div>`;
}
function openTitle(id, opts = {}) {
  const t = byId.get(id); if (!t) return;
  currentModalTitle = id; currentModalChar = null;
  const { out, inn } = connectionsOf(id);
  const chars = (t.characters || []).map(cid => charById.get(cid)).filter(Boolean);
  const pc = t.postCredit || {};
  const [mlead, msecond] = leadChars(t);
  openModal(`
    <div class="modal-cover">${ART.cover(t, mlead, msecond)}</div>
    <h2 id="modalTitle" class="modal-title">${esc(t.title)}</h2>
    ${t.original && norm(t.original) !== norm(t.title) ? `<div class="orig muted">${esc(t.original)}</div>` : ""}
    <div class="meta">${metaChips(t)}<span class="chip dark">${esc(t.saga)}</span></div>
    ${contentWarningHtml(t)}
    <div class="detail-box where-box"><h4>📺 Dove guardarlo in Italia</h4>
      <p>${esc(watchWhere(t))}</p>
      ${watchLinksHtml(t)}
      <p class="muted small">Disponibilità verificata il 13 dicembre 2026: i cataloghi streaming cambiano spesso, controlla sempre nell'app del servizio prima di guardarlo.</p></div>
    <p class="lead-sm">${esc(synopsisText(t))}</p>
    <p class="why"><strong>Perché è importante:</strong> ${esc(whyText(t))}</p>
    ${recapHtml(t)}
    <p class="muted">Nella storia: ${esc(t.chronoLabel || "—")}${t.approx ? " (collocazione approssimativa)" : ""} · Ordine di uscita MCU n. ${t.universe === "MCU" ? t.release : "— (altro universo)"}</p>
    ${spoilerBlock(t.spoiler)}
    <div class="card-foot">${watchedBtn(t)}${bulkUntilBtn(t, "scheda")}${t.phase && !isUpcoming(t) ? `<button class="bulk-btn" type="button" data-bulk-phase="${t.phase}" data-bulk-mark="1">✓✓ Segna Fase ${t.phase} come vista</button>` : ""}</div>
    ${personalTitleHtml(t)}
    ${t.orderNote ? `<div class="detail-box"><h4>🧭 Ordine consigliato in questo gruppo</h4><p>${esc(t.orderNote)}</p></div>` : ""}
    ${episodesHtml(t)}
    <div class="detail-grid">
      <div class="detail-box"><h4>Guarda prima</h4>${miniTitleButtons(t.before)}</div>
      <div class="detail-box"><h4>Poi continua con</h4>${miniTitleButtons(t.after)}</div>
      <div class="detail-box"><h4>Scena post-credit</h4>
        <p>${pc.has ? `<strong>Sì — importanza ${esc(pc.importance || "Media")}.</strong>` : "<strong>No scena importante.</strong>"}</p>
        <p class="muted">${spoilerOn || !pc.has ? esc(pc.note || "") : "Resta fino alla fine dei titoli di coda: ne vale la pena. (Dettaglio nascosto a questo livello spoiler.)"}</p></div>
      <div class="detail-box"><h4>Personaggi principali</h4>
        ${chars.length ? miniCharButtons(chars, c => c.alias ? ` <span class="muted">· ${esc(c.alias)}</span>` : "") : `<p class="muted">—</p>`}</div>
    </div>
    ${(inn.length || out.length) ? `<h3 class="subhead">Collegamenti</h3>
      ${inn.map(l => connHtml(l, "in")).join("")}${out.map(l => connHtml(l, "out")).join("")}` : ""}
  `);
  $("#modal").scrollTop = 0;
  if (!opts.fromRoute) pushModalRoute("titolo", id);
}
function charWatchList(c) {
  const ids = new Set([...(c.titles || []), ...TITLES.filter(t => (t.characters || []).includes(c.id)).map(t => t.id)]);
  return [...ids].map(id => byId.get(id)).filter(Boolean)
    .sort((x, y) => charOrder === "chrono" ? ((x.chrono || 999) - (y.chrono || 999)) : ((x.release || 999) - (y.release || 999)));
}
function openCharacter(id, opts = {}) {
  const c = charById.get(id); if (!c) return;
  currentModalChar = id; currentModalTitle = null;
  const rels = (c.relations || []).map(r => ({ ...r, person: charById.get(r.id) })).filter(r => r.person);
  openModal(`
    <div class="char-hero">
      <div class="char-hero-portrait">${ART.portrait(c)}</div>
      <div class="char-hero-copy">
        <h2 id="modalTitle">${esc(c.name)}</h2>
        ${c.alias ? `<div class="char-hero-alias">${esc(c.alias)}</div>` : ""}
        <div class="meta"><span class="chip ${c.role === "Villain" ? "red" : "blue"}">${esc(c.role)}</span><span class="chip dark">${esc(c.group)}</span></div>
        ${charWarningHtml(c)}
        <p class="muted small">Illustrazione originale, non ufficiale.</p>
        <button class="btn btn-ghost btn-small" data-fav-char="${c.id}" aria-pressed="${personal.favChars.includes(c.id)}">${personal.favChars.includes(c.id) ? "★ Personaggio preferito" : "☆ Segna come preferito"}</button>
      </div>
    </div>
    <p class="lead-sm"><strong>Poteri e abilità:</strong> ${esc(powersText(c))}</p>
    <p><strong>Il suo percorso:</strong> ${spoilerNone() ? "Nascosto a questo livello spoiler: alza a Leggeri per leggerlo." : esc(c.arc)}</p>
    <p class="muted">Prima apparizione (film/serie): ${esc(c.firstLabel)}</p>
    ${spoilerBlock(c.spoiler)}
    <div class="detail-grid">
      <div class="detail-box"><h4>Titoli chiave</h4>${miniTitleButtons(c.titles)}</div>
      <div class="detail-box"><h4>Relazioni principali</h4>
        ${rels.length ? `<div class="mini-list">${rels.map(r => `<button data-open-char="${r.id}"><span class="mini-thumb round">${ART.portrait(r.person)}</span><span>${esc(r.person.name)} <span class="muted">— ${esc(r.label)}</span></span></button>`).join("")}</div>` : `<p class="muted">—</p>`}</div>
    </div>
    <h3 class="subhead">Guardalo in quest'ordine</h3>
    <div class="segmented" role="group" aria-label="Ordine dei titoli del personaggio">
      <button class="seg ${charOrder === "release" ? "active" : ""}" data-char-order="release">Ordine di uscita</button>
      <button class="seg ${charOrder === "chrono" ? "active" : ""}" data-char-order="chrono">Ordine cronologico</button>
    </div>
    ${hiddenExplicitCount(charWatchList(c)) ? `<p class="muted small">${hiddenExplicitCount(charWatchList(c))} titoli con spiritismo esplicito sono nascosti dal filtro (⚙ Impostazioni).</p>` : ""}
    <ol class="path-list char-watch">${visibleContent(charWatchList(c)).map((t, i) => `
      <li class="${watched.has(t.id) ? "done" : ""}"><span class="path-num">${watched.has(t.id) ? "✓" : i + 1}</span>
      <span class="path-cover">${ART.cover(t, leadChars(t)[0])}</span>
      <div class="path-main"><button class="title-link" data-open-title="${t.id}">${esc(t.title)}</button>
      <div class="meta">${metaChips(t)}</div>
      ${isEpisodic(t) ? `<p class="muted small" style="margin:0">Episodi: ${seenEpisodes(t)}/${episodeCount(t)}</p>` : ""}</div>
      ${watchedBtn(t)}</li>`).join("")}</ol>
    <div class="card-foot"><button class="btn btn-red btn-small" id="charPathBtn">Percorso di visione: ${esc(c.alias || c.name)}</button></div>
  `);
  $$("#modalContent [data-char-order]").forEach(b => b.addEventListener("click", () => { charOrder = b.dataset.charOrder; openCharacter(id); }));
  $("#modal").scrollTop = 0;
  $("#charPathBtn")?.addEventListener("click", () => {
    closeModal();
    currentPath = "personaggio";
    $("#pathCharacter").value = c.id;
    resetPage("percorsi"); syncPathTabs(); ifRendered("percorsi", renderPath); show("percorsi");
  });
  if (!opts.fromRoute) pushModalRoute("personaggio", id);
}

/* ---------- Ricerca globale ---------- */
function openSearch() { $("#searchOverlay").hidden = false; $("#globalSearch").value = ""; renderSearch(""); $("#globalSearch").focus(); }
function renderSearch(q) {
  const nq = norm(q);
  const hit = txt => !nq || norm(txt).includes(nq);
  const titles = visibleContent(TITLES.filter(t => hit(t.title + " " + (t.original || "") + " " + (spoilerNone() ? "" : t.synopsis)))).slice(0, 8);
  const hiddenSearchN = hideExplicitContent ? TITLES.filter(t => isExplicitContent(t) && hit(t.title + " " + (t.original || ""))).length : 0;
  const chars = CHARACTERS.filter(c => hit(c.name + " " + (c.alias || "") + " " + c.group)).slice(0, 8);
  const links = !nq ? [] : LINKS.filter(l => !(hideExplicitContent && (isExplicitContent(byId.get(l.from)) || isExplicitContent(byId.get(l.to))))).filter(l => {
    const a = byId.get(l.from), b = byId.get(l.to);
    const base = `${a?.title || ""} ${b?.title || ""} ${l.type}`;
    return hit(spoilerNone() ? base : base + " " + l.label + (spoilerOn ? " " + l.explain : ""));
  }).slice(0, 6);
  const postCredits = !nq ? [] : visibleContent(TITLES.filter(t => t.postCredit?.has && hit(t.title + " post-credit " + t.postCredit.importance + (spoilerOn ? " " + (t.postCredit.note || "") : "")))).slice(0, 6);
  const where = !nq ? [] : visibleContent(TITLES.filter(t => hit(t.title + " " + watchWhere(t)))).slice(0, 6);
  const titleHit = (t, sub) => `<button class="search-hit" data-search-title="${t.id}"><span class="search-thumb">${ART.cover(t, leadChars(t)[0])}</span><span><strong>${esc(t.title)}</strong><br><span class="muted small">${esc(sub)}</span></span></button>`;
  $("#searchResults").innerHTML =
    (titles.length ? `<h4 class="muted">Titoli</h4>` + titles.map(t =>
      titleHit(t, `${t.type} · ${t.year}${t.phase ? " · Fase " + t.phase : " · Altri universi"}${personal.favTitles.includes(t.id) ? " · ★ preferito" : ""}${personal.ratings[t.id] ? " · mio voto " + personal.ratings[t.id] + "/5" : ""}${contentWarningText(t)}`)).join("") : "") +
    (hiddenSearchN ? `<p class="muted small">🕯️ ${hiddenSearchN} ${hiddenSearchN === 1 ? "titolo con spiritismo esplicito è nascosto" : "titoli con spiritismo esplicito sono nascosti"} dal filtro (⚙ Impostazioni).</p>` : "") +
    (chars.length ? `<h4 class="muted">Personaggi</h4>` + chars.map(c =>
      `<button class="search-hit" data-search-char="${c.id}"><span class="search-thumb round">${ART.portrait(c)}</span><span><strong>${esc(c.name)}</strong>${c.alias ? ` · ${esc(c.alias)}` : ""}<br><span class="muted small">${esc(c.role)} · ${esc(c.group)}${personal.favChars.includes(c.id) ? " · ★ preferito" : ""}${(() => { const w = charContentWarning(c); return w && showContentWarnings ? ` · ${w.icon} ${w.label}` : ""; })()}</span></span></button>`).join("") : "") +
    (links.length ? `<h4 class="muted">Collegamenti</h4>` + links.map(l => {
      const a = byId.get(l.from), b = byId.get(l.to);
      return titleHit(a, `${l.type}: ${a.title} → ${b.title}${spoilerNone() ? " (dettaglio nascosto: spoiler Nessuno)" : " · " + l.label}`);
    }).join("") : "") +
    (postCredits.length ? `<h4 class="muted">Scene post-credit</h4>` + postCredits.map(t =>
      titleHit(t, `Post-credit importanza ${t.postCredit.importance}${spoilerOn && t.postCredit.note ? " · " + t.postCredit.note : " · dettaglio secondo livello spoiler"}`)).join("") : "") +
    (where.length ? `<h4 class="muted">Dove guardare in Italia</h4>` + where.map(t =>
      titleHit(t, watchWhere(t))).join("") : "") +
    (!titles.length && !chars.length && !links.length && !postCredits.length && !where.length ? `<p class="muted">Nessun risultato per “${esc(q)}”. Prova con un titolo, un eroe, “post-credit” o “Disney+”.</p>` : "");
  $$("#searchResults [data-search-title]").forEach(b => b.addEventListener("click", () => { $("#searchOverlay").hidden = true; revealTitleInLists(b.dataset.searchTitle); openTitle(b.dataset.searchTitle); }));
  $$("#searchResults [data-search-char]").forEach(b => b.addEventListener("click", () => { $("#searchOverlay").hidden = true; revealCharInList(b.dataset.searchChar); openCharacter(b.dataset.searchChar); }));
}


/* ---------- v7.2: menu compatto, filtri richiudibili ---------- */
function updateTimelineFilterCount() {
  const badge = $("#timelineFilterCount");
  if (!badge) return;
  const active = ["filterPhase", "filterType", "filterDuration", "filterCharacter", "filterMinRating"]
    .filter(id => $("#" + id)?.value).length
    + ["filterUnwatched", "filterPostCredit", "filterFavorites"].filter(id => $("#" + id)?.checked).length
    + ($("#filterSearch")?.value.trim() ? 1 : 0);
  badge.hidden = active === 0;
  badge.textContent = String(active);
  const btn = $("#timelineFilterToggle");
  if (btn) btn.setAttribute("aria-label", active ? `Filtri timeline, ${active} attivi` : "Filtri timeline");
}
/* ---------- v7.10 Pacchetto G tappa 1: menu completo col pollice ---------- */
function closeMenuSheet() {
  const sheet = $("#menuSheet");
  if (!sheet || sheet.hidden) return;
  sheet.hidden = true;
  $("#menuBtn")?.setAttribute("aria-expanded", "false");
  document.body.classList.remove("menu-open");
}
function openMenuSheet() {
  const sheet = $("#menuSheet");
  if (!sheet) return;
  sheet.hidden = false;
  $("#menuBtn")?.setAttribute("aria-expanded", "true");
  document.body.classList.add("menu-open");
  $("#menuClose")?.focus({ preventScroll: true });
}
function initMenuSheet() {
  $("#menuBtn")?.addEventListener("click", openMenuSheet);
  $("#menuClose")?.addEventListener("click", () => { closeMenuSheet(); $("#menuBtn")?.focus(); });
  $("#menuSheet")?.addEventListener("click", e => { if (e.target.id === "menuSheet") closeMenuSheet(); });
  $("#menuSearch")?.addEventListener("click", () => { closeMenuSheet(); openSearch(); });
  document.addEventListener("keydown", e => {
    if (e.key === "Escape" && !$("#menuSheet")?.hidden) { closeMenuSheet(); $("#menuBtn")?.focus(); }
  });
}
function initCompactChrome() {
  const settingsBtn = $("#settingsBtn"), settingsPanel = $("#settingsPanel");
  const setSettings = open => {
    settingsPanel?.classList.toggle("open", open);
    settingsBtn?.setAttribute("aria-expanded", String(open));
    document.body.classList.toggle("settings-open", open);
    if (open) document.body.classList.remove("header-hidden");
  };
  settingsBtn?.addEventListener("click", e => {
    e.stopPropagation();
    setSettings(!settingsPanel.classList.contains("open"));
  });
  settingsPanel?.addEventListener("click", e => e.stopPropagation());
  document.addEventListener("click", () => setSettings(false));
  document.addEventListener("keydown", e => {
    if (e.key === "Escape" && settingsPanel?.classList.contains("open")) {
      setSettings(false); settingsBtn?.focus();
    }
  });
  const togglePanel = btn => {
    const panel = document.getElementById(btn.getAttribute("aria-controls"));
    if (!panel) return;
    const open = !panel.classList.contains("open");
    panel.classList.toggle("open", open);
    btn.setAttribute("aria-expanded", String(open));
  };
  $$("[data-panel-toggle], #timelineFilterToggle").forEach(btn =>
    btn.addEventListener("click", () => togglePanel(btn)));
  /* Header sottile che si nasconde scorrendo in giù e torna scorrendo in su:
     le schede restano libere, i comandi sono a un gesto di distanza. */
  let lastY = window.scrollY, ticking = false;
  window.addEventListener("scroll", () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const y = window.scrollY;
      const modalOpen = !$("#modal")?.hidden || !$("#searchOverlay")?.hidden || !$("#menuSheet")?.hidden;
      if (y < 140 || modalOpen || settingsPanel?.classList.contains("open")) {
        document.body.classList.remove("header-hidden");
      } else if (y > lastY + 6) {
        document.body.classList.add("header-hidden");
      } else if (y < lastY - 6) {
        document.body.classList.remove("header-hidden");
      }
      lastY = y;
      ticking = false;
    });
  }, { passive: true });
}

/* ---------- Init ---------- */
function init() {
  applyTextSize();
  initTheme();
  const spSel = $("#spoilerLevel"), txSel = $("#textSize");
  if (spSel) { spSel.value = spoilerLevel; spSel.addEventListener("change", e => setSpoilerLevel(e.target.value)); }
  if (txSel) { txSel.value = textSize; txSel.addEventListener("change", e => {
    textSize = e.target.value; applyTextSize();
    try { localStorage.setItem("um-text-size", textSize); } catch {}
  }); }
  const cwT = $("#contentWarningsToggle"), heT = $("#hideExplicitToggle");
  if (cwT) { cwT.checked = showContentWarnings; cwT.addEventListener("change", e => setContentPrefs(e.target.checked, hideExplicitContent)); }
  if (heT) { heT.checked = hideExplicitContent; heT.addEventListener("change", e => setContentPrefs(showContentWarnings, e.target.checked)); }
  initCompactChrome();
  initMenuSheet();
  $("#searchBtn").addEventListener("click", openSearch);
  $("#searchClose").addEventListener("click", () => $("#searchOverlay").hidden = true);
  $("#searchOverlay").addEventListener("click", e => { if (e.target.id === "searchOverlay") e.target.hidden = true; });
  $("#globalSearch").addEventListener("input", e => renderSearch(e.target.value));

  $("#filterPhase").innerHTML = `<option value="">Tutte le fasi</option>` +
    PHASES.map(p => `<option value="${p.phase}">Fase ${p.phase} (${esc(p.years)})</option>`).join("");
  $("#orderRelease").addEventListener("click", () => setOrder("release"));
  $("#orderChrono").addEventListener("click", () => setOrder("chrono"));
  $("#filterCharacter").innerHTML = `<option value="">Qualsiasi personaggio</option>` +
    [...CHARACTERS].sort((x, y) => x.name.localeCompare(y.name, "it"))
      .map(c => `<option value="${c.id}">${esc(c.name)}${c.alias ? " · " + esc(c.alias) : ""}</option>`).join("");
  ["filterPhase", "filterType", "filterUnwatched", "filterDuration", "filterCharacter", "filterPostCredit", "filterFavorites", "filterMinRating"]
    .forEach(id => $("#" + id).addEventListener("change", () => { resetPage("timeline"); renderTimeline(); syncRouteParams(); }));
  $("#filterReset").addEventListener("click", () => {
    ["filterPhase", "filterType", "filterDuration", "filterCharacter", "filterMinRating"].forEach(id => $("#" + id).value = "");
    $("#filterSearch").value = ""; $("#filterUnwatched").checked = false; $("#filterPostCredit").checked = false; $("#filterFavorites").checked = false;
    resetPage("timeline"); renderTimeline(); syncRouteParams();
  });
  $("#filterSearch").addEventListener("input", () => { resetPage("timeline"); renderTimeline(); syncRouteParamsSoon(); });

  const groups = [...new Set(CHARACTERS.map(c => c.group))].sort();
  $("#groupFilter").innerHTML = `<option value="">Tutti i gruppi</option>` + groups.map(g => `<option>${esc(g)}</option>`).join("");
  $("#groupFilter").addEventListener("change", () => { resetPage("personaggi"); renderCharacters(); syncRouteParams(); });
  $("#charSearch").addEventListener("input", () => { resetPage("personaggi"); renderCharacters(); syncRouteParamsSoon(); });
  $$("#roleFilter .seg").forEach(b => b.addEventListener("click", () => {
    roleFilter = b.dataset.role;
    $$("#roleFilter .seg").forEach(x => x.classList.toggle("active", x === b));
    resetPage("personaggi"); renderCharacters(); syncRouteParams();
  }));

  const types = [...new Set(LINKS.map(l => l.type))];
  $("#linkTypeFilter").innerHTML = `<option value="">Tutti i tipi</option>` + types.map(t => `<option>${esc(t)}</option>`).join("");
  $("#linkTypeFilter").addEventListener("change", () => { resetPage("collegamenti"); renderLinkList(); syncRouteParams(); });
  $("#linkSearch").addEventListener("input", () => { resetPage("collegamenti"); renderLinkList(); syncRouteParamsSoon(); });

  $("#pathCharacter").innerHTML = [...CHARACTERS].sort((a, b) => a.name.localeCompare(b.name, "it"))
    .map(c => `<option value="${c.id}">${esc(c.name)}${c.alias ? " · " + esc(c.alias) : ""}</option>`).join("");
  $$("#pathTabs .seg").forEach(b => b.addEventListener("click", () => {
    currentPath = b.dataset.path; resetPage("percorsi"); syncPathTabs(); renderPath(); syncRouteParams();
  }));
  $("#pathCharacter").addEventListener("change", () => { resetPage("percorsi"); renderPath(); syncRouteParams(); });
  $("#resetProgress").addEventListener("click", () => {
    if (confirm("Azzerare tutti i titoli segnati come visti e gli episodi? Preferiti, voti e note restano.")) {
      watched = new Set(); store.watched = watched; episodes = {}; saveEpisodes(); refreshWatchedUI();
    }
  });

  setOrder(order);
  renderedViews.add("home");
  renderHome();
  syncPathTabs();
  initFeatures();
  initRoute(); /* v7.9: sezione/scheda dall'indirizzo, ricarica sul posto */
}
document.addEventListener("DOMContentLoaded", init);

/* ================= Pacchetto v3: continua, recap, maratona, quiz, backup, offline ================= */
const lsGet = (k, fb) => { try { const v = localStorage.getItem(k); return v == null ? fb : JSON.parse(v); } catch { return fb; } };
const lsSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };

/* Durate: film dai dati; serie = stima trasparente ~45 min/episodio */
function durationMin(t) {
  const d = String(t.duration || "");
  const hm = d.match(/(\d+)\s*h(?:\s*(\d+)\s*min)?/);
  if (hm) return (+hm[1]) * 60 + (+(hm[2] || 0));
  const min = d.match(/^(\d+)\s*min/);
  if (min) return +min[1];
  const ep = d.match(/(\d+)\s*episodi/);
  if (ep) return (+ep[1]) * 45;
  const films = d.match(/(\d+)\s*film/);
  if (films) return (+films[1]) * 120; /* voci raggruppate: stima ~2 ore a film */
  if (/stagion/.test(d)) return 6 * 45;
  return null;
}
const isEstimate = t => /episodi|stagion|film/.test(String(t.duration || ""));
function fmtDuration(min) {
  if (min == null) return "durata da confermare";
  if (min < 60) return `${min} min`;
  const h = Math.floor(min / 60), m = min % 60;
  if (h < 48) return m ? `${h} h ${m} min` : `${h} ore`;
  const days = Math.floor(h / 24);
  return `circa ${days} giorni di visione (${h} ore)`;
}
const watchableMcu = () => mcu.filter(t => !isUpcoming(t));
function orderedTitles(mode, applyContentFilter = true) {
  let list;
  if (mode === "cronologico") list = [...watchableMcu()].sort((a, b) => a.chrono - b.chrono);
  else if (mode === "essenziale") list = ESSENTIAL.map(id => byId.get(id)).filter(t => t && !isUpcoming(t));
  else if (mode === "personaggio") list = pathTitles().filter(t => !isUpcoming(t));
  else if (mode === "completo") list = completeTitles(TITLES.filter(t => !isUpcoming(t)));
  else list = [...watchableMcu()].sort((a, b) => a.release - b.release);
  return applyContentFilter ? visibleContent(list) : list;
}

/* ---------- v7.6 Pacchetto C: Continua a guardare vero + visti in blocco ---------- */
const PATH_LABELS = { uscita: "ordine di uscita", cronologico: "ordine cronologico", essenziale: "percorso essenziale", personaggio: "percorso per personaggio", completo: "Universo completo (MCU + Altri universi)" };
/* Logica pura, provata dai test: prossimo titolo e cambi in blocco. */
function continueState(list, seenSet) {
  const nextIndex = list.findIndex(t => !seenSet.has(t.id));
  return {
    next: nextIndex >= 0 ? list[nextIndex] : null,
    nextIndex,
    seen: list.filter(t => seenSet.has(t.id)).length,
    total: list.length,
  };
}
function bulkUntilIds(list, id) {
  const i = list.findIndex(t => t.id === id);
  return i < 0 ? [] : list.slice(0, i + 1).map(t => t.id);
}
function bulkChanged(ids, seenSet, mark) {
  return ids.filter(id => mark ? !seenSet.has(id) : seenSet.has(id));
}
/* Fine logica pura Pacchetto C */

let bulkUndoSnapshot = null, bulkToastTimer = null;
function snapshotProgress() {
  return {
    watched: [...watched],
    episodes: JSON.parse(JSON.stringify(episodes)),
    viewings: JSON.parse(JSON.stringify(personal.viewings)),
  };
}
function showBulkToast(message, snapshot) {
  const toast = $("#bulkToast");
  if (!toast) return;
  bulkUndoSnapshot = snapshot || null;
  $("#bulkToastText").textContent = message;
  $("#bulkUndo").hidden = !snapshot;
  toast.hidden = false;
  clearTimeout(bulkToastTimer);
  bulkToastTimer = setTimeout(() => { toast.hidden = true; bulkUndoSnapshot = null; }, 14000);
}
function applyBulk(ids, mark, confirmText, doneText) {
  const changed = bulkChanged(ids, watched, mark);
  if (!changed.length) {
    showBulkToast(mark ? "Sono già tutti segnati come visti: non ho cambiato nulla." : "Sono già tutti segnati come non visti: non ho cambiato nulla.", null);
    return;
  }
  if (!confirm(confirmText.replace("{n}", changed.length).replace("{titoli}", changed.length === 1 ? "titolo" : "titoli"))) return;
  const snapshot = snapshotProgress();
  changed.forEach(id => {
    const t = byId.get(id);
    if (mark) {
      watched.add(id);
      markFirstViewing(id);
      if (t && isEpisodic(t)) episodes[id] = Array.from({ length: episodeCount(t) }, (_, i) => i + 1);
    } else {
      watched.delete(id);
      if (t && isEpisodic(t)) episodes[id] = [];
    }
  });
  store.watched = watched;
  saveEpisodes();
  savePersonal();
  refreshWatchedUI();
  if (currentModalTitle && !$("#modal").hidden) openTitle(currentModalTitle);
  showBulkToast(doneText.replace("{n}", changed.length).replace("{titoli}", changed.length === 1 ? "titolo" : "titoli"), snapshot);
}
function bulkContext(context, t) {
  if (context === "percorsi")
    return { list: orderedTitles(currentPath), label: `percorso scelto (${PATH_LABELS[currentPath]})` };
  if (currentPath === "completo" && orderedTitles("completo").some(x => x.id === t.id))
    return { list: orderedTitles("completo"), label: `percorso scelto (${PATH_LABELS.completo})` };
  if (t.universe !== "MCU" || context === "altri")
    return { list: visibleContent([...altri].filter(x => !isUpcoming(x)).sort((a, b) => a.release - b.release)), label: "Altri universi, ordine di uscita" };
  if (context === "timeline")
    return { list: visibleContent([...watchableMcu()].sort((a, b) => a[order] - b[order])), label: order === "release" ? "Timeline, ordine di uscita" : "Timeline, ordine cronologico" };
  const path = orderedTitles(currentPath);
  if (path.some(x => x.id === t.id))
    return { list: path, label: `percorso scelto (${PATH_LABELS[currentPath]})` };
  return { list: orderedTitles("uscita"), label: "ordine di uscita" };
}
document.addEventListener("click", e => {
  const until = e.target.closest("[data-bulk-until]");
  const phaseBtn = e.target.closest("[data-bulk-phase]");
  if (e.target.closest("#bulkUndo")) {
    if (!bulkUndoSnapshot) return;
    watched = new Set(bulkUndoSnapshot.watched);
    episodes = bulkUndoSnapshot.episodes;
    personal.viewings = bulkUndoSnapshot.viewings;
    store.watched = watched; saveEpisodes(); savePersonal();
    bulkUndoSnapshot = null;
    $("#bulkToast").hidden = true;
    refreshWatchedUI();
    if (currentModalTitle && !$("#modal").hidden) openTitle(currentModalTitle);
    showBulkToast("Fatto: ho annullato l'ultima modifica in blocco.", null);
    return;
  }
  if (e.target.closest("#bulkToastClose")) { $("#bulkToast").hidden = true; bulkUndoSnapshot = null; return; }
  if (!until && !phaseBtn) return;
  e.stopPropagation();
  if (until) {
    const t = byId.get(until.dataset.bulkUntil);
    if (!t || isUpcoming(t)) return;
    const { list, label } = bulkContext(until.dataset.bulkContext, t);
    applyBulk(bulkUntilIds(list, t.id), true,
      `Segnare come visti {n} {titoli} fino a «${t.title}» (${label})?\n\nI titoli già visti restano come sono. Dopo potrai annullare.`,
      "✅ Segnati come visti {n} {titoli} fino a qui.");
    return;
  }
  const phase = +phaseBtn.dataset.bulkPhase, mark = phaseBtn.dataset.bulkMark === "1";
  const ids = visibleContent(watchableMcu().filter(t => t.phase === phase).sort((a, b) => a.release - b.release)).map(t => t.id);
  applyBulk(ids, mark,
    mark
      ? `Segnare tutta la Fase ${phase} come vista?\n\nCambiano {n} {titoli} guardabili (i titoli in arrivo non vengono toccati). Dopo potrai annullare.`
      : `Segnare tutta la Fase ${phase} come non vista?\n\nCambiano {n} {titoli}. Le altre fasi non vengono toccate. Dopo potrai annullare.`,
    mark ? `✅ Fase ${phase} segnata come vista ({n} {titoli}).` : `Fase ${phase} segnata come non vista ({n} {titoli}).`);
});

/* ---------- 1. Continua a guardare ---------- */
function renderContinue() {
  const box = $("#continueBox");
  if (!box) return;
  const rawList = orderedTitles(currentPath, false);
  const hiddenN = hiddenExplicitCount(rawList);
  const list = orderedTitles(currentPath);
  const state = continueState(list, watched);
  const next = state.next;
  const mcuVisible = visibleContent(watchableMcu());
  const mcuTotal = mcuVisible.length;
  const mcuSeen = mcuVisible.filter(t => watched.has(t.id)).length;
  const pct = state.total ? Math.round(state.seen / state.total * 100) : 0;
  const pathLabel = PATH_LABELS[currentPath];
  const pathSelect = `
        <label class="continue-order">Percorso
          <select id="continuePath" aria-label="Scegli il percorso per il prossimo titolo">
            <option value="uscita" ${currentPath === "uscita" ? "selected" : ""}>Prima volta (uscita)</option>
            <option value="cronologico" ${currentPath === "cronologico" ? "selected" : ""}>Cronologico</option>
            <option value="essenziale" ${currentPath === "essenziale" ? "selected" : ""}>Essenziale</option>
            <option value="completo" ${currentPath === "completo" ? "selected" : ""}>Universo completo</option>
            ${currentPath === "personaggio" ? `<option value="personaggio" selected>Per personaggio</option>` : ""}
          </select>
        </label>`;
  if (!next) {
    const allMcu = mcuSeen >= mcuTotal;
    box.innerHTML = `<div class="continue-done"><p class="kicker">Continua a guardare · ${esc(pathLabel)}</p>
      <h2>🎉 ${currentPath === "completo" ? "Hai visto tutto l'Universo completo!" : allMcu ? "Hai visto tutti i titoli MCU guardabili!" : "Hai completato questo percorso!"}</h2>
      <p>${state.seen} di ${state.total} titoli di questo percorso visti · ${mcuSeen} di ${mcuTotal} titoli MCU guardabili (${mcuTotal ? Math.round(mcuSeen / mcuTotal * 100) : 0}%). I titoli in arrivo entreranno da soli quando usciranno.${hiddenN ? ` ${hiddenN} titoli con spiritismo esplicito sono nascosti dal filtro e non contano qui.` : ""}</p>
      <div class="hero-cta"><button class="btn btn-red" data-nav="altri">Esplora Altri universi</button>
      <button class="btn btn-ghost" data-nav="timeline">Rivedi la Timeline</button>
      <button class="btn btn-ghost" data-nav="percorsi">Cambia percorso</button>
      ${pathSelect}</div></div>`;
  } else {
    const [lead, second] = leadChars(next);
    const remaining = list.filter(t => !watched.has(t.id))
      .reduce((sum, t) => sum + (durationMin(t) || 0), 0);
    const heading = state.seen === 0 ? `Inizia il percorso: ${next.title}` : `Prossimo titolo: ${next.title}`;
    box.innerHTML = `
    <div class="continue-cover">${ART.cover(next, lead, second)}</div>
    <div class="continue-body">
      <p class="kicker">▶ Continua a guardare · ${esc(pathLabel)}</p>
      <h2>${esc(heading)}</h2>
      <div class="meta">${metaChips(next)}</div>
      ${contentWarningHtml(next)}
      <p>${esc(whyText(next))}</p>
      <div class="progress-bar" role="progressbar" aria-label="Progresso del percorso scelto" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}"><div style="width:${pct}%"></div></div>
      <p class="muted small"><strong>${state.seen} di ${state.total}</strong> titoli di questo percorso visti (${pct}%) · MCU: ${mcuSeen} di ${mcuTotal} guardabili${hiddenNote(hiddenN)} · tempo stimato per finire il percorso: <strong>${fmtDuration(remaining)}</strong> <span class="muted">(serie stimate a ~45 min/episodio)</span></p>
      <div class="continue-watch"><h3>📺 Guarda ora</h3>${watchLinksHtml(next)}</div>
      <div class="hero-cta continue-actions">
        <button class="btn btn-red" data-open-title="${next.id}">Apri la scheda</button>
        <button class="btn btn-ghost continue-seen" type="button" data-watched="${next.id}" aria-pressed="false">✓ Segna visto</button>
        ${pathSelect}
      </div>
    </div>`;
  }
  $("#continuePath")?.addEventListener("change", e => {
    currentPath = e.target.value;
    resetPage("percorsi"); syncPathTabs(); ifRendered("percorsi", renderPath); renderContinue();
  });
}

/* ---------- 2. Recap di 1 minuto ---------- */
const RECAP_CURATED = {
  "avengers": ["I singoli eroi si sono già presentati nei loro film: qui imparano a fare squadra.", "Loki è il fratello di Thor e vuole conquistare la Terra.", "Nick Fury riunisce il gruppo: ricorda il suo occhio e la sua pazienza."],
  "civil-war": ["Dopo le battaglie passate, i governi vogliono controllare gli Avengers.", "Steve Rogers e Tony Stark la pensano in modo opposto: è il cuore del film.", "Arrivano eroi nuovi che poi saranno centrali, come Spider-Man e Black Panther."],
  "infinity-war": ["Thanos cerca le sei Gemme dell'Infinito: le hai incontrate sparse nei film precedenti.", "Gli eroi sono divisi in gruppi in posti diversi dell'universo.", "Guardiani della Galassia e Avengers si incontrano per la prima volta."],
  "endgame": ["È la conclusione della Saga dell'Infinito: arrivano i fili di tutti i film precedenti.", "Gli eroi rimasti cercano un modo per rimediare a ciò che è successo.", "Resta fino alla fine: è un film di addii e di nuovi inizi."],
  "wandavision": ["Wanda e Visione sono una coppia molto particolare, tra magia e tecnologia.", "La serie parte come una vecchia sitcom: è voluto, il mistero si svela piano.", "È la prima serie Disney+ dell'MCU: apre la Fase 4."],
  "loki-s1": ["Loki è il Dio dell'Inganno, fratello adottivo di Thor.", "Qui scopri che esiste chi controlla le linee del tempo: la TVA.", "È la serie chiave per capire il multiverso."],
  "no-way-home": ["Peter Parker è Spider-Man e la sua identità segreta è in pericolo.", "Doctor Strange può aiutare con la magia… ma la magia ha conseguenze.", "Collega i film Spider-Man di universi diversi: guarda la sezione Altri universi se vuoi il contesto."],
  "avengers-doomsday": ["È il grande film evento della Saga del Multiverso.", "Prima di vederlo, recupera i Fantastici Quattro e le serie sul multiverso (Loki in testa).", "Al cinema in Italia dal 16 dicembre 2026; in streaming arriverà dopo."],
};
const LINK_GENERIC = {
  "Gemma": "Una Gemma dell'Infinito vista prima torna importante qui.",
  "Post-credit": "Una scena dopo i titoli di coda di un titolo precedente prepara questo momento.",
  "Personaggio ponte": "Un personaggio già conosciuto collega le due storie.",
  "Conseguenza": "Questo titolo mostra le conseguenze di eventi già visti.",
  "Setup": "Un dettaglio piantato prima qui dà i suoi frutti.",
  "Evento": "Un grande evento precedente cambia le carte in tavola.",
  "Multiverso": "Gli universi paralleli si sfiorano: tieni d'occhio le varianti dei personaggi.",
};
function recapHtml(t) {
  const points = [];
  if (spoilerNone()) {
    const before0 = (t.before || []).map(id => byId.get(id)).filter(Boolean);
    before0.slice(0, 2).forEach(b => points.push(`Se puoi, guarda prima «${b.title}».`));
    if (t.postCredit?.has) points.push("Resta fino alla fine dei titoli di coda.");
    if (!points.length) points.push("Puoi iniziare senza sapere altro: i dettagli sono nascosti a questo livello spoiler.");
    return `<div class="recap-box"><h3>⏱ Prima di guardarlo: ricorda</h3><ul>${points.map(p => `<li>${esc(p)}</li>`).join("")}</ul>
      <p class="muted small">Recap minimo (spoiler: Nessuno).</p></div>`;
  }
  if (RECAP_CURATED[t.id]) points.push(...RECAP_CURATED[t.id]);
  const before = (t.before || []).map(id => byId.get(id)).filter(Boolean);
  if (!points.length && !before.length && t.universe === "MCU" && t.release <= 2)
    points.push("Puoi iniziare da qui: non serve sapere altro, il film presenta tutto da zero.");
  before.slice(0, 2).forEach(b => points.push(
    watched.has(b.id)
      ? `Hai già visto «${b.title}»: ti servirà per capire personaggi e situazione di partenza.`
      : `Se puoi, guarda prima «${b.title}»: prepara personaggi e situazione di partenza.`));
  const { inn } = connectionsOf(t.id);
  const seenTypes = new Set();
  for (const l of inn) {
    if (points.length >= 5) break;
    if (spoilerOn) points.push(`${l.label} (da «${byId.get(l.from)?.title || ""}»).`);
    else if (!seenTypes.has(l.type)) { seenTypes.add(l.type); points.push(LINK_GENERIC[l.type] || "C'è un collegamento con un titolo precedente."); }
  }
  const chars = leadChars(t).slice(0, 3);
  if (chars.length && points.length < 5)
    points.push(`Personaggi da seguire: ${chars.map(c => c.alias || c.name).join(", ")}.`);
  const pc = t.postCredit || {};
  if (pc.has && points.length < 5)
    points.push(`Resta fino alla fine dei titoli di coda: la scena post-credit ha importanza ${String(pc.importance || "media").toLowerCase()}.`);
  if (t.phase && points.length < 5) {
    const ph = PHASES.find(p => p.phase === t.phase);
    if (ph) points.push(`Sei nella Fase ${t.phase} (${ph.saga}): ${ph.goal.charAt(0).toLowerCase() + ph.goal.slice(1)}`);
  }
  const finalPoints = [...new Set(points)].slice(0, 5);
  if (!finalPoints.length) return "";
  return `<div class="recap-box"><h3>⏱ Prima di guardarlo: ricorda</h3>
    <ul>${finalPoints.map(p => `<li>${esc(p)}</li>`).join("")}</ul>
    ${spoilerOn ? "" : `<p class="muted small">Recap senza spoiler pesanti. Imposta Spoiler su “Completi” da ⚙ Impostazioni per i dettagli dei collegamenti.</p>`}
  </div>`;
}

/* ---------- 3. Planner maratona ---------- */
let plannerPrefs = lsGet("um-planner", { hours: 5, order: "uscita", includeSeries: true, planIds: null });
function plannerCandidates() {
  return orderedTitles(plannerPrefs.order)
    .filter(t => !watched.has(t.id))
    .filter(t => plannerPrefs.includeSeries || t.type === "Film");
}
function generatePlan() {
  const budget = Math.round((+plannerPrefs.hours || 0) * 60);
  const candidates = plannerCandidates();
  const plan = [];
  let used = 0, skippedLong = 0;
  for (const t of candidates) {
    const d = durationMin(t);
    if (d == null) continue;
    if (used + d <= budget) { plan.push(t.id); used += d; }
    else skippedLong++;
  }
  plannerPrefs.planIds = plan;
  lsSet("um-planner", plannerPrefs);
  renderPlannerSaved({ budget, used, skippedLong, candidates: candidates.length });
}
function renderPlannerSaved(extra) {
  const box = $("#plannerResult");
  if (!box) return;
  const ids = plannerPrefs.planIds;
  if (!ids) {
    box.innerHTML = `<p class="muted">Imposta tempo e ordine, poi tocca «Genera il piano». Il piano resta salvato su questo dispositivo.</p>`;
    return;
  }
  const budget = Math.round((+plannerPrefs.hours || 0) * 60);
  const plan = ids.map(id => byId.get(id)).filter(Boolean);
  const used = plan.reduce((s, t) => s + (durationMin(t) || 0), 0);
  const left = Math.max(0, budget - used);
  const remaining = plannerCandidates().length;
  if (budget <= 0) {
    box.innerHTML = `<div class="planner-empty"><h3>Serve un po' di tempo 🙂</h3><p>Hai impostato 0 ore: scegli almeno un'ora (o un preset qui sopra) e rigenera il piano.</p></div>`;
    return;
  }
  if (!plan.length) {
    box.innerHTML = remaining === 0
      ? `<div class="planner-empty"><h3>🎉 Hai già visto tutto!</h3><p>Con questi filtri non resta nessun titolo da vedere. Prova a includere le serie o a cambiare ordine.</p></div>`
      : `<div class="planner-empty"><h3>Tempo troppo poco per il prossimo titolo</h3>
         <p>Il primo titolo da vedere dura più delle ${fmtDuration(budget)} disponibili. Aumenta le ore oppure includi titoli più brevi cambiando ordine/filtri.</p></div>`;
    return;
  }
  box.innerHTML = `
    <div class="planner-summary">
      <strong>${plan.length} ${plan.length === 1 ? "titolo" : "titoli"} · ${fmtDuration(used)}</strong>
      <span class="muted">su ${fmtDuration(budget)} disponibili${left ? ` · ti restano ${fmtDuration(left)} liberi` : " · tempo usato tutto, perfetto!"}</span>
      ${extra?.skippedLong ? `<span class="muted small">${extra.skippedLong} titoli più lunghi sono stati saltati perché non rientravano nel tempo.</span>` : ""}
      <button id="plannerRegen" class="btn btn-ghost btn-small">↻ Rigenera</button>
    </div>
    <ol class="path-list">${plan.map((t, i) => `
      <li class="${watched.has(t.id) ? "done" : ""}">
        <span class="path-num">${watched.has(t.id) ? "✓" : i + 1}</span>
        <span class="path-cover">${ART.cover(t, leadChars(t)[0])}</span>
        <div class="path-main">
          <button class="title-link" data-open-title="${t.id}">${esc(t.title)}</button>
          <div class="meta">${metaChips(t)}</div>
          <p class="muted" style="margin:0">${fmtDuration(durationMin(t))}${isEstimate(t) ? " (stima)" : ""} · ${esc(t.why)}</p>
        </div>
        ${watchedBtn(t)}
      </li>`).join("")}</ol>`;
  $("#plannerRegen")?.addEventListener("click", generatePlan);
}
function initPlanner() {
  const hours = $("#plannerHours"), label = $("#plannerHoursLabel");
  hours.value = plannerPrefs.hours;
  label.textContent = plannerPrefs.hours;
  $("#plannerOrder").value = plannerPrefs.order;
  $("#plannerSeries").checked = !!plannerPrefs.includeSeries;
  const sync = () => {
    plannerPrefs.hours = +hours.value;
    label.textContent = hours.value;
    plannerPrefs.order = $("#plannerOrder").value;
    plannerPrefs.includeSeries = $("#plannerSeries").checked;
    lsSet("um-planner", plannerPrefs);
  };
  hours.addEventListener("input", sync);
  $("#plannerOrder").addEventListener("change", sync);
  $("#plannerSeries").addEventListener("change", sync);
  $$(".planner-presets .preset").forEach(b => b.addEventListener("click", () => {
    hours.value = b.dataset.hours; sync(); generatePlan();
  }));
  $("#plannerGo").addEventListener("click", () => { sync(); generatePlan(); });
}

/* ---------- 4. Quiz avanzato (v7.12 Pacchetto G tappa 3) ----------
   Categorie e difficoltà dichiarate, domande solo dai dati del
   catalogo. Anti-spoiler: con protezione attiva (Nessuno/Leggeri)
   le domande usano solo i titoli visti e il prossimo del percorso
   scelto; con Completi tutto il catalogo guardabile. Record
   separati per categoria+difficoltà, salvati e nel backup. */
/* Logica pura quiz, provata dai test */
const QUIZ_CATEGORIES = {
  personaggi: "Personaggi",
  "film-serie": "Film e serie",
  "fasi-saghe": "Fasi e saghe",
  collegamenti: "Collegamenti",
  misto: "Misto",
};
const QUIZ_DIFFICULTIES = {
  facile: { label: "Facile", desc: "Domande di base, risposte molto diverse tra loro." },
  normale: { label: "Normale", desc: "Anni, fasi e collegamenti da ricordare." },
  difficile: { label: "Difficile", desc: "Dettagli fini: ordine nella storia, durate, legami." },
};
const quizRecordKey = (category, difficulty) => `${category}:${difficulty}`;
function sanitizeQuizRecords(obj) {
  const out = {};
  if (!obj || typeof obj !== "object" || Array.isArray(obj)) return out;
  for (const [key, v] of Object.entries(obj)) {
    const [cat, diff] = String(key).split(":");
    if (!QUIZ_CATEGORIES[cat] || !QUIZ_DIFFICULTIES[diff]) continue;
    if (!v || typeof v !== "object") continue;
    const total = Number.isInteger(v.total) ? v.total : 10;
    if (total < 1 || total > 10) continue;
    if (!Number.isInteger(v.score) || v.score < 0 || v.score > total) continue;
    out[quizRecordKey(cat, diff)] = { score: v.score, total };
  }
  return out;
}
function quizPoolIds(allIds, seenIds, nextId, protectedMode) {
  if (!protectedMode) return [...allIds];
  const pool = allIds.filter(id => seenIds.has(id));
  if (nextId && allIds.includes(nextId) && !pool.includes(nextId)) pool.push(nextId);
  return pool;
}
function buildQuizQuestions({ titles, characters, links, phases, poolIds, category, difficulty, spoilerComplete, rng }) {
  const rand = typeof rng === "function" ? rng : Math.random;
  const sh = arr => { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const pick = (arr, n, exclude) => sh(arr.filter(x => x !== exclude)).slice(0, n);
  const byIdQ = new Map(titles.map(t => [t.id, t]));
  const pool = poolIds.map(id => byIdQ.get(id)).filter(Boolean);
  const poolSet = new Set(pool.map(t => t.id));
  const chars = characters.filter(c =>
    poolSet.has(c.firstTitle) || (c.titles || []).some(id => poolSet.has(id)) ||
    pool.some(t => (t.characters || []).includes(c.id)));
  const poolLinks = links.filter(l => poolSet.has(l.from) && poolSet.has(l.to));
  const opts = (answer, distractors) => {
    const unique = [...new Set([answer, ...distractors])].filter(x => x != null && x !== "");
    return unique.length >= 4 ? sh(unique.slice(0, 4)) : null;
  };
  const Q = (text, options, answer, explain) => options ? { text, options, answer, explain } : null;
  const groups = [...new Set(characters.map(c => c.group))];
  const roles = [...new Set(characters.map(c => c.role))];
  const types = [...new Set(titles.map(t => t.type))];
  const sagas = [...new Set(phases.map(p => p.saga))];
  const linkTypes = [...new Set(links.map(l => l.type))];
  const name = c => c.alias || c.name;

  const gen = {
    alias: () => sh(chars.filter(c => c.alias && c.alias !== c.name)).slice(0, 10).map(c =>
      Q(`Chi è ${c.alias}?`, opts(c.name, pick(chars, 5, c).map(x => x.name)), c.name,
        `${c.alias} è ${c.name} (${c.group}).`)),
    group: () => sh(chars).slice(0, 10).map(c =>
      Q(`A quale gruppo appartiene ${name(c)}?`, opts(c.group, pick(groups, 5, c.group)), c.group,
        `${c.name} fa parte di: ${c.group} (${c.role}).`)),
    role: () => sh(chars).slice(0, 8).map(c =>
      Q(`Che ruolo ha ${name(c)} nella guida?`, opts(c.role, pick(roles, 5, c.role)), c.role,
        `${c.name} è segnato come: ${c.role}.`)),
    first: () => sh(chars.filter(c => poolSet.has(c.firstTitle))).slice(0, 10).map(c => {
      const right = byIdQ.get(c.firstTitle);
      return Q(`In quale titolo appare per la prima volta ${name(c)}?`,
        opts(right.title, pick(pool, 5, right).map(t => t.title)), right.title,
        `${c.name} debutta in «${right.title}» (${right.year}).`);
    }),
    appears: () => sh(chars.filter(c => (c.titles || []).some(id => poolSet.has(id)))).slice(0, 10).map(c => {
      const right = byIdQ.get(sh(c.titles.filter(id => poolSet.has(id)))[0]);
      const wrong = pool.filter(t => !(c.titles || []).includes(t.id));
      return Q(`In quale di questi titoli compare ${name(c)}?`,
        opts(right.title, pick(wrong, 5, right).map(t => t.title)), right.title,
        `${c.name} compare in «${right.title}» (${right.year}).`);
    }),
    relation: () => sh(chars.filter(c => (c.relations || []).length)).slice(0, 10).flatMap(c =>
      sh(c.relations).slice(0, 1).map(r => {
        const other = characters.find(x => x.id === r.id);
        if (!other || !chars.includes(other)) return null;
        const labels = [...new Set(characters.flatMap(x => (x.relations || []).map(y => y.label)))];
        return Q(`Che legame ha ${name(c)} con ${name(other)}?`,
          opts(r.label, pick(labels, 5, r.label)), r.label,
          `Nella guida: ${c.name} e ${other.name} — ${r.label}.`);
      })),
    type: () => sh(pool).slice(0, 10).map(t =>
      Q(`«${t.title}» (${t.year}) che tipo di titolo è?`, opts(t.type, pick(types, 5, t.type)), t.type,
        `«${t.title}» è segnato come: ${t.type}.`)),
    universe: () => sh(pool).slice(0, 8).map(t => {
      const answer = t.universe === "MCU" ? "MCU (timeline principale)" : "Altri universi";
      return Q(`«${t.title}» (${t.year}) a quale universo appartiene?`,
        opts(answer, ["MCU (timeline principale)", "Altri universi", "Universo dei fumetti", "Universo animato Sony"]
          .filter(x => x !== answer)), answer,
        `«${t.title}» è in: ${t.universe}.`);
    }),
    yearWide: () => sh(pool).slice(0, 10).map(t =>
      Q(`In che anno è uscito «${t.title}»?`,
        opts(String(t.year), [t.year - 5, t.year + 4, t.year + 8, t.year - 9].map(String)), String(t.year),
        `«${t.title}» è del ${t.year}.`)),
    year: () => sh(pool).slice(0, 10).map(t =>
      Q(`In che anno è uscito «${t.title}»?`,
        opts(String(t.year), [t.year - 1, t.year + 1, t.year + 2, t.year - 2].map(String)), String(t.year),
        `«${t.title}» è del ${t.year}.`)),
    firstOut: () => sh(pool).slice(0, 12).flatMap((a, i, arr) => {
      const b = arr[(i + 1) % arr.length];
      if (!b || a.year === b.year) return [];
      const first = a.year < b.year ? a : b;
      return [Q("Quale di questi due titoli è uscito prima?",
        opts(first.title, [(first === a ? b : a).title, "Sono usciti lo stesso anno", "Nessuno dei due è uscito"]),
        first.title, `«${first.title}» è del ${first.year}, l'altro del ${(first === a ? b : a).year}.`)];
    }),
    postCredit: () => sh(pool.filter(t => t.postCredit)).slice(0, 8).map(t => {
      const has = !!t.postCredit.has;
      const answer = has ? "Sì, resta fino alla fine" : "No, puoi uscire tranquillo";
      return Q(`«${t.title}» ha una scena post-credit importante da non perdere?`,
        opts(answer, ["Sì, resta fino alla fine", "No, puoi uscire tranquillo",
          "Solo nei titoli di coda iniziali", "Dipende dalla versione"].filter(x => x !== answer)),
        answer, has ? `Sì: importanza ${String(t.postCredit.importance || "media").toLowerCase()}.`
          : "Nessuna scena post-credit importante registrata nella guida.");
    }),
    chrono: () => sh(pool.filter(t => t.universe === "MCU")).slice(0, 12).flatMap((a, i, arr) => {
      const b = arr[(i + 1) % arr.length];
      if (!b || a.chrono === b.chrono) return [];
      const first = a.chrono < b.chrono ? a : b;
      return [Q("Nella storia (ordine cronologico), quale viene prima?",
        opts(first.title, [(first === a ? b : a).title, "Avvengono nello stesso momento", "Sono di universi diversi"]),
        first.title, `«${first.title}» è collocato: ${first.chronoLabel || "prima dell'altro"}.`)];
    }),
    duration: () => sh(pool.filter(t => t.duration)).slice(0, 10).map(t =>
      Q(`Quanto dura «${t.title}» secondo la guida?`,
        opts(t.duration, pick(pool.filter(x => x.duration && x.duration !== t.duration), 5, t).map(x => x.duration)),
        t.duration, `«${t.title}»: ${t.duration}.`)),
    releaseNum: () => sh(pool.filter(t => t.universe === "MCU")).slice(0, 8).map(t =>
      Q(`«${t.title}» è il titolo MCU numero… (ordine di uscita)`,
        opts(String(t.release), [t.release - 2, t.release + 3, t.release + 6, t.release - 5]
          .filter(n => n >= 1).map(String)), String(t.release),
        `«${t.title}» è il n. ${t.release} in ordine di uscita MCU.`)),
    saga: () => sh(pool.filter(t => t.phase)).slice(0, 10).map(t =>
      Q(`«${t.title}» (${t.year}) a quale saga appartiene?`,
        opts(t.saga, [...pick(sagas, 3, t.saga), "Altri universi"]), t.saga,
        `«${t.title}» è nella ${t.saga}, Fase ${t.phase}.`)),
    phase: () => sh(pool.filter(t => t.phase)).slice(0, 10).map(t =>
      Q(`Di quale fase fa parte «${t.title}» (${t.year})?`,
        opts(`Fase ${t.phase}`, pick([1, 2, 3, 4, 5, 6], 5, t.phase).map(p => `Fase ${p}`)),
        `Fase ${t.phase}`, `«${t.title}» è nella Fase ${t.phase}, ${t.saga}.`)),
    phaseYears: () => sh(phases).slice(0, 6).map(p =>
      Q(`Quali anni copre la Fase ${p.phase}?`,
        opts(p.years, pick(phases, 5, p).map(x => x.years)), p.years,
        `La Fase ${p.phase} copre ${p.years} (${p.saga}).`)),
    phaseSaga: () => sh(phases).slice(0, 6).map(p =>
      Q(`La Fase ${p.phase} (${p.years}) di quale saga fa parte?`,
        opts(p.saga, [...pick(sagas, 3, p.saga), "Altri universi"]), p.saga,
        `La Fase ${p.phase} è nella ${p.saga}.`)),
    phaseGoal: () => sh(phases).slice(0, 6).map(p =>
      Q(`Quale fase ha questo obiettivo: «${p.goal}»`,
        opts(`Fase ${p.phase}`, pick(phases, 5, p).map(x => `Fase ${x.phase}`)),
        `Fase ${p.phase}`, `È la Fase ${p.phase} (${p.years}, ${p.saga}).`)),
    linkTo: () => sh(poolLinks).slice(0, 10).map(l => {
      const from = byIdQ.get(l.from), right = byIdQ.get(l.to);
      return Q(`«${from.title}» prepara o si collega soprattutto a quale titolo?`,
        opts(right.title, pick(pool, 5, right).map(t => t.title)), right.title,
        spoilerComplete ? `${l.label}: ${l.explain}` : `È un collegamento di tipo «${l.type}». Imposta Spoiler su Completi per il dettaglio.`);
    }),
    linkType: () => sh(poolLinks).slice(0, 10).map(l => {
      const from = byIdQ.get(l.from), to = byIdQ.get(l.to);
      return Q(`Che tipo di collegamento unisce «${from.title}» a «${to.title}»?`,
        opts(l.type, pick(linkTypes, 5, l.type)), l.type,
        spoilerComplete ? `${l.label}: ${l.explain}` : `È un collegamento di tipo «${l.type}».`);
    }),
    linkLabel: () => sh(poolLinks).slice(0, 10).map(l => {
      const from = byIdQ.get(l.from), right = byIdQ.get(l.to);
      return Q(`Il collegamento «${l.label}» da «${from.title}» porta a quale titolo?`,
        opts(right.title, pick(pool, 5, right).map(t => t.title)), right.title,
        spoilerComplete ? `${l.label}: ${l.explain}` : `È un collegamento di tipo «${l.type}». Imposta Spoiler su Completi per il dettaglio.`);
    }),
  };
  const byCategory = {
    personaggi: { facile: ["alias", "group", "role"], normale: ["first", "group", "appears"], difficile: ["relation", "appears", "first"] },
    "film-serie": { facile: ["type", "universe", "yearWide"], normale: ["year", "firstOut", "postCredit"], difficile: ["chrono", "duration", "releaseNum", "firstOut"] },
    "fasi-saghe": { facile: ["saga", "phase"], normale: ["phase", "phaseYears", "phaseSaga"], difficile: ["phaseGoal", "phase", "phaseYears"] },
    collegamenti: { facile: ["linkTo"], normale: ["linkTo", "linkType"], difficile: ["linkLabel", "linkType", "linkTo"] },
  };
  const cats = category === "misto" ? Object.keys(byCategory) : [category];
  const kinds = cats.flatMap(c => (byCategory[c] || {})[difficulty] || []);
  const seenText = new Set(), candidates = [];
  for (const kind of kinds)
    for (const q of (gen[kind] ? gen[kind]() : []))
      if (q && !seenText.has(q.text)) { seenText.add(q.text); candidates.push(q); }
  return sh(candidates).slice(0, 10);
}
/* Fine logica pura quiz */

let quiz = null, quizNotice = "";
let quizPrefs = (() => {
  const p = lsGet("um-quiz-prefs", {});
  return {
    category: QUIZ_CATEGORIES[p.category] ? p.category : "misto",
    difficulty: QUIZ_DIFFICULTIES[p.difficulty] ? p.difficulty : "normale",
  };
})();
const quizRecords = () => sanitizeQuizRecords(lsGet("um-quiz-records", {}));
function quizPool() {
  const watchable = TITLES.filter(t => !isUpcoming(t));
  const protectedMode = spoilerLevel !== "completi";
  const next = continueState(orderedTitles(currentPath), watched).next;
  const ids = quizPoolIds(watchable.map(t => t.id), watched, next?.id, protectedMode);
  return { ids: visibleContent(ids.map(id => byId.get(id)).filter(Boolean)).map(t => t.id),
    protectedMode, next };
}
function makeQuiz(category, difficulty) {
  const { ids } = quizPool();
  return buildQuizQuestions({
    titles: TITLES.filter(t => !isUpcoming(t)), characters: CHARACTERS, links: LINKS,
    phases: PHASES, poolIds: ids, category, difficulty,
    spoilerComplete: spoilerLevel === "completi",
  });
}
function startQuiz() {
  const questions = makeQuiz(quizPrefs.category, quizPrefs.difficulty);
  if (questions.length < 5) {
    quiz = null;
    const { ids, protectedMode } = quizPool();
    quizNotice = protectedMode
      ? `Con la protezione spoiler attiva ho solo ${ids.length} ${ids.length === 1 ? "titolo" : "titoli"} da usare (visti + prossimo del percorso): troppo pochi per un quiz ${QUIZ_CATEGORIES[quizPrefs.category]} ${QUIZ_DIFFICULTIES[quizPrefs.difficulty].label.toLowerCase()}. Segna altri titoli come visti, cambia categoria, oppure imposta Spoiler su Completi in ⚙ Impostazioni.`
      : "Non ci sono abbastanza domande in questa categoria: prova Misto.";
    renderQuiz();
    return;
  }
  quizNotice = "";
  quiz = { questions, index: 0, score: 0, answered: false,
    category: quizPrefs.category, difficulty: quizPrefs.difficulty };
  renderQuiz();
}
function renderQuiz() {
  const box = $("#quizBox");
  if (!box) return;
  if (!quiz) {
    const records = quizRecords();
    const rec = records[quizRecordKey(quizPrefs.category, quizPrefs.difficulty)];
    const { ids, protectedMode, next } = quizPool();
    const seg = (group, values, current) => `<div class="segmented quiz-seg" role="group" aria-label="${group}">${
      Object.entries(values).map(([v, label]) =>
        `<button class="seg ${v === current ? "active" : ""}" type="button" data-quiz-${group}="${v}" aria-pressed="${v === current}">${esc(typeof label === "string" ? label : label.label)}</button>`).join("")}</div>`;
    box.innerHTML = `<div class="quiz-start">
      <div class="quiz-heroes">${["logan", "wade-wilson", "marc-spector", "jennifer-walters", "kamala-khan", "sentry-bob"]
        .map(id => charById.get(id)).filter(Boolean)
        .map(c => `<span class="saga-hero">${ART.portrait(c)}</span>`).join("")}</div>
      <h3>Pronto?</h3>
      <p class="quiz-label">Categoria</p>
      ${seg("category", QUIZ_CATEGORIES, quizPrefs.category)}
      <p class="quiz-label">Difficoltà</p>
      ${seg("difficulty", QUIZ_DIFFICULTIES, quizPrefs.difficulty)}
      <p class="muted">${esc(QUIZ_DIFFICULTIES[quizPrefs.difficulty].desc)}</p>
      <p class="muted">${protectedMode
        ? `🛡️ Protezione spoiler attiva: domande solo sui <strong>${ids.length} titoli</strong> che hai visto${next ? ` più il prossimo del percorso («${esc(next.title)}»)` : ""}. Niente domande su titoli futuri.`
        : "Spoiler su Completi: domande su tutto il catalogo guardabile."}</p>
      ${rec ? `<p class="muted">Record ${QUIZ_CATEGORIES[quizPrefs.category]} · ${QUIZ_DIFFICULTIES[quizPrefs.difficulty].label}: <strong>${rec.score}/${rec.total}</strong></p>` : ""}
      ${quizNotice ? `<p class="quiz-notice" role="alert">${esc(quizNotice)}</p>` : ""}
      <button id="quizStart" class="btn btn-red">Inizia il quiz</button></div>`;
    $$("#quizBox [data-quiz-category]").forEach(b => b.addEventListener("click", () => {
      quizPrefs.category = b.dataset.quizCategory; quizNotice = "";
      lsSet("um-quiz-prefs", quizPrefs); renderQuiz();
    }));
    $$("#quizBox [data-quiz-difficulty]").forEach(b => b.addEventListener("click", () => {
      quizPrefs.difficulty = b.dataset.quizDifficulty; quizNotice = "";
      lsSet("um-quiz-prefs", quizPrefs); renderQuiz();
    }));
    $("#quizStart").addEventListener("click", startQuiz);
    return;
  }
  if (quiz.index >= quiz.questions.length) {
    const score = quiz.score, total = quiz.questions.length;
    const records = quizRecords();
    const key = quizRecordKey(quiz.category, quiz.difficulty);
    const prev = records[key];
    const isRecord = !prev || score / total > prev.score / prev.total ||
      (score === prev.score && total > prev.total);
    if (isRecord) { records[key] = { score, total }; lsSet("um-quiz-records", records); }
    if (total === 10) {
      const prevBest = lsGet("um-quiz-best", null);
      if (prevBest == null || score > prevBest) lsSet("um-quiz-best", score);
    }
    const ratio = total ? score / total : 0;
    const judgment = ratio >= 0.9 ? "🏆 Livello Avengers: conosci l'MCU come le tue tasche!"
      : ratio >= 0.7 ? "⭐ Ottimo: sei pronto per la prossima maratona."
      : ratio >= 0.5 ? "👍 Buona base: la timeline ti aiuterà a colmare i buchi."
      : ratio >= 0.3 ? "🌱 Si comincia così: parti dal percorso «Prima volta»."
      : "🎬 Perfetto momento per iniziare: la guida ti accompagna dall'inizio.";
    box.innerHTML = `<div class="quiz-start">
      <h3>Punteggio: ${score}/${total}</h3>
      <p class="muted">${QUIZ_CATEGORIES[quiz.category]} · ${QUIZ_DIFFICULTIES[quiz.difficulty].label}${isRecord ? " · 🎉 Nuovo record!" : ` · Record: ${Math.max(score, prev?.score ?? 0)}/${prev?.total ?? total}`}</p>
      <p class="lead-sm">${judgment}</p>
      <div class="hero-cta" style="justify-content:center">
        <button id="quizAgain" class="btn btn-red">Rigioca (domande nuove)</button>
        <button id="quizChange" class="btn btn-ghost">Cambia categoria</button>
        <button class="btn btn-ghost" data-nav="timeline">Ripassa la timeline</button>
      </div></div>`;
    $("#quizAgain").addEventListener("click", startQuiz);
    $("#quizChange").addEventListener("click", () => { quiz = null; renderQuiz(); });
    ifRendered("percorsi", renderStats);
    renderBadges();
    return;
  }
  const q = quiz.questions[quiz.index];
  box.innerHTML = `
    <div class="quiz-head">
      <span class="chip gold">Domanda ${quiz.index + 1} di ${quiz.questions.length}</span>
      <span class="chip">${QUIZ_CATEGORIES[quiz.category]} · ${QUIZ_DIFFICULTIES[quiz.difficulty].label}</span>
      <span class="muted">Punteggio: ${quiz.score}</span>
    </div>
    <div class="progress-bar" role="progressbar" aria-label="Avanzamento quiz" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(quiz.index / quiz.questions.length * 100)}"><div style="width:${quiz.index / quiz.questions.length * 100}%"></div></div>
    <h3 class="quiz-q">${esc(q.text)}</h3>
    <div class="quiz-options">
      ${q.options.map((o, i) => `<button class="quiz-opt" data-opt="${i}">${esc(o)}</button>`).join("")}
    </div>
    <div id="quizFeedback" aria-live="polite"></div>`;
  $$("#quizBox .quiz-opt").forEach(btn => btn.addEventListener("click", () => {
    if (quiz.answered) return;
    quiz.answered = true;
    const chosen = q.options[+btn.dataset.opt];
    const correct = chosen === q.answer;
    if (correct) quiz.score++;
    $$("#quizBox .quiz-opt").forEach(b => {
      b.disabled = true;
      if (q.options[+b.dataset.opt] === q.answer) b.classList.add("right");
      else if (b === btn) b.classList.add("wrong");
    });
    $("#quizFeedback").innerHTML = `
      <div class="quiz-feedback ${correct ? "ok" : "ko"}">
        <strong>${correct ? "✅ Giusto!" : `❌ Non proprio: la risposta era «${esc(q.answer)}».`}</strong>
        <p>${esc(q.explain)}</p>
        <button id="quizNext" class="btn btn-red btn-small">${quiz.index + 1 >= quiz.questions.length ? "Vedi il risultato" : "Prossima domanda →"}</button>
      </div>`;
    $("#quizNext").addEventListener("click", () => { quiz.index++; quiz.answered = false; renderQuiz(); });
  }));
}
window.UM_QUIZ = { QUIZ_CATEGORIES, QUIZ_DIFFICULTIES, sanitizeQuizRecords, quizPoolIds, buildQuizQuestions, quizPool };


/* ================= Fase A v6.1: personale ================= */
function sanitizePersonal(obj) {
  const o = (obj && typeof obj === "object" && !Array.isArray(obj)) ? obj : {};
  const ids = (arr, map) => Array.isArray(arr) ? [...new Set(arr.filter(id => typeof id === "string" && map.has(id)))] : [];
  const ratings = {}, notes = {}, viewings = {};
  if (o.ratings && typeof o.ratings === "object") for (const [id, v] of Object.entries(o.ratings))
    if (byId.has(id) && Number.isInteger(v) && v >= 1 && v <= 5) ratings[id] = v;
  if (o.notes && typeof o.notes === "object") for (const [id, v] of Object.entries(o.notes))
    if (byId.has(id) && typeof v === "string" && v.trim()) notes[id] = v.slice(0, 2000);
  if (o.viewings && typeof o.viewings === "object") for (const [id, v] of Object.entries(o.viewings)) {
    if (!byId.has(id) || !v || typeof v !== "object") continue;
    const date = /^\d{4}-\d{2}-\d{2}$/.test(v.date || "") ? v.date : "";
    const rewatches = Number.isInteger(v.rewatches) ? Math.min(99, Math.max(0, v.rewatches)) : 0;
    if (date || rewatches) viewings[id] = { date, rewatches };
  }
  return { favTitles: ids(o.favTitles, byId), favChars: ids(o.favChars, charById),
    watchlist: ids(o.watchlist, byId), ratings, notes, viewings };
}
let personal = sanitizePersonal(lsGet("um-personal", {}));
function savePersonal() { lsSet("um-personal", personal); }
function toggleIn(arr, id) { const i = arr.indexOf(id); i >= 0 ? arr.splice(i, 1) : arr.push(id); return i < 0; }
function markFirstViewing(id) {
  if (!personal.viewings[id]?.date) {
    personal.viewings[id] = { date: new Date().toISOString().slice(0, 10), rewatches: personal.viewings[id]?.rewatches || 0 };
    savePersonal();
  }
}
function starsText(n) { return n ? "★".repeat(n) + "☆".repeat(5 - n) : ""; }
function personalBtns(t) {
  const fav = personal.favTitles.includes(t.id), wl = personal.watchlist.includes(t.id);
  return `<button class="personal-btn ${fav ? "on" : ""}" data-fav-title="${t.id}" aria-pressed="${fav}" aria-label="${fav ? "Togli dai" : "Aggiungi ai"} preferiti: ${esc(t.title)}">${fav ? "★ Preferito" : "☆ Preferito"}</button>
  <button class="personal-btn ${wl ? "on" : ""}" data-watchlist="${t.id}" aria-pressed="${wl}" aria-label="${wl ? "Togli dalla" : "Aggiungi alla"} lista da vedere: ${esc(t.title)}">${wl ? "🔖 Da vedere" : "🔖 Segna da vedere"}</button>`;
}
function personalCardLine(t) {
  const bits = [];
  if (personal.ratings[t.id]) bits.push(`<span class="my-rating" aria-label="Mio voto ${personal.ratings[t.id]} su 5">${starsText(personal.ratings[t.id])}</span>`);
  if (personal.notes[t.id]) bits.push(`<span class="chip gold">✎ Nota mia</span>`);
  const v = personal.viewings[t.id];
  if (v?.date) bits.push(`<span class="muted small">Visto il ${esc(new Date(v.date + "T12:00:00").toLocaleDateString("it-IT"))}${v.rewatches ? ` · rivisto ${v.rewatches} ${v.rewatches === 1 ? "volta" : "volte"}` : ""}</span>`);
  return bits.length ? `<p class="personal-line">${bits.join(" ")}</p>` : "";
}
function personalTitleHtml(t) {
  const rating = personal.ratings[t.id] || 0, v = personal.viewings[t.id] || { date: "", rewatches: 0 };
  return `<div class="detail-box personal-box"><h4>⭐ La mia scheda personale</h4>
    <div class="card-foot">${personalBtns(t)}</div>
    <p><strong>Il mio voto:</strong>
      <span class="star-row" role="group" aria-label="Voto personale da 1 a 5 stelle">
      ${[1,2,3,4,5].map(n => `<button class="star-btn ${n <= rating ? "on" : ""}" data-rate="${t.id}:${n}" aria-pressed="${n === rating}" aria-label="Dai ${n} ${n === 1 ? "stella" : "stelle"}">${n <= rating ? "★" : "☆"}</button>`).join("")}
      </span>${rating ? `<button class="linklike" data-rate="${t.id}:0">togli voto</button>` : `<span class="muted small">tocca le stelle</span>`}</p>
    <label class="personal-field">La mia nota
      <textarea id="personalNote" rows="3" maxlength="2000" placeholder="Cosa ti è piaciuto? Con chi l'hai visto? Cosa vuoi ricordare?">${esc(personal.notes[t.id] || "")}</textarea>
    </label>
    <div class="planner-options">
      <label>Data di visione <input type="date" id="personalDate" value="${esc(v.date || "")}" aria-label="Data di visione"></label>
      <span><strong>Rivisioni:</strong> ${v.rewatches || 0}
        <button class="btn btn-ghost btn-small" data-rewatch="${t.id}:-1" aria-label="Diminuisci rivisioni">−</button>
        <button class="btn btn-ghost btn-small" data-rewatch="${t.id}:1" aria-label="Aggiungi una rivisione">+ Rivisto</button></span>
    </div>
    <p id="personalMsg" class="muted small" aria-live="polite"></p></div>`;
}
function refreshPersonalUI(reopen) {
  ifRendered("timeline", renderTimeline); ifRendered("personaggi", renderCharacters);
  ifRendered("altri", renderAltri); ifRendered("mia-lista", renderMyList); ifRendered("percorsi", renderStats);
  if (reopen && currentModalTitle && !$("#modal").hidden) openTitle(currentModalTitle);
  if (reopen && currentModalChar && !$("#modal").hidden) openCharacter(currentModalChar);
}
document.addEventListener("click", e => {
  const favT = e.target.closest("[data-fav-title]");
  const wl = e.target.closest("[data-watchlist]");
  const favC = e.target.closest("[data-fav-char]");
  const rate = e.target.closest("[data-rate]");
  const rew = e.target.closest("[data-rewatch]");
  if (!favT && !wl && !favC && !rate && !rew) return;
  e.stopPropagation();
  if (favT) toggleIn(personal.favTitles, favT.dataset.favTitle);
  if (wl) toggleIn(personal.watchlist, wl.dataset.watchlist);
  if (favC) toggleIn(personal.favChars, favC.dataset.favChar);
  if (rate) { const [id, n] = rate.dataset.rate.split(":"); +n ? personal.ratings[id] = +n : delete personal.ratings[id]; }
  if (rew) {
    const [id, d] = rew.dataset.rewatch.split(":");
    const v = personal.viewings[id] || { date: "", rewatches: 0 };
    v.rewatches = Math.min(99, Math.max(0, (v.rewatches || 0) + (+d)));
    personal.viewings[id] = v;
    if (+d > 0 && !watched.has(id)) { watched.add(id); store.watched = watched; }
  }
  savePersonal();
  refreshPersonalUI(true);
  if (rew) refreshWatchedUI();
});
document.addEventListener("input", e => {
  if (e.target.id === "personalNote" && currentModalTitle) {
    const v = e.target.value;
    v.trim() ? personal.notes[currentModalTitle] = v.slice(0, 2000) : delete personal.notes[currentModalTitle];
    savePersonal(); ifRendered("mia-lista", renderMyList);
    const m = $("#personalMsg"); if (m) m.textContent = "Nota salvata su questo dispositivo.";
  }
});
document.addEventListener("change", e => {
  if (e.target.id === "personalDate" && currentModalTitle) {
    const v = personal.viewings[currentModalTitle] || { date: "", rewatches: 0 };
    v.date = e.target.value || "";
    personal.viewings[currentModalTitle] = v;
    savePersonal(); refreshPersonalUI(false);
    const m = $("#personalMsg"); if (m) m.textContent = "Data di visione salvata.";
  }
});
function myListTitles() {
  const filter = $("#myListFilter")?.value || "tutti";
  const sort = $("#myListSort")?.value || "titolo";
  let ids;
  if (filter === "preferiti") ids = personal.favTitles;
  else if (filter === "da-vedere") ids = personal.watchlist;
  else if (filter === "votati") ids = Object.keys(personal.ratings);
  else if (filter === "note") ids = Object.keys(personal.notes);
  else if (filter === "personaggi") ids = [];
  else ids = [...new Set([...personal.favTitles, ...personal.watchlist, ...Object.keys(personal.ratings), ...Object.keys(personal.notes)])];
  const list = ids.map(id => byId.get(id)).filter(Boolean);
  const by = {
    titolo: (a, b) => a.title.localeCompare(b.title, "it"),
    anno: (a, b) => a.year - b.year || a.title.localeCompare(b.title, "it"),
    voto: (a, b) => (personal.ratings[b.id] || 0) - (personal.ratings[a.id] || 0) || a.title.localeCompare(b.title, "it"),
    visione: (a, b) => (personal.viewings[b.id]?.date || "").localeCompare(personal.viewings[a.id]?.date || "") || a.title.localeCompare(b.title, "it"),
  };
  return list.sort(by[sort] || by.titolo);
}
function renderMyList() {
  const grid = $("#myListGrid"); if (!grid) return;
  const filter = $("#myListFilter")?.value || "tutti";
  const rawList = myListTitles();
  const hiddenN = hiddenExplicitCount(rawList);
  const list = visibleContent(rawList);
  const chars = personal.favChars.map(id => charById.get(id)).filter(Boolean);
  $("#myListSummary").innerHTML = `<div class="stats-grid">
    ${[[personal.favTitles.length, "titoli preferiti"], [personal.watchlist.length, "da vedere"],
       [Object.keys(personal.ratings).length, "titoli votati"], [Object.keys(personal.notes).length, "note personali"],
       [chars.length, "personaggi preferiti"],
       [Object.values(personal.viewings).reduce((s, v) => s + (v.rewatches || 0), 0), "rivisioni totali"]]
      .map(([n, l]) => `<div class="stat"><b>${n}</b><span>${l}</span></div>`).join("")}</div>`;
  grid.innerHTML = list.map(t => titleCard(t)).join("");
  const showChars = filter === "tutti" || filter === "personaggi";
  $("#myCharsGrid").innerHTML = showChars && chars.length
    ? `<h3 class="subhead" style="grid-column:1/-1">Personaggi preferiti</h3>` + chars.map(charCard).join("") : "";
  $("#myListCount").textContent = list.length || (showChars && chars.length)
    ? `${list.length} titoli${showChars && chars.length ? ` · ${chars.length} personaggi preferiti` : ""}${hiddenNote(hiddenN)}`
    : "Ancora niente qui: apri un titolo e tocca ☆ Preferito o 🔖 Segna da vedere, oppure dai un voto e scrivi una nota.";
}
const MOOD_WORDS = {
  leggero: ["divertente", "umorismo", "commedia", "avventura", "famiglia", "leggero", "amicizia", "giovane", "scuola", "spazio"],
  epico: ["battaglia", "guerra", "infinito", "universo", "minaccia", "squadra", "potente", "destino", "sacrificio", "multiverso"],
  emozionante: ["famiglia", "perdita", "cuore", "amore", "lutto", "sacrificio", "amicizia", "passato", "ritorno", "identità"],
};
function tonightPick() {
  const minutes = +($("#tonightMinutes")?.value || 120);
  const mood = $("#tonightMood")?.value || "qualsiasi";
  const type = $("#tonightType")?.value || "";
  const includeRewatch = $("#tonightRewatch")?.checked;
  const words = MOOD_WORDS[mood] || [];
  const scored = visibleContent(TITLES.filter(t => !isUpcoming(t)))
    .filter(t => !type || t.type === type || (type === "Serie" && t.type === "Animazione"))
    .filter(t => includeRewatch || !watched.has(t.id))
    .map(t => {
      const episodic = ["Serie", "Animazione"].includes(t.type);
      const need = episodic ? 45 : durationMin(t);
      if (need == null || need > minutes) return null;
      const text = norm(t.title + " " + (spoilerNone() ? "" : t.synopsis + " " + t.why));
      let score = Math.random() * 3, why = [];
      const moodHits = words.filter(w => text.includes(norm(w))).length;
      if (moodHits) { score += moodHits * 2; why.push(`ha il tono ${mood} che cercavi`); }
      if (personal.watchlist.includes(t.id)) { score += 5; why.push("è nella tua lista «Da vedere»"); }
      if (personal.favTitles.includes(t.id)) { score += 3; why.push("è tra i tuoi preferiti"); }
      if ((t.characters || []).some(id => personal.favChars.includes(id))) { score += 3; why.push("c'è un tuo personaggio preferito"); }
      if (personal.ratings[t.id]) { score += personal.ratings[t.id]; why.push(`l'hai votato ${personal.ratings[t.id]}/5`); }
      if (!watched.has(t.id)) { score += 2; why.push("non l'hai ancora visto"); }
      else why.push("è una rivisione che vale la serata");
      why.push(episodic ? `un episodio dura circa 45 minuti, ci sta nelle tue ${minutes} minuti` : `dura ${t.duration}, ci sta nel tempo che hai`);
      return { t, score, why, episodic };
    }).filter(Boolean).sort((a, b) => b.score - a.score);
  const box = $("#tonightResult");
  if (!scored.length) {
    box.innerHTML = `<p class="muted">Con questi criteri non trovo un titolo adatto: prova ad aumentare il tempo o a includere le rivisioni.</p>`;
    return;
  }
  const pick = scored[Math.floor(Math.random() * Math.min(3, scored.length))];
  box.innerHTML = `<div class="tonight-pick"><h4>Stasera guarda: ${esc(pick.t.title)} (${pick.t.year})</h4>
    <p><strong>Perché:</strong> ${esc(pick.why.slice(0, 4).join("; "))}.</p>
    ${contentWarningHtml(pick.t)}
    <p class="muted">${esc(watchWhere(pick.t))}</p>
    <div class="card-foot"><button class="btn btn-red btn-small" data-open-title="${pick.t.id}">Apri la scheda</button>
    <button class="btn btn-ghost btn-small" id="tonightAgain">Un'altra idea</button></div></div>`;
  $("#tonightAgain")?.addEventListener("click", tonightPick);
}
async function shareProgressCard() {
  const msg = $("#progressCardMsg");
  try {
    const total = mcu.filter(t => !isUpcoming(t)).length;
    const seen = mcu.filter(t => watched.has(t.id)).length;
    const pct = total ? Math.round(seen / total * 100) : 0;
    const badges = lsGet("um-badges", []);
    const hero = charById.get(lsGet("um-hero-result", null));
    const canvas = document.createElement("canvas"); canvas.width = 1080; canvas.height = 1350;
    const ctx = canvas.getContext("2d");
    const grad = ctx.createLinearGradient(0, 0, 1080, 1350);
    grad.addColorStop(0, "#070a18"); grad.addColorStop(.55, "#123a6e"); grad.addColorStop(1, "#5c0f1c");
    ctx.fillStyle = grad; ctx.fillRect(0, 0, 1080, 1350);
    ctx.strokeStyle = "#f2b705"; ctx.lineWidth = 10; ctx.strokeRect(36, 36, 1008, 1278);
    try {
      const url = await ART.rasterUrl("assets/logo.webp.b64");
      if (url) { const img = new Image(); await new Promise((res, rej) => { img.onload = res; img.onerror = rej; img.src = url; });
        ctx.save(); ctx.beginPath(); ctx.arc(540, 300, 190, 0, Math.PI * 2); ctx.clip(); ctx.drawImage(img, 350, 110, 380, 380); ctx.restore(); }
    } catch {}
    ctx.textAlign = "center";
    ctx.fillStyle = "#f2b705"; ctx.font = "800 44px system-ui, sans-serif"; ctx.fillText("IL MIO VIAGGIO MARVEL", 540, 590);
    ctx.fillStyle = "#fff"; ctx.font = "900 150px system-ui, sans-serif"; ctx.fillText(pct + "%", 540, 760);
    ctx.font = "600 42px system-ui, sans-serif"; ctx.fillStyle = "#e8e4f5";
    ctx.fillText(`${seen} di ${total} titoli MCU guardabili visti`, 540, 840);
    ctx.fillText(`${badges.length} traguardi · ${personal.favTitles.length} preferiti`, 540, 910);
    if (hero) ctx.fillText(`Il mio eroe: ${hero.alias || hero.name}`, 540, 980);
    ctx.fillStyle = "#f2b705"; ctx.font = "700 36px system-ui, sans-serif";
    ctx.fillText("UNIVERSO MARVEL · FILM & SERIE", 540, 1180);
    ctx.font = "500 30px system-ui, sans-serif"; ctx.fillStyle = "#b8b4c8";
    ctx.fillText("Progetto fan non ufficiale · illustrazioni originali", 540, 1240);
    const blob = await new Promise(res => canvas.toBlob(res, "image/png"));
    if (!blob) throw new Error("canvas");
    const file = new File([blob], "il-mio-progresso-marvel.png", { type: "image/png" });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      await navigator.share({ files: [file], title: "Il mio progresso Marvel", text: `Ho visto il ${pct}% dell'MCU!` });
      if (msg) msg.textContent = "Carta condivisa. Per salvarla in Foto, nel menu scegli «Salva immagine».";
    } else {
      const url = URL.createObjectURL(blob); const a = document.createElement("a");
      a.href = url; a.download = "il-mio-progresso-marvel.png"; document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
      if (msg) msg.textContent = "Carta scaricata: su iPhone la trovi nell'app File, in Download.";
    }
  } catch (e) {
    if (e && e.name === "AbortError") { if (msg) msg.textContent = "Condivisione annullata: riprova quando vuoi."; return; }
    if (msg) msg.textContent = "Non riesco a creare la carta su questo dispositivo. Puoi fare uno screenshot della tua lista.";
  }
}
function initPersonal() {
  $("#myListFilter")?.addEventListener("change", renderMyList);
  $("#myListSort")?.addEventListener("change", renderMyList);
  $("#tonightGo")?.addEventListener("click", tonightPick);
  $("#progressCardBtn")?.addEventListener("click", shareProgressCard);
  $$("[data-reset-part]").forEach(btn => btn.addEventListener("click", () => {
    const part = btn.dataset.resetPart;
    const labels = { notes: "tutte le tue note personali", ratings: "tutti i tuoi voti",
      favorites: "preferiti e lista da vedere", progress: "titoli visti ed episodi segnati" };
    if (!confirm(`Cancellare ${labels[part]}? Il resto dei tuoi dati non viene toccato.`)) return;
    if (part === "notes") personal.notes = {};
    if (part === "ratings") personal.ratings = {};
    if (part === "favorites") { personal.favTitles = []; personal.favChars = []; personal.watchlist = []; }
    if (part === "progress") { watched = new Set(); store.watched = watched; episodes = {}; saveEpisodes(); }
    savePersonal(); refreshPersonalUI(false); refreshWatchedUI();
    const m = $("#backupMsg"); if (m) m.textContent = "✅ Reset fatto: ho cancellato solo la parte scelta.";
  }));
}
window.UM_PERSONAL = { sanitizePersonal, get: () => personal };

/* ---------- 5. Backup progresso ---------- */
function backupData() {
  return {
    app: "universo-marvel-film-serie",
    version: 3,
    exportedAt: new Date().toISOString(),
    watched: [...watched],
    path: currentPath,
    order,
    spoiler: spoilerOn,
    spoilerLevel,
    textSize,
    theme: themePref,
    contentWarnings: showContentWarnings,
    hideExplicitContent,
    episodes,
    badges: lsGet("um-badges", []),
    heroResult: lsGet("um-hero-result", null),
    tvMode,
    customPath: customPrefs,
    quizBest: lsGet("um-quiz-best", null),
    quizRecords: quizRecords(),
    releaseAlarm,
    planner: plannerPrefs,
    personal,
  };
}
function validateBackup(obj) {
  if (!obj || typeof obj !== "object" || Array.isArray(obj)) return { error: "Il file non contiene un backup valido." };
  if (obj.app !== "universo-marvel-film-serie") return { error: "Questo file non è un backup di Universo Marvel — Film & Serie." };
  if (![1, 2, 3].includes(obj.version)) return { error: `Versione backup non supportata (${obj.version}).` };
  if (!Array.isArray(obj.watched) || obj.watched.some(x => typeof x !== "string"))
    return { error: "Elenco dei titoli visti non valido." };
  const known = obj.watched.filter(id => byId.has(id));
  const unknown = obj.watched.length - known.length;
  const path = ["uscita", "cronologico", "essenziale", "personaggio", "completo"].includes(obj.path) ? obj.path : "uscita";
  const ord = obj.order === "chrono" ? "chrono" : "release";
  const quizBest = Number.isInteger(obj.quizBest) && obj.quizBest >= 0 && obj.quizBest <= 10 ? obj.quizBest : null;
  const quizRecordsIn = sanitizeQuizRecords(obj.quizRecords);
  const releaseAlarmIn = sanitizeReleaseAlarm(obj.releaseAlarm);
  let planner = null;
  if (obj.planner && typeof obj.planner === "object") {
    planner = {
      hours: Math.min(30, Math.max(0, +obj.planner.hours || 0)),
      order: ["uscita", "cronologico", "essenziale"].includes(obj.planner.order) ? obj.planner.order : "uscita",
      includeSeries: !!obj.planner.includeSeries,
      planIds: Array.isArray(obj.planner.planIds) ? obj.planner.planIds.filter(id => byId.has(id)) : null,
    };
  }
  const spoilerLevelIn = ["nessuno", "leggeri", "completi"].includes(obj.spoilerLevel)
    ? obj.spoilerLevel : (obj.spoiler ? "completi" : "leggeri");
  const textSizeIn = ["piccolo", "normale", "grande"].includes(obj.textSize) ? obj.textSize : "normale";
  const themeIn = THEME_PREFS.includes(obj.theme) ? obj.theme : "automatico";
  const episodesIn = {};
  if (obj.episodes && typeof obj.episodes === "object" && !Array.isArray(obj.episodes)) {
    for (const [id, arr] of Object.entries(obj.episodes)) {
      const t = byId.get(id);
      if (t && isEpisodic(t) && Array.isArray(arr))
        episodesIn[id] = [...new Set(arr.filter(n => Number.isInteger(n) && n >= 1 && n <= episodeCount(t)))].sort((x, y) => x - y);
    }
  }
  const badgesIn = Array.isArray(obj.badges) ? obj.badges.filter(x => typeof x === "string") : [];
  const heroIn = charById.has(obj.heroResult) ? obj.heroResult : null;
  let customIn = null;
  if (obj.customPath && typeof obj.customPath === "object") {
    customIn = {
      hours: Math.min(100, Math.max(0, +obj.customPath.hours || 10)),
      order: obj.customPath.order === "cronologico" ? "cronologico" : "uscita",
      includeSeries: !!obj.customPath.includeSeries,
      favorites: Array.isArray(obj.customPath.favorites) ? obj.customPath.favorites.filter(id => charById.has(id)) : [],
      planIds: Array.isArray(obj.customPath.planIds) ? obj.customPath.planIds.filter(id => byId.has(id)) : null,
    };
  }
  const personalIn = sanitizePersonal(obj.personal);
  return { data: { watched: known, unknown, path, order: ord, spoiler: !!obj.spoiler, spoilerLevel: spoilerLevelIn, textSize: textSizeIn, theme: themeIn, contentWarnings: obj.contentWarnings !== false, hideExplicitContent: !!obj.hideExplicitContent, episodes: episodesIn, badges: badgesIn, heroResult: heroIn, tvMode: !!obj.tvMode, customPath: customIn, quizBest, quizRecords: quizRecordsIn, releaseAlarm: releaseAlarmIn, planner, personal: personalIn, exportedAt: obj.exportedAt || null } };
}
function applyBackup(d) {
  watched = new Set(d.watched);
  store.watched = watched;
  currentPath = d.path;
  episodes = d.episodes || {};
  saveEpisodes();
  textSize = d.textSize || "normale";
  applyTextSize();
  try { localStorage.setItem("um-text-size", textSize); } catch {}
  const tx = $("#textSize"); if (tx) tx.value = textSize;
  lsSet("um-badges", d.badges || []);
  if (d.heroResult) lsSet("um-hero-result", d.heroResult);
  tvMode = !!d.tvMode;
  try { localStorage.setItem("um-tv", tvMode ? "1" : "0"); } catch {}
  applyTv(); ifRendered("quiz", renderHeroQuiz); renderBadges();
  if (d.customPath) { customPrefs = d.customPath; lsSet("um-custom-path", customPrefs); initCustomPath(); }
  setSpoilerLevel(d.spoilerLevel || (d.spoiler ? "completi" : "leggeri"));
  setThemePref(d.theme || "automatico");
  setContentPrefs(d.contentWarnings !== false, !!d.hideExplicitContent);
  if (d.quizBest != null) lsSet("um-quiz-best", d.quizBest);
  lsSet("um-quiz-records", sanitizeQuizRecords(d.quizRecords));
  releaseAlarm = sanitizeReleaseAlarm(d.releaseAlarm);
  lsSet("um-release-alarm", releaseAlarm);
  ifRendered("uscite", renderUpcoming);
  if (d.planner) { plannerPrefs = d.planner; lsSet("um-planner", plannerPrefs); initPlanner(); }
  personal = sanitizePersonal(d.personal); savePersonal();
  setOrder(d.order);
  syncPathTabs();
  refreshWatchedUI();
  renderQuiz();
}
function initBackup() {
  const msg = $("#backupMsg");
  $("#exportBtn")?.addEventListener("click", async () => {
    const blob = new Blob([JSON.stringify(backupData(), null, 2)], { type: "application/json" });
    const file = new File([blob], "universo-marvel-backup.json", { type: "application/json" });
    /* v7.4: su iPhone foglio di condivisione (Salva in File, email, cloud);
       altrimenti download dicendo dove finisce il file. */
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      try {
        await navigator.share({ files: [file], title: "Backup Universo Marvel" });
        if (msg) msg.textContent = "Backup condiviso: conservalo dove vuoi (File, email a te stesso, cloud).";
        return;
      } catch (e) {
        if (e && e.name === "AbortError") {
          if (msg) msg.textContent = "Condivisione annullata: il backup non è stato salvato. Riprova quando vuoi.";
          return;
        }
      }
    }
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "universo-marvel-backup.json";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    if (msg) msg.textContent = "Backup scaricato: su iPhone lo trovi nell'app File, in Download. Conservalo dove vuoi (file, email a te stesso, cloud).";
  });
  $("#importFile")?.addEventListener("change", async e => {
    const file = e.target.files?.[0];
    const preview = $("#importPreview");
    if (!file || !preview) return;
    try {
      const text = await file.text();
      let parsed;
      try { parsed = JSON.parse(text); }
      catch { preview.hidden = false; preview.innerHTML = `<p class="import-error">❌ Il file non è un JSON valido. Scegli il file di backup esportato da questa guida.</p>`; return; }
      const { data, error } = validateBackup(parsed);
      if (error) {
        preview.hidden = false;
        preview.innerHTML = `<p class="import-error">❌ ${esc(error)}</p>`;
        return;
      }
      preview.hidden = false;
      preview.innerHTML = `
        <h4>Anteprima importazione</h4>
        <ul>
          <li><strong>${data.watched.length}</strong> titoli visti${data.unknown ? ` (${data.unknown} non riconosciuti, verranno ignorati)` : ""}</li>
          <li>Percorso: ${esc(data.path)} · ordine timeline: ${data.order === "chrono" ? "cronologico" : "di uscita"} · spoiler: ${esc(data.spoilerLevel)} · testo: ${esc(data.textSize)} · tema: ${esc(data.theme || "automatico")} · episodi segnati: ${Object.values(data.episodes || {}).reduce((s, x) => s + x.length, 0)}</li>
          <li>Record quiz: ${data.quizBest != null ? data.quizBest + "/10" : "nessuno"}${Object.keys(data.quizRecords || {}).length ? ` · ${Object.keys(data.quizRecords).length} record per categoria` : ""} · avviso uscite: ${esc(RELEASE_ALARMS[data.releaseAlarm] || RELEASE_ALARMS["giorno-prima"])} · piano maratona: ${data.planner?.planIds?.length ? data.planner.planIds.length + " titoli" : "nessuno"}</li>
          <li>Preferiti: ${data.personal.favTitles.length} titoli, ${data.personal.favChars.length} personaggi · da vedere: ${data.personal.watchlist.length} · voti: ${Object.keys(data.personal.ratings).length} · note: ${Object.keys(data.personal.notes).length}</li>
          ${data.exportedAt ? `<li class="muted">Backup creato il ${esc(new Date(data.exportedAt).toLocaleString("it-IT"))}</li>` : ""}
        </ul>
        <p class="muted small">Importando, il progresso attuale su questo dispositivo verrà sostituito.</p>
        <div class="hero-cta">
          <button id="importConfirm" class="btn btn-red btn-small">Sì, importa e sostituisci</button>
          <button id="importCancel" class="btn btn-ghost btn-small">Annulla</button>
        </div>`;
      $("#importCancel").addEventListener("click", () => { preview.hidden = true; e.target.value = ""; });
      $("#importConfirm").addEventListener("click", () => {
        applyBackup(data);
        preview.hidden = true;
        e.target.value = "";
        if (msg) msg.textContent = `✅ Backup importato: ${data.watched.length} titoli visti ripristinati.`;
      });
    } catch {
      preview.hidden = false;
      preview.innerHTML = `<p class="import-error">❌ Non riesco a leggere il file. Riprova con il file di backup originale.</p>`;
    }
  });
}
window.UM_BACKUP = { backupData, validateBackup };
window.UM_THEME = { THEME_PREFS, resolveTheme, setThemePref, applyTheme, get pref() { return themePref; } };
window.UM_CONTENT = { CONTENT_WARNINGS, CHAR_CONTENT_WARNINGS, contentWarning, charContentWarning, isExplicitContent, visibleContent, hiddenExplicitCount, setContentPrefs, get prefs() { return { showContentWarnings, hideExplicitContent }; } };

/* ---------- 6. Offline PWA (v7.9 Pacchetto F) ---------- */
const OFFLINE_IMAGE_LIMIT = 140; /* limite dichiarato in Aiuto */
function updateOfflineBanner() {
  const b = $("#offlineBanner");
  if (b) b.hidden = navigator.onLine !== false;
}
async function prepareOfflineImages() {
  /* Prepara in sottofondo le illustrazioni principali (111 file,
     circa 11 MB) a app già aperta, piano piano. Risparmio dati e
     connessioni lentissime vengono rispettati: in quel caso restano
     disponibili solo le immagini già viste, dichiarato in Aiuto. */
  try {
    if (!navigator.onLine || !("caches" in window) || !ART?.offlineAssets) return;
    const conn = navigator.connection;
    if (conn && (conn.saveData || /(^|-)2g$/.test(conn.effectiveType || ""))) return;
    const cache = await caches.open("um-images-v1");
    const missing = [];
    for (const path of ART.offlineAssets().slice(0, OFFLINE_IMAGE_LIMIT)) {
      if (!(await cache.match(path))) missing.push(path);
    }
    for (const path of missing) {
      if (!navigator.onLine) return;
      try { await fetch(path); } catch { /* riproverà alla prossima apertura */ }
      await new Promise(r => setTimeout(r, 120)); /* piano, senza impuntare lo scorrimento */
    }
  } catch { /* offline parziale: l'app funziona comunque */ }
}
function scheduleOfflinePrep() {
  const run = () => prepareOfflineImages();
  if ("requestIdleCallback" in window) requestIdleCallback(run, { timeout: 8000 });
  else setTimeout(run, 4000);
}
function initOffline() {
  updateOfflineBanner();
  window.addEventListener("online", () => { updateOfflineBanner(); scheduleOfflinePrep(); });
  window.addEventListener("offline", updateOfflineBanner);
  if (!("serviceWorker" in navigator) || !/^https?:$/.test(location.protocol)) return;
  let reloading = false;
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (reloading) return; reloading = true; location.reload();
  });
  navigator.serviceWorker.register("sw.js").then(reg => {
    const showBanner = () => { const b = $("#updateBanner"); if (b) b.hidden = false; };
    if (reg.waiting && navigator.serviceWorker.controller) showBanner();
    reg.addEventListener("updatefound", () => {
      const worker = reg.installing;
      if (!worker) return;
      worker.addEventListener("statechange", () => {
        if (worker.state === "installed" && navigator.serviceWorker.controller) showBanner();
      });
    });
    /* Controllo aggiornamenti al ritorno in primo piano, max ogni 30 min */
    let lastCheck = Date.now();
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "visible" && Date.now() - lastCheck > 30 * 60 * 1000) {
        lastCheck = Date.now(); reg.update().catch(() => {});
      }
    });
    scheduleOfflinePrep();
  }).catch(() => { /* offline non disponibile: l'app funziona comunque online */ });
  $("#updateReload")?.addEventListener("click", async () => {
    const reg = await navigator.serviceWorker.getRegistration().catch(() => null);
    if (reg?.waiting) reg.waiting.postMessage({ type: "SKIP_WAITING" });
    else location.reload();
  });
  $("#checkUpdateBtn")?.addEventListener("click", async () => {
    const m = $("#checkUpdateMsg");
    try {
      const reg = await navigator.serviceWorker.getRegistration();
      if (!reg) { if (m) m.textContent = "Offline non attivo su questo browser: ricarica la pagina per avere l'ultima versione."; return; }
      await reg.update();
      if (m) m.textContent = reg.waiting || reg.installing
        ? "Nuova versione trovata: tocca «Aggiorna ora» nell'avviso in basso."
        : "Sei già all'ultima versione (v7.15).";
    } catch { if (m) m.textContent = "Non riesco a controllare ora: riprova con la connessione attiva."; }
  });
  $("#updateDismiss")?.addEventListener("click", () => { $("#updateBanner").hidden = true; });
}
window.UM_ROUTER = { VIEWS, parseRoute, buildRoute, get current() { return currentRoute; } };
window.UM_OFFLINE = { OFFLINE_IMAGE_LIMIT, prepareOfflineImages };

/* ---------- Fase 1 v5.1: statistiche, spoiler, episodi ---------- */
function setSpoilerLevel(v) {
  spoilerLevel = ["nessuno", "leggeri", "completi"].includes(v) ? v : "nessuno";
  spoilerOn = spoilerLevel === "completi";
  try { localStorage.setItem("um-spoiler-level", spoilerLevel); } catch {}
  store.spoiler = spoilerOn;
  const sel = $("#spoilerLevel"); if (sel) sel.value = spoilerLevel;
  closeModal();
  ifRendered("timeline", renderTimeline); ifRendered("personaggi", renderCharacters);
  ifRendered("collegamenti", renderLinkList); ifRendered("percorsi", renderPath);
  ifRendered("altri", renderAltri); renderHome(); renderContinue(); renderDaily();
  if (!quiz) renderQuiz();
  if (selectedGraphTitle && renderedViews.has("collegamenti")) selectGraphTitle(selectedGraphTitle);
}
function watchedMinutes() {
  let total = 0;
  for (const t of TITLES) {
    if (isEpisodic(t)) {
      const n = seenEpisodes(t), tot = episodeCount(t);
      if (n) total += Math.round((durationMin(t) || tot * 45) * n / tot);
    } else if (watched.has(t.id)) total += durationMin(t) || 0;
  }
  return total;
}
/* v7.12 Pacchetto G tappa 3: statistiche personali ricche.
   Solo dati veri di Andrea: le date mancanti non vengono inventate,
   il ritmo usa solo le visioni con data e dichiara quante mancano. */
/* Logica pura statistiche, provata dai test */
function viewingRhythm(viewings, seenIds, now = new Date()) {
  const seen = new Set(seenIds);
  const dated = Object.entries(viewings || {})
    .filter(([id, v]) => seen.has(id) && v && /^\d{4}-\d{2}-\d{2}$/.test(v.date || ""))
    .map(([id, v]) => ({ id, date: v.date }))
    .sort((a, b) => a.date.localeCompare(b.date));
  const dayMs = 86400000;
  const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  const toUtc = d => { const [y, m, dd] = d.split("-").map(Number); return Date.UTC(y, m - 1, dd); };
  const last30 = dated.filter(x => today - toUtc(x.date) >= 0 && today - toUtc(x.date) < 30 * dayMs).length;
  const spanDays = dated.length >= 2
    ? Math.round((toUtc(dated[dated.length - 1].date) - toUtc(dated[0].date)) / dayMs) : 0;
  const perWeek = dated.length >= 2 && spanDays >= 7
    ? Math.round(dated.length / (spanDays / 7) * 10) / 10 : null;
  const months = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    months.push({ key, label: d.toLocaleDateString("it-IT", { month: "short" }),
      count: dated.filter(x => x.date.startsWith(key)).length });
  }
  return { dated: dated.length, undated: seen.size - dated.length, last30, spanDays, perWeek, months,
    first: dated[0]?.date || null, last: dated[dated.length - 1]?.date || null };
}
function ratingsDistribution(ratings) {
  const dist = [0, 0, 0, 0, 0];
  let sum = 0, count = 0;
  for (const v of Object.values(ratings || {}))
    if (Number.isInteger(v) && v >= 1 && v <= 5) { dist[v - 1]++; sum += v; count++; }
  return { dist, count, average: count ? Math.round(sum / count * 10) / 10 : null };
}
/* Fine logica pura statistiche */
function statBar(label, seen, total) {
  const pct = total ? Math.round(seen / total * 100) : 0;
  return `<div class="phase-stat stat-bar"><span>${esc(label)}</span>
    <div class="progress-bar" role="progressbar" aria-label="${esc(label)}: ${seen} di ${total}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}"><div style="width:${pct}%"></div></div>
    <span class="muted small">${seen}/${total} · ${pct}%</span></div>`;
}
function renderStats() {
  const box = $("#statsBox");
  if (!box) return;
  const mcuList = watchableMcu();
  const altriList = altri.filter(t => !isUpcoming(t));
  const completoList = orderedTitles("completo", false);
  const seenOf = list => list.filter(t => watched.has(t.id));
  const seenMcu = seenOf(mcuList), seenAltri = seenOf(altriList), seenAll = seenOf(completoList);
  const films = seenAll.filter(t => t.type === "Film").length;
  const seriesDone = TITLES.filter(t => ["Serie", "Animazione"].includes(t.type) && watched.has(t.id)).length;
  const epSeen = TITLES.filter(isEpisodic).reduce((s, t) => s + seenEpisodes(t), 0);
  const remainingMin = completoList.filter(t => !watched.has(t.id))
    .reduce((s, t) => s + (durationMin(t) || 0), 0);
  const phaseRows = PHASES.map(p => {
    const titles = mcuList.filter(t => t.phase === p.phase);
    return { label: `Fase ${p.phase}`, seen: seenOf(titles).length, total: titles.length };
  });
  const sagaRows = [...new Set(PHASES.map(p => p.saga))].map(saga => {
    const titles = mcuList.filter(t => t.saga === saga);
    return { label: saga, seen: seenOf(titles).length, total: titles.length };
  });
  const altriRows = [...new Set(altriList.map(t => t.group || "Altri universi"))].map(group => {
    const titles = altriList.filter(t => (t.group || "Altri universi") === group);
    return { label: group, seen: seenOf(titles).length, total: titles.length };
  });
  const rhythm = viewingRhythm(personal.viewings, seenAll.map(t => t.id));
  const ratings = ratingsDistribution(personal.ratings);
  const maxRating = Math.max(1, ...ratings.dist);
  const rewatches = Object.values(personal.viewings).reduce((s, v) => s + (v.rewatches || 0), 0);
  const badges = badgeDefs();
  const badgesDone = badges.filter(b => b.done).length;
  const records = quizRecords();
  const recordRows = Object.entries(records)
    .map(([key, r]) => { const [cat, diff] = key.split(":");
      return `${QUIZ_CATEGORIES[cat]} ${QUIZ_DIFFICULTIES[diff].label}: <strong>${r.score}/${r.total}</strong>`; });
  const best = lsGet("um-quiz-best", null);
  const fmtDate = d => new Date(d + "T12:00:00").toLocaleDateString("it-IT");
  box.innerHTML = `<h3>📊 Le tue statistiche</h3>
    <div class="stats-grid">
      <div class="stat"><b>${seenMcu.length}/${mcuList.length}</b><span>titoli MCU visti</span></div>
      <div class="stat"><b>${seenAltri.length}/${altriList.length}</b><span>Altri universi visti</span></div>
      <div class="stat"><b>${seenAll.length}/${completoList.length}</b><span>Universo completo</span></div>
      <div class="stat"><b>${fmtDuration(watchedMinutes())}</b><span>tempo visto stimato</span></div>
      <div class="stat"><b>${fmtDuration(remainingMin)}</b><span>tempo stimato per finire tutto</span></div>
      <div class="stat"><b>${films}</b><span>film visti</span></div>
      <div class="stat"><b>${seriesDone}</b><span>serie completate</span></div>
      <div class="stat"><b>${epSeen}</b><span>episodi segnati</span></div>
      <div class="stat"><b>${badgesDone}/${badges.length}</b><span>traguardi sbloccati</span></div>
      <div class="stat"><b>${personal.favTitles.length} · ${personal.favChars.length}</b><span>preferiti titoli · personaggi</span></div>
      <div class="stat"><b>${personal.watchlist.length}</b><span>da vedere in lista</span></div>
      <div class="stat"><b>${best != null ? best + "/10" : "—"}</b><span>miglior quiz (10 domande)</span></div>
    </div>
    <h4 class="stats-sub">Per fase e saga (MCU)</h4>
    <div class="phase-stats">${phaseRows.map(r => statBar(r.label, r.seen, r.total)).join("")}
      ${sagaRows.map(r => statBar(r.label, r.seen, r.total)).join("")}</div>
    <h4 class="stats-sub">Altri universi, per gruppo</h4>
    <div class="phase-stats">${altriRows.map(r => statBar(r.label, r.seen, r.total)).join("")}</div>
    <h4 class="stats-sub">Il tuo ritmo</h4>
    ${rhythm.dated
      ? `<p class="muted">Visioni con data: <strong>${rhythm.dated}</strong>${rhythm.undated ? ` (${rhythm.undated} visti senza data non contano nel ritmo: non invento le date)` : ""}.
        Ultimi 30 giorni: <strong>${rhythm.last30}</strong>.
        ${rhythm.perWeek != null ? `Ritmo medio: <strong>circa ${String(rhythm.perWeek).replace(".", ",")} titoli a settimana</strong> dal ${fmtDate(rhythm.first)} al ${fmtDate(rhythm.last)}.` : "Servono almeno una settimana di date per stimare il ritmo medio."}
        ${rewatches ? `Rivisioni segnate: <strong>${rewatches}</strong>.` : ""}</p>
        <div class="phase-stats">${rhythm.months.map(m => {
          const maxM = Math.max(1, ...rhythm.months.map(x => x.count));
          return `<div class="phase-stat stat-bar"><span>${esc(m.label)}</span>
            <div class="progress-bar" role="progressbar" aria-label="${esc(m.label)}: ${m.count} titoli" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(m.count / maxM * 100)}"><div style="width:${Math.round(m.count / maxM * 100)}%"></div></div>
            <span class="muted small">${m.count} ${m.count === 1 ? "titolo" : "titoli"}</span></div>`;
        }).join("")}</div>
        <p class="muted small">Titoli con data di visione per mese (ultimi 6 mesi).</p>`
      : `<p class="muted">Nessuna data di visione salvata: segna un titolo come visto (la data si salva da sola) o aggiungila nella scheda personale, e qui vedrai il tuo ritmo. Non invento date che non ci sono.</p>`}
    <h4 class="stats-sub">I tuoi voti</h4>
    ${ratings.count
      ? `<p class="muted">Hai votato <strong>${ratings.count}</strong> ${ratings.count === 1 ? "titolo" : "titoli"}, media <strong>${String(ratings.average).replace(".", ",")}/5</strong>.</p>
        <div class="phase-stats">${ratings.dist.map((n, i) =>
          `<div class="phase-stat stat-bar"><span>${"★".repeat(i + 1)}</span>
            <div class="progress-bar" role="progressbar" aria-label="Voto ${i + 1}: ${n} titoli" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(n / maxRating * 100)}"><div style="width:${Math.round(n / maxRating * 100)}%"></div></div>
            <span class="muted small">${n} ${n === 1 ? "titolo" : "titoli"}</span></div>`).join("")}</div>`
      : `<p class="muted">Nessun voto ancora: apri la scheda di un titolo e dai da 1 a 5 stelle nella scheda personale.</p>`}
    ${recordRows.length ? `<h4 class="stats-sub">Record quiz per categoria</h4><p class="muted">${recordRows.join(" · ")}</p>` : ""}
    <p class="muted small">Tempi stimati: serie a ~45 minuti a episodio (contano anche gli episodi segnati uno a uno), voci raggruppate a ~2 ore a film. I titoli in arrivo entrano nei conteggi quando escono.</p>`;
}
window.UM_STATS = { viewingRhythm, ratingsDistribution };

document.addEventListener("click", e => {
  const ep = e.target.closest("[data-episode]");
  const all = e.target.closest("[data-episodes-all]");
  const none = e.target.closest("[data-episodes-none]");
  if (!ep && !all && !none) return;
  const id = ep ? ep.dataset.episode.split(":")[0] : (all || none).dataset.episodesAll || (all || none).dataset.episodesNone;
  const t = byId.get(id);
  if (!t || !isEpisodic(t)) return;
  const total = episodeCount(t);
  let seen = new Set(episodes[id] || (watched.has(id) ? Array.from({ length: total }, (_, i) => i + 1) : []));
  if (ep) { const n = +ep.dataset.episode.split(":")[1]; seen.has(n) ? seen.delete(n) : seen.add(n); }
  if (all) seen = new Set(Array.from({ length: total }, (_, i) => i + 1));
  if (none) seen = new Set();
  episodes[id] = [...seen].sort((x, y) => x - y);
  saveEpisodes();
  if (seen.size === total) watched.add(id); else watched.delete(id);
  store.watched = watched;
  refreshWatchedUI();
  if (currentModalTitle === id && !$("#modal").hidden) openTitle(id);
});

function initFeatures() {
  renderContinue();
  renderDaily();
  initPlanner();
  initBackup();
  initOffline();
  initPhase2();
  initPhase3();
  initPersonal();
}

/* ================= Fase 2 v5.2: pacchetto spettacolare ================= */
/* ---------- Eroe e titolo del giorno (deterministici) ---------- */
function dayIndex() {
  const now = new Date();
  return Math.floor(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86400000);
}
function renderDaily() {
  const box = $("#dailyBox");
  if (!box) return;
  const d = dayIndex();
  const heroes = CHARACTERS.filter(c => c.role === "Eroe");
  const hero = heroes[d % heroes.length];
  const titles = visibleContent(watchableMcu());
  const title = titles[(d * 7 + 3) % titles.length];
  box.innerHTML = `
    <article class="daily-card">
      <p class="kicker">⭐ Eroe del giorno</p>
      <button class="daily-hero" data-open-char="${hero.id}" aria-label="Scheda di ${esc(hero.name)}">${ART.portrait(hero)}</button>
      <h3>${esc(hero.name)}${hero.alias ? ` <span class="muted">· ${esc(hero.alias)}</span>` : ""}</h3>
      <p>${esc(powersText(hero))}</p>
    </article>
    <article class="daily-card">
      <p class="kicker">🎬 Titolo del giorno</p>
      <button class="daily-cover" data-open-title="${title.id}" aria-label="Scheda di ${esc(title.title)}">${ART.cover(title, leadChars(title)[0], leadChars(title)[1])}</button>
      <h3>${esc(title.title)} <span class="muted">(${title.year})</span></h3>
      <div class="meta">${metaChips(title)}</div>
      ${contentWarningHtml(title)}
      <p>${esc(synopsisText(title))}</p>
      ${watchedBtn(title)}
    </article>`;
}

/* ---------- Badge / traguardi ---------- */
function badgeDefs() {
  const seen = watchableMcu().filter(t => watched.has(t.id));
  const films = seen.filter(t => t.type === "Film").length;
  const seriesDone = TITLES.filter(t => ["Serie", "Animazione"].includes(t.type) && watched.has(t.id)).length;
  const epSeen = TITLES.filter(isEpisodic).reduce((s, t) => s + seenEpisodes(t), 0);
  const best = lsGet("um-quiz-best", null) || 0;
  const heroResult = lsGet("um-hero-result", null);
  const defs = [
    { id: "primo", icon: "🎬", name: "Prima visione", desc: "Segna il primo titolo come visto.", done: seen.length >= 1 },
    { id: "dieci", icon: "🍿", name: "Maratoneta", desc: "Guarda 10 titoli MCU.", done: seen.length >= 10 },
    { id: "venticinque", icon: "🚀", name: "Viaggiatore MCU", desc: "Guarda 25 titoli MCU.", done: seen.length >= 25 },
    { id: "meta", icon: "🌌", name: "Metà universo", desc: "Guarda metà dei titoli MCU.", done: seen.length >= Math.ceil(watchableMcu().length / 2) },
    { id: "tutto", icon: "🏆", name: "Universo completato", desc: "Guarda tutti i titoli MCU usciti.", done: seen.length >= watchableMcu().length },
    { id: "film10", icon: "🎞️", name: "Cinefilo", desc: "Guarda 10 film MCU.", done: films >= 10 },
    { id: "serie1", icon: "📺", name: "Prima serie", desc: "Completa una serie.", done: seriesDone >= 1 },
    { id: "serie5", icon: "🛋️", name: "Re del divano", desc: "Completa 5 serie.", done: seriesDone >= 5 },
    { id: "ep50", icon: "⏩", name: "50 episodi", desc: "Segna 50 episodi visti.", done: epSeen >= 50 },
    { id: "quiz10", icon: "🧠", name: "Quiz perfetto", desc: "Fai 10/10 nel quiz di conoscenza.", done: best >= 10 },
    { id: "quiz7", icon: "⭐", name: "Esperto MCU", desc: "Fai almeno 7/10 nel quiz.", done: best >= 7 },
    { id: "eroe", icon: "🦸", name: "Il tuo eroe", desc: "Completa il quiz «Che eroe sei?».", done: !!heroResult },
  ];
  PHASES.forEach(p => {
    const titles = watchableMcu().filter(t => t.phase === p.phase);
    defs.push({ id: "fase" + p.phase, icon: "💎", name: `Fase ${p.phase} completata`,
      desc: `Guarda tutti i titoli della Fase ${p.phase}.`,
      done: titles.length > 0 && titles.every(t => watched.has(t.id)) });
  });
  const sagaDone = saga => {
    const titles = watchableMcu().filter(t => t.saga === saga);
    return titles.length > 0 && titles.every(t => watched.has(t.id));
  };
  defs.push({ id: "saga-infinito", icon: "♾️", name: "Saga dell'Infinito", desc: "Completa le Fasi 1–3.", done: sagaDone("Saga dell'Infinito") });
  defs.push({ id: "saga-multiverso", icon: "🌀", name: "Saga del Multiverso", desc: "Completa le Fasi 4–6 uscite.", done: sagaDone("Saga del Multiverso") });
  return defs;
}
function renderBadges() {
  const box = $("#badgeBox");
  const defs = badgeDefs();
  const unlocked = defs.filter(b => b.done).map(b => b.id);
  const prev = lsGet("um-badges", []);
  const fresh = unlocked.filter(id => !prev.includes(id));
  lsSet("um-badges", unlocked);
  if (!box || !renderedViews.has("traguardi")) return;
  box.innerHTML = `
    <p class="lead-sm">Hai sbloccato <strong>${unlocked.length} di ${defs.length}</strong> traguardi.</p>
    ${fresh.length ? `<p class="badge-fresh">🎉 Nuovi traguardi sbloccati: ${fresh.map(id => esc(defs.find(b => b.id === id)?.name || id)).join(", ")}!</p>` : ""}
    <div class="badge-grid">${defs.map(b => `
      <article class="badge-card ${b.done ? "unlocked" : "locked"}">
        <div class="badge-icon" aria-hidden="true">${b.done ? b.icon : "🔒"}</div>
        <h3>${esc(b.name)}</h3><p class="muted">${esc(b.desc)}</p>
        <span class="chip ${b.done ? "gold" : "dark"}">${b.done ? "Sbloccato ✓" : "Da sbloccare"}</span>
      </article>`).join("")}</div>`;
}

/* ---------- Confronto ordini ---------- */
function renderCompare() {
  const box = $("#compareBox");
  if (!box) return;
  const byRelease = [...watchableMcu()].sort((x, y) => x.release - y.release);
  const byChrono = [...watchableMcu()].sort((x, y) => x.chrono - y.chrono);
  const row = (t, i, otherPos) => {
    const diff = Math.abs(i - otherPos);
    return `<li class="${diff >= 8 ? "moved" : ""} ${watched.has(t.id) ? "done" : ""}">
      <span class="path-num">${watched.has(t.id) ? "✓" : i + 1}</span>
      <button class="title-link" data-open-title="${t.id}">${esc(t.title)}</button>
      <span class="muted small">${t.year}${diff >= 8 ? ` · si sposta di ${diff} posizioni` : ""}</span></li>`;
  };
  box.innerHTML = `<div class="compare-grid">
    <div><h3>Ordine di uscita</h3><ol class="compare-list">${byRelease.map((t, i) => row(t, i, t.chrono - 1)).join("")}</ol></div>
    <div><h3>Ordine cronologico</h3><ol class="compare-list">${byChrono.map((t, i) => row(t, i, t.release - 1)).join("")}</ol></div>
  </div>
  <p class="muted small">Consiglio: per la prima volta usa l'ordine di uscita; il cronologico è bellissimo per un secondo giro.</p>`;
}

/* ---------- Modalità TV ---------- */
let tvMode = (() => { try { return localStorage.getItem("um-tv") === "1"; } catch { return false; } })();
function applyTv() {
  document.body.classList.toggle("tv-mode", tvMode);
  const b = $("#tvToggle");
  if (b) b.setAttribute("aria-pressed", String(tvMode));
}

/* ---------- Quiz Che eroe sei? ---------- */
const HERO_QUIZ = [
  { q: "In un gruppo di amici, tu sei quello che…", a: [
    ["Ha sempre un piano e una battuta pronta", "tony-stark"], ["Tiene unita la squadra e non lascia indietro nessuno", "steve-rogers"],
    ["Parte all'avventura senza pensarci troppo", "thor"], ["Osserva in silenzio e capisce tutto", "natasha-romanoff"]] },
  { q: "Il tuo superpotere ideale?", a: [
    ["Tecnologia geniale costruita da me", "tony-stark"], ["Magia e portali tra i mondi", "stephen-strange"],
    ["Forza e coraggio senza paura", "carol-danvers"], ["Agilità e riflessi fulminei", "peter-parker"]] },
  { q: "Davanti a un problema difficile…", a: [
    ["Studio, invento, risolvo", "shuri"], ["Respiro e cerco l'equilibrio", "stephen-strange"],
    ["Lo affronto di petto, subito", "thor"], ["Trovo una scorciatoia furba", "scott-lang"]] },
  { q: "Il tuo posto preferito?", a: [
    ["Un laboratorio pieno di idee", "tony-stark"], ["La natura e la mia terra", "t-challa"],
    ["Tra le stelle, in viaggio", "peter-quill"], ["Casa, con le persone che amo", "wanda-maximoff"]] },
  { q: "Gli altri dicono che sei…", a: [
    ["Leale e affidabile", "steve-rogers"], ["Divertente e un po' imprevedibile", "peter-quill"],
    ["Calmo e saggio", "t-challa"], ["Intenso e protettivo", "wanda-maximoff"]] },
  { q: "Scegli un oggetto:", a: [
    ["Uno scudo", "steve-rogers"], ["Un mantello che vola", "stephen-strange"],
    ["Una tuta super tecnologica", "tony-stark"], ["Un arco e frecce speciali", "clint-barton"]] },
  { q: "La tua più grande forza?", a: [
    ["Non arrendersi mai", "carol-danvers"], ["Capire le persone", "natasha-romanoff"],
    ["Far ridere anche nei momenti difficili", "scott-lang"], ["Proteggere chi amo a ogni costo", "peter-parker"]] },
  { q: "Il tuo finale perfetto?", a: [
    ["Una grande festa con tutta la squadra", "thor"], ["Un nuovo inizio, in pace", "steve-rogers"],
    ["Un'altra avventura nello spazio", "gamora"], ["Casa, famiglia e serenità", "clint-barton"]] },
];
let heroQuiz = null;
function heroResultHtml(id) {
  const c = charById.get(id);
  if (!c) return "";
  return `<div class="hero-result">
    <div class="hero-result-portrait">${ART.portrait(c)}</div>
    <p class="kicker">Il tuo eroe è</p>
    <h3>${esc(c.name)}${c.alias ? ` · ${esc(c.alias)}` : ""}</h3>
    <p>${esc(powersText(c))}</p>
    <p class="muted">${spoilerNone() ? "" : esc(c.arc)}</p>
    <div class="hero-cta" style="justify-content:center">
      <button class="btn btn-red" id="heroCardBtn">📸 Salva / condividi la carta</button>
      <button class="btn btn-ghost" data-open-char="${c.id}">Apri la scheda eroe</button>
      <button class="btn btn-ghost" id="heroQuizAgain">Rifai il quiz</button>
    </div>
    <p id="heroCardMsg" class="muted small" aria-live="polite"></p>
    <p class="muted small">Su iPhone: se si apre il menu di condivisione, scegli «Salva immagine» per metterla in Foto, oppure inviala a chi vuoi. Se invece parte un download, lo trovi nell'app File, in Download.</p>
  </div>`;
}
function renderHeroQuiz() {
  const box = $("#heroQuizBox");
  if (!box) return;
  const saved = lsGet("um-hero-result", null);
  if (!heroQuiz) {
    box.innerHTML = `<div class="quiz-start">
      <h3>🦸 Che eroe sei?</h3>
      <p>8 domande sulla tua personalità. Alla fine scopri l'eroe che ti somiglia e puoi salvare la tua carta.</p>
      ${saved && charById.get(saved) ? `<p class="muted">Il tuo ultimo risultato: <strong>${esc(charById.get(saved).name)}</strong></p>` : ""}
      <button id="heroQuizStart" class="btn btn-red">${saved ? "Rifai il quiz" : "Inizia"}</button>
      ${saved ? heroResultHtml(saved) : ""}
    </div>`;
    $("#heroQuizStart").addEventListener("click", () => { heroQuiz = { i: 0, scores: {} }; renderHeroQuiz(); });
    bindHeroResult(saved);
    return;
  }
  if (heroQuiz.i >= HERO_QUIZ.length) {
    const winner = Object.entries(heroQuiz.scores).sort((x, y) => y[1] - x[1])[0][0];
    lsSet("um-hero-result", winner);
    heroQuiz = null;
    renderBadges();
    box.innerHTML = heroResultHtml(winner);
    bindHeroResult(winner);
    return;
  }
  const q = HERO_QUIZ[heroQuiz.i];
  box.innerHTML = `
    <div class="quiz-head"><span class="chip gold">Domanda ${heroQuiz.i + 1} di ${HERO_QUIZ.length}</span></div>
    <div class="progress-bar" role="progressbar" aria-label="Avanzamento quiz eroe" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(heroQuiz.i / HERO_QUIZ.length * 100)}"><div style="width:${heroQuiz.i / HERO_QUIZ.length * 100}%"></div></div>
    <h3 class="quiz-q">${esc(q.q)}</h3>
    <div class="quiz-options">${q.a.map(([text, id], i) => `<button class="quiz-opt" data-hero-opt="${i}">${esc(text)}</button>`).join("")}</div>`;
  $$("#heroQuizBox [data-hero-opt]").forEach(b => b.addEventListener("click", () => {
    const id = q.a[+b.dataset.heroOpt][1];
    heroQuiz.scores[id] = (heroQuiz.scores[id] || 0) + 1;
    heroQuiz.i++;
    renderHeroQuiz();
  }));
}
function bindHeroResult(id) {
  if (!id) return;
  $("#heroQuizAgain")?.addEventListener("click", () => { heroQuiz = { i: 0, scores: {} }; renderHeroQuiz(); });
  $("#heroCardBtn")?.addEventListener("click", () => shareHeroCard(id));
}
async function shareHeroCard(id) {
  const c = charById.get(id);
  const msg = $("#heroCardMsg");
  try {
    const canvas = document.createElement("canvas");
    canvas.width = 1080; canvas.height = 1350;
    const ctx = canvas.getContext("2d");
    const grad = ctx.createLinearGradient(0, 0, 1080, 1350);
    grad.addColorStop(0, "#070a18"); grad.addColorStop(.55, "#2a0e2e"); grad.addColorStop(1, "#5c0f1c");
    ctx.fillStyle = grad; ctx.fillRect(0, 0, 1080, 1350);
    ctx.strokeStyle = "#f2b705"; ctx.lineWidth = 10; ctx.strokeRect(36, 36, 1008, 1278);
    try {
      const url = await ART.rasterUrl(`assets/portraits/${id}.webp.b64`);
      if (url) {
        const img = new Image();
        await new Promise((res, rej) => { img.onload = res; img.onerror = rej; img.src = url; });
        ctx.save();
        ctx.beginPath(); ctx.arc(540, 430, 300, 0, Math.PI * 2); ctx.clip();
        ctx.drawImage(img, 240, 130, 600, 600);
        ctx.restore();
        ctx.strokeStyle = "#f2b705"; ctx.lineWidth = 8;
        ctx.beginPath(); ctx.arc(540, 430, 300, 0, Math.PI * 2); ctx.stroke();
      }
    } catch {}
    ctx.textAlign = "center";
    ctx.fillStyle = "#f2b705"; ctx.font = "800 44px system-ui, sans-serif";
    ctx.fillText("CHE EROE SEI?", 540, 830);
    ctx.fillStyle = "#ffffff"; ctx.font = "900 92px system-ui, sans-serif";
    const name = c.alias || c.name;
    ctx.fillText(name.length > 18 ? name.slice(0, 18) : name, 540, 950);
    ctx.font = "600 40px system-ui, sans-serif"; ctx.fillStyle = "#e8e4f5";
    ctx.fillText(c.name, 540, 1020);
    ctx.font = "700 36px system-ui, sans-serif"; ctx.fillStyle = "#f2b705";
    ctx.fillText("UNIVERSO MARVEL · FILM & SERIE", 540, 1220);
    ctx.font = "500 30px system-ui, sans-serif"; ctx.fillStyle = "#b8b4c8";
    ctx.fillText("Illustrazione originale · progetto fan non ufficiale", 540, 1270);
    const blob = await new Promise(res => canvas.toBlob(res, "image/png"));
    if (!blob) throw new Error("canvas");
    const file = new File([blob], "il-mio-eroe.png", { type: "image/png" });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      await navigator.share({ files: [file], title: "Che eroe sei?", text: `Il mio eroe è ${name}!` });
      if (msg) msg.textContent = "Carta condivisa. Per salvarla in Foto, nel menu scegli «Salva immagine».";
    } else {
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url; a.download = "il-mio-eroe.png";
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
      if (msg) msg.textContent = "Carta scaricata: su iPhone la trovi nell'app File, in Download.";
    }
  } catch (e) {
    if (e && e.name === "AbortError") { if (msg) msg.textContent = "Condivisione annullata: la carta è ancora qui, riprova quando vuoi."; return; }
    if (msg) msg.textContent = "Non riesco a creare la carta su questo dispositivo. Puoi fare uno screenshot del risultato.";
  }
}

function initPhase2() {
  renderBadges(); /* solo calcolo/sblocchi: il DOM si disegna aprendo Traguardi */
  applyTv();
  $("#tvToggle")?.addEventListener("click", () => {
    tvMode = !tvMode;
    try { localStorage.setItem("um-tv", tvMode ? "1" : "0"); } catch {}
    applyTv();
  });
}

/* ================= Fase 3 v6.0: ambiziose ================= */
const UPCOMING = [
  { title: "Avengers: Doomsday", id: "avengers-doomsday", date: "2026-12-16", label: "16 dicembre 2026", where: "Al cinema in Italia", note: "Grande film evento della Saga del Multiverso (negli USA dal 18 dicembre).", confirmed: true },
  { title: "Il vostro amichevole Spider-Man di quartiere — Stagione 2", date: "2027-01-13", label: "13 gennaio 2027", where: "Disney+", note: "Serie animata; la data è riportata da più fonti ma Disney+ non l'ha ancora elencata ufficialmente.", confirmed: false },
  { title: "Daredevil: Rinascita — Stagione 3", date: "2027-03-01", label: "Marzo 2027", where: "Disney+", note: "Finestra di uscita riportata dalle fonti; giorno esatto da confermare.", confirmed: false },
  { title: "Spider-Man: Beyond the Spider-Verse (Sony, altro universo)", date: "2027-06-18", label: "Giugno 2027", where: "Al cinema", note: "Film animato Sony fuori dall'MCU; le fonti riportano date diverse a giugno: da confermare.", confirmed: false },
  { title: "Avengers: Secret Wars", date: "2027-12-17", label: "17 dicembre 2027", where: "Al cinema", note: "Finale della Saga del Multiverso, un anno dopo Doomsday.", confirmed: true },
  { title: "X-Men (MCU)", date: "2028-05-05", label: "5 maggio 2028", where: "Al cinema", note: "Primo film MCU sugli X-Men, dopo Secret Wars.", confirmed: true },
  { title: "Ghost Rider (MCU)", date: "2028-07-28", label: "28 luglio 2028", where: "Al cinema", note: "Annunciato da Marvel Studios per l'estate 2028.", confirmed: true },
  { title: "Black Panther 3", date: "2028-12-15", label: "15 dicembre 2028", where: "Al cinema", note: "Terzo film su Black Panther, chiusura del 2028 Marvel.", confirmed: true },
];
/* v7.12 Pacchetto G tappa 3: promemoria uscite rifinito.
   File calendario .ics con scelta dell'avviso (giorno prima alle
   9:00, mattina stessa alle 9:00, o entrambi) e link alla scheda.
   Niente notifiche push: senza server non si possono promettere,
   dichiarato in Aiuto e nella sezione Uscite. */
/* Logica pura .ics, provata dai test */
const RELEASE_ALARMS = {
  "giorno-prima": "Giorno prima (9:00)",
  mattina: "Mattina stessa (9:00)",
  entrambi: "Entrambi gli avvisi",
};
const sanitizeReleaseAlarm = v => RELEASE_ALARMS[v] ? v : "giorno-prima";
const icsEscape = s => String(s ?? "").replace(/\\/g, "\\\\").replace(/;/g, "\\;")
  .replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
function buildIcs(events, alarm, stamp, baseUrl) {
  const mode = sanitizeReleaseAlarm(alarm);
  const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Universo Marvel//Uscite//IT",
    "CALSCALE:GREGORIAN", "METHOD:PUBLISH"];
  for (const u of events) {
    const dt = u.date.replace(/-/g, "");
    const link = baseUrl + (u.id ? `#/timeline/titolo/${u.id}` : "#/uscite");
    lines.push("BEGIN:VEVENT",
      `UID:${dt}-${u.title.replace(/[^a-z0-9]+/gi, "-").toLowerCase()}@universo-marvel`,
      `DTSTAMP:${stamp}`,
      `DTSTART:${dt}T090000`, `DTEND:${dt}T100000`,
      `SUMMARY:${icsEscape(`🎬 Esce ${u.title}`)}`,
      `DESCRIPTION:${icsEscape(`${u.where}. ${u.note} Data verificata il 13/12/2026: può cambiare.${u.confirmed ? "" : " Data da confermare."} Scheda nella guida: ${link}`)}`,
      `URL:${link}`);
    if (mode === "giorno-prima" || mode === "entrambi")
      lines.push("BEGIN:VALARM", "TRIGGER:-P1D", "ACTION:DISPLAY",
        `DESCRIPTION:${icsEscape(`Domani esce ${u.title} (${u.where})`)}`, "END:VALARM");
    if (mode === "mattina" || mode === "entrambi")
      lines.push("BEGIN:VALARM", "TRIGGER:PT0S", "ACTION:DISPLAY",
        `DESCRIPTION:${icsEscape(`Oggi esce ${u.title} (${u.where})`)}`, "END:VALARM");
    lines.push("END:VEVENT");
  }
  lines.push("END:VCALENDAR");
  return lines.join("\r\n");
}
/* Fine logica pura .ics */
let releaseAlarm = sanitizeReleaseAlarm(lsGet("um-release-alarm", "giorno-prima"));
const upcomingFuture = () => UPCOMING.filter(u => dayDiff(u.date) >= 0);
function downloadIcs(events, filename) {
  const stamp = new Date().toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
  const baseUrl = location.origin + location.pathname;
  const blob = new Blob([buildIcs(events, releaseAlarm, stamp, baseUrl)], { type: "text/calendar" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
  const msg = $("#icsMsg");
  if (msg) msg.textContent = `📅 File calendario creato con avviso: ${RELEASE_ALARMS[releaseAlarm].toLowerCase()}. Su iPhone aprilo e tocca «Aggiungi» in Calendario per salvare ${events.length === 1 ? "il promemoria" : `i ${events.length} promemoria`}. Se non si apre da solo, lo trovi nell'app File, in Download: toccalo lì.`;
}
function renderUpcoming() {
  const box = $("#upcomingList");
  if (!box) return;
  const future = upcomingFuture();
  const alarmSeg = `<div class="ics-tools">
      <p class="quiz-label">Quando vuoi l'avviso in calendario?</p>
      <div class="segmented quiz-seg" role="group" aria-label="Scelta avviso calendario">${Object.entries(RELEASE_ALARMS).map(([v, label]) =>
        `<button class="seg ${v === releaseAlarm ? "active" : ""}" type="button" data-release-alarm="${v}" aria-pressed="${v === releaseAlarm}">${label}</button>`).join("")}</div>
      ${future.length ? `<button class="btn btn-red" type="button" id="icsAll">📅 Aggiungi tutte le prossime uscite (${future.length}) al calendario</button>` : ""}
      <p id="icsMsg" class="muted small" aria-live="polite"></p>
    </div>`;
  box.innerHTML = alarmSeg + (future.length ? future.map(u => {
    const i = UPCOMING.indexOf(u);
    const when = releaseWhen(u.date);
    return `<article class="upcoming-card">
      <div class="upcoming-date"><strong>${esc(u.label)}</strong><span class="muted small">${when}</span></div>
      <div class="upcoming-body">
        <h3>${esc(u.title)} ${u.confirmed ? "" : `<span class="chip gold">data da confermare</span>`}</h3>
        <p><strong>Dove:</strong> ${esc(u.where)}</p>
        <p class="muted">${esc(u.note)}</p>
        <div class="hero-cta upcoming-actions">
          <button class="btn btn-ghost btn-small" data-ics="${i}">📅 Aggiungi al calendario (.ics)</button>
          ${u.id && byId.has(u.id) ? `<button class="btn btn-ghost btn-small" data-open-title="${u.id}">Apri la scheda</button>` : ""}
        </div>
      </div></article>`;
  }).join("") : `<p class="muted">Nessuna prossima uscita in elenco al momento.</p>`)
    + `<p class="muted small">Il promemoria finisce nel <strong>Calendario del tuo iPhone</strong> (app Calendario), con l'avviso che hai scelto qui sopra. Le date possono cambiare: quelle «da confermare» non sono ancora ufficiali per l'Italia.</p>`;
  $$("#upcomingList [data-release-alarm]").forEach(b => b.addEventListener("click", () => {
    releaseAlarm = sanitizeReleaseAlarm(b.dataset.releaseAlarm);
    lsSet("um-release-alarm", releaseAlarm);
    renderUpcoming();
  }));
  $("#icsAll")?.addEventListener("click", () =>
    downloadIcs(future, "prossime-uscite-marvel.ics"));
  $$("#upcomingList [data-ics]").forEach(b => b.addEventListener("click", () => {
    const u = UPCOMING[+b.dataset.ics];
    downloadIcs([u], u.title.replace(/[^a-z0-9]+/gi, "-").toLowerCase() + ".ics");
  }));
}
window.UM_ICS = { RELEASE_ALARMS, sanitizeReleaseAlarm, buildIcs, upcomingFuture };

function checkReleaseReminder() {
  try {
    if (localStorage.getItem("um-notify") !== "1") return;
    if (!("Notification" in window) || Notification.permission !== "granted") return;
    const soon = UPCOMING.find(u => {
      const days = dayDiff(u.date);
      return days >= 0 && days <= 7;
    });
    if (!soon) return;
    const key = "um-notified-" + soon.date;
    if (localStorage.getItem(key)) return;
    localStorage.setItem(key, "1");
    new Notification("Universo Marvel — Film & Serie", {
      body: `${soon.title}: ${soon.label} (${soon.where}).`,
    });
  } catch {}
}
function initNotify() {
  const btn = $("#notifyBtn"), msg = $("#notifyMsg");
  if (!btn) return;
  const state = () => {
    try { return localStorage.getItem("um-notify") === "1"; } catch { return false; }
  };
  const paint = () => { btn.textContent = state() ? "Avvisi locali attivi ✓ (tocca per disattivare)" : "Attiva avvisi locali"; };
  paint();
  btn.addEventListener("click", async () => {
    if (state()) {
      try { localStorage.setItem("um-notify", "0"); } catch {}
      paint();
      if (msg) msg.textContent = "Avvisi locali disattivati.";
      return;
    }
    if (!("Notification" in window)) {
      if (msg) msg.textContent = "Questo browser non supporta le notifiche: usa il promemoria in calendario (.ics), è il modo più affidabile.";
      return;
    }
    try {
      const perm = await Notification.requestPermission();
      if (perm === "granted") {
        try { localStorage.setItem("um-notify", "1"); } catch {}
        paint();
        if (msg) msg.textContent = "Avvisi locali attivi: ti avviso quando apri l'app nella settimana di un'uscita. Non sono notifiche push da server.";
        checkReleaseReminder();
      } else if (msg) {
        msg.textContent = "Permesso non concesso: nessun problema, usa il promemoria in calendario (.ics).";
      }
    } catch {
      if (msg) msg.textContent = "Non riesco ad attivare le notifiche qui: usa il promemoria in calendario (.ics).";
    }
  });
  checkReleaseReminder();
}

/* ---------- Percorso personalizzato ---------- */
let customPrefs = lsGet("um-custom-path", { hours: 10, order: "uscita", includeSeries: true, favorites: [], planIds: null });
function renderCustomChars() {
  const box = $("#customChars");
  if (!box) return;
  const favs = new Set(customPrefs.favorites || []);
  box.innerHTML = [...CHARACTERS].sort((x, y) => x.name.localeCompare(y.name, "it")).map(c =>
    `<label class="fav-chip ${favs.has(c.id) ? "on" : ""}"><input type="checkbox" data-fav="${c.id}" ${favs.has(c.id) ? "checked" : ""}> ${esc(c.alias || c.name)}</label>`).join("");
  $$("#customChars [data-fav]").forEach(input => input.addEventListener("change", () => {
    const set = new Set(customPrefs.favorites || []);
    input.checked ? set.add(input.dataset.fav) : set.delete(input.dataset.fav);
    customPrefs.favorites = [...set];
    input.closest(".fav-chip")?.classList.toggle("on", input.checked);
    lsSet("um-custom-path", customPrefs);
  }));
}
function generateCustomPath() {
  const budget = Math.max(0, Math.round((+customPrefs.hours || 0) * 60));
  const favs = new Set(customPrefs.favorites || []);
  const candidates = watchableMcu()
    .filter(t => !watched.has(t.id))
    .filter(t => customPrefs.includeSeries || t.type === "Film")
    .map(t => ({
      t,
      score: (t.characters || []).filter(id => favs.has(id)).length * 3 + (ESSENTIAL.includes(t.id) ? 1 : 0),
      dur: durationMin(t) || 0,
    }))
    .filter(x => x.dur > 0)
    .sort((x, y) => y.score - x.score || x.t.release - y.t.release);
  const chosen = new Map();
  let used = 0;
  const tryAdd = t => {
    if (chosen.has(t.id) || watched.has(t.id)) return true;
    const d = durationMin(t) || 0;
    if (!d || used + d > budget) return false;
    chosen.set(t.id, t); used += d; return true;
  };
  for (const { t } of candidates) {
    if (used >= budget) break;
    const before = (t.before || []).map(id => byId.get(id)).filter(b => b && b.universe === "MCU" && !b.upcoming);
    const snapshot = new Map(chosen), usedBefore = used;
    let ok = true;
    for (const b of before) if (!tryAdd(b)) { ok = false; break; }
    if (ok && !tryAdd(t)) ok = false;
    if (!ok) { chosen.clear(); snapshot.forEach((v, k) => chosen.set(k, v)); used = usedBefore; }
  }
  const plan = [...chosen.values()].sort((x, y) =>
    customPrefs.order === "cronologico" ? x.chrono - y.chrono : x.release - y.release);
  customPrefs.planIds = plan.map(t => t.id);
  lsSet("um-custom-path", customPrefs);
  renderCustomResult();
}
function renderCustomResult() {
  const box = $("#customResult");
  if (!box) return;
  const ids = customPrefs.planIds;
  if (!ids) { box.innerHTML = `<p class="muted">Nessun percorso personalizzato ancora: imposta tempo e preferiti, poi tocca «Crea il mio percorso».</p>`; return; }
  const plan = ids.map(id => byId.get(id)).filter(Boolean);
  if (!plan.length) {
    box.innerHTML = `<p class="muted">Con questo tempo non rientra nessun titolo non visto (o hai già visto tutto). Aumenta le ore o includi le serie.</p>`;
    return;
  }
  const used = plan.reduce((s, t) => s + (durationMin(t) || 0), 0);
  const favNames = (customPrefs.favorites || []).map(id => charById.get(id)).filter(Boolean).map(c => c.alias || c.name);
  box.innerHTML = `
    <div class="planner-summary"><strong>Il tuo percorso: ${plan.length} titoli · ${fmtDuration(used)}</strong>
    <span class="muted">su ${customPrefs.hours} ore · ${customPrefs.order === "cronologico" ? "ordine cronologico" : "ordine di uscita"}${favNames.length ? " · preferiti: " + esc(favNames.join(", ")) : ""} · spoiler: ${esc(spoilerLevel)}</span></div>
    <ol class="path-list">${plan.map((t, i) => `
      <li class="${watched.has(t.id) ? "done" : ""}">
        <span class="path-num">${watched.has(t.id) ? "✓" : i + 1}</span>
        <span class="path-cover">${ART.cover(t, leadChars(t)[0])}</span>
        <div class="path-main">
          <button class="title-link" data-open-title="${t.id}">${esc(t.title)}</button>
          <div class="meta">${metaChips(t)}</div>
          <p class="muted" style="margin:0">${esc(whyText(t))}</p>
          <p class="muted small" style="margin:0">📺 ${esc(watchWhere(t))}</p>
        </div>
        ${watchedBtn(t)}
      </li>`).join("")}</ol>`;
}
function initCustomPath() {
  const hours = $("#customHours");
  if (!hours) return;
  hours.value = customPrefs.hours;
  $("#customOrder").value = customPrefs.order;
  $("#customSeries").checked = !!customPrefs.includeSeries;
  $("#customGo").addEventListener("click", () => {
    customPrefs.hours = Math.min(100, Math.max(0, +hours.value || 0));
    customPrefs.order = $("#customOrder").value;
    customPrefs.includeSeries = $("#customSeries").checked;
    lsSet("um-custom-path", customPrefs);
    generateCustomPath();
  });
}
function initPhase3() {
  initNotify();
  initCustomPath();
}
