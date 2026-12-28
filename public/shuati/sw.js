// Bump on any change to the offline bundle. Open sessions keep their current UI until navigation.
const prefix = "changfeng-shuati-";
const version = prefix + "2";
const root = new URL(self.registration.scope);
const assets = ["./", "app.js", "gamepad.js", "style.css", "mayuan.json", "maogai.json",
  "manifest.webmanifest", "icon-180.png", "icon-192.png", "icon-512.png"
].map(path => new URL(path, root).href);

self.addEventListener("install", event => {
  event.waitUntil(caches.open(version).then(cache =>
    cache.addAll(assets.map(url => new Request(url, { cache: "reload" })))
  ).then(() => self.skipWaiting()));
});
self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key.startsWith(prefix) && key !== version) await caches.delete(key);
    }
    await self.clients.claim();
  })());
});
self.addEventListener("fetch", event => {
  if (event.request.method !== "GET") return;
  const url = new URL(event.request.url);
  if (url.origin !== root.origin) return;
  if (url.pathname === root.pathname || url.pathname === root.pathname + "index.html") {
    url.href = root.href;
  }
  if (!assets.includes(url.href)) return;
  event.respondWith(caches.open(version).then(async cache =>
    (await cache.match(url.href)) || fetch(event.request)
  ));
});
