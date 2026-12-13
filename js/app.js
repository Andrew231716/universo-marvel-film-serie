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

const store = {
  get watched() { try { return new Set(JSON.parse(localStorage.getItem("um-watched") || "[]")); } catch { return new Set(); } },
  set watched(s) { try { localStorage.setItem("um-watched", JSON.stringify([...s])); } catch {} },
  get spoiler() { try { return localStorage.getItem("um-spoiler") === "1"; } catch { return false; } },
  set spoiler(v) { try { localStorage.setItem("um-spoiler", v ? "1" : "0"); } catch {} },
};
let watched = store.watched;
let spoilerOn = store.spoiler;
const savedOrder = (() => { try { return localStorage.getItem("um-order"); } catch { return null; } })();
let order = savedOrder === "chrono" ? "chrono" : "release";
const savedPath = (() => { try { return localStorage.getItem("um-path"); } catch { return null; } })();
let currentPath = ["uscita", "cronologico", "essenziale", "personaggio"].includes(savedPath) ? savedPath : "uscita";
let selectedGraphTitle = null;

const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const norm = s => String(s ?? "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

/* Emblemi SVG originali e generici (nessuna immagine ufficiale) */
const SYMBOLS = {
  reattore: '<circle cx="50" cy="50" r="30" fill="none" stroke="#dff4ff" stroke-width="7"/><path d="M50 32l16 28H34z" fill="#dff4ff"/>',
  scudo: '<circle cx="50" cy="50" r="38" fill="none" stroke="#fff" stroke-width="7"/><circle cx="50" cy="50" r="23" fill="none" stroke="#fff" stroke-width="6"/><path d="M50 36l4.5 9.5L65 47l-7.5 7 2 10.5L50 59l-9.5 5.5 2-10.5L35 47l10.5-1.5z" fill="#fff"/>',
  martello: '<rect x="20" y="16" width="60" height="28" rx="5" fill="#e8eef7"/><rect x="44" y="44" width="12" height="42" rx="5" fill="#caa06a"/>',
  ragnatela: '<g stroke="#fff" stroke-width="3.5" fill="none"><circle cx="50" cy="50" r="12"/><circle cx="50" cy="50" r="24"/><circle cx="50" cy="50" r="36"/><path d="M50 8v84M8 50h84M20 20l60 60M80 20L20 80"/></g>',
  stella: '<path d="M50 8l10 24 26 3-19 17 6 26-23-14-23 14 6-26L14 35l26-3z" fill="#fff"/>',
  corona: '<path d="M14 72l6-38 18 16 12-26 12 26 18-16 6 38z" fill="#fff"/><rect x="14" y="76" width="72" height="8" rx="3" fill="#fff"/>',
  anelli: '<g fill="none" stroke="#fff" stroke-width="6"><circle cx="35" cy="35" r="15"/><circle cx="65" cy="35" r="15"/><circle cx="35" cy="65" r="15"/><circle cx="65" cy="65" r="15"/></g><circle cx="50" cy="50" r="9" fill="#fff"/>',
  occhio: '<path d="M8 50Q50 12 92 50Q50 88 8 50z" fill="none" stroke="#fff" stroke-width="6"/><circle cx="50" cy="50" r="15" fill="#fff"/>',
  fulmine: '<path d="M56 6L24 56h20l-8 38 34-52H49z" fill="#fff"/>',
  artigli: '<g stroke="#fff" stroke-width="7" stroke-linecap="round"><path d="M28 14l8 62M50 10v68M72 14l-8 62"/></g>',
  luna: '<path d="M68 12a40 40 0 1 0 20 62A32 32 0 0 1 68 12z" fill="#fff"/>',
  sole: '<circle cx="50" cy="50" r="20" fill="#fff"/><g stroke="#fff" stroke-width="6" stroke-linecap="round"><path d="M50 8v12M50 80v12M8 50h12M80 50h12M20 20l9 9M71 71l9 9M80 20l-9 9M29 71l-9 9"/></g>',
  freccia: '<path d="M14 86L78 22M52 18h30v30" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>',
  ali: '<path d="M50 34C34 14 14 12 6 16c8 4 10 10 8 16 8-2 14 2 16 8 6-6 13-7 20-6zm0 0c16-20 36-22 44-18-8 4-10 10-8 16-8-2-14 2-16 8-6-6-13-7-20-6z" fill="#fff"/><circle cx="50" cy="58" r="13" fill="#fff"/>',
  ramo: '<path d="M50 92V44M50 58C50 40 36 36 24 38c2 14 12 20 26 20zm0-16c0-18 14-22 26-20-2 14-12 20-26 20z" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/>',
  maschera: '<path d="M18 22h64v26c0 22-14 36-32 42C32 84 18 70 18 48z" fill="none" stroke="#fff" stroke-width="6"/><circle cx="36" cy="46" r="5" fill="#fff"/><circle cx="64" cy="46" r="5" fill="#fff"/>',
  pugno: '<rect x="24" y="34" width="52" height="44" rx="14" fill="#fff"/><rect x="24" y="22" width="13" height="24" rx="6" fill="#fff"/><rect x="41" y="18" width="13" height="28" rx="6" fill="#fff"/><rect x="58" y="22" width="13" height="24" rx="6" fill="#fff"/>',
  gemma: '<path d="M50 8l26 30-26 54L24 38z" fill="#fff"/><path d="M24 38h52M50 8L38 38l12 54 12-54z" fill="none" stroke="rgba(0,0,0,.25)" stroke-width="3"/>',
  portale: '<circle cx="50" cy="50" r="36" fill="none" stroke="#fff" stroke-width="6" stroke-dasharray="10 7"/><circle cx="50" cy="50" r="20" fill="none" stroke="#fff" stroke-width="5"/>',
  numero4: '<text x="50" y="74" font-size="72" font-weight="900" text-anchor="middle" fill="#fff" font-family="Arial Black,Arial">4</text>',
  fiamma: '<path d="M50 6c6 22 26 30 26 52a26 26 0 0 1-52 0c0-14 8-22 14-32 2 8 6 12 10 14-2-12 0-24 2-34z" fill="#fff"/>',
  roccia: '<path d="M18 78l8-44 26-18 30 20 4 42z" fill="#fff"/>',
  elastico: '<path d="M14 66q18-34 36 0t36 0" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round"/><circle cx="14" cy="66" r="8" fill="#fff"/><circle cx="86" cy="66" r="8" fill="#fff"/>',
  invisibile: '<circle cx="50" cy="50" r="34" fill="none" stroke="#fff" stroke-width="6" stroke-dasharray="8 8"/><circle cx="50" cy="50" r="8" fill="#fff"/>',
  cuore: '<path d="M50 86S14 62 14 36a18 18 0 0 1 36-6 18 18 0 0 1 36 6c0 26-36 50-36 50z" fill="#fff"/>',
  teschio: '<path d="M50 12a30 30 0 0 1 30 30c0 12-6 18-12 22v12H32V64c-6-4-12-10-12-22a30 30 0 0 1 30-30z" fill="#fff"/><circle cx="38" cy="46" r="7" fill="rgba(0,0,0,.55)"/><circle cx="62" cy="46" r="7" fill="rgba(0,0,0,.55)"/>',
  bilancia: '<path d="M50 14v58M26 82h48M50 22H22m56 0H50M22 22l-10 24h20zM78 22L68 46h20z" fill="none" stroke="#fff" stroke-width="6" stroke-linejoin="round"/>',
  onda: '<path d="M8 62q14-26 28 0t28 0 28 0" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round"/><path d="M8 36q14-26 28 0t28 0 28 0" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".65"/>',
  ingranaggio: '<circle cx="50" cy="50" r="17" fill="none" stroke="#fff" stroke-width="7"/><g stroke="#fff" stroke-width="9" stroke-linecap="round"><path d="M50 10v14M50 76v14M10 50h14M76 50h14M22 22l10 10M68 68l10 10M78 22L68 32M32 68L22 78"/></g>',
  mirino: '<circle cx="50" cy="50" r="30" fill="none" stroke="#fff" stroke-width="6"/><path d="M50 6v22M50 72v22M6 50h22M72 50h22" stroke="#fff" stroke-width="6" stroke-linecap="round"/><circle cx="50" cy="50" r="6" fill="#fff"/>',
};
/* Alias: nomi-emblema dei dati ricondotti a forme generiche originali */
Object.assign(SYMBOLS, {
  raggi: SYMBOLS.fulmine, vedova: SYMBOLS.occhio, corna: SYMBOLS.corona, caos: SYMBOLS.portale,
  braccio: SYMBOLS.pugno, pantera: SYMBOLS.artigli, laboratorio: SYMBOLS.ingranaggio,
  formica: SYMBOLS.mirino, vespa: SYMBOLS.ali, particelle: SYMBOLS.gemma, musica: SYMBOLS.onda,
  lama: SYMBOLS.freccia, coltelli: SYMBOLS.artigli, razzo: SYMBOLS.freccia, albero: SYMBOLS.ramo,
  antenne: SYMBOLS.occhio, metallo: SYMBOLS.ingranaggio, pinna: SYMBOLS.onda, guanto: SYMBOLS.pugno,
  rete: SYMBOLS.ragnatela, artiglio: SYMBOLS.artigli, piume: SYMBOLS.ali, illusione: SYMBOLS.portale,
  corda: SYMBOLS.elastico, terra: SYMBOLS.roccia, arco: SYMBOLS.freccia, giubbotto: SYMBOLS.scudo,
  bracciale: SYMBOLS.anelli, tribunale: SYMBOLS.bilancia, armatura: SYMBOLS.scudo,
  formula: SYMBOLS.ingranaggio, campo: SYMBOLS.invisibile, pianeta: SYMBOLS.portale,
  "città": SYMBOLS.roccia, violetto: SYMBOLS.gemma, tempo: SYMBOLS.portale, luce: SYMBOLS.sole,
  porta: SYMBOLS.portale, badge: SYMBOLS.stella, libro: SYMBOLS.occhio, spada: SYMBOLS.freccia,
  eco: SYMBOLS.onda, medaglia: SYMBOLS.stella, specchio: SYMBOLS.portale, cartella: SYMBOLS.ingranaggio,
  crescita: SYMBOLS.ramo, oro: SYMBOLS.sole, vuoto: SYMBOLS.luna, cinema: SYMBOLS.occhio,
  lancia: SYMBOLS.freccia,
});
const symbolSvg = name => `<svg viewBox="0 0 100 100" aria-hidden="true">${SYMBOLS[name] || SYMBOLS.stella}</svg>`;
const initials = name => name.split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0]).join("").toUpperCase();

