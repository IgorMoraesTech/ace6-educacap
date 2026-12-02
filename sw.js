"use strict";
const CACHE = "educacap-mvp-v1";
const ARQUIVOS = ["./", "./index.html", "./styles.css", "./app.js", "./data/avisos.json", "./manifest.webmanifest", "./icons/icon.svg"];
self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(ARQUIVOS)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET" || new URL(request.url).origin !== self.location.origin) return;
  const caminho = new URL(request.url).pathname;
  if (caminho.endsWith("/data/avisos.json")) {
    event.respondWith(fetch(request).then(response => {
      if (response.ok) { const copia = response.clone(); caches.open(CACHE).then(c => c.put(request, copia)); }
      return response;
    }).catch(() => caches.match(request)));
    return;
  }
  event.respondWith(caches.match(request).then(cached => cached || fetch(request)));
});
