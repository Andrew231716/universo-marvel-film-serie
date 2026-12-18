// Pacchetto G tappa 3 v7.12: quiz avanzati, statistiche, promemoria uscite.
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
const app = readFileSync(new URL("../js/app.js", import.meta.url), "utf8");
const css = readFileSync(new URL("../css/style.css", import.meta.url), "utf8");
const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
const sw = readFileSync(new URL("../sw.js", import.meta.url), "utf8");
const window = {};
new Function("window", readFileSync(new URL("../js/data-titles.js", import.meta.url), "utf8"))(window);
new Function("window", readFileSync(new URL("../js/data-people.js", import.meta.url), "utf8"))(window);
const titles = window.MARVEL_TITLES, characters = window.MARVEL_CHARACTERS;
const links = window.MARVEL_LINKS, phases = window.MARVEL_PHASES;
assert.equal(titles.length, 90);

// RNG deterministico per domande riproducibili
const seeded = seed => () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };

// --- Quiz: logica pura estratta ed eseguita sui dati veri ---
const qStart = app.indexOf("const QUIZ_CATEGORIES");
const qEnd = app.indexOf("/* Fine logica pura quiz */");
assert.ok(qStart > -1 && qEnd > qStart, "logica pura quiz presente");
const { QUIZ_CATEGORIES, QUIZ_DIFFICULTIES, sanitizeQuizRecords, quizPoolIds, buildQuizQuestions } =
  new Function(app.slice(qStart, qEnd) +
    "; return {QUIZ_CATEGORIES, QUIZ_DIFFICULTIES, sanitizeQuizRecords, quizPoolIds, buildQuizQuestions};")();
assert.deepEqual(Object.keys(QUIZ_CATEGORIES),
  ["personaggi", "film-serie", "fasi-saghe", "collegamenti", "misto"]);
assert.deepEqual(Object.keys(QUIZ_DIFFICULTIES), ["facile", "normale", "difficile"]);
for (const d of Object.values(QUIZ_DIFFICULTIES)) assert.ok(d.desc.length > 10, "difficoltà dichiarata");

// Pool anti-spoiler: visti + prossimo, niente futuro; senza protezione tutto
const allIds = titles.map(t => t.id);
const seen = new Set(titles.slice(0, 12).map(t => t.id));
const pool = quizPoolIds(allIds, seen, titles[12].id, true);
assert.equal(pool.length, 13, "pool protetto = 12 visti + prossimo");
assert.ok(!pool.includes(titles[20].id), "titolo futuro fuori dal pool");
assert.equal(quizPoolIds(allIds, seen, titles[12].id, false).length, 90, "Completi: tutto il catalogo");
assert.equal(quizPoolIds(allIds, new Set(), titles[0].id, true).length, 1, "nessun visto: solo prossimo");

// Ogni categoria+difficoltà: domande valide dai dati, risposta tra le opzioni
for (const cat of Object.keys(QUIZ_CATEGORIES))
  for (const diff of Object.keys(QUIZ_DIFFICULTIES)) {
    const qs = buildQuizQuestions({ titles, characters, links, phases, poolIds: allIds,
      category: cat, difficulty: diff, spoilerComplete: true, rng: seeded(42) });
    assert.ok(qs.length >= 5, `${cat}/${diff}: almeno 5 domande (${qs.length})`);
    assert.ok(qs.length <= 10);
    assert.equal(new Set(qs.map(q => q.text)).size, qs.length, `${cat}/${diff}: niente duplicati`);
    for (const q of qs) {
      assert.equal(q.options.length, 4, `${cat}/${diff}: 4 opzioni`);
      assert.equal(new Set(q.options).size, 4, `${cat}/${diff}: opzioni uniche`);
      assert.ok(q.options.includes(q.answer), `${cat}/${diff}: risposta presente`);
      assert.ok(q.explain.length > 3);
    }
  }
// Pool protetto piccolo: domande solo su titoli del pool (niente titoli futuri nelle opzioni titolo)
const futureTitles = new Set(titles.slice(13).map(t => t.title));
for (const cat of ["personaggi", "film-serie", "collegamenti", "misto"]) {
  const qs = buildQuizQuestions({ titles, characters, links, phases, poolIds: pool,
    category: cat, difficulty: "normale", spoilerComplete: false, rng: seeded(7) });
  for (const q of qs)
    for (const o of q.options)
      assert.ok(!futureTitles.has(o), `${cat}: opzione futura vietata «${o}»`);
}
// Pool minuscolo: poche domande (l'UI mostra il messaggio chiaro)
const tiny = buildQuizQuestions({ titles, characters, links, phases, poolIds: [titles[0].id],
  category: "collegamenti", difficulty: "normale", spoilerComplete: false, rng: seeded(1) });
assert.ok(tiny.length < 5, "pool minuscolo -> sotto soglia quiz");

// Record separati e sanificazione
assert.deepEqual(sanitizeQuizRecords({
  "misto:normale": { score: 8, total: 10 },
  "personaggi:facile": { score: 5, total: 6 },
  "bogus:normale": { score: 1, total: 10 },
  "misto:difficile": { score: 11, total: 10 },
  "film-serie:normale": "x",
}), { "misto:normale": { score: 8, total: 10 }, "personaggi:facile": { score: 5, total: 6 } });
assert.deepEqual(sanitizeQuizRecords(null), {});
assert.match(app, /um-quiz-records/, "record salvati");
assert.match(app, /quizRecords: quizRecords\(\)/, "record nel backup");
assert.match(app, /quizRecordsIn = sanitizeQuizRecords\(obj\.quizRecords\)/, "record importati sanificati");
assert.match(app, /Protezione spoiler attiva: domande solo sui/, "messaggio anti-spoiler in UI");
assert.match(app, /troppo pochi per un quiz/, "messaggio pochi dati");

