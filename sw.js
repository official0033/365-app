// Service worker: keeps a copy of the app files so it opens offline.
const CACHE = "365-cache-v1";
const FILES = [
  "./",
  "index.html",
  "css/style.css",
  "js/app.js",
  "js/backup.js",
  "manifest.json",
  "icons/icon-192.png",
  "icons/icon-512.png",
];

// Install: save all app files into the cache once.
self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(FILES)));
  self.skipWaiting();
});

// Activate: delete caches from older versions.
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
  );
  self.clients.claim();
});

// Fetch: answer from the cache first (fast, works offline),
// and refresh the cached copy from the network in the background.
self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  event.respondWith(
    caches.match(event.request).then((cached) => {
      const network = fetch(event.request)
        .then((response) => {
          if (response && response.ok) {
            const copy = response.clone();
            caches.open(CACHE).then((cache) => cache.put(event.request, copy));
          }
          return response;
        })
        .catch(() => cached);
      return cached || network;
    })
  );
});