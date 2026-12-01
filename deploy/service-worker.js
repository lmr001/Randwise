const { cacheName, urls } = /* app shell */ null;
const cachePrefix = 'daymark-shell-';
const activeReleaseKey = '/.randwise-active-release';

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const alreadyCached = await caches.has(cacheName);
    const cache = await caches.open(cacheName);
    try {
      await cache.addAll(urls.map(url => new Request(url, { cache: 'reload' })));
    } catch (error) {
      if (!alreadyCached) await caches.delete(cacheName);
      throw error;
    }
  })());
});

self.addEventListener('message', event => {
  if (event.data === 'ACTIVATE_UPDATE') event.waitUntil(self.skipWaiting());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const metadata = await caches.open('randwise-release-state');
    const lastActive = await (await metadata.match(activeReleaseKey))?.text();
    const previous = (await caches.keys()).filter(key => key.startsWith(cachePrefix) && key !== cacheName);
    // Retain the last active build even after a rollback has changed activation order.
    const retain = previous.includes(lastActive) ? lastActive : previous.at(-1);
    await metadata.put(activeReleaseKey, new Response(cacheName));
    await Promise.all(previous.filter(key => key !== retain).map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;

  const appNavigation = request.mode === 'navigate' && (url.pathname === '/' || url.pathname === '/index.html');
  if (appNavigation) {
    event.respondWith((async () => {
      // Keep the document and its fingerprinted assets on the same release until activation.
      const current = await caches.open(cacheName);
      return (await current.match('/')) ?? fetch(request);
    })());
  } else if (urls.includes(url.pathname) || url.pathname.startsWith('/assets/')) {
    event.respondWith((async () => {
      const current = await caches.open(cacheName);
      const cached = await current.match(request);
      if (cached) return cached;

      if (url.pathname.startsWith('/assets/')) {
        const builds = (await caches.keys()).filter(key => key.startsWith(cachePrefix) && key !== cacheName);
        for (const build of builds.reverse()) {
          const asset = await caches.match(request, { cacheName: build });
          if (asset) return asset;
        }
      }
      return fetch(request);
    })());
  }
});
