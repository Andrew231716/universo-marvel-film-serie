"use strict";
/* Universo Marvel — Film & Serie · service worker offline.
   A OGNI RILASCIO incrementare CACHE_VERSION, così le vecchie cache
   vengono eliminate e Andrea non resta bloccato su una versione vecchia. */
const CACHE_VERSION = "um-v7.8-2026-12-18";
const APP_SHELL = [
  "./",
  "./index.html",
  "./css/style.css?v=7.8",
  "./js/data-titles.js",
  "./js/data-people.js",
  "./js/art.js",
  "./js/app.js?v=7.8",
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
  event.waitUntil(
    caches.open(CACHE_VERSION)
      .then(cache => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE_VERSION).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", event => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  /* Navigazioni/HTML: network-first, così dopo un deploy arriva subito
     la versione nuova; la cache serve solo se sei offline. */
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

  /* Statici versionati dalla cache: cache-first con aggiornamento in
     background (stale-while-revalidate). */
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
