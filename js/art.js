"use strict";
/* Illustrazioni RASTER originali generate per questa guida fan (v5.0).
   Nessun poster/fotogramma/logo ufficiale, nessun volto di attore.
   Ritratti dipinti in assets/portraits/<id>.webp;
   copertine e sfondi in assets/scenes/<tema>.webp. */
(function () {
  const RASTER_PORTRAITS = new Set([
    "ikaris","sersi","kate-bishop","yelena-belova","marc-spector","kamala-khan",
    "jennifer-walters","riri-williams","reed-richards","sue-storm","johnny-storm",
    "ben-grimm","galactus","wade-wilson","logan","matt-murdock","frank-castle",
    "wilson-fisk","agatha-harkness","kang","monica-rambeau","america-chavez",
    "okoye","pepper-potts","happy-hogan","wong","valkyrie","maya-lopez",
    "john-walker","sylvie","mobius","cassie-lang","adam-warlock","sentry-bob",
    "simon-williams",
    /* v5.0: eroi originali generici dipinti ad alta definizione, ispirati ai ruoli (non artwork ufficiale) */
    "tony-stark","steve-rogers","thor","bruce-banner","natasha-romanoff","clint-barton",
    "nick-fury","loki","peter-parker","stephen-strange","wanda-maximoff","vision",
    "sam-wilson","bucky-barnes","t-challa","shuri","carol-danvers","scott-lang",
    "hope-van-dyne","hank-pym","peter-quill","gamora","drax","rocket","groot","mantis",
    "nebula","yondu","thanos","ultron","killmonger","hela","vulture","mysterio",
    "shang-chi","xialing",
    /* v6.2: nuovi personaggi altri universi/serie */
    "jessica-jones","luke-cage","danny-rand","phil-coulson","peggy-carter","miles-morales",
  ]);
  const TITLE_COVERS = new Set([
    "blade-trilogia","x-men-animata","fantastic-four-fox","ghost-rider-film",
    "daredevil-elektra-film","punisher-film","spider-verse","sony-villain",
    "runaways","cloak-dagger","inhumans","legion","the-gifted","big-hero-6",
  ]);
  const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const initials = name => String(name || "?").split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0]).join("").toUpperCase();
  const CHAR_SCENE = {
    "tony-stark":"laboratorio","steve-rogers":"battaglia","thor":"asgard","bruce-banner":"laboratorio",
    "natasha-romanoff":"spionaggio","clint-barton":"citta","nick-fury":"spionaggio","loki":"asgard",
    "peter-parker":"citta","stephen-strange":"magia","wanda-maximoff":"magia","vision":"gemme",
    "sam-wilson":"battaglia","bucky-barnes":"spionaggio","t-challa":"wakanda","shuri":"wakanda",
    "carol-danvers":"galassia","scott-lang":"quantum","hope-van-dyne":"quantum","hank-pym":"laboratorio",
    "peter-quill":"spazio","gamora":"spazio","drax":"spazio","rocket":"spazio","groot":"galassia",
    "mantis":"galassia","nebula":"spazio","yondu":"spazio","thanos":"gemme","ultron":"laboratorio",
    "killmonger":"wakanda","hela":"asgard","vulture":"citta","mysterio":"citta","shang-chi":"magia",
    "xialing":"citta",
  };
  function portrait(c) {
    if (!c) return "";
    if (RASTER_PORTRAITS.has(c.id)) {
      return `<img class="raster-img" data-raster="assets/portraits/${c.id}.webp.b64" alt="Illustrazione originale di ${esc(c.name)}" loading="lazy" decoding="async" width="640" height="640">`;
    }
    const scene = CHAR_SCENE[c.id] || "nebula";
    return `<span class="raster-fallback"><img class="raster-img" data-raster="assets/scenes/${scene}.webp.b64" alt="" loading="lazy" decoding="async" width="1152" height="576"><span class="raster-initials" aria-hidden="true">${esc(initials(c.name))}</span></span>`;
  }
  function heroScene() {
    return `<img class="hero-raster" data-raster="assets/hero.webp.b64" data-raster-priority="1" alt="Illustrazione originale: eroi dipinti davanti a un portale cosmico sopra la citta" width="1920" height="1080" fetchpriority="high">`;
  }
  const TITLE_SCENE = [
    [/thor|ragnarok|love-thunder/, "asgard"],
    [/black-panther|wakanda/, "wakanda"],
    [/guardians|eternals|marvels|captain-marvel/, "spazio"],
    [/doctor-strange|wandavision|agatha|shang-chi|iron-fist/, "magia"],
    [/ant-man|quantumania/, "quantum"],
    [/loki|what-if|no-way-home|multiverse|deadpool|doomsday|visionquest/, "multiverso"],
    [/iron-man|ironheart|age-ultron|fantastic/, "laboratorio"],
    [/spider-man|daredevil|punisher|jessica|luke|defenders|venom|echo|moon-knight|hawkeye|ms-marvel|she-hulk|friendly|wonder-man/, "citta"],
    [/avengers|civil-war|infinity|endgame|brave-new-world|thunderbolts|zombies/, "battaglia"],
    [/captain-america|falcon|black-widow|secret-invasion|agents|agent-carter|winter/, "spionaggio"],
    [/x-men/, "scuola"],
    [/hulk|werewolf/, "deserto"],
  ];
  function sceneFor(t) {
    const id = (t && t.id) || "";
    for (const [re, theme] of TITLE_SCENE) if (re.test(id)) return theme;
    return ["portale","galassia","gemme","citta"][((t && t.release) || 0) % 4];
  }
  function cover(t, lead, second) {
    if (t && TITLE_COVERS.has(t.id)) {
      return `<span class="raster-cover"><img class="raster-img" data-raster="assets/covers/${t.id}.webp.b64" alt="Illustrazione originale dedicata per ${esc(t.title)}" loading="lazy" decoding="async" width="1152" height="576"></span>`;
    }
    const theme = sceneFor(t);
    const leadImg = lead && RASTER_PORTRAITS.has(lead.id)
      ? `<img class="cover-lead" data-raster="assets/portraits/${lead.id}.webp.b64" alt="" loading="lazy" decoding="async" width="640" height="640">` : "";
    const secondImg = second && RASTER_PORTRAITS.has(second.id)
      ? `<img class="cover-second" data-raster="assets/portraits/${second.id}.webp.b64" alt="" loading="lazy" decoding="async" width="640" height="640">` : "";
    return `<span class="raster-cover"><img class="raster-img" data-raster="assets/scenes/${theme}.webp.b64" alt="Illustrazione originale per ${esc(t ? t.title : "")}" loading="lazy" decoding="async" width="1152" height="576">${leadImg}${secondImg}</span>`;
  }

  /* Gli artwork WebP sono salvati in repo come testo base64 (.webp.b64):
     il connettore GitHub accetta solo file UTF-8. Qui vengono decodificati
     in Blob URL, con caricamento lazy quando entrano in vista. */
  const blobCache = new Map();
  function rasterUrl(path) {
    if (!blobCache.has(path)) {
      blobCache.set(path, fetch(path).then(r => { if (!r.ok) throw new Error(path); return r.text(); })
        .then(b64 => {
          const bin = atob(b64.trim()); const bytes = new Uint8Array(bin.length);
          for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
          return URL.createObjectURL(new Blob([bytes], { type: "image/webp" }));
        }).catch(() => ""));
    }
    return blobCache.get(path);
  }
  function hydrate(img) {
    const path = img.dataset.raster; if (!path || img.dataset.rasterDone) return;
    img.dataset.rasterDone = "1";
    rasterUrl(path).then(url => {
      if (url) { img.src = url; img.classList.remove("raster-missing"); }
      else {
        /* Segnaposto chiaro offline: mai un'icona rotta senza spiegazione */
        img.classList.add("raster-missing");
        img.removeAttribute("src");
        if (!img.alt) img.alt = "Illustrazione non disponibile offline";
        img.title = "Illustrazione non disponibile offline: si carica quando torna la connessione";
      }
    });
  }
  /* v7.9 Pacchetto F: tutte le illustrazioni principali da preparare
     in sottofondo per l'offline (111 file, circa 11 MB in base64).
     Il limite è dichiarato in Aiuto; il risparmio dati viene rispettato. */
  const SCENES = ["asgard","battaglia","citta","cosmico","deserto","galassia","gemme","laboratorio","magia","multiverso","nebula","oceano","portale","quantum","scuola","spazio","spionaggio","wakanda"];
  function offlineAssets() {
    return [
      "assets/hero.webp.b64", "assets/logo.webp.b64",
      ...SCENES.map(t => `assets/scenes/${t}.webp.b64`),
      ...[...TITLE_COVERS].map(id => `assets/covers/${id}.webp.b64`),
      ...[...RASTER_PORTRAITS].map(id => `assets/portraits/${id}.webp.b64`),
    ];
  }
  const io = "IntersectionObserver" in window ? new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { hydrate(e.target); io.unobserve(e.target); } });
  }, { rootMargin: "200px" }) : null;
  function scanRaster(root) {
    (root || document).querySelectorAll("img[data-raster]").forEach(img => {
      if (img.dataset.rasterPriority || !io) hydrate(img); else io.observe(img);
    });
  }
  function loadSceneBackgrounds() {
    /* v7.5: solo gli sfondi della Home subito; gli altri in pausa (idle),
       così l'avvio non scarica nove scene dipinte in una volta. */
    const load = themes => themes.forEach(theme => {
      rasterUrl(`assets/scenes/${theme}.webp.b64`).then(url => {
        if (url) document.documentElement.style.setProperty(`--bg-${theme}`, `url("${url}")`);
      });
    });
    load(["portale", "cosmico"]);
    const rest = () => load(["gemme","multiverso","asgard","wakanda","galassia","battaglia","magia"]);
    if ("requestIdleCallback" in window) requestIdleCallback(rest, { timeout: 4000 });
    else setTimeout(rest, 2500);
  }
  if (typeof document !== "undefined") {
    const start = () => {
      scanRaster(document); loadSceneBackgrounds();
      rasterUrl("assets/logo.webp.b64").then(url => { if (!url) return; const l = document.createElement("link"); l.rel = "icon"; l.type = "image/webp"; l.href = url; document.head.appendChild(l); });
      new MutationObserver(muts => muts.forEach(m => m.addedNodes.forEach(n => {
        if (n.nodeType === 1) { if (n.matches?.("img[data-raster]")) scanRaster(n.parentNode || document); else scanRaster(n); }
      }))).observe(document.body, { childList: true, subtree: true });
    };
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
  }
  window.UM_ART = { portrait, heroScene, cover, rasterUrl, offlineAssets, hasRasterPortrait: id => RASTER_PORTRAITS.has(id), hasDedicatedCover: id => TITLE_COVERS.has(id) };
})();