// --- Statistiche: logica pura ---
const sStart = app.indexOf("function viewingRhythm");
const sEnd = app.indexOf("/* Fine logica pura statistiche */");
assert.ok(sStart > -1 && sEnd > sStart);
const { viewingRhythm, ratingsDistribution } = new Function(app.slice(sStart, sEnd) +
  "; return {viewingRhythm, ratingsDistribution};")();
const now = new Date(2026, 11, 18); // 18 dicembre 2026 locale
const rhythm = viewingRhythm({
  a: { date: "2026-11-20", rewatches: 1 }, b: { date: "2026-12-01" },
  c: { date: "2026-12-10" }, d: { date: "" }, fuori: { date: "2026-12-12" },
}, ["a", "b", "c", "d"], now);
assert.equal(rhythm.dated, 3, "solo visti con data");
assert.equal(rhythm.undated, 1, "senza data dichiarati, non inventati");
assert.equal(rhythm.last30, 3);
assert.equal(rhythm.spanDays, 20);
assert.equal(rhythm.perWeek, 1.1, "ritmo medio dalle date vere");
assert.equal(rhythm.months.length, 6);
assert.equal(rhythm.months[5].count, 2, "dicembre 2026: 2 visioni datate");
assert.equal(viewingRhythm({}, ["a"], now).perWeek, null, "niente ritmo senza date");
assert.deepEqual(ratingsDistribution({ a: 5, b: 5, c: 3, d: 9, e: "x" }),
  { dist: [0, 0, 1, 0, 2], count: 3, average: 4.3 });
assert.match(app, /Universo completo<\/span>/, "statistica Universo completo");
assert.match(app, /Altri universi, per gruppo/, "statistiche per gruppo Altri universi");
assert.match(app, /non invento le date/, "onestà date mancanti");
assert.match(app, /tempo stimato per finire tutto/, "ore rimanenti dichiarate stimate");

// --- Promemoria .ics: logica pura ---
const iStart = app.indexOf("const RELEASE_ALARMS");
const iEnd = app.indexOf("/* Fine logica pura .ics */");
assert.ok(iStart > -1 && iEnd > iStart);
const { RELEASE_ALARMS, sanitizeReleaseAlarm, buildIcs } = new Function(app.slice(iStart, iEnd) +
  "; return {RELEASE_ALARMS, sanitizeReleaseAlarm, buildIcs};")();
assert.deepEqual(Object.keys(RELEASE_ALARMS), ["giorno-prima", "mattina", "entrambi"]);
assert.equal(sanitizeReleaseAlarm("bogus"), "giorno-prima");
const ev = [{ title: "Avengers: Secret Wars", date: "2027-12-17", label: "17 dicembre 2027",
  where: "Al cinema", note: "Finale, con virgola; e punto e virgola.", confirmed: true, id: "avengers-doomsday" }];
const ics1 = buildIcs(ev, "giorno-prima", "20261218T110000Z", "https://universo-marvel-film-serie.vercel.app/");
assert.match(ics1, /BEGIN:VCALENDAR\r\n/);
assert.match(ics1, /DTSTART:20271217T090000/, "evento alle 9:00");
assert.match(ics1, /TRIGGER:-P1D/, "avviso giorno prima");
assert.ok(!ics1.includes("TRIGGER:PT0S"), "niente avviso mattina se non scelto");
assert.match(ics1, /Finale\\, con virgola\\;/, "testo .ics con escape");
assert.match(ics1, /#\/timeline\/titolo\/avengers-doomsday/, "link scheda nel promemoria");
const ics2 = buildIcs(ev, "mattina", "20261218T110000Z", "https://x/");
assert.match(ics2, /TRIGGER:PT0S/, "avviso mattina stessa");
assert.ok(!ics2.includes("-P1D"));
const ics3 = buildIcs([...ev, { ...ev[0], title: "X-Men (MCU)", date: "2028-05-05", id: undefined }],
  "entrambi", "20261218T110000Z", "https://x/");
assert.equal((ics3.match(/BEGIN:VEVENT/g) || []).length, 2, "tutte le uscite in un file");
assert.equal((ics3.match(/BEGIN:VALARM/g) || []).length, 4, "entrambi gli avvisi per evento");
assert.match(ics3, /#\/uscite/, "senza scheda: link alla sezione Uscite");
assert.match(app, /Aggiungi tutte le prossime uscite/, "pulsante tutte insieme");
assert.match(app, /app File, in Download/, "destinazione iPhone chiara");
assert.match(app, /releaseAlarm,/, "scelta avviso nel backup");
assert.match(html, /non ci sono notifiche push/, "niente push promesse in Aiuto");
assert.match(html, /giorno prima alle 9:00, mattina stessa alle 9:00/, "scelta avviso dichiarata");

// Versione e UI
assert.match(html, /style\.css\?v=7\.13/);
assert.match(html, /app\.js\?v=7\.13/);
assert.match(html, /v7\.12 · Quiz, statistiche e promemoria/);
assert.match(sw, /um-v7\.13-/);
assert.match(css, /\.quiz-seg \.seg\{min-height:44px/, "selettori quiz toccabili");
assert.match(css, /\.stat-bar\{/, "barre statistiche");
assert.match(css, /html\[data-theme="chiaro"\] \.ics-tools/, "promemoria in tema chiaro");

console.log("OK package G3: quiz categorie/difficoltà anti-spoiler e record, statistiche dati veri, .ics con scelta avviso, v7.12");
