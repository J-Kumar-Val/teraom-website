/* TERAOM Marine Ops service worker — release TMO-REL-2026-021 (1.16.0)
   App shell works offline. Forecasts, hazards and other live data always come from the network, never stale cache. */
const CACHE = 'tmo-1.16.0';
const SHELL = ['./', './index.html', './manifest.webmanifest', './data/coast110m.json', './data/coast50m.json', './data/basemap.json', './data/islands10m.json', './data/ar6_tas.json', './data/ar6_regions.json',
  './icons/icon-192.png', './icons/icon-512.png', './icons/teraom-mark.png',
  './vendor/fonts/space-grotesk-latin-600-normal.woff2', './vendor/fonts/space-grotesk-latin-700-normal.woff2',
  './vendor/fonts/overpass-latin-400-normal.woff2', './vendor/fonts/overpass-latin-600-normal.woff2', './vendor/fonts/overpass-latin-800-normal.woff2',
  './vendor/jspdf-4.2.1/jspdf.umd.min.js', './vendor/fflate-0.8.4/fflate.js'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;          // never cache third-party or live data
  if (e.request.mode === 'navigate') {                                              // network first for the page, offline fallback
    e.respondWith(fetch(e.request).then(r => { const c = r.clone(); caches.open(CACHE).then(x => x.put('./index.html', c)); return r; })
      .catch(() => caches.match('./index.html')));
    return;
  }
  e.respondWith(caches.match(e.request).then(r => r || fetch(e.request)));
});
