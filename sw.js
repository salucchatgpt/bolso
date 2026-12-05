// Service worker do Bolso: guarda o app no aparelho para abrir offline.
// Ao publicar uma versao nova do app, troque o numero de VERSAO para forcar a atualizacao.
const VERSAO = "bolso-web-14";
const ARQUIVOS = ["./", "./index.html", "./manifest.webmanifest", "./icon-192.png", "./icon-512.png",
  "./icon-maskable-512.png", "./apple-touch-icon.png", "./sobre.html", "./privacidade.html"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(VERSAO).then((c) => c.addAll(ARQUIVOS)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== VERSAO).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Abre do cache (rapido, offline) e atualiza em segundo plano quando ha internet.
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(
    caches.match(e.request, { ignoreSearch: true }).then((cache) => {
      const rede = fetch(e.request).then((r) => {
        if (r && r.ok) caches.open(VERSAO).then((c) => c.put(e.request, r.clone()));
        return r;
      }).catch(() => cache);
      return cache || rede;
    })
  );
});
