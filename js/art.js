"use strict";
/* Illustrazioni ORIGINALI disegnate in SVG per questa guida fan.
   Nessun poster, logo, fotogramma o artwork ufficiale: figure stilizzate
   create da zero con forme, colori e accessori evocativi dei film/serie. */
(function () {
  let uid = 0;
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  /* Emblemi semplici ridisegnati (forme generiche) */
  const EMBLEM = {
    reattore: '<circle cx="50" cy="50" r="30" fill="none" stroke="COLOR" stroke-width="8"/><path d="M50 34l15 26H35z" fill="COLOR"/>',
    scudo: '<circle cx="50" cy="50" r="38" fill="none" stroke="COLOR" stroke-width="8"/><circle cx="50" cy="50" r="22" fill="none" stroke="COLOR" stroke-width="6"/><path d="M50 37l4 9 10 1-7 7 2 10-9-5-9 5 2-10-7-7 10-1z" fill="COLOR"/>',
    martello: '<rect x="20" y="16" width="60" height="28" rx="5" fill="COLOR"/><rect x="44" y="44" width="12" height="42" rx="5" fill="COLOR"/>',
    ragnatela: '<g stroke="COLOR" stroke-width="4" fill="none"><circle cx="50" cy="50" r="12"/><circle cx="50" cy="50" r="24"/><circle cx="50" cy="50" r="36"/><path d="M50 8v84M8 50h84M20 20l60 60M80 20L20 80"/></g>',
    stella: '<path d="M50 8l10 24 26 3-19 17 6 26-23-14-23 14 6-26L14 35l26-3z" fill="COLOR"/>',
    corona: '<path d="M14 72l6-38 18 16 12-26 12 26 18-16 6 38z" fill="COLOR"/><rect x="14" y="76" width="72" height="8" rx="3" fill="COLOR"/>',
    anelli: '<g fill="none" stroke="COLOR" stroke-width="7"><circle cx="35" cy="35" r="15"/><circle cx="65" cy="35" r="15"/><circle cx="35" cy="65" r="15"/><circle cx="65" cy="65" r="15"/></g><circle cx="50" cy="50" r="9" fill="COLOR"/>',
    occhio: '<path d="M8 50Q50 12 92 50Q50 88 8 50z" fill="none" stroke="COLOR" stroke-width="7"/><circle cx="50" cy="50" r="15" fill="COLOR"/>',
    fulmine: '<path d="M56 6L24 56h20l-8 38 34-52H49z" fill="COLOR"/>',
    artigli: '<g stroke="COLOR" stroke-width="8" stroke-linecap="round"><path d="M28 14l8 62M50 10v68M72 14l-8 62"/></g>',
    luna: '<path d="M68 12a40 40 0 1 0 20 62A32 32 0 0 1 68 12z" fill="COLOR"/>',
    sole: '<circle cx="50" cy="50" r="20" fill="COLOR"/><g stroke="COLOR" stroke-width="7" stroke-linecap="round"><path d="M50 8v12M50 80v12M8 50h12M80 50h12M20 20l9 9M71 71l9 9M80 20l-9 9M29 71l-9 9"/></g>',
    freccia: '<path d="M14 86L78 22M52 18h30v30" fill="none" stroke="COLOR" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>',
    ali: '<path d="M50 36C34 14 14 12 6 16c8 4 10 10 8 16 8-2 14 2 16 8 6-6 13-7 20-4zm0 0c16-22 36-24 44-20-8 4-10 10-8 16-8-2-14 2-16 8-6-6-13-7-20-4z" fill="COLOR"/><circle cx="50" cy="60" r="13" fill="COLOR"/>',
    ramo: '<path d="M50 92V44M50 58C50 40 36 36 24 38c2 14 12 20 26 20zm0-16c0-18 14-22 26-20-2 14-12 20-26 20z" fill="none" stroke="COLOR" stroke-width="7" stroke-linecap="round"/>',
    maschera: '<path d="M18 22h64v26c0 22-14 36-32 42C32 84 18 70 18 48z" fill="none" stroke="COLOR" stroke-width="7"/><circle cx="36" cy="46" r="5" fill="COLOR"/><circle cx="64" cy="46" r="5" fill="COLOR"/>',
    pugno: '<rect x="24" y="34" width="52" height="44" rx="14" fill="COLOR"/><rect x="24" y="22" width="13" height="24" rx="6" fill="COLOR"/><rect x="41" y="18" width="13" height="28" rx="6" fill="COLOR"/><rect x="58" y="22" width="13" height="24" rx="6" fill="COLOR"/>',
    gemma: '<path d="M50 8l26 30-26 54L24 38z" fill="COLOR"/>',
    portale: '<circle cx="50" cy="50" r="36" fill="none" stroke="COLOR" stroke-width="7" stroke-dasharray="11 8"/><circle cx="50" cy="50" r="20" fill="none" stroke="COLOR" stroke-width="6"/>',
    numero4: '<text x="50" y="76" font-size="74" font-weight="900" text-anchor="middle" fill="COLOR" font-family="Arial Black,Arial,sans-serif">4</text>',
    fiamma: '<path d="M50 6c6 22 26 30 26 52a26 26 0 0 1-52 0c0-14 8-22 14-32 2 8 6 12 10 14-2-12 0-24 2-34z" fill="COLOR"/>',
    roccia: '<path d="M18 78l8-44 26-18 30 20 4 42z" fill="COLOR"/>',
    cuore: '<path d="M50 86S14 62 14 36a18 18 0 0 1 36-6 18 18 0 0 1 36 6c0 26-36 50-36 50z" fill="COLOR"/>',
    teschio: '<path d="M50 12a30 30 0 0 1 30 30c0 12-6 18-12 22v12H32V64c-6-4-12-10-12-22a30 30 0 0 1 30-30z" fill="COLOR"/><circle cx="38" cy="46" r="7" fill="rgba(0,0,0,.55)"/><circle cx="62" cy="46" r="7" fill="rgba(0,0,0,.55)"/>',
    onda: '<path d="M8 62q14-26 28 0t28 0 28 0" fill="none" stroke="COLOR" stroke-width="9" stroke-linecap="round"/><path d="M8 36q14-26 28 0t28 0 28 0" fill="none" stroke="COLOR" stroke-width="7" stroke-linecap="round" opacity=".65"/>',
    ingranaggio: '<circle cx="50" cy="50" r="17" fill="none" stroke="COLOR" stroke-width="8"/><g stroke="COLOR" stroke-width="10" stroke-linecap="round"><path d="M50 10v14M50 76v14M10 50h14M76 50h14M22 22l10 10M68 68l10 10M78 22L68 32M32 68L22 78"/></g>',
    mirino: '<circle cx="50" cy="50" r="30" fill="none" stroke="COLOR" stroke-width="7"/><path d="M50 6v22M50 72v22M6 50h22M72 50h22" stroke="COLOR" stroke-width="7" stroke-linecap="round"/><circle cx="50" cy="50" r="6" fill="COLOR"/>',
    bilancia: '<path d="M50 14v58M26 82h48M50 22H22m56 0H50M22 22l-10 24h20zM78 22L68 46h20z" fill="none" stroke="COLOR" stroke-width="7" stroke-linejoin="round"/>',
    elastico: '<path d="M14 66q18-34 36 0t36 0" fill="none" stroke="COLOR" stroke-width="9" stroke-linecap="round"/><circle cx="14" cy="66" r="8" fill="COLOR"/><circle cx="86" cy="66" r="8" fill="COLOR"/>',
    invisibile: '<circle cx="50" cy="50" r="34" fill="none" stroke="COLOR" stroke-width="7" stroke-dasharray="9 9"/><circle cx="50" cy="50" r="8" fill="COLOR"/>',
  };
  Object.assign(EMBLEM, {
    raggi: EMBLEM.fulmine, vedova: EMBLEM.occhio, corna: EMBLEM.corona, caos: EMBLEM.portale,
    braccio: EMBLEM.pugno, pantera: EMBLEM.artigli, laboratorio: EMBLEM.ingranaggio,
    formica: EMBLEM.mirino, vespa: EMBLEM.ali, particelle: EMBLEM.gemma, musica: EMBLEM.onda,
    lama: EMBLEM.freccia, coltelli: EMBLEM.artigli, razzo: EMBLEM.freccia, albero: EMBLEM.ramo,
    antenne: EMBLEM.occhio, metallo: EMBLEM.ingranaggio, pinna: EMBLEM.onda, guanto: EMBLEM.pugno,
    rete: EMBLEM.ragnatela, artiglio: EMBLEM.artigli, piume: EMBLEM.ali, illusione: EMBLEM.portale,
    corda: EMBLEM.elastico, terra: EMBLEM.roccia, arco: EMBLEM.freccia, giubbotto: EMBLEM.scudo,
    bracciale: EMBLEM.anelli, tribunale: EMBLEM.bilancia, armatura: EMBLEM.reattore,
    formula: EMBLEM.numero4, campo: EMBLEM.numero4, pianeta: EMBLEM.portale,
    "città": EMBLEM.roccia, violetto: EMBLEM.gemma, tempo: EMBLEM.portale, luce: EMBLEM.sole,
    porta: EMBLEM.stella, badge: EMBLEM.stella, libro: EMBLEM.occhio, spada: EMBLEM.freccia,
    eco: EMBLEM.onda, medaglia: EMBLEM.stella, specchio: EMBLEM.portale, cartella: EMBLEM.ingranaggio,
    crescita: EMBLEM.ramo, oro: EMBLEM.sole, vuoto: EMBLEM.luna, cinema: EMBLEM.occhio,
    lancia: EMBLEM.freccia,
  });
  const emblem = (name, color, x, y, s) =>
    `<g transform="translate(${x} ${y}) scale(${s}) translate(-50 -50)">${(EMBLEM[name] || EMBLEM.stella).split("COLOR").join(color)}</g>`;

  /* ---- Specifiche visive per personaggio (originali, stilizzate) ----
     skin, hair:[stile,colore], mask, suit, suit2, cape, acc, extra */
  const SKIN = { chiaro: "#f2c49b", medio: "#d99a68", scuro: "#8a5632", profondo: "#5f3a22" };
  const SPEC = {
    "tony-stark": { skin: SKIN.chiaro, mask: "iron", suit: "#a31621", suit2: "#d9a441", armor: true, emblem: "reattore", emblemColor: "#bfe9ff", acc: "repulsor" },
    "steve-rogers": { skin: SKIN.chiaro, mask: "cap", suit: "#1d4ed8", suit2: "#b91c1c", emblem: "stella", emblemColor: "#ffffff", acc: "shield" },
    "thor": { skin: SKIN.chiaro, hair: ["long", "#e8c877"], beard: "full", suit: "#334155", suit2: "#94a3b8", cape: "#b91c1c", armor: true, beardColor: "#b98a3e", emblem: "fulmine", emblemColor: "#fde68a", acc: "hammer" },
    "bruce-banner": { skin: "#57a639", hair: ["wavy", "#16240f"], big: true, angry: true, suit: "#3f6212", suit2: "#365314", bare: true, acc: "fists" },
    "natasha-romanoff": { skin: SKIN.chiaro, hair: ["long", "#a8321f"], female: true, suit: "#17171f", suit2: "#7f1d1d", emblem: "occhio", emblemColor: "#f87171", acc: "batons" },
    "clint-barton": { skin: SKIN.chiaro, hair: ["short", "#4a3520"], suit: "#3b2a5e", suit2: "#17171f", emblem: "freccia", emblemColor: "#c4b5fd", acc: "bow" },
    "nick-fury": { skin: SKIN.profondo, hair: ["bald", "#111"], beard: "goatee", eyepatch: true, suit: "#1f2430", suit2: "#111827", coat: true, emblem: "occhio", emblemColor: "#e5e7eb" },
    "loki": { skin: SKIN.chiaro, hair: ["long", "#141414"], mask: "horns", suit: "#14532d", suit2: "#b8912f", cape: "#166534", emblem: "corona", emblemColor: "#fde68a", acc: "dagger" },
    "peter-parker": { skin: SKIN.chiaro, mask: "spider", suit: "#c81e2b", suit2: "#1d4ed8", emblem: "ragnatela", emblemColor: "#ffffff", acc: "web" },
    "stephen-strange": { skin: SKIN.chiaro, hair: ["swept", "#26221f"], beard: "goatee", suit: "#1e3a5f", suit2: "#7c2d12", cape: "#991b1b", collar: true, emblem: "occhio", emblemColor: "#fbbf24", acc: "magic" },
    "wanda-maximoff": { skin: SKIN.chiaro, hair: ["long", "#7a2d1d"], female: true, mask: "tiara", suit: "#7f1d2d", suit2: "#450a0a", cape: "#991b1b", emblem: "caos", emblemColor: "#fca5a5", acc: "chaos" },
    "vision": { skin: "#b03a3a", mask: "vision", suit: "#14532d", suit2: "#b8912f", cape: "#d9a441", emblem: "gemma", emblemColor: "#fde68a" },
    "sam-wilson": { skin: SKIN.scuro, hair: ["short", "#14100c"], beard: "goatee", suit: "#1e3a8a", suit2: "#b91c1c", wings: "#8fa5c4", emblem: "stella", emblemColor: "#ffffff", acc: "shield" },
    "bucky-barnes": { skin: SKIN.chiaro, hair: ["long", "#3a2a1c"], beard: "stubble", suit: "#2b2f38", suit2: "#111827", metalArm: true, emblem: "stella", emblemColor: "#b91c1c" },
    "t-challa": { skin: SKIN.profondo, mask: "panther", suit: "#14141c", suit2: "#2a2a3a", emblem: "artigli", emblemColor: "#c4b5fd", acc: "claws", necklace: true },
    "shuri": { skin: SKIN.profondo, hair: ["braids", "#17110d"], female: true, suit: "#2e1065", suit2: "#b8912f", emblem: "artigli", emblemColor: "#fde68a", acc: "gauntlets" },
    "carol-danvers": { skin: SKIN.chiaro, hair: ["long", "#e3b34e"], female: true, suit: "#b91c1c", suit2: "#1d4ed8", emblem: "stella", emblemColor: "#fbbf24", acc: "glowfist" },
    "scott-lang": { skin: SKIN.chiaro, mask: "ant", suit: "#b91c1c", suit2: "#17171f", emblem: "mirino", emblemColor: "#ffffff" },
    "hope-van-dyne": { skin: SKIN.chiaro, hair: ["bob", "#3a2a1c"], female: true, mask: "wasp", suit: "#17171f", suit2: "#d9a441", wings: "rgba(253,230,138,.75)", emblem: "ali", emblemColor: "#fde68a" },
    "hank-pym": { skin: SKIN.chiaro, hair: ["gray", "#c9c9c9"], beard: "goatee", glasses: true, suit: "#374151", suit2: "#b8912f", emblem: "gemma", emblemColor: "#fde68a" },
    "peter-quill": { skin: SKIN.chiaro, hair: ["wavy", "#6b4423"], beard: "stubble", suit: "#7c2d12", suit2: "#451a03", coat: true, emblem: "onda", emblemColor: "#fbbf24", acc: "blasters" },
    "gamora": { skin: "#4d9e57", hair: ["long", "#1d1420"], female: true, suit: "#1f2430", suit2: "#374151", emblem: "freccia", emblemColor: "#a7f3d0", acc: "sword" },
    "drax": { skin: "#7d9b76", hair: ["bald", "#111"], big: true, tattoos: true, suit: "#374151", suit2: "#7f1d1d", bare: true, acc: "daggers" },
    "rocket": { creature: "raccoon", suit: "#c2611b", suit2: "#7c2d12", emblem: "freccia", emblemColor: "#fde68a", acc: "biggun" },
    "groot": { creature: "tree", suit: "#5b4126", suit2: "#3f2d1a" },
    "mantis": { skin: SKIN.chiaro, hair: ["long", "#17110d"], female: true, antennae: true, suit: "#14532d", suit2: "#b8912f", emblem: "occhio", emblemColor: "#fde68a" },
    "nebula": { skin: "#7d8fb3", mask: "nebula", female: true, suit: "#2b2f38", suit2: "#7c2d12", emblem: "ingranaggio", emblemColor: "#cbd5e1", acc: "dagger" },
    "yondu": { skin: "#4a7db5", mask: "fin", beard: "stubble", suit: "#7c2d12", suit2: "#451a03", coat: true, emblem: "onda", emblemColor: "#fca5a5", acc: "arrow" },
    "thanos": { skin: "#8b6bb8", hair: ["bald", "#111"], big: true, chin: true, suit: "#6d5a1f", suit2: "#4a3d12", armor: true, emblem: "gemma", emblemColor: "#fde68a", acc: "gauntlet" },
    "ultron": { creature: "robot", suit: "#4b5563", suit2: "#1f2430" },
    "killmonger": { skin: SKIN.profondo, mask: "goldpanther", suit: "#1a1408", suit2: "#b8912f", emblem: "artigli", emblemColor: "#fbbf24", acc: "claws", necklace: true },
    "hela": { skin: SKIN.chiaro, hair: ["long", "#101418"], female: true, mask: "antlers", suit: "#0b2e24", suit2: "#064e3b", cape: "#0b2e24", emblem: "corona", emblemColor: "#a7f3d0", acc: "sword" },
    "vulture": { skin: SKIN.chiaro, mask: "vulture", suit: "#2f3b2a", suit2: "#17171f", wings: "#55634c", emblem: "ali", emblemColor: "#d9f99d" },
    "mysterio": { skin: SKIN.chiaro, mask: "dome", suit: "#14532d", suit2: "#4c1d95", cape: "#4c1d95", emblem: "occhio", emblemColor: "#a7f3d0", acc: "smoke" },
    "shang-chi": { skin: "#e8b88a", hair: ["short", "#17110d"], suit: "#991b1b", suit2: "#7c2d12", emblem: "anelli", emblemColor: "#fbbf24", acc: "rings" },
    "xialing": { skin: "#e8b88a", hair: ["long", "#17110d"], female: true, suit: "#2b2f38", suit2: "#991b1b", emblem: "elastico", emblemColor: "#fbbf24", acc: "rope" },
    "ikaris": { skin: SKIN.chiaro, hair: ["short", "#3a2a1c"], suit: "#1d4ed8", suit2: "#b8912f", emblem: "sole", emblemColor: "#fde68a", acc: "eyebeams" },
    "sersi": { skin: "#d99a68", hair: ["long", "#241611"], female: true, suit: "#0f766e", suit2: "#b8912f", emblem: "roccia", emblemColor: "#fde68a", acc: "transmut" },
    "kate-bishop": { skin: SKIN.chiaro, hair: ["long", "#241611"], female: true, suit: "#4c1d95", suit2: "#17171f", emblem: "freccia", emblemColor: "#ddd6fe", acc: "bow" },
    "yelena-belova": { skin: SKIN.chiaro, hair: ["bob", "#e3d29b"], female: true, suit: "#2f3b2a", suit2: "#17171f", vest: true, emblem: "occhio", emblemColor: "#d9f99d" },
    "marc-spector": { skin: "#d99a68", mask: "moon", suit: "#e8e6df", suit2: "#b8b4a8", cape: "#e8e6df", emblem: "luna", emblemColor: "#8a8578", acc: "crescents" },
    "kamala-khan": { skin: "#c98a5a", hair: ["long", "#241611"], female: true, mask: "domino", suit: "#b91c1c", suit2: "#1d4ed8", emblem: "fulmine", emblemColor: "#fbbf24", acc: "hardlight" },
    "jennifer-walters": { skin: "#57a639", hair: ["long", "#1d2b16"], female: true, big: true, suit: "#4c1d95", suit2: "#f8fafc", emblem: "bilancia", emblemColor: "#ffffff" },
    "riri-williams": { skin: SKIN.scuro, mask: "ironheart", female: true, suit: "#991b1b", suit2: "#2b2f38", armor: true, emblem: "reattore", emblemColor: "#fda4af", acc: "repulsor" },
    "reed-richards": { skin: SKIN.chiaro, hair: ["swept", "#3a3a3a"], suit: "#1d4ed8", suit2: "#e8eef7", emblem: "numero4", emblemColor: "#ffffff", acc: "stretch" },
    "sue-storm": { skin: SKIN.chiaro, hair: ["long", "#e3b34e"], female: true, suit: "#2563eb", suit2: "#e8eef7", emblem: "numero4", emblemColor: "#ffffff", acc: "bubble" },
    "johnny-storm": { skin: SKIN.chiaro, hair: ["flame", "#f97316"], suit: "#1d4ed8", suit2: "#ea580c", emblem: "numero4", emblemColor: "#ffffff", acc: "flames" },
    "ben-grimm": { creature: "rock", suit: "#1d4ed8", suit2: "#e8eef7", emblem: "numero4", emblemColor: "#ffffff" },
    "galactus": { skin: "#c98a5a", mask: "galactus", big: true, suit: "#4c1d95", suit2: "#2563eb", armor: true, emblem: "portale", emblemColor: "#ddd6fe", acc: "cosmic" },
    "wade-wilson": { skin: SKIN.chiaro, mask: "deadpool", suit: "#a31621", suit2: "#17171f", emblem: "maschera", emblemColor: "#ffffff", acc: "katanas" },
    "logan": { skin: SKIN.chiaro, mask: "wolverine", beard: "full", suit: "#d9a441", suit2: "#1d4ed8", emblem: "artigli", emblemColor: "#1d4ed8", acc: "claws3" },
    "matt-murdock": { skin: SKIN.chiaro, mask: "daredevil", beard: "stubble", suit: "#7f1d1d", suit2: "#450a0a", emblem: "bilancia", emblemColor: "#fca5a5", acc: "billy" },
    "frank-castle": { skin: SKIN.chiaro, hair: ["short", "#241611"], suit: "#17171f", suit2: "#2b2f38", emblem: "teschio", emblemColor: "#f8fafc" },
    "wilson-fisk": { skin: SKIN.chiaro, hair: ["bald", "#111"], big: true, suit: "#e8e6df", suit2: "#17171f", tie: true, emblem: "roccia", emblemColor: "#9ca3af" },
    "agatha-harkness": { skin: SKIN.chiaro, hair: ["long", "#3b2a4a"], female: true, suit: "#3b2a5e", suit2: "#17171f", cape: "#2e1065", emblem: "gemma", emblemColor: "#c4b5fd", acc: "chaos" },
    "kang": { skin: "#5b8fd6", mask: "kang", suit: "#14532d", suit2: "#4c1d95", cape: "#4c1d95", armor: true, emblem: "portale", emblemColor: "#a7f3d0" },
    "monica-rambeau": { skin: SKIN.scuro, hair: ["curly", "#17110d"], female: true, suit: "#e8eef7", suit2: "#1d4ed8", emblem: "sole", emblemColor: "#2563eb", acc: "glowfist" },
    "america-chavez": { skin: "#c98a5a", hair: ["long", "#241611"], female: true, suit: "#1d4ed8", suit2: "#b91c1c", jacket: true, emblem: "stella", emblemColor: "#ffffff", acc: "starportal" },
    "okoye": { skin: SKIN.profondo, hair: ["bald", "#111"], female: true, suit: "#991b1b", suit2: "#b8912f", ringsNeck: true, emblem: "freccia", emblemColor: "#fde68a", acc: "spear" },
    "pepper-potts": { skin: SKIN.chiaro, hair: ["long", "#c2611b"], female: true, suit: "#f3f4f6", suit2: "#f97316", emblem: "cuore", emblemColor: "#f97316" },
    "happy-hogan": { skin: SKIN.chiaro, hair: ["short", "#6b5a4a"], suit: "#2b2f38", suit2: "#f8fafc", tie: true, emblem: "stella", emblemColor: "#e5e7eb" },
    "wong": { skin: "#e8b88a", hair: ["bald", "#111"], beard: "goatee", suit: "#7c2d12", suit2: "#b8912f", emblem: "occhio", emblemColor: "#fbbf24", acc: "magic" },
    "valkyrie": { skin: SKIN.scuro, hair: ["long", "#241611"], female: true, suit: "#e8eef7", suit2: "#2563eb", cape: "#2563eb", armor: true, emblem: "freccia", emblemColor: "#2563eb", acc: "sword" },
    "maya-lopez": { skin: "#c98a5a", hair: ["long", "#17110d"], female: true, facepaint: true, suit: "#17171f", suit2: "#b8912f", emblem: "onda", emblemColor: "#fbbf24" },
    "john-walker": { skin: SKIN.chiaro, mask: "capdark", beard: "stubble", suit: "#1e293b", suit2: "#7f1d1d", emblem: "stella", emblemColor: "#e5e7eb", acc: "shield" },
    "sylvie": { skin: SKIN.chiaro, hair: ["bob", "#e3d29b"], female: true, mask: "smallhorns", suit: "#14532d", suit2: "#17171f", cape: "#14532d", emblem: "portale", emblemColor: "#fde68a", acc: "dagger" },
    "mobius": { skin: SKIN.chiaro, hair: ["gray", "#d6d3cd"], mustache: true, suit: "#8a6a3b", suit2: "#f3ead8", tie: true, emblem: "ingranaggio", emblemColor: "#fde68a" },
    "cassie-lang": { skin: SKIN.chiaro, hair: ["long", "#6b4423"], female: true, mask: "ant", suit: "#6d28d9", suit2: "#17171f", emblem: "mirino", emblemColor: "#ffffff" },
    "adam-warlock": { skin: "#e8b34e", hair: ["wavy", "#f2d38a"], suit: "#b91c1c", suit2: "#b8912f", cape: "#7f1d1d", emblem: "gemma", emblemColor: "#fde68a", acc: "glowfist" },
    "sentry-bob": { skin: SKIN.chiaro, hair: ["long", "#e3b34e"], suit: "#d9a441", suit2: "#17171f", cape: "#b8912f", emblem: "sole", emblemColor: "#17171f", acc: "void" },
    "simon-williams": { skin: SKIN.scuro, hair: ["short", "#17110d"], beard: "goatee", sunglasses: true, suit: "#991b1b", suit2: "#17171f", jacket: true, emblem: "occhio", emblemColor: "#fbbf24" },
  };
  const specFor = c => {
    const base = { skin: SKIN.medio, hair: ["short", "#2b2118"], suit: (c.colors || [])[0] || "#374151", suit2: (c.colors || [])[1] || "#17171f", emblem: c.symbol, emblemColor: "#ffffff" };
    return Object.assign(base, SPEC[c.id] || {});
  };

  /* ---- Parti della figura (canvas 200x200, busto) ---- */
  const shade = (hex, f) => {
    const n = parseInt(String(hex).replace("#", ""), 16);
    if (isNaN(n)) return hex;
    const r = Math.min(255, Math.max(0, Math.round(((n >> 16) & 255) * f)));
    const g = Math.min(255, Math.max(0, Math.round(((n >> 8) & 255) * f)));
    const b = Math.min(255, Math.max(0, Math.round((n & 255) * f)));
    return `rgb(${r},${g},${b})`;
  };

  function hairSvg(style, color) {
    const c = color, d = shade(color.startsWith("#") ? color : "#333333", 0.7);
    switch (style) {
      case "bald": return `<path d="M72 52a34 30 0 0 1 40-14" fill="none" stroke="rgba(255,255,255,.35)" stroke-width="5" stroke-linecap="round"/>`;
      case "long": return `<path d="M62 118c-8-44-2-84 38-86 40 2 46 42 38 86l-14 26c2-34 0-58-6-74-10-8-26-8-36 0-6 16-8 40-6 74z" fill="${c}"/><path d="M70 60c4-16 16-24 30-24" fill="none" stroke="${d}" stroke-width="4" stroke-linecap="round"/>`;
      case "bob": return `<path d="M64 108c-6-40 2-74 36-76 34 2 42 36 36 76l-16 8c4-26 2-44-4-58-9-7-23-7-32 0-6 14-8 32-4 58z" fill="${c}"/>`;
      case "braids": return `<path d="M66 78c-2-28 12-46 34-46s36 18 34 46l-10 4c1-16-3-28-10-34-8-5-20-5-28 0-7 6-11 18-10 34z" fill="${c}"/>
        ${[70, 84, 116, 130].map(x => `<path d="M${x} 76q${x < 100 ? -6 : 6} 30 0 58" fill="none" stroke="${c}" stroke-width="8" stroke-linecap="round"/>`).join("")}`;
      case "curly": return `<g fill="${c}">${[[72, 52], [86, 40], [102, 37], [118, 42], [128, 54], [66, 68], [134, 68]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="14"/>`).join("")}</g>`;
      case "wavy": return `<path d="M65 74c-3-26 13-42 35-42 24 0 38 16 35 42l-11 3c1-14-2-24-8-30-9-6-23-6-32 0-6 6-9 16-8 30z" fill="${c}"/><path d="M74 52q12-10 26-8" fill="none" stroke="${d}" stroke-width="4" stroke-linecap="round"/>`;
      case "swept": return `<path d="M65 76c-2-28 14-44 37-44 22 1 34 16 33 40l-10 4c0-12-3-20-9-26-14-8-34-4-42 8-3 6-4 12-3 18z" fill="${c}"/>
        <path d="M70 50q16-14 38-10" fill="none" stroke="rgba(255,255,255,.4)" stroke-width="5" stroke-linecap="round"/>`;
      case "gray": return `<path d="M66 72c0-24 14-38 34-38s34 14 34 38l-10 2c0-12-3-20-9-25-8-6-22-6-30 0-6 5-9 13-9 25z" fill="${c}"/>`;
      case "flame": return `<path d="M100 8c4 14 18 18 20 34 8-4 12-10 13-18 8 16 4 40-6 52-6-10-14-14-27-14s-21 4-27 14c-10-12-14-36-6-52 1 8 5 14 13 18 2-16 16-20 20-34z" fill="#f97316"/><path d="M100 30c3 9 11 12 12 22 5-2 8-6 9-11 4 11 1 25-5 32-5-6-10-8-16-8s-11 2-16 8c-6-7-9-21-5-32 1 5 4 9 9 11 1-10 9-13 12-22z" fill="#fbbf24"/>`;
      default: /* short */
        return `<path d="M66 74c-1-26 13-42 34-42s35 16 34 42l-10 2c0-12-3-20-9-25-8-6-22-6-30 0-6 5-9 13-9 25z" fill="${c}"/>`;
    }
  }

  function faceSvg(s) {
    const skin = s.skin, dark = "rgba(30,18,12,.85)";
    let g = "";
    /* orecchie e volto */
    g += `<circle cx="67" cy="82" r="5.5" fill="${skin}"/><circle cx="133" cy="82" r="5.5" fill="${skin}"/>
      <path d="M100 34c20 0 34 16 34 40 0 26-15 46-34 46s-34-20-34-46c0-24 14-40 34-40z" fill="${skin}"/>
      <path d="M100 34c20 0 34 16 34 40 0 26-15 46-34 46 12-8 20-24 20-46s-8-34-20-40z" fill="rgba(0,0,0,.08)"/>`;
    if (s.tattoos) g += `<g fill="none" stroke="#b91c1c" stroke-width="4" opacity=".8"><path d="M70 54q12-8 24-3M106 51q12-5 24 3M68 84q8 4 14 12M132 84q-8 4-14 12"/></g>`;
    if (s.facepaint) g += `<path d="M70 70q14-12 28-4-6 16-20 20-8-4-8-16z" fill="rgba(217,164,65,.85)"/>`;
    if (s.chin) g += `<g stroke="rgba(0,0,0,.35)" stroke-width="3" fill="none"><path d="M88 104v12M96 108v12M104 108v12M112 104v12"/></g>`;
    /* occhi */
    if (s.sunglasses) {
      g += `<g><rect x="70" y="72" width="26" height="16" rx="6" fill="#111"/><rect x="104" y="72" width="26" height="16" rx="6" fill="#111"/><path d="M96 78h8M70 76l-8-4M130 76l8-4" stroke="#111" stroke-width="4"/></g>`;
    } else {
      const eye = x => `<path d="M${x - 9} 80q9-7 18 0q-9 6-18 0z" fill="#fff"/><circle cx="${x}" cy="79" r="3.6" fill="${dark}"/>`;
      g += eye(84) + eye(116);
      g += s.angry ? `<path d="M73 66l22 7M127 66l-22 7" fill="none" stroke="${dark}" stroke-width="4.4" stroke-linecap="round"/>` : `<path d="M74 69q10-5 20-1M106 68q10-4 20 1" fill="none" stroke="${dark}" stroke-width="3.4" stroke-linecap="round"/>`;
      if (s.female) g += `<path d="M75 76l-4-3M125 76l4-3" stroke="${dark}" stroke-width="2.6" stroke-linecap="round"/>`;
    }
    if (s.eyepatch) g += `<path d="M62 58L138 96" stroke="#0a0a0a" stroke-width="6"/><circle cx="116" cy="80" r="13" fill="#0a0a0a"/>`;
    /* naso e bocca */
    g += `<path d="M100 84q4 10-2 14q3 3 7 1" fill="none" stroke="rgba(0,0,0,.3)" stroke-width="3" stroke-linecap="round"/>`;
    if (s.beard === "full") g += `<path d="M72 92c2 26 13 40 28 40s26-14 28-40c-6 10-14 14-28 14s-22-4-28-14z" fill="${s.beardColor || (s.hair || [])[1] || "#2b2118"}"/><path d="M90 106q10 6 20 0" fill="none" stroke="#7a3b2e" stroke-width="3.6" stroke-linecap="round"/>`;
    else if (s.beard === "goatee") g += `<path d="M88 101q12 7 24 0l-2 14q-10 5-20 0z" fill="${(s.hair || [])[1] || "#2b2118"}"/><path d="M91 104q9 5 18 0" fill="none" stroke="#8a4a3a" stroke-width="3.4" stroke-linecap="round"/>`;
    else if (s.mustache) g += `<path d="M84 102q16-8 32 0q-6 8-16 6q-10 2-16-6z" fill="#d6d3cd"/><path d="M92 112q8 4 16 0" fill="none" stroke="#8a4a3a" stroke-width="3.2" stroke-linecap="round"/>`;
    else g += `<path d="M90 106q10 6 20 0" fill="none" stroke="${s.female ? "#b04a5a" : "#8a4a3a"}" stroke-width="3.6" stroke-linecap="round"/>`;
    if (s.beard === "stubble") g += `<path d="M74 94c3 22 13 34 26 34s23-12 26-34c-7 9-15 13-26 13s-19-4-26-13z" fill="rgba(30,20,14,.28)"/>`;
    if (s.glasses) g += `<g fill="none" stroke="#222" stroke-width="3.4"><rect x="70" y="70" width="27" height="19" rx="6"/><rect x="103" y="70" width="27" height="19" rx="6"/><path d="M97 78h6"/></g>`;
    return g;
  }

  function maskSvg(s) {
    const eyeSlit = (x, color) => `<path d="M${x - 11} 80q11-9 22 0q-11 8-22 0z" fill="${color}"/>`;
    switch (s.mask) {
      case "iron": case "ironheart": {
        const shell = s.mask === "iron" ? "#a31621" : "#7f1d2d", plate = s.mask === "iron" ? "#e3b34e" : "#d9a0b4";
        return `<path d="M100 28c23 0 37 19 37 46 0 29-16 50-37 50s-37-21-37-50c0-27 14-46 37-46z" fill="${shell}"/>
          <path d="M76 52q24-12 48 0l-4 34q-4 22-20 26-16-4-20-26z" fill="${plate}"/>
          <path d="M72 80l22-4-3 9-18 2zM128 80l-22-4 3 9 18 2z" fill="#dff4ff"/>
          <path d="M86 104h28" stroke="rgba(60,30,10,.65)" stroke-width="4" stroke-linecap="round"/>
          <path d="M100 28v18M70 44q8-10 20-14M130 44q-8-10-20-14" fill="none" stroke="rgba(255,255,255,.35)" stroke-width="4"/>`;
      }
      case "cap": case "capdark": {
        const c = s.mask === "cap" ? "#1d4ed8" : "#1e293b";
        return `<path d="M64 86c-2-32 14-52 36-52s38 20 36 52l-14 4c1-14-1-24-6-30-9-6-23-6-32 0-5 6-7 16-6 30z" fill="${c}"/>
          <path d="M64 84l-6 26 14 4 4-24zM136 84l6 26-14 4-4-24z" fill="${c}"/>
          <text x="100" y="62" font-size="26" font-weight="900" text-anchor="middle" fill="#fff" font-family="Arial Black,Arial,sans-serif">A</text>
          <path d="M72 52q6-8 14-10M128 52q-6-8-14-10" fill="none" stroke="#e8eef7" stroke-width="5" stroke-linecap="round"/>`;
      }
      case "panther": case "goldpanther": {
        const c = s.mask === "panther" ? "#14141c" : "#1a1408", trim = s.mask === "panther" ? "#8b7fd4" : "#d9a441";
        return `<path d="M70 44l-6-22 20 12zM130 44l6-22-20 12z" fill="${c}"/>
          <path d="M100 30c22 0 36 18 36 44 0 28-16 48-36 48s-36-20-36-48c0-26 14-44 36-44z" fill="${c}"/>
          <path d="M100 30c22 0 36 18 36 44 0 28-16 48-36 48 13-9 21-26 21-48s-8-38-21-44z" fill="rgba(255,255,255,.07)"/>
          ${eyeSlit(84, "#e8eef7")}${eyeSlit(116, "#e8eef7")}
          <path d="M84 106q16 8 32 0M100 92v12" fill="none" stroke="${trim}" stroke-width="3" stroke-linecap="round"/>
          <path d="M70 62q8-14 22-18M130 62q-8-14-22-18" fill="none" stroke="${trim}" stroke-width="3" opacity=".8"/>`;
      }
      case "spider":
        return `<path d="M100 30c22 0 36 18 36 44 0 28-16 48-36 48s-36-20-36-48c0-26 14-44 36-44z" fill="#c81e2b"/>
          <g stroke="rgba(60,10,10,.55)" stroke-width="2.2" fill="none"><circle cx="100" cy="78" r="16"/><circle cx="100" cy="78" r="30"/><circle cx="100" cy="78" r="44"/><path d="M100 30v92M64 78h72M74 44l52 68M126 44l-52 68"/></g>
          <path d="M70 82q12-14 24-4-2 14-14 16-9-2-10-12zM130 82q-12-14-24-4 2 14 14 16 9-2 10-12z" fill="#fff" stroke="#14141c" stroke-width="4"/>`;
      case "deadpool":
        return `<path d="M100 30c22 0 36 18 36 44 0 28-16 48-36 48s-36-20-36-48c0-26 14-44 36-44z" fill="#a31621"/>
          <path d="M68 66q16-12 28 0-2 20-14 24-13-4-14-24zM132 66q-16-12-28 0 2 20 14 24 13-4 14-24z" fill="#14141c"/>
          ${eyeSlit(83, "#fff")}${eyeSlit(117, "#fff")}
          <path d="M100 30v92" stroke="rgba(0,0,0,.35)" stroke-width="3"/>`;
      case "daredevil":
        return `<path d="M76 42l-8-20 18 10zM124 42l8-20-18 10z" fill="#7f1d1d"/>
          <path d="M62 112c-4-42 12-66 38-66s42 24 38 66l-16 6c2-22 0-36-7-44-9-6-21-6-30 0-7 8-9 22-7 44z" fill="#7f1d1d"/>
          ${eyeSlit(84, "#fca5a5")}${eyeSlit(116, "#fca5a5")}`;
      case "wolverine":
        return `<path d="M66 88C58 58 62 34 74 22l10 16c5-3 27-3 32 0l10-16c12 12 16 36 8 66l-15 4c1-15-1-25-6-31-8-5-18-5-26 0-5 6-7 16-6 31z" fill="#b8860b"/>
          <path d="M74 22l10 16c-8 2-14 8-17 16-4-12-1-24 7-32zM126 22l-10 16c8 2 14 8 17 16 4-12 1-24-7-32z" fill="#17171f"/>
          ${eyeSlit(84, "#fff")}${eyeSlit(116, "#fff")}`;
      case "moon":
        return `<path d="M58 128c-8-52 8-94 42-94s50 42 42 94l-18 10c4-34 0-58-8-72-9-7-23-7-32 0-8 14-12 38-8 72z" fill="#e8e6df"/>
          <path d="M100 40c18 0 30 15 30 36 0 24-13 42-30 42s-30-18-30-42c0-21 12-36 30-36z" fill="#26262e"/>
          ${eyeSlit(85, "#f8fafc")}${eyeSlit(115, "#f8fafc")}
          <path d="M112 30a13 13 0 1 0 6 20 10 10 0 0 1-6-20z" fill="#b8b4a8"/>`;
      case "ant": case "wasp": {
        const c = s.mask === "ant" ? "#b91c1c" : "#17171f", trim = s.mask === "ant" ? "#c8d3e6" : "#d9a441";
        return `<path d="M78 40q-14-22-30-26M122 40q14-22 30-26" fill="none" stroke="${trim}" stroke-width="5" stroke-linecap="round"/>
          <circle cx="46" cy="13" r="6" fill="${trim}"/><circle cx="154" cy="13" r="6" fill="${trim}"/>
          <path d="M100 32c21 0 34 17 34 42 0 27-15 46-34 46s-34-19-34-46c0-25 13-42 34-42z" fill="${c}"/>
          <path d="M72 66q28-14 56 0l-4 30q-24 12-48 0z" fill="#9fb6cc" opacity=".9"/>
          ${eyeSlit(85, "#123")}${eyeSlit(115, "#123")}
          <path d="M88 108h24" stroke="${trim}" stroke-width="5" stroke-linecap="round"/>`;
      }
      case "horns": case "smallhorns": {
        const big = s.mask === "horns";
        const horn = big
          ? `<path d="M72 46C52 40 40 22 44 4c14 12 26 16 38 14-8 8-12 18-10 28zM128 46c20-6 32-24 28-42-14 12-26 16-38 14 8 8 12 18 10 28z" fill="#d9a441"/>`
          : `<path d="M74 44c-12-4-18-14-16-26 8 8 16 11 24 10-5 5-8 10-8 16z" fill="#d9a441"/>`;
        return horn + `<path d="M64 66c2-20 16-32 36-32s34 12 36 32l-12 4c-2-10-6-16-12-20-7-4-17-4-24 0-6 4-10 10-12 20z" fill="#b8912f"/>`;
      }
      case "antlers":
        return `<g stroke="#101418" stroke-width="7" fill="none" stroke-linecap="round">
          <path d="M76 44C58 34 48 18 50 2M64 30l-16-6M58 18l-14-12"/>
          <path d="M124 44c18-10 28-26 26-42M136 30l16-6M142 18l14-12"/></g>
          <path d="M64 66c2-20 16-32 36-32s34 12 36 32l-12 4c-2-10-6-16-12-20-7-4-17-4-24 0-6 4-10 10-12 20z" fill="#101418"/>`;
      case "tiara":
        return `<path d="M68 66l10-26 12 14 10-20 10 20 12-14 10 26-14 8c-11-6-25-6-36 0z" fill="#991b1b" stroke="#fca5a5" stroke-width="2"/>`;
      case "domino":
        return `<path d="M66 72q34-16 68 0l-4 20q-30 10-60 0z" fill="#1d4ed8"/>${eyeSlit(84, "#fff")}${eyeSlit(116, "#fff")}`;
      case "vision":
        return `<path d="M72 52q28-16 56 0M70 76q30-14 60 0" fill="none" stroke="rgba(0,0,0,.35)" stroke-width="3"/>
          <path d="M100 38l9 12-9 12-9-12z" fill="#fbbf24" stroke="#fff3c4" stroke-width="2"/>`;
      case "nebula":
        return `<path d="M64 78c0-26 15-44 36-44s36 18 36 44l-14 2c0-16-4-26-12-32-6-4-14-4-20 0-8 6-12 16-12 32z" fill="#5b6b8c"/>
          <path d="M100 34v30M78 44q10 8 22 8" stroke="rgba(0,0,0,.4)" stroke-width="3" fill="none"/>
          <circle cx="128" cy="86" r="7" fill="#94a3b8"/>`;
      case "fin":
        return `<path d="M92 48c-2-26 2-42 12-54 6 18 4 38-4 54z" fill="#c81e2b"/>`;
      case "dome":
        return `<circle cx="100" cy="76" r="46" fill="rgba(190,230,220,.35)" stroke="rgba(220,255,245,.8)" stroke-width="3"/>
          <path d="M72 48a34 34 0 0 1 26-14" fill="none" stroke="rgba(255,255,255,.85)" stroke-width="6" stroke-linecap="round"/>
          <ellipse cx="100" cy="122" rx="30" ry="8" fill="#b8912f"/>`;
      case "vulture":
        return `<path d="M100 32c20 0 33 16 33 40 0 26-14 44-33 44s-33-18-33-44c0-24 13-40 33-40z" fill="#3f4a3a"/>
          <path d="M70 70q30-14 60 0l-6 26q-24 10-48 0z" fill="#a8c686"/>
          ${eyeSlit(85, "#123")}${eyeSlit(115, "#123")}
          <path d="M92 106q8 8 16 0" fill="none" stroke="#d9f99d" stroke-width="4" stroke-linecap="round"/>`;
      case "galactus":
        return `<path d="M50 110V28l20-24 12 22c12-5 24-5 36 0l12-22 20 24v82l-22 10c3-26 1-44-7-56-13-8-29-8-42 0-8 12-10 30-7 56z" fill="#5b21b6" stroke="#8b7fd4" stroke-width="3"/>
          <path d="M58 34l16-22 10 18M142 34l-16-22-10 18" fill="none" stroke="#7c5cd6" stroke-width="5"/>
          ${eyeSlit(84, "#fde68a")}${eyeSlit(116, "#fde68a")}`;
      case "kang":
        return `<path d="M62 92c-2-36 14-58 38-58s40 22 38 58l-16 6c2-18 0-30-6-38-9-7-23-7-32 0-6 8-8 20-6 38z" fill="#14532d"/>
          <path d="M84 44q16-8 32 0" fill="none" stroke="#7c5cd6" stroke-width="5" stroke-linecap="round"/>`;
      default: return "";
    }
  }

  function accessorySvg(s) {
    switch (s.acc) {
      case "shield":
        return `<g transform="translate(158 152)"><circle r="34" fill="#b91c1c" stroke="#0a0a12" stroke-width="4"/><circle r="24" fill="#f4f1ea"/><circle r="15" fill="#1d4ed8"/><path d="M0-11l3.4 7 7.6.8-5.6 5.2 1.5 7.5L0 5.6l-6.9 3.9 1.5-7.5L-11-3.2l7.6-.8z" fill="#fff"/></g>`;
      case "hammer":
        return `<g transform="translate(162 128) rotate(18)"><rect x="-30" y="-34" width="60" height="30" rx="6" fill="#aebdd1" stroke="#0a0a12" stroke-width="3.5"/><rect x="-6" y="-4" width="12" height="52" rx="5" fill="#8a5a33"/><path d="M-22-19h44" stroke="#5b6b7f" stroke-width="4"/></g>
          <path d="M132 84l-10 18h12l-14 24" fill="none" stroke="#fde68a" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`;
      case "bow":
        return `<path d="M158 62q24 48 0 96" fill="none" stroke="#2b2118" stroke-width="6" stroke-linecap="round"/><path d="M158 62v96" stroke="#e8eef7" stroke-width="2"/><path d="M132 110h52M172 102l12 8-12 8" fill="none" stroke="#d9a441" stroke-width="4" stroke-linecap="round"/>`;
      case "sword":
        return `<g transform="translate(164 140) rotate(24)"><path d="M0-62l7 14v44h-14V-48z" fill="#dbe6f2" stroke="#0a0a12" stroke-width="3"/><rect x="-16" y="-4" width="32" height="8" rx="3" fill="#b8912f"/><rect x="-4" y="4" width="8" height="26" rx="4" fill="#3a2a1c"/></g>`;
      case "spear":
        return `<path d="M170 40v150" stroke="#8a5a33" stroke-width="6" stroke-linecap="round"/><path d="M170 14l10 28h-20z" fill="#dbe6f2" stroke="#0a0a12" stroke-width="3"/>`;
      case "dagger": case "daggers":
        return `<g transform="translate(162 146) rotate(30)"><path d="M0-40l6 12v26h-12V-28z" fill="#dbe6f2" stroke="#0a0a12" stroke-width="3"/><rect x="-4" y="-2" width="8" height="24" rx="4" fill="#14532d"/></g>` +
          (s.acc === "daggers" ? `<g transform="translate(38 146) rotate(-30)"><path d="M0-40l6 12v26h-12V-28z" fill="#dbe6f2" stroke="#0a0a12" stroke-width="3"/><rect x="-4" y="-2" width="8" height="24" rx="4" fill="#7f1d1d"/></g>` : "");
      case "batons":
        return `<path d="M150 176l34-44M44 182l-22-40" stroke="#c8d3e6" stroke-width="7" stroke-linecap="round"/><circle cx="150" cy="176" r="7" fill="#f87171"/><circle cx="44" cy="182" r="7" fill="#f87171"/>`;
      case "billy":
        return `<path d="M148 180l30-52" stroke="#b91c1c" stroke-width="8" stroke-linecap="round"/><circle cx="148" cy="180" r="7" fill="#fca5a5"/>`;
      case "repulsor":
        return `<circle cx="164" cy="158" r="17" fill="${s.suit}" stroke="#0a0a12" stroke-width="3.5"/><circle cx="164" cy="158" r="9" fill="#bfe9ff"/><circle cx="164" cy="158" r="17" fill="none" stroke="rgba(140,220,255,.55)" stroke-width="7"/>`;
      case "glowfist":
        return `<circle cx="162" cy="156" r="15" fill="${s.skin}" stroke="#0a0a12" stroke-width="3"/><circle cx="162" cy="156" r="21" fill="none" stroke="rgba(253,224,71,.75)" stroke-width="6" stroke-dasharray="7 6"/>`;
      case "gauntlets":
        return `<g fill="#2e1065" stroke="#d9a441" stroke-width="3"><path d="M146 138q22 4 24 26l-24 10q-10-18 0-36z"/><path d="M54 138q-22 4-24 26l24 10q10-18 0-36z"/></g>`;
      case "gauntlet":
        return `<g transform="translate(156 140)"><path d="M-16 44V-6q0-16 16-16t16 16v50z" fill="#c9a227" stroke="#0a0a12" stroke-width="3.5"/>
          ${[[-11, -26, "#f59e0b"], [0, -32, "#3b82f6"], [11, -26, "#ef4444"], [-11, -8, "#a855f7"], [0, -12, "#22c55e"], [11, -8, "#facc15"]].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="6.5" fill="${c}" stroke="#fff3c4" stroke-width="1.6"/>`).join("")}
          <path d="M-16 18h32M-16 32h32" stroke="rgba(0,0,0,.3)" stroke-width="3"/></g>`;
      case "claws": case "claws3":
        return `<g stroke="#e8eef7" stroke-width="5" stroke-linecap="round"><path d="M150 168l30-26M156 178l34-16M158 188l32-4"/></g>` +
          (s.acc === "claws3" ? `<g stroke="#e8eef7" stroke-width="5" stroke-linecap="round"><path d="M50 168L20 142M44 178L10 162M42 188l-32-4"/></g>` : "");
      case "web":
        return `<g stroke="rgba(255,255,255,.8)" stroke-width="2.4" fill="none"><path d="M4 196l44-40M4 196l58-22M4 196l24-58"/><path d="M24 176q12-8 26-6M34 160q14-10 30-6"/></g>`;
      case "magic":
        return `<g fill="none" stroke="#f59e0b" stroke-width="4"><circle cx="160" cy="150" r="24"/><circle cx="160" cy="150" r="15" stroke-dasharray="6 5"/><path d="M160 126v48M136 150h48"/></g>
          <g fill="none" stroke="#fbbf24" stroke-width="3.4" opacity=".85"><circle cx="40" cy="162" r="17"/><circle cx="40" cy="162" r="10" stroke-dasharray="5 4"/></g>`;
      case "chaos":
        return `<circle cx="160" cy="150" r="20" fill="rgba(239,68,68,.35)"/><circle cx="160" cy="150" r="11" fill="#ef4444"/><path d="M146 132q-8-12-2-24M174 132q8-12 2-24" fill="none" stroke="#f87171" stroke-width="4" stroke-linecap="round"/>
          <circle cx="40" cy="164" r="13" fill="rgba(239,68,68,.3)"/><circle cx="40" cy="164" r="7" fill="#f87171"/>`;
      case "rings":
        return `${[0, 1, 2].map(i => `<circle cx="${156 + i * 4}" cy="${128 + i * 20}" r="15" fill="none" stroke="#d9a441" stroke-width="6"/>`).join("")}
          ${[0, 1].map(i => `<circle cx="${44 - i * 4}" cy="${138 + i * 20}" r="14" fill="none" stroke="#d9a441" stroke-width="6"/>`).join("")}`;
      case "rope":
        return `<path d="M158 118q30 26 8 52-18 20-40 8" fill="none" stroke="#d9a441" stroke-width="5" stroke-linecap="round"/><circle cx="158" cy="118" r="8" fill="none" stroke="#d9a441" stroke-width="5"/>`;
      case "arrow":
        return `<path d="M138 96q34-30 54-16" fill="none" stroke="#f87171" stroke-width="4" stroke-linecap="round"/><path d="M182 68l14 10-16 6z" fill="#e8eef7"/>`;
      case "blasters":
        return `<g fill="#2b2f38" stroke="#0a0a12" stroke-width="3"><rect x="146" y="138" width="34" height="14" rx="5" transform="rotate(-18 163 145)"/><rect x="20" y="150" width="34" height="14" rx="5" transform="rotate(18 37 157)"/></g><circle cx="182" cy="134" r="5" fill="#fbbf24"/><circle cx="18" cy="146" r="5" fill="#fbbf24"/>`;
      case "biggun":
        return `<g transform="translate(150 146) rotate(-14)"><rect x="-8" y="-12" width="58" height="24" rx="8" fill="#374151" stroke="#0a0a12" stroke-width="3.5"/><rect x="44" y="-6" width="18" height="12" rx="4" fill="#17171f"/><circle cx="14" cy="0" r="7" fill="#f59e0b"/></g>`;
      case "crescents":
        return `<path d="M168 122a17 17 0 1 0 8 26 13 13 0 0 1-8-26zM36 140a14 14 0 1 0 7 21 11 11 0 0 1-7-21z" fill="#d8d4c8" stroke="#8a8578" stroke-width="2.5"/>`;
      case "hardlight":
        return `<path d="M150 128q30 6 30 34t-30 34q-12-34 0-68z" fill="rgba(87,200,255,.4)" stroke="#57c8ff" stroke-width="4"/>`;
      case "stretch":
        return `<path d="M146 152q26-2 36-20" fill="none" stroke="${s.suit}" stroke-width="17" stroke-linecap="round"/><path d="M178 136q14-10 16-28" fill="none" stroke="${s.skin}" stroke-width="13" stroke-linecap="round"/><circle cx="194" cy="104" r="10" fill="${s.skin}"/>`;
      case "bubble":
        return `<circle cx="158" cy="140" r="30" fill="rgba(147,197,253,.28)" stroke="rgba(191,219,254,.9)" stroke-width="3.5"/><path d="M140 122a22 22 0 0 1 16-10" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`;
      case "flames":
        return `<path d="M162 118c4 14 16 18 16 34a16 16 0 0 1-32 0c0-10 6-15 9-22 1 6 4 9 7 10-1-8 0-16 0-22z" fill="#f97316"/><path d="M162 136c2 8 9 10 9 18a9 9 0 0 1-18 0c0-6 4-9 5-13 1 3 2 5 4 6 0-4 0-8 0-11z" fill="#fbbf24"/>`;
      case "katanas":
        return `<path d="M52 130L22 66M148 130l30-64" stroke="#dbe6f2" stroke-width="6" stroke-linecap="round"/><path d="M52 130l10 18M148 130l-10 18" stroke="#17171f" stroke-width="8" stroke-linecap="round"/>`;
      case "eyebeams":
        return `<circle cx="84" cy="80" r="7" fill="#fde047"/><circle cx="116" cy="80" r="7" fill="#fde047"/><path d="M78 88L40 150M122 88l38 62" stroke="rgba(253,224,71,.55)" stroke-width="5" stroke-linecap="round"/>`;
      case "transmut":
        return `<g fill="#fde68a">${[[158, 124], [176, 146], [152, 164], [184, 120]].map(([x, y]) => `<path d="M${x} ${y - 10}l3 7 7 1-5 5 1 7-6-4-6 4 1-7-5-5 7-1z"/>`).join("")}</g>`;
      case "smoke":
        return `<g fill="rgba(167,243,208,.4)"><circle cx="156" cy="168" r="20"/><circle cx="182" cy="150" r="15"/><circle cx="40" cy="176" r="16"/></g>`;
      case "starportal":
        return `<path d="M162 104l7 18 19 2-14 13 4 19-16-10-16 10 4-19-14-13 19-2z" fill="rgba(87,200,255,.5)" stroke="#bfe9ff" stroke-width="3.5"/>`;
      case "cosmic":
        return `<g fill="#ddd6fe">${[[30, 60], [170, 50], [184, 110], [22, 130]].map(([x, y]) => `<path d="M${x} ${y - 9}l2.6 6.4L39 59l-6.4 2.6L30 68l-2.6-6.4L21 59l6.4-2.6z" transform="translate(${x - 30} ${y - 60})"/>`).join("")}</g>`;
      case "void":
        return `<circle cx="164" cy="148" r="22" fill="#0a0a12"/><circle cx="164" cy="148" r="22" fill="none" stroke="#facc15" stroke-width="3" stroke-dasharray="6 6"/>`;
      case "fists":
        return `<circle cx="158" cy="160" r="20" fill="${s.skin}" stroke="rgba(0,0,0,.3)" stroke-width="3.5"/><circle cx="42" cy="166" r="18" fill="${s.skin}" stroke="rgba(0,0,0,.3)" stroke-width="3.5"/>`;
      default: return "";
    }
  }

  function creatureHead(s) {
    if (s.creature === "tree")
      return `<path d="M72 122c-6-34-2-66 10-84l6 14 8-22 8 18 8-20 8 22 8-14c12 18 16 50 10 84-18 10-48 10-66 0z" fill="#6b4a2c"/>
        <path d="M84 60v52M100 52v64M116 60v52" stroke="rgba(0,0,0,.35)" stroke-width="4" fill="none"/>
        <g fill="#57a639">${[[66, 40], [84, 26], [104, 22], [124, 30], [136, 46]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="13" ry="8" transform="rotate(-24 ${x} ${y})"/>`).join("")}</g>
        <circle cx="86" cy="84" r="6" fill="#fde68a"/><circle cx="114" cy="84" r="6" fill="#fde68a"/>
        <path d="M88 106q12 7 24 0" fill="none" stroke="#3f2d1a" stroke-width="4" stroke-linecap="round"/>`;
    if (s.creature === "raccoon")
      return `<path d="M70 52L58 20l30 14zM130 52l12-32-30 14z" fill="#6b5636"/><path d="M72 46l-6-16 16 8zM128 46l6-16-16 8z" fill="#3a2d1c"/>
        <path d="M100 34c22 0 36 17 36 40 0 26-16 46-36 46s-36-20-36-46c0-23 14-40 36-40z" fill="#8a7350"/>
        <path d="M66 74q16-14 34-6 18-8 34 6-4 18-20 20-8-6-14-6t-14 6q-16-2-20-20z" fill="#3a2d1c"/>
        <circle cx="84" cy="80" r="5" fill="#f8fafc"/><circle cx="116" cy="80" r="5" fill="#f8fafc"/>
        <ellipse cx="100" cy="104" rx="17" ry="13" fill="#d8c6a8"/><ellipse cx="100" cy="98" rx="7" ry="5" fill="#241a10"/>
        <path d="M100 103v6M100 109q-7 6-14 2M100 109q7 6 14 2" fill="none" stroke="#241a10" stroke-width="3" stroke-linecap="round"/>`;
    if (s.creature === "robot")
      return `<path d="M100 30c21 0 34 17 34 42 0 27-15 48-34 48s-34-21-34-48c0-25 13-42 34-42z" fill="#9aa7b8"/>
        <path d="M100 30c21 0 34 17 34 42 0 27-15 48-34 48 12-10 19-27 19-48s-7-36-19-42z" fill="rgba(0,0,0,.14)"/>
        <path d="M70 66q14-10 28-2M102 64q14-8 28 2" fill="none" stroke="#4b5563" stroke-width="5" stroke-linecap="round"/>
        <circle cx="84" cy="80" r="6" fill="#ef4444"/><circle cx="116" cy="80" r="6" fill="#ef4444"/>
        <path d="M82 104h36M88 104v12M100 104v12M112 104v12" stroke="#374151" stroke-width="4" fill="none"/>
        <path d="M100 30v-12M92 18h16" stroke="#6b7280" stroke-width="5" stroke-linecap="round"/>`;
    if (s.creature === "rock")
      return `<path d="M66 60l14-24 24-8 24 10 12 24-6 44-20 18H88L68 104z" fill="#c2611b"/>
        <path d="M80 36l8 34-20 34M128 38l-8 32 14 36M88 70h34M88 124l4-54" fill="none" stroke="rgba(90,40,8,.55)" stroke-width="4"/>
        <circle cx="86" cy="82" r="5" fill="#241a10"/><circle cx="116" cy="82" r="5" fill="#241a10"/>
        <path d="M76 70q10-6 20-1M106 69q10-5 20 1" fill="none" stroke="#7a3d10" stroke-width="4.4" stroke-linecap="round"/>
        <path d="M88 108q13 7 26 0" fill="none" stroke="#5f3008" stroke-width="4.4" stroke-linecap="round"/>`;
    return "";
  }

  /* Figura completa (busto) in canvas 200x200 */
  function figure(c) {
    const s = specFor(c);
    const big = s.big ? 1.14 : 1;
    let g = "";
    if (s.wings) g += `<path d="M60 140C34 124 18 100 16 70c20 12 36 32 46 56zM140 140c26-16 42-40 44-70-20 12-36 32-46 56z" fill="${s.wings}" opacity=".88"/>
      <path d="M30 88q16 18 28 38M170 88q-16 18-28 38M26 108q14 12 26 26M174 108q-14 12-26 26" fill="none" stroke="rgba(0,0,0,.28)" stroke-width="3.6"/>`;
    if (s.cape) g += `<path d="M52 118C36 150 30 176 34 200h132c4-24-2-50-18-82-30 14-66 14-96 0z" fill="${s.cape}"/>
      <path d="M52 118C36 150 30 176 34 200h30c-6-30-4-56 4-76z" fill="rgba(0,0,0,.18)"/>`;
    /* torso */
    const tw = s.big ? 78 : 66;
    g += `<path d="M${100 - tw} 200C${100 - tw + 4} 158 66 134 100 134c34 0 ${tw - 4} 24 ${tw} 66z" fill="${s.suit}"/>
      <path d="M${100 - tw} 200C${100 - tw + 4} 158 66 134 100 134l-6 66z" fill="rgba(255,255,255,.07)"/>`;
    /* spalle / braccia */
    g += `<ellipse cx="${100 - tw + 8}" cy="152" rx="17" ry="24" fill="${shade(s.suit.startsWith("#") ? s.suit : "#333333", 0.82)}" transform="rotate(14 ${100 - tw + 8} 152)"/>
      <ellipse cx="${100 + tw - 8}" cy="152" rx="17" ry="24" fill="${shade(s.suit.startsWith("#") ? s.suit : "#333333", 0.82)}" transform="rotate(-14 ${100 + tw - 8} 152)"/>`;
    if (s.metalArm) g += `<path d="M142 128q28 10 32 52l-26 10q-10-34-6-62z" fill="#aebdd1"/><path d="M148 148h24M150 164h22" stroke="rgba(0,0,0,.35)" stroke-width="3.4"/>`;
    /* petto */
    if (s.bare) g += `<path d="M70 140q30-12 60 0-4 30-30 40-26-10-30-40z" fill="${s.skin}"/><path d="M100 148v26M78 156q10 8 22 6M122 156q-10 8-22 6" fill="none" stroke="rgba(0,0,0,.3)" stroke-width="3.4"/>`;
    else if (s.tie) g += `<path d="M82 134h36l-8 40h-20z" fill="#f8fafc"/><path d="M96 136h8l4 30-8 12-8-12z" fill="${s.suit2}"/><path d="M82 134l18 16 18-16-6-6H88z" fill="rgba(0,0,0,.14)"/>`;
    else if (s.vest) g += `<path d="M66 138h68l6 62H60z" fill="#3f4a3a"/><path d="M74 152h24M102 152h24M74 172h24M102 172h24" stroke="rgba(0,0,0,.4)" stroke-width="4"/>`;
    else {
      g += `<path d="M72 138q28-10 56 0l6 62H66z" fill="${shade(s.suit.startsWith("#") ? s.suit : "#333333", 1.18)}"/>
        <path d="M66 142l14 6-4 52H58zM134 142l-14 6 4 52h18z" fill="${s.suit2}"/>
        <path d="M84 132l16 20 16-20-8-6h-16z" fill="rgba(0,0,0,.22)"/>`;
      if (s.armor) g += `<path d="M64 150q36-14 72 0M66 176q34-12 68 0" fill="none" stroke="rgba(255,255,255,.28)" stroke-width="4"/>
        <circle cx="58" cy="140" r="13" fill="${s.suit2}"/><circle cx="142" cy="140" r="13" fill="${s.suit2}"/>`;
      if (s.jacket) g += `<path d="M64 136l22 10-6 54H54zM136 136l-22 10 6 54h26z" fill="${s.suit2}"/>`;
      if (s.coat) g += `<path d="M60 134l26 14-8 52H48zM140 134l-26 14 8 52h30z" fill="${shade(s.suit.startsWith("#") ? s.suit : "#333333", 0.75)}"/>`;
      if (s.collar) g += `<path d="M66 138q-6-34 12-48 6 16 22 20 16-4 22-20 18 14 12 48-34-12-68 0z" fill="${s.cape || "#991b1b"}"/>`;
    }
    if (s.emblem && !s.bare) g += emblem(s.emblem, s.emblemColor || "#fff", 100, 172, 0.34);
    if (s.necklace) g += `<path d="M78 128q22 14 44 0" fill="none" stroke="#c4b5fd" stroke-width="4" stroke-dasharray="2 7" stroke-linecap="round"/>`;
    if (s.ringsNeck) g += `<path d="M76 124q24 16 48 0M74 134q26 18 52 0" fill="none" stroke="#d9a441" stroke-width="5"/>`;
    /* collo e testa */
    g += `<rect x="88" y="104" width="24" height="34" rx="8" fill="${shade(s.skin.startsWith("#") ? s.skin : "#d99a68", 0.88)}"/>`;
    if (s.creature) g += creatureHead(s);
    else {
      g += faceSvg(s);
      if (!s.mask || ["horns", "smallhorns", "antlers", "tiara", "domino", "nebula", "fin", "dome", "galactus", "kang"].includes(s.mask))
        g += hairSvg((s.hair || ["short"])[0], (s.hair || [])[1] || "#2b2118");
      g += maskSvg(s);
      if (s.antennae) g += `<path d="M86 40q-10-24-26-30M114 40q10-24 26-30" fill="none" stroke="#d99a68" stroke-width="4.4" stroke-linecap="round"/><circle cx="58" cy="9" r="6" fill="#fde68a"/><circle cx="142" cy="9" r="6" fill="#fde68a"/>`;
    }
    g += accessorySvg(s);
    return `<g transform="translate(100 200) scale(${big}) translate(-100 -200)">${g}</g>`;
  }

  const halftone = (x, y, cols, rows, gap, r, color, opacity) => {
    let d = "";
    for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++)
      d += `<circle cx="${x + i * gap}" cy="${y + j * gap}" r="${r}" fill="${color}" opacity="${opacity}"/>`;
    return d;
  };
  const rays = (cx, cy, r, color, opacity) => {
    let d = "";
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2, b = a + 0.16;
      d += `<path d="M${cx} ${cy}L${cx + Math.cos(a) * r} ${cy + Math.sin(a) * r}L${cx + Math.cos(b) * r} ${cy + Math.sin(b) * r}z" fill="${color}" opacity="${opacity}"/>`;
    }
    return d;
  };

  const portraitCache = new Map();
  function portrait(c, label) {
    if (portraitCache.has(c.id)) return portraitCache.get(c.id);
    const id = "umg" + (++uid);
    const [raw1, c2] = c.colors || ["#374151", "#17171f"];
    const lum = h => { const n = parseInt(String(h).replace("#", ""), 16); return isNaN(n) ? 0 : (0.3 * (n >> 16) + 0.59 * ((n >> 8) & 255) + 0.11 * (n & 255)); };
    const c1 = lum(raw1) > 165 ? shade(raw1, 0.42) : raw1;
    const svg = `<svg viewBox="0 0 200 200" role="img" aria-label="${esc(label || ("Illustrazione originale di " + c.name))}" preserveAspectRatio="xMidYMid slice">
      <defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="${esc(c1)}"/><stop offset="1" stop-color="#0d0d18"/></linearGradient></defs>
      <rect width="200" height="200" fill="url(#${id})"/>
      ${rays(100, 92, 150, "#ffffff", 0.07)}
      <circle cx="100" cy="92" r="62" fill="none" stroke="${esc(c2)}" stroke-width="3" opacity=".65"/>
      <circle cx="100" cy="92" r="52" fill="rgba(255,255,255,.08)"/>
      ${halftone(8, 10, 6, 5, 13, 2.4, "#ffffff", 0.28)}
      ${halftone(140, 150, 5, 4, 13, 2.4, "#ffffff", 0.2)}
      ${figure(c)}
      <rect width="200" height="200" fill="none" stroke="rgba(0,0,0,.35)" stroke-width="4"/>
    </svg>`;
    portraitCache.set(c.id, svg);
    return svg;
  }

  /* Scena hero: schieramento illustrato originale */
  function heroScene(charsById) {
    const pick = id => charsById.get(id);
    const lineup = [
      ["bruce-banner", 600, 44, 2.15],
      ["carol-danvers", 104, 214, 1.5],
      ["t-challa", 238, 240, 1.58],
      ["natasha-romanoff", 372, 262, 1.5],
      ["steve-rogers", 482, 210, 1.72],
      ["tony-stark", 652, 202, 1.8],
      ["thor", 788, 222, 1.68],
      ["stephen-strange", 932, 254, 1.54],
      ["wanda-maximoff", 1058, 238, 1.52],
      ["peter-parker", 588, 352, 1.18],
    ].filter(([id]) => pick(id));
    const skyline = (base, h, color, seed) => {
      let d = `M0 ${base}`, x = 0, i = 0;
      while (x < 1200) {
        const w = 46 + ((seed * (i + 3)) % 54), bh = h * (0.45 + ((seed * (i + 7)) % 55) / 100);
        d += `L${x} ${base - bh}L${x + w} ${base - bh}L${x + w} ${base}`;
        x += w + 6; i++;
      }
      return `<path d="${d}L1200 ${base}z" fill="${color}"/>`;
    };
    const windows = (() => {
      let d = "";
      for (let i = 0; i < 90; i++) {
        const x = (i * 137) % 1180 + 8, y = 392 + ((i * 53) % 118);
        d += `<rect x="${x}" y="${y}" width="5" height="7" fill="#ffd98a" opacity="${0.35 + (i % 5) * 0.12}"/>`;
      }
      return d;
    })();
    const id = "umhero" + (++uid);
    return `<svg viewBox="0 0 1200 620" role="img" aria-label="Illustrazione originale: gli eroi dei film schierati davanti alla città, con un portale cosmico nel cielo" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id="${id}s" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#101a3d"/><stop offset=".55" stop-color="#3a1030"/><stop offset="1" stop-color="#7a1020"/>
        </linearGradient>
        <radialGradient id="${id}p" cx=".5" cy=".5" r=".5">
          <stop offset="0" stop-color="#fff7d6"/><stop offset=".45" stop-color="#f2b705"/><stop offset=".75" stop-color="#e62429" stop-opacity=".55"/><stop offset="1" stop-color="#e62429" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <rect width="1200" height="620" fill="url(#${id}s)"/>
      ${rays(600, 210, 640, "#ffffff", 0.05)}
      <g fill="#fff">${Array.from({ length: 70 }, (_, i) => `<circle cx="${(i * 173) % 1200}" cy="${(i * 61) % 300}" r="${1 + (i % 3) * 0.7}" opacity="${0.35 + (i % 4) * 0.16}"/>`).join("")}</g>
      <circle cx="600" cy="205" r="235" fill="url(#${id}p)"/>
      <circle cx="600" cy="205" r="150" fill="none" stroke="#ffd98a" stroke-width="5" stroke-dasharray="16 12" opacity=".8" class="spin-slow"/>
      <circle cx="600" cy="205" r="112" fill="none" stroke="#57c8ff" stroke-width="4" stroke-dasharray="8 10" opacity=".7" class="spin-rev"/>
      <circle cx="132" cy="96" r="42" fill="#f4ead2"/><circle cx="118" cy="84" r="38" fill="#16204a" opacity=".55"/>
      ${halftone(24, 24, 9, 6, 20, 3.4, "#ffffff", 0.22)}
      ${halftone(1010, 380, 9, 6, 20, 3.4, "#ffffff", 0.16)}
      ${skyline(500, 200, "#141a33", 37)}
      ${windows}
      ${skyline(548, 120, "#0a0d1e", 53)}
      ${lineup.map(([cid, x, y, sc]) =>
        `<g transform="translate(${x} ${y}) scale(${sc}) translate(-100 0)">${figure(pick(cid))}</g>`).join("")}
      <path d="M0 620L0 586q180-26 360-12 240 18 480 4 200-12 360 6v36z" fill="#07070f"/>
      <path d="M0 586q180-26 360-12 240 18 480 4 200-12 360 6" fill="none" stroke="#e62429" stroke-width="5"/>
    </svg>`;
  }

  /* Copertine titoli: scena illustrata originale per tema + protagonista */
  const THEME = [
    [/wakanda|panther/, "savana"], [/thor|loki|ragnarok|love-thunder/, "nordico"],
    [/guardians|marvels|captain-marvel|eternals|infinity|galactus|fantastic/, "spazio"],
    [/strange|wandavision|agatha|moon-knight|werewolf|shang-chi/, "magia"],
    [/ant-man|quantumania|wasp/, "quantico"], [/what-if|no-way-home|multiverse|deadpool|zombies/, "multiverso"],
    [/hulk|she-hulk/, "laboratorio"], [/hawkeye|echo|daredevil|punisher|jessica|luke|iron-fist|defenders|fisk|born-again/, "citta-notte"],
    [/spider|homecoming|far-from|brand-new|friendly/, "citta"],
    [/avengers|civil-war|endgame|doomsday|thunderbolts|age-ultron/, "battaglia"],
    [/captain-america|first-avenger|winter-soldier|falcon|brave-new|agent-carter/, "scudo"],
    [/iron-man|ironheart|armor/, "officina"], [/x-men|logan/, "scuola"],
    [/venom/, "citta-notte"], [/secret-invasion|agents-of-shield/, "spionaggio"],
    [/ms-marvel|kamala/, "citta"], [/wonder-man/, "cinema"],
  ];
  function coverScene(theme, color) {
    const sky = `<rect width="400" height="225" fill="${shade(color.startsWith("#") ? color : "#374151", 0.62)}"/><rect width="400" height="225" fill="rgba(8,8,20,.38)"/>`;
    switch (theme) {
      case "spazio": return sky + `<circle cx="88" cy="66" r="42" fill="#2a1a5e"/><circle cx="88" cy="66" r="42" fill="none" stroke="#8b7fd4" stroke-width="3"/>
        <ellipse cx="88" cy="74" rx="74" ry="16" fill="none" stroke="#d9a441" stroke-width="5" transform="rotate(-14 88 74)"/>
        <g fill="#fff">${Array.from({ length: 36 }, (_, i) => `<circle cx="${(i * 97) % 400}" cy="${(i * 41) % 170}" r="${1 + (i % 3) * 0.6}" opacity=".8"/>`).join("")}</g>
        <path d="M0 225l70-52 60 30 80-44 70 36 60-24 60 54z" fill="#0d0d1c"/>`;
      case "savana": return sky + `<circle cx="84" cy="58" r="34" fill="#ffd98a"/><circle cx="84" cy="58" r="48" fill="none" stroke="rgba(255,217,138,.5)" stroke-width="4"/>
        <path d="M0 190q90-34 190-18 120 18 210-8v61H0z" fill="#123524"/>
        <path d="M52 196v-52M52 160q-26-20-48-16M52 152q24-24 50-22" stroke="#0a2417" stroke-width="8" fill="none" stroke-linecap="round"/>
        <ellipse cx="52" cy="128" rx="58" ry="15" fill="#14532d"/>
        <path d="M300 196l14-64 14 64zM330 196l10-44 10 44z" fill="#0d2b1c"/>`;
      case "nordico": return sky + `<path d="M0 225l90-130 60 70 70-110 70 90 50-60 60 140z" fill="#16233f"/>
        <path d="M90 95l18 26-18 8-16-10zM220 55l16 24-16 8-15-9z" fill="#e8eef7"/>
        <path d="M40 40q60 34 130 12t150-6" fill="none" stroke="rgba(87,255,190,.55)" stroke-width="10" stroke-linecap="round"/>
        <path d="M60 66q60 28 120 10" fill="none" stroke="rgba(87,200,255,.45)" stroke-width="8" stroke-linecap="round"/>`;
      case "magia": return sky + `<circle cx="92" cy="92" r="58" fill="none" stroke="#f59e0b" stroke-width="5" stroke-dasharray="12 9"/>
        <circle cx="92" cy="92" r="40" fill="none" stroke="#fbbf24" stroke-width="3.5"/>
        <path d="M92 52v80M52 92h80M64 64l56 56M120 64l-56 56" stroke="rgba(251,191,36,.7)" stroke-width="3"/>
        <g fill="#fde68a">${[[180, 40], [220, 80], [150, 150], [60, 180]].map(([x, y]) => `<path d="M${x} ${y - 9}l2.6 6.4L${x + 9} ${y}l-6.4 2.6L${x} ${y + 9}l-2.6-6.4L${x - 9} ${y}l6.4-2.6z"/>`).join("")}</g>
        <path d="M0 225l60-40 70 22 80-34 90 26 100-20v46z" fill="#140d24"/>`;
      case "quantico": return sky + `<g fill="none" stroke="rgba(255,255,255,.55)" stroke-width="3">
        ${[26, 46, 66].map(r => `<circle cx="96" cy="104" r="${r}"/>`).join("")}</g>
        <circle cx="96" cy="104" r="13" fill="#fde68a"/>
        <g fill="#bfe9ff">${[[170, 50], [210, 110], [150, 170], [250, 60], [60, 190]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="7" opacity=".85"/>`).join("")}</g>
        <path d="M0 225q120-40 240-18 90 16 160-6v24z" fill="#1c0f14"/>`;
      case "multiverso": return sky + `<circle cx="92" cy="96" r="62" fill="none" stroke="#57c8ff" stroke-width="6" stroke-dasharray="14 10"/>
        <circle cx="92" cy="96" r="42" fill="rgba(87,200,255,.16)"/><circle cx="92" cy="96" r="24" fill="none" stroke="#f2b705" stroke-width="4" stroke-dasharray="7 7"/>
        <path d="M196 40l10 24 26 3-19 17 6 26-23-14-23 14 6-26-19-17 26-3z" fill="rgba(255,255,255,.8)"/>
        <path d="M0 225l80-36 90 20 110-30 120 26v20z" fill="#0d1226"/>`;
      case "laboratorio": return sky + `<rect x="34" y="36" width="120" height="110" rx="10" fill="rgba(10,30,16,.65)" stroke="#57a639" stroke-width="3.5"/>
        <path d="M58 126V78q0-14 14-14h44q14 0 14 14v48" fill="none" stroke="#a7f3d0" stroke-width="5"/>
        <circle cx="94" cy="66" r="10" fill="#57a639"/><path d="M46 126h96" stroke="#a7f3d0" stroke-width="4"/>
        <path d="M0 225h400v-34H0z" fill="#0c1a10"/>`;
      case "citta-notte": return sky + `<circle cx="330" cy="46" r="26" fill="#f4ead2"/><circle cx="318" cy="38" r="23" fill="rgba(10,10,24,.55)"/>
        <path d="M0 225V120h44v-34h40v44h36V96h48v54h40V84h44v66h38V110h42v40h68v75z" fill="#0a0d1e"/>
        <g fill="#ffd98a">${Array.from({ length: 26 }, (_, i) => `<rect x="${(i * 61) % 380 + 8}" y="${116 + ((i * 37) % 84)}" width="6" height="8" opacity=".85"/>`).join("")}</g>`;
      case "battaglia": return sky + `<circle cx="96" cy="76" r="52" fill="rgba(255,160,60,.35)"/><circle cx="96" cy="76" r="30" fill="rgba(255,210,120,.6)"/>
        <path d="M0 225l50-64 34 34 44-78 40 62 46-44 42 58 44-38 50 44 50-26v52z" fill="#14101e"/>
        <path d="M196 30l-16 34h14l-20 40" fill="none" stroke="#fde68a" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`;
      case "scudo": return sky + `<g opacity=".9"><circle cx="94" cy="96" r="64" fill="#b91c1c"/><circle cx="94" cy="96" r="46" fill="#f4f1ea"/><circle cx="94" cy="96" r="29" fill="#1d4ed8"/>
        <path d="M94 76l6 13 14 1.4-10.4 9.6 3 13.8L94 106l-12.6 7.8 3-13.8L74 90.4 88 89z" fill="#fff"/></g>
        <path d="M0 225h400v-30H0z" fill="#0d1226"/>`;
      case "officina": return sky + `<circle cx="94" cy="94" r="56" fill="none" stroke="#57c8ff" stroke-width="6"/><path d="M94 62l28 48H66z" fill="#bfe9ff"/>
        <g stroke="rgba(255,255,255,.35)" stroke-width="3">${[0, 1, 2, 3].map(i => `<path d="M20 ${176 + i * 12}h180"/>`).join("")}</g>
        <path d="M0 225h400v-26H0z" fill="#160b0e"/>`;
      case "scuola": return sky + `<path d="M30 196V104l64-40 64 40v92z" fill="#1c2440"/><path d="M18 108l76-50 76 50-12 12-64-42-64 42z" fill="#0d1226"/>
        <rect x="82" y="146" width="24" height="50" fill="#f2b705"/><rect x="48" y="122" width="20" height="24" fill="#ffd98a"/><rect x="120" y="122" width="20" height="24" fill="#ffd98a"/>
        <path d="M0 225h400v-28H0z" fill="#0c1420"/>`;
      case "spionaggio": return sky + `<circle cx="94" cy="92" r="54" fill="none" stroke="#e8eef7" stroke-width="5"/><circle cx="94" cy="92" r="34" fill="none" stroke="#e8eef7" stroke-width="3.5"/>
        <path d="M94 56l10 24 26 3-19 17 6 26-23-14-23 14 6-26-19-17 26-3z" fill="#e8eef7" opacity=".9"/>
        <path d="M0 225h400v-30H0z" fill="#0a141c"/>`;
      case "cinema": return sky + `<rect x="30" y="44" width="150" height="104" rx="10" fill="#1c0f14" stroke="#f2b705" stroke-width="4"/>
        <g fill="#ffd98a">${Array.from({ length: 10 }, (_, i) => `<circle cx="${44 + i * 14}" cy="56" r="4"/><circle cx="${44 + i * 14}" cy="136" r="4"/>`).join("")}</g>
        <path d="M92 74l34 22-34 22z" fill="#f4f1ea"/><path d="M0 225h400v-30H0z" fill="#140a10"/>`;
      default: /* citta */
        return sky + `<circle cx="336" cy="48" r="28" fill="#ffd98a"/>
          <path d="M0 225V126h40v-40h38v52h34V104h46v46h38V92h42v58h36V116h40v36h86v73z" fill="#10162c"/>
          <g fill="#ffe9a8">${Array.from({ length: 24 }, (_, i) => `<rect x="${(i * 67) % 380 + 8}" y="${122 + ((i * 43) % 80)}" width="6" height="8" opacity=".9"/>`).join("")}</g>`;
    }
  }
  const coverCache = new Map();
  function cover(t, lead, second) {
    const key = t.id;
    if (coverCache.has(key)) return coverCache.get(key);
    const theme = (THEME.find(([re]) => re.test(t.id)) || [null, "citta"])[1];
    const svg = `<svg viewBox="0 0 400 225" role="img" aria-label="Copertina illustrata originale di ${esc(t.title)}" preserveAspectRatio="xMidYMid slice">
      ${coverScene(theme, t.color || "#374151")}
      ${rays(316, 108, 170, "#ffffff", 0.06)}
      ${halftone(10, 10, 7, 4, 15, 2.6, "#ffffff", 0.25)}
      ${second ? `<g transform="translate(196 62) scale(0.82) translate(-100 0)" opacity=".92">${figure(second)}</g>` : ""}
      ${lead ? `<g transform="translate(316 26) scale(1.02) translate(-100 0)">${figure(lead)}</g>` : ""}
      <rect width="400" height="225" fill="none" stroke="rgba(0,0,0,.4)" stroke-width="5"/>
    </svg>`;
    coverCache.set(key, svg);
    return svg;
  }

  window.UM_ART = { portrait, heroScene, cover, emblem, specFor };
})();
