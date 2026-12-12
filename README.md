# Universo Marvel — Film & Serie

Guida fan **non ufficiale**, in italiano semplice e mobile-first, ai **film e alle serie TV Marvel** (niente fumetti): timeline in ordine di uscita e cronologico, personaggi, fasi e saghe, mappa dei collegamenti e percorsi di visione con checklist salvata sul dispositivo.

> Progetto fan gratuito, senza pubblicità e senza account. Non affiliato a Marvel, Disney o Sony. Nessun poster, logo, fotogramma o testo ufficiale: sinossi, spiegazioni e illustrazioni sono originali: eroi, ritratti, copertine e sfondi sono disegnati da zero in SVG per questa guida (`js/art.js`).

## Cosa contiene

- **Home immersiva** con grande scena illustrata originale (gli eroi schierati davanti alla città, portale cosmico), percorso guidato «Da dove inizio?», statistiche e glossario in parole semplici.
- **Timeline** MCU con doppio ordine (uscita / cronologico), filtri per fase e tipo, ricerca, «solo da vedere». Le collocazioni approssimative (serie, multiverso) sono segnalate.
- **Personaggi**: griglia ricercabile e filtrabile (eroi, villain, alleati, anti-eroi) con **ritratto illustrato originale per tutti i 71 personaggi** (costume, maschera/elmetto, accessori e palette propri), schede con poteri, relazioni, prima apparizione e titoli chiave.
- **Collegamenti**: mappa interattiva + elenco accessibile (gemme, personaggi ponte, eventi, post-credit, setup/payoff), spiegati in italiano semplice.
- **Fasi & Saghe**: Saga dell'Infinito (Fasi 1–3) e Saga del Multiverso (Fasi 4–6), con obiettivo narrativo e titoli.
- **Percorsi di visione**: prima volta, cronologico, essenziale, per personaggio; checklist «visto» con progresso in `localStorage` e reset.
- **Altri universi**: Defenders/Netflix, Agents of S.H.I.E.L.D., X-Men Fox, Spider-Man e Venom Sony, X-Men '97 — separati dalla timeline principale per non confondere.
- **Copertine illustrate originali** per ogni titolo (scena per tema: spazio, Wakanda, regno nordico, magia, multiverso, città…) con i protagonisti disegnati, in timeline, percorsi, collegamenti, ricerca e scheda dettaglio.
- **Dettaglio titolo**: cosa guardare prima/dopo, personaggi, collegamenti in entrata/uscita, scena post-credit (importanza senza spoiler se lo spoiler è off).
- Toggle **spoiler**, ricerca globale, accessibilità (focus visibile, aria, `prefers-reduced-motion`), PWA leggera (manifest + icona originale).

Copertura: film MCU e serie Disney+ usciti fino a **dicembre 2026**. I titoli futuri compaiono solo se annunciati con data (es. *Avengers: Doomsday*, 18 dicembre 2026, segnato «in arrivo»). Per i titoli 2026 le sinossi sono volutamente generiche e prudenti.

## Tecnologia

Sito statico vanilla HTML/CSS/JS, nessuna chiave API, nessun backend, nessuna dipendenza da installare. Dati locali nel repo:

- `index.html` — struttura e sezioni
- `css/style.css` — tema comic/cinematografico originale (rosso/nero/oro/blu, halftone, pannelli, sfondi di sezione)
- `js/art.js` — sistema di illustrazioni SVG originali: scena hero, ritratti parametrici dei personaggi, copertine dei titoli
- `js/app.js` — logica (navigazione, filtri, grafo SVG, modal, localStorage)
- `js/data-titles.js` — titoli e fasi
- `js/data-people.js` — personaggi e collegamenti
- `tests/validate-data.mjs` — validazione dati

## Avvio locale

```bash
python3 -m http.server 8000
# poi apri http://localhost:8000
```

## Test

```bash
node tests/validate-data.mjs
```

Controlla: id univoci, ordini di uscita/cronologico completi senza buchi, riferimenti a titoli/personaggi esistenti, campi obbligatori, conteggi minimi.

## Deploy

Pubblicato su Vercel in produzione: https://universo-marvel-film-serie.vercel.app
Repository GitHub: https://github.com/Andrew231716/universo-marvel-film-serie — il progetto Vercel è collegato a questo repository: ogni push sul branch `main` fa partire automaticamente un nuovo deploy di produzione (auto-deploy GitHub → Vercel attivo). `vercel.json` imposta header di sicurezza e CSP restrittiva (solo risorse locali).

## Fonti consultate (dicembre 2026)

Solo per verificare elenco, fasi e date di uscita; nessun testo è stato copiato.

- Elenchi di uscita/cronologici MCU e stato Fase 6 (titoli 2025–2026, *Avengers: Doomsday* 18/12/2026): riepiloghi aggiornati a dicembre 2026 di Nerd Al Quadrato, The Geek Twins e The MCU Timeline.
- Struttura fasi/saghe: elenchi pubblici dei film MCU (Fasi 1–6, Infinity/Multiverse Saga).

## Limiti noti

- Illustrazioni originali e stilizzate, disegnate per questa guida: niente immagini ufficiali, per scelta e per copyright. I personaggi sono evocati da costume, colori e accessori, senza ritratti degli attori.
- Ordine cronologico: alcune serie e i titoli del multiverso hanno collocazione approssimativa (segnalata nell'app).
- «Altri universi» è una selezione dei principali titoli non-MCU, non un catalogo esaustivo di ogni produzione Marvel storica.
- Progresso salvato solo sul dispositivo/browser usato (localStorage), non sincronizzato.
