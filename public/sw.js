// Bump the version to drop old caches after a deploy that renames assets.
const CACHE_PREFIX = "tractatus-reader-";
const CACHE_NAME = `${CACHE_PREFIX}v3`;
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

  // Page loads are left to the browser. Answering them from the worker breaks in
  // Safari when GitHub Pages redirects (for example /repo to /repo/ or a change of
  // letter case): Safari refuses a redirected response served by a service worker
  // and shows an error page instead of the site.
  if (request.mode === "navigate") return;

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
