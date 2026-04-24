const CACHE_VERSION = 'chaelee-photo-v1';
const PRECACHE_MANIFEST = self.__WB_MANIFEST;
const APP_SHELL = ['/', '/manifest.webmanifest'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_VERSION)
      .then((cache) =>
        cache.addAll([
          ...APP_SHELL,
          ...PRECACHE_MANIFEST.map((entry) => entry.url),
        ]),
      ),
  );
});

self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);

  if (url.protocol === 'blob:') {
    return;
  }

  if (event.request.mode === 'navigate') {
    // NetworkFirst
    event.respondWith(fetch(event.request).catch(() => caches.match('/')));
    return;
  }

  if (url.pathname.endsWith('.woff2') || url.pathname.endsWith('.woff')) {
    // CacheFirst:font
    event.respondWith(
      caches.open(CACHE_VERSION).then(async (cache) => {
        const cached = await cache.match(event.request);
        if (cached) return cached;
        const response = await fetch(event.request);
        cache.put(event.request, response.clone());
        return response;
      }),
    );
    return;
  }

  if (
    url.pathname.includes('/imgly/') ||
    url.pathname.includes('/transformers/') ||
    url.pathname.endsWith('.wasm')
  ) {
    // CacheFirst:wasm
    event.respondWith(
      caches.open(CACHE_VERSION).then(async (cache) => {
        const cached = await cache.match(event.request);
        if (cached) return cached;
        const response = await fetch(event.request);
        cache.put(event.request, response.clone());
        return response;
      }),
    );
  }
});

self.addEventListener('message', (event) => {
  if (event.data?.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});
