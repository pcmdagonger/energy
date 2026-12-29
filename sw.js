const CACHE="cryosky-energy-1a07f383e74c8854",FILES=["/energy/","/energy/assets/charts-9RKUi3hf.js","/energy/assets/export-chHPXc9J.js","/energy/assets/html2canvas.esm-QH1iLAAe.js","/energy/assets/index-STyLyv5W.css","/energy/assets/index-z1pK84Ha.js","/energy/assets/index.es-C3qyA9LM.js","/energy/assets/jetbrains-mono-latin-500-normal-BWZEU5yA.woff2","/energy/assets/jetbrains-mono-latin-500-normal-DNWG5JNy.woff","/energy/assets/jetbrains-mono-latin-700-normal-BYuf6tUa.woff2","/energy/assets/jetbrains-mono-latin-700-normal-TgaEE9cx.woff","/energy/assets/jspdf.es.min-Dr-RoHho.js","/energy/assets/purify.es-C5sFdLyp.js","/energy/assets/react-D4onbRYb.js","/energy/assets/three-B-gaxxjO.js","/energy/atlas-v9.bin","/energy/borders.bin","/energy/icon-192.png","/energy/icon-512.png","/energy/manifest.webmanifest","/energy/mark.svg","/energy/relief.bin","/energy/solver/core.bin","/energy/solver/dictionary.bin","/energy/solver/energyplus.js","/energy/solver/fluids.bin","/energy/solver/glycol.bin","/energy/solver/hashes.json","/energy/solver/licenses.txt","/energy/solver/run-v2.js","/energy/terrain-v3.bin"];
const allowed = new Set(FILES);
async function precache() {
  const cache = await caches.open(CACHE);
  await Promise.all(
    FILES.map(async (path) => {
      const url = path === "/energy/" ? path + "?release=" + CACHE : path;
      const res = await fetch(url, {
        cache: "no-cache",
        credentials: "same-origin",
        redirect: "error",
      });
      if (!res.ok) throw Error("HTTP " + res.status + " " + path);
      if (path === "/energy/") {
        const html = await res.clone().text();
        if (
          !html.includes('id="root"') ||
          !html.includes('content="' + CACHE + '"')
        )
          throw Error("Unexpected application document");
      } else if (res.headers.get("content-type")?.includes("text/html"))
        throw Error("Unexpected HTML for " + path);
      await cache.put(path, res);
    }),
  );
}
self.addEventListener("install", (event) =>
  event.waitUntil(precache().then(() => self.skipWaiting())),
);
self.addEventListener("activate", (event) =>
  event.waitUntil(
    (async () => {
      await self.clients.claim();
      for (const key of await caches.keys())
        if (key.startsWith("cryosky-energy-") && key !== CACHE)
          await caches.delete(key);
    })(),
  ),
);
self.addEventListener("message", (e) => {
  if (e.data !== "check") return;
  e.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE);
      const paths = new Set(
        (await cache.keys()).map((r) => new URL(r.url).pathname),
      );
      if (!FILES.every((p) => paths.has(p))) await precache();
      e.ports[0].postMessage(CACHE);
    })().catch(() => e.ports[0].postMessage(false)),
  );
});
self.addEventListener("fetch", (e) => {
  const req = e.request,
    u = new URL(req.url);
  if (req.method !== "GET" || u.origin !== location.origin) return;
  const path = u.pathname === "/energy/index.html" ? "/energy/" : u.pathname;
  if (!allowed.has(path)) return;
  e.respondWith(
    (async () => {
      const cache = await caches.open(CACHE);
      if (req.mode === "navigate") {
        // Allow a cached start when the network stalls.
        try {
          const response = await fetch(req, {
            signal: AbortSignal.timeout(5000),
          });
          if (response.ok) return response;
          return (await cache.match("/energy/")) || response;
        } catch {
          return (await cache.match("/energy/")) || Response.error();
        }
      }
      return (await cache.match(path)) || fetch(req);
    })(),
  );
});
