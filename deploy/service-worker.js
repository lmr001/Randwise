const { cacheName, urls } = /* app shell */ null;
const cachePrefix = 'daymark-shell-';

self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheName).then(cache => cache.addAll(urls)));
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith(cachePrefix) && key !== cacheName)
      .map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;

  if (request.mode === 'navigate' && url.pathname === '/') {
    event.respondWith(fetch(request).catch(async error => {
      const cached = await (await caches.open(cacheName)).match('/');
      if (cached) return cached;
      throw error;
    }));
  } else if (urls.includes(url.pathname)) {
    event.respondWith((async () => {
      const cached = await (await caches.open(cacheName)).match(request);
      return cached ?? fetch(request);
    })());
  }
});