/* ---------- Navigazione ---------- */
function show(view) {
  document.body.dataset.view = view;
  $$(".view").forEach(v => v.hidden = v.id !== "view-" + view);
  $$("[data-nav]").forEach(b => b.classList.toggle("active", b.dataset.nav === view));
  window.scrollTo({ top: 0, behavior: "smooth" });
  $("#main").focus({ preventScroll: true });
}
document.addEventListener("click", e => {
  const nav = e.target.closest("[data-nav]");
  if (nav) { show(nav.dataset.nav); return; }
  const p = e.target.closest("[data-path]");
  if (p) { currentPath = p.dataset.path; syncPathTabs(); renderPath(); show("percorsi"); }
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
  $("#heroStats").innerHTML = [
    [mcu.length, "titoli MCU"], [films, "film"], [series, "serie e speciali"],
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
    show("fasi");
    document.getElementById("fase-" + b.dataset.gotoPhase)?.scrollIntoView({ behavior: "smooth", block: "start" });
  }));
}

/* ---------- Schede titolo ---------- */
function metaChips(t) {
  const bits = [`<span class="chip dark">${esc(t.type)}</span>`, `<span class="chip dark">${t.year}</span>`];
  if (t.phase) bits.push(`<span class="chip ${t.phase <= 3 ? "red" : "blue"}">Fase ${t.phase}</span>`);
  else bits.push(`<span class="chip gold">Altri universi</span>`);
  if (t.duration && t.duration !== "—") bits.push(`<span class="chip dark">${esc(t.duration)}</span>`);
  if (t.upcoming) bits.push(`<span class="upcoming-tag">In arrivo</span>`);
  return bits.join("");
}
function watchedBtn(t) {
  if (t.upcoming) return "";
  const on = watched.has(t.id);
  return `<button class="watched-btn ${on ? "on" : ""}" data-watched="${t.id}" aria-pressed="${on}">${on ? "✓ Visto" : "Segna come visto"}</button>`;
}
function titleCard(t, posLabel) {
  const [lead, second] = leadChars(t);
  return `<article class="title-card" data-open-title="${t.id}" tabindex="0" role="button" aria-label="Dettaglio: ${esc(t.title)}">
    <div class="tcover">${ART.cover(t, lead, second)}<span class="tcover-year">${t.year}</span></div>
    <div class="tbody">
    ${posLabel ? `<div class="muted small">${esc(posLabel)}</div>` : ""}
    <h3>${esc(t.title)}</h3>
    ${t.original && norm(t.original) !== norm(t.title) ? `<div class="orig">${esc(t.original)}</div>` : ""}
    <div class="meta">${metaChips(t)}</div>
    <p>${esc(t.synopsis)}</p>
    <p class="why"><strong>Perché conta:</strong> ${esc(t.why)}</p>
    ${t.approx ? `<p class="approx">◐ Collocazione cronologica approssimativa${t.chronoLabel ? " · " + esc(t.chronoLabel) : ""}</p>` : (t.chronoLabel ? `<p class="muted small">Nella storia: ${esc(t.chronoLabel)}</p>` : "")}
    <div class="card-foot">${watchedBtn(t)}<span class="muted small">Tocca per dettagli e collegamenti →</span></div>
    </div>
  </article>`;
}
document.addEventListener("click", e => {
  const w = e.target.closest("[data-watched]");
  if (w) {
    e.stopPropagation();
    const id = w.dataset.watched;
    watched.has(id) ? watched.delete(id) : watched.add(id);
    store.watched = watched;
    refreshWatchedUI();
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
  if (e.key === "Escape") { closeModal(); $("#searchOverlay").hidden = true; }
});
function refreshWatchedUI() { renderTimeline(); renderPath(); renderPhases(); renderAltri(); updateProgress(); renderContinue(); renderPlannerSaved(); }

/* ---------- Timeline ---------- */
function renderTimeline() {
  const phase = $("#filterPhase").value, type = $("#filterType").value;
  const q = norm($("#filterSearch").value), onlyNew = $("#filterUnwatched").checked;
  let list = [...mcu].sort((a, b) => a[order] - b[order]);
  list = list.filter(t =>
    (!phase || t.phase === +phase) && (!type || t.type === type) &&
    (!onlyNew || !watched.has(t.id)) &&
    (!q || norm(t.title + " " + (t.original || "")).includes(q)));
  $("#timelineCount").textContent = `${list.length} titoli · ${order === "release" ? "ordine di uscita" : "ordine cronologico nella storia"}`;
  $("#timelineList").innerHTML = list.map((t, i) => `
    <div class="t-item">
      <div class="t-badge" style="background:${esc(t.color || "#e62429")}">${i + 1}<small>${t.year}</small></div>
      ${titleCard(t, order === "release" ? `Uscita n. ${t.release}` : `Nella storia: ${t.chronoLabel || ""}`)}
    </div>`).join("") || `<p class="muted">Nessun titolo con questi filtri. Prova a togliere qualche filtro.</p>`;
}
function setOrder(o) {
  order = o;
  try { localStorage.setItem("um-order", o); } catch {}
  $("#orderRelease").classList.toggle("active", o === "release");
  $("#orderChrono").classList.toggle("active", o === "chrono");
  $("#orderRelease").setAttribute("aria-selected", o === "release");
  $("#orderChrono").setAttribute("aria-selected", o === "chrono");
  renderTimeline();
}

/* ---------- Personaggi ---------- */
let roleFilter = "";
function charCard(c) {
  return `<button class="char-card" data-open-char="${c.id}" aria-label="Scheda di ${esc(c.name)}">
    <span class="char-portrait">${ART.portrait(c)}</span>
    <span class="char-body">
    <h3>${esc(c.name)}</h3>
    ${c.alias ? `<div class="alias">${esc(c.alias)}</div>` : ""}
    <div class="meta"><span class="chip ${c.role === "Villain" ? "red" : c.role === "Eroe" ? "blue" : "dark"}">${esc(c.role)}</span><span class="chip dark">${esc(c.group)}</span></div>
    <p>${esc(c.powers)}</p>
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
  $("#charGrid").innerHTML = list.map(charCard).join("") || `<p class="muted">Nessun personaggio trovato.</p>`;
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
  return `<div class="conn">
    <span class="chip gold">${esc(l.type)}</span>
    <p><strong>${dir === "out" ? "→ Prepara" : "← Arriva da"}:</strong>
    <button class="linklike" data-open-title="${other.id}">${esc(other.title)}</button> — ${esc(l.label)}</p>
    <p class="muted">${esc(l.explain)}</p></div>`;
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
  renderGraph();
  const t = byId.get(id); if (!t) return;
  const { out, inn } = connectionsOf(id);
  const [glead, gsecond] = leadChars(t);
  $("#graphDetail").innerHTML = `<div class="detail-cover">${ART.cover(t, glead, gsecond)}</div><h3>${esc(t.title)}</h3>
    <div class="meta">${metaChips(t)}</div>
    <p>${esc(t.why)}</p>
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
  $("#linkList").innerHTML = list.map(l => {
    const a = byId.get(l.from), b = byId.get(l.to); if (!a || !b) return "";
    const [la] = leadChars(a), [lb] = leadChars(b);
    return `<article class="link-card">
      <div class="link-covers"><span>${ART.cover(a, la)}</span><span class="link-arrow" aria-hidden="true">→</span><span>${ART.cover(b, lb)}</span></div>
      <span class="chip gold">${esc(l.type)}</span>
      <p class="route"><button class="linklike" data-open-title="${a.id}">${esc(a.title)}</button><span class="arrow">→</span><button class="linklike" data-open-title="${b.id}">${esc(b.title)}</button></p>
      <p><strong>${esc(l.label)}</strong></p><p>${esc(l.explain)}</p></article>`;
  }).join("") || `<p class="muted">Nessun collegamento con questi filtri.</p>`;
}

/* ---------- Fasi ---------- */
function renderPhases() {
  $("#phaseList").innerHTML = PHASES.map(p => {
    const titles = mcu.filter(t => t.phase === p.phase).sort((a, b) => a.release - b.release);
    const seen = titles.filter(t => watched.has(t.id)).length;
    const strip = titles.slice(0, 8).map(t => leadChars(t)[0]).filter(Boolean)
      .filter((c, i, arr) => arr.findIndex(x => x.id === c.id) === i).slice(0, 6)
      .map(c => `<button class="saga-hero" data-open-char="${c.id}" aria-label="Scheda di ${esc(c.name)}">${ART.portrait(c)}</button>`).join("");
    return `<article class="phase-block phase-${p.phase}" id="fase-${p.phase}">
      <div class="phase-strip">${strip}</div>
      <span class="chip ${p.phase <= 3 ? "red" : "blue"}">${esc(p.saga)}</span>
      <h3>Fase ${p.phase} — ${esc(p.name.replace(/^Fase \d+\s*[—-]?\s*/, ""))} <span class="muted" style="font-size:.9rem">${esc(p.years)}</span></h3>
      <p><strong>Obiettivo:</strong> ${esc(p.goal)}</p><p class="muted">${esc(p.summary)}</p>
      <p class="muted small">${titles.length} titoli · ${seen} visti</p>
      <div class="phase-titles">${titles.map(t =>
        `<button data-open-title="${t.id}" class="${watched.has(t.id) ? "done" : ""}">${watched.has(t.id) ? "✓ " : ""}${esc(t.title)} (${t.year})</button>`).join("")}</div>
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
};
function pathTitles() {
  if (currentPath === "uscita") return [...mcu].sort((a, b) => a.release - b.release);
  if (currentPath === "cronologico") return [...mcu].sort((a, b) => a.chrono - b.chrono);
  if (currentPath === "essenziale") return ESSENTIAL.map(id => byId.get(id)).filter(Boolean);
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
  $("#pathIntro").textContent = PATH_INFO[currentPath];
  const list = pathTitles();
  $("#pathList").innerHTML = list.map((t, i) => `
    <li class="${watched.has(t.id) ? "done" : ""}">
      <span class="path-num">${watched.has(t.id) ? "✓" : i + 1}</span>
      <span class="path-cover">${ART.cover(t, leadChars(t)[0])}</span>
      <div class="path-main">
        <button class="title-link" data-open-title="${t.id}">${esc(t.title)}</button>
        <div class="meta">${metaChips(t)}</div>
        <p class="muted" style="margin:0">${esc(t.why)}</p>
      </div>
      ${watchedBtn(t)}
    </li>`).join("") || `<p class="muted">Nessun titolo in questo percorso.</p>`;
}
function updateProgress() {
  const total = mcu.filter(t => !t.upcoming).length;
  const seen = mcu.filter(t => watched.has(t.id)).length;
  const pct = total ? Math.round(seen / total * 100) : 0;
  $("#progressText").textContent = `${seen} di ${total} titoli MCU visti (${pct}%)`;
  $("#progressSub").textContent = seen === 0 ? " — segna il primo titolo per iniziare!" :
    pct === 100 ? " — hai visto tutto. Complimenti!" : " — continua così.";
  $("#progressBar").style.width = pct + "%";
  $("#progressBarWrap").setAttribute("aria-valuenow", pct);
}

/* ---------- Altri universi ---------- */
function renderAltri() {
  $("#altriList").innerHTML = [...altri].sort((a, b) => a.release - b.release)
    .map(t => titleCard(t)).join("");
}

/* ---------- Dettagli (modal) ---------- */
function openModal(html) {
  $("#modalContent").innerHTML = html;
  $("#modal").hidden = false;
  $("#modalClose").focus();
}
function closeModal() { $("#modal").hidden = true; }
$("#modalClose").addEventListener("click", closeModal);
$("#modal").addEventListener("click", e => { if (e.target.id === "modal") closeModal(); });

function spoilerBlock(text) {
  if (!text) return "";
  return spoilerOn
    ? `<div class="spoiler-box"><strong>⚠ Spoiler:</strong> ${esc(text)}</div>`
    : `<div class="spoiler-box"><strong>⚠ Nota con spoiler nascosta.</strong> Attiva l'interruttore “Spoiler” in alto se vuoi leggerla.</div>`;
}
function miniTitleButtons(ids) {
  const list = (ids || []).map(id => byId.get(id)).filter(Boolean);
  return list.length
    ? `<div class="mini-list">${list.map(t => `<button data-open-title="${t.id}"><span class="mini-thumb">${ART.cover(t, leadChars(t)[0])}</span><span>${esc(t.title)} <span class="muted">(${t.year})</span></span></button>`).join("")}</div>`
    : `<p class="muted">—</p>`;
}
function miniCharButtons(list, labelFn) {
  return `<div class="mini-list">${list.map(c => `<button data-open-char="${c.id}"><span class="mini-thumb round">${ART.portrait(c)}</span><span>${esc(c.name)}${labelFn(c)}</span></button>`).join("")}</div>`;
}
function openTitle(id) {
  const t = byId.get(id); if (!t) return;
  const { out, inn } = connectionsOf(id);
  const chars = (t.characters || []).map(cid => charById.get(cid)).filter(Boolean);
  const pc = t.postCredit || {};
  const [mlead, msecond] = leadChars(t);
  openModal(`
    <div class="modal-cover">${ART.cover(t, mlead, msecond)}</div>
    <h2 id="modalTitle" class="modal-title">${esc(t.title)}</h2>
    ${t.original && norm(t.original) !== norm(t.title) ? `<div class="orig muted">${esc(t.original)}</div>` : ""}
    <div class="meta">${metaChips(t)}<span class="chip dark">${esc(t.saga)}</span></div>
    <p class="lead-sm">${esc(t.synopsis)}</p>
    <p class="why"><strong>Perché è importante:</strong> ${esc(t.why)}</p>
    ${recapHtml(t)}
    <p class="muted">Nella storia: ${esc(t.chronoLabel || "—")}${t.approx ? " (collocazione approssimativa)" : ""} · Ordine di uscita MCU n. ${t.universe === "MCU" ? t.release : "— (altro universo)"}</p>
    ${spoilerBlock(t.spoiler)}
    <div class="card-foot">${watchedBtn(t)}</div>
    <div class="detail-grid">
      <div class="detail-box"><h4>Guarda prima</h4>${miniTitleButtons(t.before)}</div>
      <div class="detail-box"><h4>Poi continua con</h4>${miniTitleButtons(t.after)}</div>
      <div class="detail-box"><h4>Scena post-credit</h4>
        <p>${pc.has ? `<strong>Sì — importanza ${esc(pc.importance || "Media")}.</strong>` : "<strong>No scena importante.</strong>"}</p>
        <p class="muted">${spoilerOn || !pc.has ? esc(pc.note || "") : "Resta fino alla fine dei titoli di coda: ne vale la pena. (Dettaglio nascosto: spoiler off.)"}</p></div>
      <div class="detail-box"><h4>Personaggi principali</h4>
        ${chars.length ? miniCharButtons(chars, c => c.alias ? ` <span class="muted">· ${esc(c.alias)}</span>` : "") : `<p class="muted">—</p>`}</div>
    </div>
    ${(inn.length || out.length) ? `<h3 class="subhead">Collegamenti</h3>
      ${inn.map(l => connHtml(l, "in")).join("")}${out.map(l => connHtml(l, "out")).join("")}` : ""}
  `);
  $("#modal").scrollTop = 0;
}
function openCharacter(id) {
  const c = charById.get(id); if (!c) return;
  const rels = (c.relations || []).map(r => ({ ...r, person: charById.get(r.id) })).filter(r => r.person);
  openModal(`
    <div class="char-hero">
      <div class="char-hero-portrait">${ART.portrait(c)}</div>
      <div class="char-hero-copy">
        <h2 id="modalTitle">${esc(c.name)}</h2>
        ${c.alias ? `<div class="char-hero-alias">${esc(c.alias)}</div>` : ""}
        <div class="meta"><span class="chip ${c.role === "Villain" ? "red" : "blue"}">${esc(c.role)}</span><span class="chip dark">${esc(c.group)}</span></div>
        <p class="muted small">Illustrazione originale, non ufficiale.</p>
      </div>
    </div>
    <p class="lead-sm"><strong>Poteri e abilità:</strong> ${esc(c.powers)}</p>
    <p><strong>Il suo percorso:</strong> ${esc(c.arc)}</p>
    <p class="muted">Prima apparizione (film/serie): ${esc(c.firstLabel)}</p>
    ${spoilerBlock(c.spoiler)}
    <div class="detail-grid">
      <div class="detail-box"><h4>Titoli chiave</h4>${miniTitleButtons(c.titles)}</div>
      <div class="detail-box"><h4>Relazioni principali</h4>
        ${rels.length ? `<div class="mini-list">${rels.map(r => `<button data-open-char="${r.id}"><span class="mini-thumb round">${ART.portrait(r.person)}</span><span>${esc(r.person.name)} <span class="muted">— ${esc(r.label)}</span></span></button>`).join("")}</div>` : `<p class="muted">—</p>`}</div>
    </div>
    <div class="card-foot"><button class="btn btn-red btn-small" id="charPathBtn">Percorso di visione: ${esc(c.alias || c.name)}</button></div>
  `);
  $("#modal").scrollTop = 0;
  $("#charPathBtn")?.addEventListener("click", () => {
    closeModal();
    currentPath = "personaggio";
    $("#pathCharacter").value = c.id;
    syncPathTabs(); renderPath(); show("percorsi");
  });
}

/* ---------- Ricerca globale ---------- */
function openSearch() { $("#searchOverlay").hidden = false; $("#globalSearch").value = ""; renderSearch(""); $("#globalSearch").focus(); }
function renderSearch(q) {
  const nq = norm(q);
  const titles = TITLES.filter(t => !nq || norm(t.title + " " + (t.original || "")).includes(nq)).slice(0, 8);
  const chars = CHARACTERS.filter(c => !nq || norm(c.name + " " + (c.alias || "")).includes(nq)).slice(0, 8);
  $("#searchResults").innerHTML =
    (titles.length ? `<h4 class="muted">Titoli</h4>` + titles.map(t =>
      `<button class="search-hit" data-search-title="${t.id}"><span class="search-thumb">${ART.cover(t, leadChars(t)[0])}</span><span><strong>${esc(t.title)}</strong><br><span class="muted small">${esc(t.type)} · ${t.year}${t.phase ? " · Fase " + t.phase : " · Altri universi"}</span></span></button>`).join("") : "") +
    (chars.length ? `<h4 class="muted">Personaggi</h4>` + chars.map(c =>
      `<button class="search-hit" data-search-char="${c.id}"><span class="search-thumb round">${ART.portrait(c)}</span><span><strong>${esc(c.name)}</strong>${c.alias ? ` · ${esc(c.alias)}` : ""}<br><span class="muted small">${esc(c.role)} · ${esc(c.group)}</span></span></button>`).join("") : "") +
    (!titles.length && !chars.length ? `<p class="muted">Nessun risultato per “${esc(q)}”.</p>` : "");
  $$("#searchResults [data-search-title]").forEach(b => b.addEventListener("click", () => { $("#searchOverlay").hidden = true; openTitle(b.dataset.searchTitle); }));
  $$("#searchResults [data-search-char]").forEach(b => b.addEventListener("click", () => { $("#searchOverlay").hidden = true; openCharacter(b.dataset.searchChar); }));
}

/* ---------- Init ---------- */
function init() {
  $("#spoilerToggle").checked = spoilerOn;
  $("#spoilerToggle").addEventListener("change", e => { spoilerOn = e.target.checked; store.spoiler = spoilerOn; closeModal(); });
  $("#searchBtn").addEventListener("click", openSearch);
  $("#searchClose").addEventListener("click", () => $("#searchOverlay").hidden = true);
  $("#searchOverlay").addEventListener("click", e => { if (e.target.id === "searchOverlay") e.target.hidden = true; });
  $("#globalSearch").addEventListener("input", e => renderSearch(e.target.value));

  $("#filterPhase").innerHTML = `<option value="">Tutte le fasi</option>` +
    PHASES.map(p => `<option value="${p.phase}">Fase ${p.phase} (${esc(p.years)})</option>`).join("");
  $("#orderRelease").addEventListener("click", () => setOrder("release"));
  $("#orderChrono").addEventListener("click", () => setOrder("chrono"));
  ["filterPhase", "filterType", "filterUnwatched"].forEach(id => $("#" + id).addEventListener("change", renderTimeline));
  $("#filterSearch").addEventListener("input", renderTimeline);

  const groups = [...new Set(CHARACTERS.map(c => c.group))].sort();
  $("#groupFilter").innerHTML = `<option value="">Tutti i gruppi</option>` + groups.map(g => `<option>${esc(g)}</option>`).join("");
  $("#groupFilter").addEventListener("change", renderCharacters);
  $("#charSearch").addEventListener("input", renderCharacters);
  $$("#roleFilter .seg").forEach(b => b.addEventListener("click", () => {
    roleFilter = b.dataset.role;
    $$("#roleFilter .seg").forEach(x => x.classList.toggle("active", x === b));
    renderCharacters();
  }));

  const types = [...new Set(LINKS.map(l => l.type))];
  $("#linkTypeFilter").innerHTML = `<option value="">Tutti i tipi</option>` + types.map(t => `<option>${esc(t)}</option>`).join("");
  $("#linkTypeFilter").addEventListener("change", renderLinkList);
  $("#linkSearch").addEventListener("input", renderLinkList);

  $("#pathCharacter").innerHTML = [...CHARACTERS].sort((a, b) => a.name.localeCompare(b.name, "it"))
    .map(c => `<option value="${c.id}">${esc(c.name)}${c.alias ? " · " + esc(c.alias) : ""}</option>`).join("");
  $$("#pathTabs .seg").forEach(b => b.addEventListener("click", () => {
    currentPath = b.dataset.path; syncPathTabs(); renderPath();
  }));
  $("#pathCharacter").addEventListener("change", renderPath);
  $("#resetProgress").addEventListener("click", () => {
    if (confirm("Azzerare tutti i titoli segnati come visti?")) {
      watched = new Set(); store.watched = watched; refreshWatchedUI();
    }
  });

  setOrder(order);
  renderHome(); renderCharacters();
  renderGraph(); renderLinkList(); renderPhases();
  syncPathTabs(); renderPath(); renderAltri(); updateProgress();
  initFeatures();
  show("home");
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
  if (/stagion/.test(d)) return 6 * 45;
  return null;
}
const isEstimate = t => /episodi|stagion/.test(String(t.duration || ""));
function fmtDuration(min) {
  if (min == null) return "durata da confermare";
  if (min < 60) return `${min} min`;
  const h = Math.floor(min / 60), m = min % 60;
  if (h < 48) return m ? `${h} h ${m} min` : `${h} ore`;
  const days = Math.floor(h / 24);
  return `circa ${days} giorni di visione (${h} ore)`;
}
const watchableMcu = () => mcu.filter(t => !t.upcoming);
function orderedTitles(mode) {
  if (mode === "cronologico") return [...watchableMcu()].sort((a, b) => a.chrono - b.chrono);
  if (mode === "essenziale") return ESSENTIAL.map(id => byId.get(id)).filter(t => t && !t.upcoming);
  if (mode === "personaggio") return pathTitles().filter(t => !t.upcoming);
  return [...watchableMcu()].sort((a, b) => a.release - b.release);
}

/* ---------- 1. Continua da dove eri ---------- */
function renderContinue() {
  const box = $("#continueBox");
  if (!box) return;
  const total = watchableMcu().length;
  const seen = watchableMcu().filter(t => watched.has(t.id)).length;
  const pct = total ? Math.round(seen / total * 100) : 0;
  const list = orderedTitles(currentPath);
  const next = list.find(t => !watched.has(t.id));
  const remaining = watchableMcu().filter(t => !watched.has(t.id))
    .reduce((sum, t) => sum + (durationMin(t) || 0), 0);
  const pathLabel = { uscita: "ordine di uscita", cronologico: "ordine cronologico", essenziale: "percorso essenziale", personaggio: "percorso per personaggio" }[currentPath];
  if (!next) {
    box.innerHTML = `<div class="continue-done"><h2>🎉 Hai completato il percorso!</h2>
      <p>Hai visto ${seen} di ${total} titoli MCU (${pct}%). Puoi rigiocare il quiz, provare un altro percorso o riguardare i tuoi preferiti.</p>
      <div class="hero-cta"><button class="btn btn-red" data-nav="quiz">Gioca al quiz</button>
      <button class="btn btn-ghost" data-nav="percorsi">Cambia percorso</button></div></div>`;
    return;
  }
  const [lead] = leadChars(next);
  box.innerHTML = `
    <div class="continue-cover">${ART.cover(next, lead)}</div>
    <div class="continue-body">
      <p class="kicker">Continua da dove eri · ${esc(pathLabel)}</p>
      <h2>${seen === 0 ? "Inizia da qui" : "Prossimo titolo"}: ${esc(next.title)}</h2>
      <div class="meta">${metaChips(next)}</div>
      <p>${esc(next.why)}</p>
      <div class="progress-bar" role="progressbar" aria-label="Progresso MCU" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}"><div style="width:${pct}%"></div></div>
      <p class="muted small">${seen} di ${total} titoli MCU visti (${pct}%) · tempo stimato per finire tutto: <strong>${fmtDuration(remaining)}</strong> <span class="muted">(serie stimate a ~45 min/episodio)</span></p>
      <div class="hero-cta">
        <button class="btn btn-red" data-open-title="${next.id}">Apri la scheda</button>
        ${watchedBtn(next)}
        <label class="continue-order">Percorso
          <select id="continuePath" aria-label="Scegli il percorso per il prossimo titolo">
            <option value="uscita" ${currentPath === "uscita" ? "selected" : ""}>Prima volta (uscita)</option>
            <option value="cronologico" ${currentPath === "cronologico" ? "selected" : ""}>Cronologico</option>
            <option value="essenziale" ${currentPath === "essenziale" ? "selected" : ""}>Essenziale</option>
            ${currentPath === "personaggio" ? `<option value="personaggio" selected>Per personaggio</option>` : ""}
          </select>
        </label>
      </div>
    </div>`;
  $("#continuePath")?.addEventListener("change", e => {
    currentPath = e.target.value;
    syncPathTabs(); renderPath(); renderContinue();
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
  "avengers-doomsday": ["È il grande film evento in arrivo della Saga del Multiverso.", "Prima di vederlo, recupera i Fantastici Quattro e le serie sul multiverso (Loki in testa).", "La data è annunciata: la scheda si aggiornerà quando uscirà."],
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
    ${spoilerOn ? "" : `<p class="muted small">Recap senza spoiler pesanti. Attiva “Spoiler” in alto per i dettagli dei collegamenti.</p>`}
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
  renderPlannerSaved();
}

/* ---------- 4. Quiz ---------- */
const shuffle = arr => { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pickN = (arr, n, exclude) => shuffle(arr.filter(x => x !== exclude)).slice(0, n);
let quiz = null;
function makeQuiz() {
  const questions = [];
  const films = watchableMcu().filter(t => t.type === "Film");
  const used = new Set();
  const add = q => { const key = q.text; if (!used.has(key)) { used.add(key); questions.push(q); } };
  /* prima apparizione */
  shuffle(CHARACTERS.filter(c => byId.get(c.firstTitle))).slice(0, 3).forEach(c => {
    const right = byId.get(c.firstTitle);
    const wrong = pickN(films, 3, right);
    add({ text: `In quale titolo appare per la prima volta ${c.alias || c.name}?`,
      options: shuffle([right, ...wrong].map(t => t.title)), answer: right.title,
      explain: `${c.name} debutta in «${right.title}» (${right.year}).` });
  });
  /* fase */
  shuffle(films.filter(t => t.phase)).slice(0, 2).forEach(t => {
    const wrong = pickN([1, 2, 3, 4, 5, 6], 3, t.phase).map(p => `Fase ${p}`);
    add({ text: `Di quale fase fa parte «${t.title}» (${t.year})?`,
      options: shuffle([`Fase ${t.phase}`, ...wrong]), answer: `Fase ${t.phase}`,
      explain: `«${t.title}» è nella Fase ${t.phase}, ${t.saga}.` });
  });
  /* ordine di uscita */
  for (let i = 0; i < 2; i++) {
    const [a, b] = shuffle(films).slice(0, 2);
    if (!a || !b || a.release === b.release) continue;
    const first = a.release < b.release ? a : b;
    add({ text: `Quale di questi due titoli è uscito prima?`,
      options: shuffle([a.title, b.title, "Sono usciti lo stesso anno", "Nessuno dei due è MCU"]),
      answer: first.title,
      explain: `«${first.title}» è del ${first.year}, l'altro del ${(first === a ? b : a).year}.` });
  }
  /* ruolo/gruppo */
  shuffle(CHARACTERS).slice(0, 2).forEach(c => {
    const groups = [...new Set(CHARACTERS.map(x => x.group))];
    const wrong = pickN(groups, 3, c.group);
    add({ text: `A quale gruppo appartiene ${c.alias || c.name}?`,
      options: shuffle([c.group, ...wrong]), answer: c.group,
      explain: `${c.name} fa parte di: ${c.group} (${c.role}).` });
  });
  /* collegamento */
  shuffle(LINKS.filter(l => byId.get(l.from) && byId.get(l.to))).slice(0, 2).forEach(l => {
    const from = byId.get(l.from), right = byId.get(l.to);
    const wrong = pickN(films, 3, right);
    add({ text: `«${from.title}» prepara o si collega soprattutto a quale titolo? (tipo: ${l.type})`,
      options: shuffle([right, ...wrong].map(t => t.title)), answer: right.title,
      explain: spoilerOn ? `${l.label}: ${l.explain}` : `È un collegamento di tipo «${l.type}». Attiva Spoiler per il dettaglio.` });
  });
  /* post-credit */
  shuffle(watchableMcu().filter(t => t.postCredit)).slice(0, 1).forEach(t => {
    const has = !!t.postCredit.has;
    add({ text: `«${t.title}» ha una scena post-credit importante da non perdere?`,
      options: shuffle(["Sì, resta fino alla fine", "No, puoi uscire tranquillo", "Solo nei titoli di coda iniziali", "Dipende dalla versione"]),
      answer: has ? "Sì, resta fino alla fine" : "No, puoi uscire tranquillo",
      explain: has ? `Sì: importanza ${String(t.postCredit.importance || "media").toLowerCase()}.` : "Nessuna scena post-credit importante registrata nella guida." });
  });
  return shuffle(questions).slice(0, 10);
}
function renderQuiz() {
  const box = $("#quizBox");
  if (!box) return;
  const best = lsGet("um-quiz-best", null);
  if (!quiz) {
    box.innerHTML = `<div class="quiz-start">
      <div class="quiz-heroes">${["tony-stark", "steve-rogers", "thor", "peter-parker", "wanda-maximoff", "t-challa"]
        .map(id => charById.get(id)).filter(Boolean)
        .map(c => `<span class="saga-hero">${ART.portrait(c)}</span>`).join("")}</div>
      <h3>Pronto?</h3>
      <p>10 domande, 4 risposte ciascuna, spiegazione dopo ogni risposta.</p>
      ${best != null ? `<p class="muted">Il tuo miglior punteggio: <strong>${best}/10</strong></p>` : ""}
      <button id="quizStart" class="btn btn-red">Inizia il quiz</button></div>`;
    $("#quizStart").addEventListener("click", () => {
      quiz = { questions: makeQuiz(), index: 0, score: 0, answered: false };
      renderQuiz();
    });
    return;
  }
  if (quiz.index >= quiz.questions.length) {
    const score = quiz.score;
    const prevBest = lsGet("um-quiz-best", null);
    if (prevBest == null || score > prevBest) lsSet("um-quiz-best", score);
    const judgment = score >= 9 ? "🏆 Livello Avengers: conosci l'MCU come le tue tasche!"
      : score >= 7 ? "⭐ Ottimo: sei pronto per la prossima maratona."
      : score >= 5 ? "👍 Buona base: la timeline ti aiuterà a colmare i buchi."
      : score >= 3 ? "🌱 Si comincia così: parti dal percorso «Prima volta»."
      : "🎬 Perfetto momento per iniziare: la guida ti accompagna dall'inizio.";
    box.innerHTML = `<div class="quiz-start">
      <h3>Punteggio: ${score}/${quiz.questions.length}</h3>
      <p class="lead-sm">${judgment}</p>
      <p class="muted">Miglior punteggio salvato: ${Math.max(score, prevBest ?? 0)}/10</p>
      <div class="hero-cta" style="justify-content:center">
        <button id="quizAgain" class="btn btn-red">Rigioca (domande nuove)</button>
        <button class="btn btn-ghost" data-nav="timeline">Ripassa la timeline</button>
      </div></div>`;
    $("#quizAgain").addEventListener("click", () => {
      quiz = { questions: makeQuiz(), index: 0, score: 0, answered: false };
      renderQuiz();
    });
    return;
  }
  const q = quiz.questions[quiz.index];
  box.innerHTML = `
    <div class="quiz-head">
      <span class="chip gold">Domanda ${quiz.index + 1} di ${quiz.questions.length}</span>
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

/* ---------- 5. Backup progresso ---------- */
function backupData() {
  return {
    app: "universo-marvel-film-serie",
    version: 1,
    exportedAt: new Date().toISOString(),
    watched: [...watched],
    path: currentPath,
    order,
    spoiler: spoilerOn,
    quizBest: lsGet("um-quiz-best", null),
    planner: plannerPrefs,
  };
}
function validateBackup(obj) {
  if (!obj || typeof obj !== "object" || Array.isArray(obj)) return { error: "Il file non contiene un backup valido." };
  if (obj.app !== "universo-marvel-film-serie") return { error: "Questo file non è un backup di Universo Marvel — Film & Serie." };
  if (obj.version !== 1) return { error: `Versione backup non supportata (${obj.version}).` };
  if (!Array.isArray(obj.watched) || obj.watched.some(x => typeof x !== "string"))
    return { error: "Elenco dei titoli visti non valido." };
  const known = obj.watched.filter(id => byId.has(id));
  const unknown = obj.watched.length - known.length;
  const path = ["uscita", "cronologico", "essenziale", "personaggio"].includes(obj.path) ? obj.path : "uscita";
  const ord = obj.order === "chrono" ? "chrono" : "release";
  const quizBest = Number.isInteger(obj.quizBest) && obj.quizBest >= 0 && obj.quizBest <= 10 ? obj.quizBest : null;
  let planner = null;
  if (obj.planner && typeof obj.planner === "object") {
    planner = {
      hours: Math.min(30, Math.max(0, +obj.planner.hours || 0)),
      order: ["uscita", "cronologico", "essenziale"].includes(obj.planner.order) ? obj.planner.order : "uscita",
      includeSeries: !!obj.planner.includeSeries,
      planIds: Array.isArray(obj.planner.planIds) ? obj.planner.planIds.filter(id => byId.has(id)) : null,
    };
  }
  return { data: { watched: known, unknown, path, order: ord, spoiler: !!obj.spoiler, quizBest, planner, exportedAt: obj.exportedAt || null } };
}
function applyBackup(d) {
  watched = new Set(d.watched);
  store.watched = watched;
  currentPath = d.path;
  spoilerOn = d.spoiler;
  store.spoiler = spoilerOn;
  $("#spoilerToggle").checked = spoilerOn;
  if (d.quizBest != null) lsSet("um-quiz-best", d.quizBest);
  if (d.planner) { plannerPrefs = d.planner; lsSet("um-planner", plannerPrefs); initPlanner(); }
  setOrder(d.order);
  syncPathTabs();
  refreshWatchedUI();
  renderQuiz();
}
function initBackup() {
  const msg = $("#backupMsg");
  $("#exportBtn")?.addEventListener("click", () => {
    const blob = new Blob([JSON.stringify(backupData(), null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "universo-marvel-backup.json";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    if (msg) msg.textContent = "Backup scaricato: conservalo dove vuoi (file, email a te stesso, cloud).";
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
          <li>Percorso: ${esc(data.path)} · ordine timeline: ${data.order === "chrono" ? "cronologico" : "di uscita"} · spoiler: ${data.spoiler ? "attivi" : "nascosti"}</li>
          <li>Record quiz: ${data.quizBest != null ? data.quizBest + "/10" : "nessuno"} · piano maratona: ${data.planner?.planIds?.length ? data.planner.planIds.length + " titoli" : "nessuno"}</li>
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

/* ---------- 6. Offline PWA ---------- */
function initOffline() {
  if (!("serviceWorker" in navigator) || !/^https?:$/.test(location.protocol)) return;
  navigator.serviceWorker.register("sw.js").then(reg => {
    reg.addEventListener("updatefound", () => {
      const worker = reg.installing;
      if (!worker) return;
      worker.addEventListener("statechange", () => {
        if (worker.state === "installed" && navigator.serviceWorker.controller) {
          const banner = $("#updateBanner");
          if (banner) banner.hidden = false;
        }
      });
    });
  }).catch(() => { /* offline non disponibile: l'app funziona comunque online */ });
  $("#updateReload")?.addEventListener("click", () => location.reload());
  $("#updateDismiss")?.addEventListener("click", () => { $("#updateBanner").hidden = true; });
}

function initFeatures() {
  renderContinue();
  initPlanner();
  renderQuiz();
  initBackup();
  initOffline();
}
