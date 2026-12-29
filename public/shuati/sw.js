// Bump on any change to the offline bundle. Open sessions keep their current UI until navigation.
const prefix = "changfeng-shuati-";
const version = prefix + "11";
const root = new URL(self.registration.scope);
const assets = ["./?v=11", "app.js?v=11", "gamepad.js?v=11", "style.css?v=11", "achievements.v11.css", "achievements.v11.js", "mayuan.json", "maogai.json",
  "manifest.webmanifest", "icon-180.png", "icon-192.png", "icon-512.png"
].map(path => new URL(path, root).href);

self.addEventListener("install", event => {
  event.waitUntil(caches.open(version).then(cache =>
    cache.addAll(assets.map(url => new Request(url, { cache: "reload" }))).then(async () => {
      // Don't activate a shell that points at a previous asset revision.
      const html = await (await cache.match(assets[0])).text();
      // Use versioned paths so a stale edge response cannot mix two toast layouts.
      for (const ext of ["js", "css"]) {
        const path = "achievements.v11." + ext;
        const response = await cache.match(new URL(path, root).href);
        if (!html.includes('"' + path + '"') || !response ||
            !(await response.text()).startsWith("/* quiz-achievements-v11 */")) {
          throw new Error("Incomplete achievement update");
        }
      }
      if (!html.includes('src="gamepad.js?v=11"')) throw new Error("Incomplete quiz update");
    })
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
    url.href = assets[0];
  }
  if (!assets.includes(url.href)) return;
  event.respondWith(caches.open(version).then(async cache =>
    (await cache.match(url.href)) || fetch(event.request)
  ));
});
