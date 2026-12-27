// The production build supplies only public files from the static conversation page.
const shellFiles = [
  "/manifest.webmanifest",
  "/awaaz-192.png",
  "/awaaz-512.png",
  "/awaaz-180.png",
];
declare const shellVersion: string;
const sw = self as unknown as ServiceWorkerGlobalScope;
const prefix = "awaaz-shell-";
const version = prefix + shellVersion;
sw.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(version);
      const response = await fetch("/app", {
        credentials: "omit",
        cache: "reload",
        redirect: "error",
      });
      if (!response.ok) throw Error("Conversation unavailable");
      const html = await response.clone().text();
      const assets = new Set(
        html.match(/\/_next\/static\/[\w./-]+\.(?:js|css)(?:\?[\w=&.-]+)?/g),
      );
      if (
        ![...assets].some((path) => path.includes(".js")) ||
        ![...assets].some((path) => path.includes(".css"))
      )
        throw Error("No conversation bundle found");
      await cache.addAll(
        [...shellFiles, ...assets].map(
          (path) =>
            new Request(path, {
              credentials: "omit",
              cache: "reload",
              redirect: "error",
            }),
        ),
      );
      await cache.put("/app", response);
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
    url.pathname.startsWith("/_next/static/") ||
    shellFiles.includes(url.pathname)
  ) {
    event.respondWith(
      caches
        .match(req, { cacheName: version })
        .then((hit) => hit ?? fetch(req)),
    );
  }
});
