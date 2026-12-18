const CACHE = "pay-tracker-v3";
const ASSETS = ["./", "./index.html", "./manifest.json", "./fonts/Roboto.woff2"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)));
  self.skipWaiting();
});

self.addEventListener("activate", e => {
  e.waitUntil(
    // cache storage is shared across the whole github.io origin — only touch our own
    caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith("pay-tracker-") && k !== CACHE).map(k => caches.delete(k))))
  );
  self.clients.claim();
});

// network-first for the app shell so updates land, cache fallback for offline.
// cache:"no-cache" revalidates with the server (ETag/304) instead of trusting
// the browser's HTTP cache, so a new deploy shows up on the next open.
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || !e.request.url.startsWith(self.location.origin)) return;
  e.respondWith(
    fetch(e.request, { cache: "no-cache" })
      .then(res => {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(e.request, copy));
        return res;
      })
      .catch(() => caches.match(e.request))
  );
});
