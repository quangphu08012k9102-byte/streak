/* Study Streak PWA service worker — update CACHE_VERSION when publishing a new release. */
const CACHE_VERSION = 'study-streak-v1.0.25';
const APP_SHELL = [
  './', './index.html', './manifest.webmanifest', './ASSET-CREDITS.html',
  './icons/icon-192.png', './icons/icon-512.png', './icons/icon-maskable-512.png',
  './assets/checkin/butterfly.svg',
  './assets/checkin/animal-run.svg',
  './assets/checkin/bird-flight.svg',
  './assets/checkin/dragon-glide.svg',
  './assets/checkin/rain-storm.svg',
  './assets/checkin/volcano.svg',
  './assets/checkin/blossom-wind.svg',
  './assets/checkin/galaxy-dream.svg',
  './assets/checkin/anime-sky-world.svg',
  './assets/checkin/cute-moon-garden.svg'
];

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_VERSION);
    await cache.addAll(APP_SHELL);
    // The page shows an update banner before activating a waiting worker.
  })());
});

self.addEventListener('message', event => {
  if (event.data?.type === 'SKIP_WAITING') self.skipWaiting();
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith('study-streak-') && key !== CACHE_VERSION).map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // HTML is network-first so a published update is found on the next visit;
  // cached HTML keeps the app available when offline.
  if (request.mode === 'navigate' || url.pathname.endsWith('/index.html') || url.pathname === new URL('./', self.location).pathname) {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE_VERSION);
      try {
        const fresh = await fetch(request, {cache: 'no-store'});
        if (fresh.ok) { await cache.put(request, fresh.clone()); await cache.put('./index.html', fresh.clone()); }
        return fresh;
      } catch {
        return (await cache.match(request)) || (await cache.match('./index.html')) || Response.error();
      }
    })());
    return;
  }

  // Static shell assets are cache-first.
  event.respondWith((async () => {
    const cache = await caches.open(CACHE_VERSION);
    const cached = await cache.match(request);
    if (cached) return cached;
    try {
      const fresh = await fetch(request);
      if (fresh.ok) await cache.put(request, fresh.clone());
      return fresh;
    } catch { return Response.error(); }
  })());
});

// A server may later send real Web Push messages; this listener only displays
// messages delivered by a configured push service. It does not schedule reminders itself.
self.addEventListener('push', event => {
  let payload = {};
  try { payload = event.data ? event.data.json() : {}; } catch { payload = {body: event.data?.text() || ''}; }
  const title = payload.title || 'Study Streak';
  const options = {
    body: payload.body || 'Đến giờ học theo kế hoạch của bạn.',
    icon: './icons/icon-192.png',
    badge: './icons/icon-192.png',
    tag: payload.tag || 'study-streak-reminder',
    data: {url: payload.url || './'}
  };
  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener('notificationclick', event => {
  event.notification.close();
  const url = new URL(event.notification.data?.url || './', self.location.origin).href;
  event.waitUntil((async () => {
    const windows = await self.clients.matchAll({type: 'window', includeUncontrolled: true});
    for (const client of windows) {
      if ('focus' in client) { await client.focus(); if ('navigate' in client) await client.navigate(url); return; }
    }
    if (self.clients.openWindow) await self.clients.openWindow(url);
  })());
});
