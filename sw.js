// Network-first: always fetch the newest app when online, fall back to the saved copy offline.
const CACHE = "pricebook-2026-12-15-c";
self.addEventListener("install", e => { self.skipWaiting(); });
self.addEventListener("activate", e => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k !== CACHE) await caches.delete(k);
    await self.clients.claim();
  })());
});
self.addEventListener("fetch", e => {
  const r = e.request;
  if (r.method !== "GET" || !r.url.startsWith(self.location.origin)) return;
  e.respondWith((async () => {
    try {
      const res = await fetch(r, { cache: "no-store" });
      if (res && res.ok) { const c = await caches.open(CACHE); c.put(r, res.clone()); }
      return res;
    } catch (err) {
      return (await caches.match(r, { ignoreSearch: true })) || (await caches.match("./")) || Response.error();
    }
  })());
});
