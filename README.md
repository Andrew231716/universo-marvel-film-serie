# Universo Marvel — Film & Serie

Guida fan **non ufficiale**, in italiano semplice e mobile-first, ai **film e alle serie TV Marvel** (niente fumetti): timeline in ordine di uscita e cronologico, personaggi, fasi e saghe, mappa dei collegamenti e percorsi di visione con checklist salvata sul dispositivo.

> Progetto fan gratuito, senza pubblicità e senza account. Non affiliato a Marvel, Disney o Sony. Nessun poster, logo, fotogramma o testo ufficiale: sinossi e spiegazioni sono originali; le illustrazioni sono artwork raster dipinto generato per questa guida (WebP in `assets/`), senza volti degli attori.

## Cosa contiene

- **Logo e design v5.0**: emblema originale dipinto (portale cosmico dorato/cremisi con scudo astratto, stella e gemme orbitanti; niente logo ufficiale) in header, hero, splash, footer, favicon e icone PWA 192/512; restyling cinematografico completo (superfici vetro, palette nero-blu/cremisi/oro/ciano, sfondo cosmico dipinto, card e navigazione rinnovate) preservando tutte le funzionalità.
- **Home immersiva** con grande illustrazione raster dipinta (eroi davanti a un portale cosmico sopra la città), percorso guidato «Da dove inizio?», statistiche e glossario in parole semplici.
- **Timeline** MCU con doppio ordine (uscita / cronologico), filtri per fase e tipo, ricerca, «solo da vedere». Le collocazioni approssimative (serie, multiverso) sono segnalate.
- **Personaggi**: griglia ricercabile e filtrabile (eroi, villain, alleati, anti-eroi) con **ritratti raster dipinti** per tutti i 71 personaggi (35 ritratti dedicati e 36 eroi originali generici ispirati ai ruoli dei protagonisti; in v4.3, 27 protagonisti ridisegnati in fogli 3×3 più grandi e dettagliati; in v4.4 anche gli altri 9 ridisegnati in fogli 3×1 con ritratti grandi, e tutti gli asset migliorati con upscale e nitidezza), schede con poteri, relazioni, prima apparizione e titoli chiave.
- **Collegamenti**: mappa interattiva + elenco accessibile (gemme, personaggi ponte, eventi, post-credit, setup/payoff), spiegati in italiano semplice.
- **Fasi & Saghe**: Saga dell'Infinito (Fasi 1–3) e Saga del Multiverso (Fasi 4–6), con obiettivo narrativo e titoli.
- **Percorsi di visione**: prima volta, cronologico, essenziale, per personaggio; checklist «visto» con progresso in `localStorage` e reset.
- **Altri universi**: Defenders/Netflix, Agents of S.H.I.E.L.D., X-Men Fox, Spider-Man e Venom Sony, X-Men '97 — separati dalla timeline principale per non confondere.
- **Copertine raster dipinte originali** per ogni titolo (16 scene per tema: spazio, Wakanda, regno nordico, magia, multiverso, città…), in timeline, percorsi, collegamenti, ricerca e scheda dettaglio.
- **Dettaglio titolo**: cosa guardare prima/dopo, personaggi, collegamenti in entrata/uscita, scena post-credit (importanza senza spoiler se lo spoiler è off).
- **«Continua da dove eri»** in home: progresso MCU, prossimo titolo secondo il percorso scelto (salvato), tempo stimato rimanente.
- **Recap di 1 minuto** in ogni scheda titolo («Prima di guardarlo: ricorda»): prerequisiti, collegamenti e post-credit, rispettando l'impostazione spoiler.
- **Planner maratona**: ore disponibili (preset + slider), ordine, serie sì/no; piano salvato con durate e resto. Durate serie stimate ~45 min/episodio, etichettate come stima.
- **Quiz «Quanto conosci l'MCU?»**: 10 domande dai dati della guida, feedback immediato, miglior punteggio salvato.
- **Backup progresso**: esporta/importa JSON (visti, percorso, spoiler, record quiz, piano) con validazione e anteprima prima di sovrascrivere.
- **v5.1 pacchetto consigliato**: livelli spoiler Nessuno/Leggeri/Completi (default sicuro Nessuno per i nuovi utenti, migrazione dal vecchio interruttore), filtri timeline per durata/personaggio/post-credit importanti con azzera filtri, «Guardalo in quest'ordine» nelle schede personaggio, episodi delle serie segnabili uno a uno (conteggi dai dati durata; serie 2026 senza conteggio confermato restano a segnatura intera), statistiche personali (tempo stimato, fase/saga più avanti, serie completate, record quiz), dimensione testo piccolo/normale/grande. Backup aggiornato a v2 (episodi, spoiler, testo) compatibile con i backup v1.
- **v5.2 pacchetto spettacolare**: quiz «Che eroe sei?» (8 domande, carta PNG scaricabile/condivisibile con istruzioni iPhone), traguardi/badge locali (fasi, saghe, maratona, quiz perfetto, episodi), eroe e titolo del giorno deterministici, confronto fianco a fianco ordine uscita vs cronologico, modalità TV da divano (testi grandi, persistente), transizioni portale sobrie con `prefers-reduced-motion`. Backup include badge, risultato eroe e modalità TV.
- **v6.0 ambiziose**: «Dove guardarlo in Italia» in ogni scheda (verificato 13/12/2026: MCU su Disney+, Spider-Man Sony con finestre diverse e uscita da Disney+ il 31/12/2026, Brand New Day a noleggio digitale), sezione Prossime uscite con date verificate/da confermare, promemoria calendario .ics e avvisi locali opt-in (niente push da server: limite dichiarato), Altri universi ampliati a 26 voci (Blade, X-Men animata/Fox, Fantastici Quattro Fox, Ghost Rider, Spider-Verse, Sony villain, Runaways, Cloak & Dagger, Inhumans, Legion, The Gifted, Big Hero 6), percorso personalizzato per tempo/preferiti/spoiler salvato e incluso nel backup.
- Ricerca globale, accessibilità (focus visibile, aria, `prefers-reduced-motion`).
- **PWA offline vera**: service worker (`sw.js`) che precacha app shell e dati; navigazioni network-first (niente versioni vecchie dopo un deploy), statici in cache versionata con pulizia delle vecchie cache e banner «nuova versione disponibile». **A ogni rilascio incrementare `CACHE_VERSION` in `sw.js`.**

