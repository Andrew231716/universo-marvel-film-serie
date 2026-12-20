"use strict";
/* Universo Marvel — Film & Serie · service worker offline.
   v7.15 pulsanti Guarda semplificati (layout iPad v7.14 invariato): guscio versionato + cache immagini separata che
   sopravvive agli aggiornamenti. La nuova versione NON si attiva da
   sola a metà sessione: aspetta il tocco «Aggiorna ora» (SKIP_WAITING).
   A OGNI RILASCIO incrementare CACHE_VERSION. */
const CACHE_VERSION = "um-v7.15-2026-12-20";
const IMAGE_CACHE = "um-images-v1"; /* separata: non si cancella agli aggiornamenti */
const IMAGE_CACHE_MAX = 140; /* limite dichiarato: 111 illustrazioni principali */
const APP_SHELL = [
  "./",
  "./index.html",
  "./css/style.css?v=7.15",
  "./js/data-titles.js",
  "./js/data-people.js",
  "./js/art.js",
  "./js/app.js?v=7.15",
  "./js/theme-init.js",
  "./manifest.webmanifest",
  "./404.html",
  "./icon.svg",
  "./icon-192.svg",
  "./assets/logo.webp.b64",
  "./assets/scenes/cosmico.webp.b64",
  "./assets/hero.webp.b64",
];

self.addEventListener("install", event => {
  /* Niente skipWaiting automatico: l'aggiornamento aspetta Andrea. */
  event.waitUntil(caches.open(CACHE_VERSION).then(cache => cache.addAll(APP_SHELL)));
});

self.addEventListener("message", event => {
  if (event.data && event.data.type === "SKIP_WAITING") self.skipWaiting();
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys
        .filter(k => k !== CACHE_VERSION && k !== IMAGE_CACHE)
        .map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

async function trimImageCache(cache) {
  const keys = await cache.keys();
  for (let i = 0; i < keys.length - IMAGE_CACHE_MAX; i++) await cache.delete(keys[i]);
}

self.addEventListener("fetch", event => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  /* Navigazioni/HTML: network-first, cache solo offline. */
  if (request.mode === "navigate" || url.pathname.endsWith(".html") || url.pathname === "/") {
    event.respondWith(
      fetch(request)
        .then(response => {
          const copy = response.clone();
          caches.open(CACHE_VERSION).then(cache => cache.put("./index.html", copy));
          return response;
        })
        .catch(() => caches.match("./index.html"))
    );
    return;
  }

  /* Illustrazioni (.webp.b64): cache immagini separata, cache-first.
     Prepararle in sottofondo le rende disponibili offline. */
  if (url.pathname.endsWith(".webp.b64")) {
    event.respondWith(
      caches.open(IMAGE_CACHE).then(async cache => {
        const cached = await cache.match(request);
        if (cached) return cached;
        const response = await fetch(request);
        if (response.ok) {
          await cache.put(request, response.clone());
          trimImageCache(cache);
        }
        return response;
      })
    );
    return;
  }

  /* Statici versionati: cache-first con aggiornamento in background. */
  event.respondWith(
    caches.match(request).then(cached => {
      const network = fetch(request)
        .then(response => {
          if (response.ok) {
            const copy = response.clone();
            caches.open(CACHE_VERSION).then(cache => cache.put(request, copy));
          }
          return response;
        })
        .catch(() => cached);
      return cached || network;
    })
  );
});
