const CACHE_NAME = 'daily-mart-shell-v20';
const SHELL_ASSETS = [
  '/',
  '/config.js',
  '/styles.css',
  '/i18n.js',
  '/app.js',
  '/chat.js',
  '/admin.html',
  '/admin.js',
  '/admin.css',
  '/favicon.svg',
  '/images/product-placeholder.svg',
  '/images/electronics-placeholder.svg',
  '/manifest.webmanifest',
  '/icons/icon-192.png',
  '/icons/icon-512.png'
];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(SHELL_ASSETS)));
  self.skipWaiting();
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key))))
  );
  self.clients.claim();
});

self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);

  if (request.method !== 'GET' || url.origin !== self.location.origin) return;
  if (url.pathname.startsWith('/api/') || url.pathname.startsWith('/uploads/') || url.pathname === '/Daily-Mart-Android-debug.apk') return;

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then(async response => {
          if (response.ok && url.pathname === '/') {
            const copy = response.clone();
            const cache = await caches.open(CACHE_NAME);
            await cache.put('/', copy);
          }
          return response;
        })
        .catch(async () => {
          if (url.pathname === '/') {
            const cached = await caches.match('/');
            if (cached) return cached;
          }
          return Response.error();
        })
    );
    return;
  }

  if (url.pathname === '/config.js' || url.pathname === '/i18n.js' || url.pathname === '/app.js' || url.pathname === '/chat.js' || url.pathname === '/admin.js' || url.pathname === '/styles.css' || url.pathname === '/admin.css') {
    event.respondWith(
      fetch(request).then(async response => {
        if (response.ok) {
          const copy = response.clone();
          const cache = await caches.open(CACHE_NAME);
          await cache.put(request, copy);
        }
        return response;
      }).catch(() => caches.match(request))
    );
    return;
  }

  event.respondWith(
    caches.match(request).then(cached => cached || fetch(request).then(async response => {
      if (response.ok) {
        const copy = response.clone();
        const cache = await caches.open(CACHE_NAME);
        await cache.put(request, copy);
      }
      return response;
    }))
  );
});
