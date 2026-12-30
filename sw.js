/* Nijat service worker. Bump VERSION whenever you change any app file. */
const VERSION = 'nijat-v1.0.0';
const SHELL = ['./', './index.html', './manifest.json'];
const FB = 'https://www.gstatic.com/firebasejs/10.14.1/';
const LIBS = ['firebase-app.js', 'firebase-auth.js', 'firebase-firestore.js'].map(f => FB + f);
const CDN_HOSTS = ['www.gstatic.com', 'fonts.googleapis.com', 'fonts.gstatic.com'];

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(VERSION);
    await cache.addAll(SHELL);
    // A CDN hiccup must not block installation.
    await Promise.allSettled(LIBS.map(url => cache.add(url)));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k.startsWith('nijat-') && k !== VERSION).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // Never intercept Firebase's sign-in pages.
  if (url.pathname.startsWith('/__/')) return;

  if (url.origin === self.location.origin) {
    // Network first, so updates arrive; cache when offline.
    event.respondWith((async () => {
      const cache = await caches.open(VERSION);
      try {
        const res = await fetch(req);
        if (res.ok) await cache.put(req, res.clone());
        return res;
      } catch (err) {
        const hit = await cache.match(req, { ignoreSearch: true })
          || (req.mode === 'navigate' ? await cache.match('./index.html') : null);
        return hit || Response.error();
      }
    })());
  } else if (CDN_HOSTS.includes(url.hostname)) {
    // Cache first: these files are versioned.
    event.respondWith((async () => {
      const cache = await caches.open(VERSION);
      const hit = await cache.match(req);
      if (hit) return hit;
      const res = await fetch(req);
      if (res.ok || res.type === 'opaque') await cache.put(req, res.clone());
      return res;
    })());
  }
});
