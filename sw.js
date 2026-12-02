// Guarda una copia de la app para que abra sin señal (gym).
// Primero intenta la red (siempre la versión más nueva); si no hay señal, usa la copia.
// Solo toca archivos de este mismo sitio: Apps Script, videos y fuentes pasan directo.
const CACHE = "ffd-beta";

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(["./", "index.html", "manifest.json", "icon-192.png", "logo.svg"])).catch(() => {}));
  self.skipWaiting();
});
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));

self.addEventListener("fetch", e => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin) return;
  e.respondWith(
    // no-cache: pregunta a GitHub si hay versión nueva en vez de usar la copia del navegador (hasta 10 min vieja)
    fetch(url.href, { cache: "no-cache" }).then(r => {
      if (r.ok) { const copia = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copia)); }
      return r;
    }).catch(() => caches.match(e.request, { ignoreSearch: true })
      .then(r => r || (e.request.mode === "navigate" ? caches.match("index.html") : undefined)))
  );
});
