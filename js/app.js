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
let order = "release";
let currentPath = "uscita";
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
function refreshWatchedUI() { renderTimeline(); renderPath(); renderPhases(); renderAltri(); updateProgress(); }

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

  renderHome(); renderTimeline(); renderCharacters();
  renderGraph(); renderLinkList(); renderPhases();
  syncPathTabs(); renderPath(); renderAltri(); updateProgress();
  show("home");
}
document.addEventListener("DOMContentLoaded", init);