Copertura: film MCU e serie Disney+ usciti fino a **dicembre 2026**. I titoli futuri compaiono solo se annunciati con data (es. *Avengers: Doomsday*, 16 dicembre 2026 in Italia, segnato «in arrivo»; *Avengers: Secret Wars* 17 dicembre 2027 nella sezione Prossime uscite). Per i titoli 2026 le sinossi sono volutamente generiche e prudenti.

## Tecnologia

Sito statico vanilla HTML/CSS/JS, nessuna chiave API, nessun backend, nessuna dipendenza da installare. Dati locali nel repo:

- `index.html` — struttura e sezioni
- `css/style.css` — tema cinematografico originale (rosso/nero/oro/blu, pannelli, sfondi di sezione raster)
- `js/art.js` — selezione illustrazioni raster: hero, ritratti personaggi, copertine per tema
- `assets/` — artwork WebP ottimizzato salvato come testo base64 (`.webp.b64`, decodificato in Blob URL da `js/art.js`; il connettore GitHub accetta solo file UTF-8): `hero.webp.b64`, `portraits/` (71 ritratti dipinti 640×640), `scenes/` (16 scene 1152×576 + nebula), hero 1920×1080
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

- Illustrazioni raster dipinte originali generate per questa guida: niente immagini ufficiali, per scelta e per copyright. I personaggi sono evocati da costume, colori e accessori, senza ritratti degli attori. Per i 36 protagonisti i ritratti sono eroi originali generici dipinti, ispirati ai ruoli, colori e accessori ma non artwork ufficiale né copie esatte; 27 sono stati ridisegnati più dettagliati in v4.3 e gli altri 9 (Hope, Hank, Quill, Gamora, Drax, Rocket, Groot, Mantis e Nebula) in v4.4.
- Ordine cronologico: alcune serie e i titoli del multiverso hanno collocazione approssimativa (segnalata nell'app).
- «Altri universi» è una selezione dei principali titoli non-MCU, non un catalogo esaustivo di ogni produzione Marvel storica.
- Progresso salvato sul dispositivo (localStorage), non sincronizzato tra dispositivi: usa Esporta/Importa backup nei Percorsi per spostarlo.
- Offline e installazione PWA vanno provati su iPhone reale (Safari): il service worker è verificato a livello di registrazione/asset, non su dispositivo fisico.

## v6.1 — La mia lista (13 dicembre 2026)

- Preferiti per titoli e personaggi, watchlist «Da vedere» separata dai visti, voto personale 1–5, note per titolo, data di visione e contatore rivisioni.
- Sezione «La mia lista» con filtri e ordinamenti; «Scegli per me stasera» per tempo, umore e tipo, con spiegazione della scelta.
- Ricerca globale raggruppata: titoli, personaggi, collegamenti, scene post-credit e dove guardare in Italia (rispetta il livello spoiler).
- Filtri timeline per preferiti e voto minimo; carta del progresso PNG condivisibile/scaricabile.
- Backup v3 con tutti i dati personali, compatibile con backup v1/v2; reset selettivo con conferma (note, voti, preferiti/da vedere, progresso).

## v6.2 — Contenuti e arte (13 dicembre 2026)

- Copertine dipinte dedicate per le 14 voci altri universi aggiunte in v6.0 (Blade, X-Men animata, Fantastici Quattro Fox, Ghost Rider, Daredevil/Elektra, Punisher film, Spider-Verse, Sony villain, Runaways, Cloak & Dagger, Inhumans, Legion, The Gifted, Big Hero 6): 4 generazioni riuscite su 4, artwork originale generico senza nomi/loghi/poster.
- 6 nuovi personaggi con ritratti dipinti originali: Jessica Jones, Luke Cage, Danny Rand, Phil Coulson, Peggy Carter, Miles Morales (totale 77).
- Altri universi divisi per gruppo (Defenders, Marvel Television, X-Men e mutanti, Spider-Man e Sony, altri film, animazione) con ordine consigliato interno, episodi segnabili dove il conteggio è noto e dove guardare in Italia con disclaimer.
- Audit dati: corretti personaggi principali fuorvianti in alcune voci altri universi, test di validazione rafforzati (duplicati, anni, post-credit, gruppi/ordini/dove guardare, asset ritratti/copertine).

## v7.2 — Menu compatto, schede libere (13 dicembre 2026)

Fix dallo screenshot iPhone di Andrea (Timeline): header sticky a due righe + pannello filtri sticky intero occupavano ~60% dello schermo e la prima scheda restava coperta. Ora su mobile header in una sola riga bassa (~60px) che si nasconde scorrendo in giù e riappare scorrendo in su; Spoiler/Testo/TV nel pannello ⚙ Impostazioni; Timeline con barra compatta Ordine + pulsante Filtri (conteggio attivi) e filtri secondari richiudibili chiusi di default; stesso principio per Personaggi/Collegamenti/Percorsi/La mia lista; intestazioni sezione compatte, copertine timeline più basse, bottom nav più bassa. Desktop invariato. QA Chromium 390/430 con screenshot e misure sticky/overflow.

## v7.1 — Layout telefono corretto (13 dicembre 2026)

Fix dallo screenshot iPhone di Andrea: la topbar flex senza wrap (~655px) allargava il layout viewport oltre il telefono, Safari zoomava fuori e hero/contenuti occupavano solo il 60% a sinistra con header tagliato. Ora su mobile header su due righe (logo+ricerca+TV / Spoiler+Testo), hero e contenuti a tutta larghezza, statistiche 2×2 complete, griglie `minmax(0,1fr)`, audit overflow su tutte le viste a 390/430px con Chromium headless (scrollWidth = clientWidth), testo Grande e modalità TV verificati.

## v7.0 — Qualità definitiva (13 dicembre 2026)

- Sezione «Aiuto & Novità»: installazione iPhone passo passo (Safari → Condividi → Aggiungi a schermata Home), offline/aggiornamenti con controllo manuale, backup, changelog versioni e FAQ in italiano semplice.
- Performance: preload di logo e hero, proporzioni fisse per copertine/ritratti (meno salti di layout), lazy loading coerente, banner aggiornamento più chiaro.
- Accessibilità: `aria-current` sulla navigazione, ritorno del focus alla chiusura delle schede, focus visibile dorato, aree di tocco minime 44px, contrasto e reduced-motion verificati, testo grande già presente.
- SEO/social: canonical, OpenGraph/Twitter con logo originale, scorciatoie manifest (Timeline, La mia lista, Quiz via `?view=`), pagina 404 a tema.
- QA finale: test dati rafforzati, controllo sintassi, harness DOM (init, lista personale, scelta stasera, ricerca raggruppata, backup v1/v3), CSP `blob:` invariata, server locale e verifica live.
