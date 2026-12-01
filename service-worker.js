const CACHE_NAME = 'duo-v3-2026-12-01';
const APP_FILES = [
  './',
  './index.html',
  './styles.css',
  './v3-overrides.css',
  './locales.js',
  './data.js',
  './app.js',
  './manifest.webmanifest',
  './icon-180.png',
  './icon-512.png'
];
const IMAGE_HOSTS = new Set(['upload.wikimedia.org']);

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(APP_FILES)));
  self.skipWaiting();
});

self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(
    keys.filter(key => key.startsWith('duo-v3-') && key !== CACHE_NAME).map(key => caches.delete(key))
  )));
  self.clients.claim();
});

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);

  // Commons photos are cached when first shown or when the learner downloads
  // images for the selected pair. A cached photo then works without internet.
  if (IMAGE_HOSTS.has(url.hostname)) {
    event.respondWith((async () => {
      const cached = await caches.match(event.request);
      if (cached) return cached;
      const response = await fetch(event.request);
      if (response && response.ok) {
        const copy = response.clone();
        caches.open(CACHE_NAME).then(cache => cache.put(event.request, copy)).catch(() => {});
      }
      return response;
    })());
    return;
  }

  if (url.origin !== self.location.origin) return;
  event.respondWith((async () => {
    const cached = await caches.match(event.request);
    if (cached) return cached;
    try {
      const response = await fetch(event.request);
      if (response && response.ok) {
        caches.open(CACHE_NAME).then(cache => cache.put(event.request, response.clone())).catch(() => {});
      }
      return response;
    } catch (_error) {
      return caches.match('./index.html');
    }
  })());
});
