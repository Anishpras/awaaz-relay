// The production build supplies only public files from the static conversation page.
declare const shellFiles: string[];
declare const shellVersion: string;
const sw = self as unknown as ServiceWorkerGlobalScope;
const prefix = "awaaz-shell-";
const version = prefix + shellVersion;
sw.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(version);
      await cache.addAll(
        shellFiles.map(
          (path) =>
            new Request(path, {
              credentials: "omit",
              cache: "reload",
              redirect: "error",
            }),
        ),
      );
      await sw.skipWaiting();
    })(),
  );
});
sw.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      for (const key of await caches.keys()) {
        if (key.startsWith(prefix) && key !== version) await caches.delete(key);
      }
      await sw.clients.claim();
    })(),
  );
});
sw.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== sw.location.origin) return;
  if (
    req.mode === "navigate" &&
    (url.pathname === "/app" || url.pathname === "/")
  ) {
    event.respondWith(
      (async () => {
        try {
          return await fetch(req);
        } catch {
          return (
            (await caches.match("/app", { cacheName: version })) ??
            Response.error()
          );
        }
      })(),
    );
  } else if (
    url.pathname !== "/app" &&
    shellFiles.includes(url.pathname) &&
    !url.search
  ) {
    event.respondWith(
      caches
        .match(url.pathname, { cacheName: version })
        .then((hit) => hit ?? fetch(req)),
    );
  }
});
