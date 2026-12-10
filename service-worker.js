const CACHE_NAME = "madar-shell-v40";
const CORE_ASSETS = [
  "./",
  "./index.html",
  "./styles.css",
  "./app.js",
  "./curriculum.js",
  "./question-engine.js",
  "./tutor-engine.js",
  "./llm-config.js",
  "./llm-client.js",
  ...[
    "probability",
    "linear-equations",
    "similarity",
    "real-numbers",
    "radicals",
    "absolute-value",
    "identities",
    "polynomial-division",
    "linear-functions",
    "systems",
    "inequalities",
    "solids",
    "sets",
  ].map((topic) => `./visuals/${topic}.svg`),
  "./manifest.webmanifest",
  "./icons/icon-192.svg",
  "./icons/icon-512.svg",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE_NAME);
      await cache.addAll(CORE_ASSETS);
      await self.skipWaiting();
    })(),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const names = await caches.keys();
      await Promise.all(
        names
          .filter((name) => name.startsWith("madar-shell-") && name !== CACHE_NAME)
          .map((name) => caches.delete(name)),
      );
      await self.clients.claim();
    })(),
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET" || new URL(request.url).origin !== self.location.origin) return;
  event.respondWith(
    (async () => {
      const cache = await caches.open(CACHE_NAME);
      try {
        const fresh = await fetch(request);
        if (fresh && fresh.ok) await cache.put(request, fresh.clone());
        return fresh;
      } catch (_) {
        const cached = await cache.match(request);
        if (cached) return cached;
        if (request.mode === "navigate")
          return (await cache.match("./index.html")) || Response.error();
        return Response.error();
      }
    })(),
  );
});
