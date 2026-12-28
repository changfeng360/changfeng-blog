// Older installations cached the original HTML. Prefer the new entry online,
// retaining the old practice page as a fallback for existing offline users.
const oldCache = "changfeng-mayuan-1";
self.addEventListener("install", event => event.waitUntil(self.skipWaiting()));
self.addEventListener("activate", event => event.waitUntil(self.clients.claim()));
self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET" || !request.url.startsWith(self.registration.scope)) return;
  event.respondWith((async () => {
    const cache = await caches.open(oldCache);
    if (request.mode === "navigate") {
      try {
        const response = await fetch(request, { cache: "no-store" });
        if (response.ok) return response;
      } catch { /* Offline */ }
      return (await cache.match(self.registration.scope)) || Response.error();
    }
    return (await cache.match(request)) || fetch(request);
  })());
});
