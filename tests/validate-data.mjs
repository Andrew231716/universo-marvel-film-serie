// Validazione dati: id univoci, riferimenti esistenti, ordini completi.
// Uso: node tests/validate-data.mjs
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const window = {};
for (const f of ["js/data-titles.js", "js/data-people.js"]) {
  new Function("window", readFileSync(join(root, f), "utf8"))(window);
}
const titles = window.MARVEL_TITLES, phases = window.MARVEL_PHASES;
const chars = window.MARVEL_CHARACTERS, links = window.MARVEL_LINKS;
const errors = [];
const check = (cond, msg) => { if (!cond) errors.push(msg); };

const titleIds = new Set(), charIds = new Set();
for (const t of titles) { check(!titleIds.has(t.id), `id titolo duplicato: ${t.id}`); titleIds.add(t.id); }
for (const c of chars) { check(!charIds.has(c.id), `id personaggio duplicato: ${c.id}`); charIds.add(c.id); }

const mcu = titles.filter(t => t.universe === "MCU");
for (const key of ["release", "chrono"]) {
  const vals = mcu.map(t => t[key]).sort((a, b) => a - b);
  check(vals.every((v, i) => v === i + 1), `ordine ${key} MCU non è 1..${mcu.length} senza buchi: ${vals.join(",")}`);
}
for (const t of titles) {
  for (const f of ["title", "year", "type", "synopsis", "why", "chronoLabel", "color"])
    check(t[f] !== undefined && t[f] !== "", `${t.id}: campo mancante ${f}`);
  for (const id of [...(t.before || []), ...(t.after || [])])
    check(titleIds.has(id), `${t.id}: riferimento titolo inesistente ${id}`);
  for (const id of t.characters || [])
    check(charIds.has(id), `${t.id}: personaggio inesistente ${id}`);
  check(t.postCredit && typeof t.postCredit.has === "boolean", `${t.id}: postCredit mancante`);
}
for (const c of chars) {
  for (const f of ["name", "role", "group", "firstTitle", "firstLabel", "powers", "arc", "symbol"])
    check(c[f], `${c.id}: campo mancante ${f}`);
  check(titleIds.has(c.firstTitle), `${c.id}: firstTitle inesistente ${c.firstTitle}`);
  for (const id of c.titles || []) check(titleIds.has(id), `${c.id}: titolo inesistente ${id}`);
  for (const r of c.relations || []) check(charIds.has(r.id), `${c.id}: relazione inesistente ${r.id}`);
}
for (const l of links) {
  check(titleIds.has(l.from), `link from inesistente: ${l.from}`);
  check(titleIds.has(l.to), `link to inesistente: ${l.to}`);
  check(l.from !== l.to, `link su se stesso: ${l.from}`);
  check(l.type && l.label && l.explain, `link incompleto: ${l.from}->${l.to}`);
}
check(phases.length === 6, `fasi attese 6, trovate ${phases.length}`);
check(chars.length >= 40, `personaggi attesi >=40, trovati ${chars.length}`);
check(links.length >= 40, `collegamenti attesi >=40, trovati ${links.length}`);


/* v6.2 audit rafforzato */
import fs from "node:fs";
const dup = arr => arr.filter((x, i) => arr.indexOf(x) !== i);
check(dup(titles.map(t => t.id)).length === 0, "id titoli duplicati: " + dup(titles.map(t => t.id)));
check(dup(chars.map(c => c.id)).length === 0, "id personaggi duplicati: " + dup(chars.map(c => c.id)));
for (const key of ["release", "chrono"]) {
  const vals = mcu.map(t => t[key]);
  check(new Set(vals).size === vals.length, `MCU ${key} duplicati`);
}
const pcLevels = new Set(["Nessuna", "Bassa", "Media", "Alta"]);
for (const t of titles) {
  check(Number.isInteger(t.year) && t.year >= 1990 && t.year <= 2030, `${t.id}: anno fuori range ${t.year}`);
  check(pcLevels.has(t.postCredit.importance), `${t.id}: importanza post-credit non valida ${t.postCredit.importance}`);
  if (t.type === "Serie" && t.universe !== "MCU")
    check(/\d+\s*episodi/.test(t.duration), `${t.id}: serie altri universi senza conteggio episodi`);
  if (t.universe !== "MCU") {
    check(!!t.group, `${t.id}: altri universi senza gruppo`);
    check(!!t.orderNote, `${t.id}: altri universi senza ordine consigliato`);
    check(!!t.where, `${t.id}: altri universi senza dove guardare`);
  }
}
const linkKeys = links.map(l => `${l.from}->${l.to}:${l.type}`);
check(dup(linkKeys).length === 0, "collegamenti duplicati: " + dup(linkKeys));
const art = fs.readFileSync(new URL("../js/art.js", import.meta.url), "utf8");
for (const m of art.matchAll(/"([a-z0-9-]+)"/g)) {
  const id = m[1];
  if (charIds.has(id)) check(fs.existsSync(new URL(`../assets/portraits/${id}.webp.b64`, import.meta.url)), `ritratto mancante: ${id}`);
  if (titleIds.has(id) && art.includes("TITLE_COVERS"))
    check(fs.existsSync(new URL(`../assets/covers/${id}.webp.b64`, import.meta.url)) || !art.split("TITLE_COVERS")[1].split("]);")[0].includes(`"${id}"`), `copertina dedicata mancante: ${id}`);
}
console.log(`Titoli: ${titles.length} (MCU ${mcu.length}, altri universi ${titles.length - mcu.length})`);
console.log(`Personaggi: ${chars.length} · Collegamenti: ${links.length} · Fasi: ${phases.length}`);
if (errors.length) { console.error("ERRORI:\n" + errors.join("\n")); process.exit(1); }
console.log("OK: tutti i controlli superati.");
