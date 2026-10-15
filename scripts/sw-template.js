/* Service worker do Fut Carrara. Gerado por scripts/generate-sw.mjs — não editar out/sw.js à mão. */
const VERSION = '__VERSION__';
const CACHE_NAME = `futcarrara-${VERSION}`;
const PRECACHE = __PRECACHE__;

// Só o que tem hash no nome é imutável de verdade; o resto pode mudar em qualquer deploy.
function isImmutable(url) {
  return url.pathname.startsWith('/_next/static/');
}

self.addEventListener('install', (event) => {
  // Assume na hora: o objetivo é ninguém ficar preso numa versão antiga.
  self.skipWaiting();
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(PRECACHE)));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key.startsWith('futcarrara-') && key !== CACHE_NAME)
            .map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

// Guarda no cache da versão atual, se a resposta prestar.
function put(request, response) {
  if (response.ok && response.type === 'basic') {
    const copy = response.clone();
    caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
  }
  return response;
}

function fromCache(request) {
  return caches.match(request, { ignoreSearch: true });
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Vídeo vai direto pra rede: o navegador pede em pedaços (Range) e o cache
  // devolveria o arquivo inteiro, o que o Safari recusa.
  if (/\.(mp4|mov|m4v|webm)$/i.test(url.pathname)) return;

  // Assets com hash no nome: cache-first, nunca mudam dentro de uma versão.
  if (isImmutable(url)) {
    event.respondWith(
      fromCache(request).then((cached) => cached ?? fetch(request).then((r) => put(request, r))),
    );
    return;
  }

  // Todo o resto (HTML, payloads RSC, imagens do /public, manifest): network-first.
  // O cache é rede de segurança pra offline, não a fonte de verdade.
  event.respondWith(
    fetch(request)
      .then((response) => put(request, response))
      .catch(() =>
        fromCache(request).then((cached) => {
          if (cached) return cached;
          if (request.mode === 'navigate') {
            return fromCache('/').then((home) => home ?? Response.error());
          }
          return Response.error();
        }),
      ),
  );
});
