"use strict";
/* v7.8 Pacchetto E: applica il tema PRIMA del primo disegno, così
   all'avvio non si vede mai il lampo del tema sbagliato.
   Preferenza salvata: chiaro | scuro | automatico (predefinito).
   Automatico segue l'iPhone (prefers-color-scheme). */
(function () {
  var pref = "automatico";
  try {
    var v = localStorage.getItem("um-theme");
    if (v === "chiaro" || v === "scuro" || v === "automatico") pref = v;
  } catch (e) { /* storage non disponibile: resta automatico */ }
  var systemLight = false;
  try { systemLight = window.matchMedia("(prefers-color-scheme: light)").matches; } catch (e) {}
  var resolved = pref === "automatico" ? (systemLight ? "chiaro" : "scuro") : pref;
  var root = document.documentElement;
  root.dataset.theme = resolved;
  root.dataset.themePref = pref;
  root.style.colorScheme = resolved === "chiaro" ? "light" : "dark";
  var meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute("content", resolved === "chiaro" ? "#f6efe3" : "#070a18");
})();
