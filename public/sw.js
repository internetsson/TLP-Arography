// Bump the version to drop old caches after a deploy that renames assets.
const CACHE_PREFIX = "tractatus-reader-";
const CACHE_NAME = `${CACHE_PREFIX}v2`;
// Works under any sub-path, e.g. https://<user>.github.io/<repo>/
const SCOPE_PATH = new URL(self.registration.scope).pathname;

self.addEventListener("install", () => self.skipWaiting());

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(
        keys
          .filter((key) => key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME)
          .map((key) => caches.delete(key)),
      );
      await self.clients.claim();
    })(),
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Pages: network first, cached copy when offline.
  if (request.mode === "navigate") {
    event.respondWith(
      (async () => {
        const cache = await caches.open(CACHE_NAME);
        try {
          const response = await fetch(request);
          if (response.ok) await cache.put(request, response.clone());
          return response;
        } catch {
          return (await cache.match(request)) ?? (await cache.match(SCOPE_PATH)) ?? Response.error();
        }
      })(),
    );
    return;
  }

  const path = url.pathname.slice(SCOPE_PATH.length);
  const cacheable =
    path.startsWith("assets/") || path.startsWith("diagrams/") || path.startsWith("icons/");
  if (!cacheable) return;

  event.respondWith(
    (async () => {
      const cache = await caches.open(CACHE_NAME);
      const cached = await cache.match(request);
      if (cached) return cached;
      const response = await fetch(request);
      if (response.ok) await cache.put(request, response.clone());
      return response;
    })(),
  );
});
