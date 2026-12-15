// ParkAI service worker: app shell offline, map tiles cached, live data always from the network.
const V = 'parkai-v1';
const SHELL = ['./', 'index.html', 'app.js', 'config.js', 'lots.js', 'lots-geo.js', 'manifest.webmanifest',
  'vendor/leaflet.min.js', 'vendor/leaflet.min.css', 'vendor/qrcode.min.js', 'icons/icon-192.png', 'icons/icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V && k !== 'parkai-tiles').map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  if (u.origin === location.origin) {
    // network first so updates arrive at once; cache as offline fallback
    e.respondWith(fetch(e.request).then(r => { const c = r.clone(); caches.open(V).then(x => x.put(e.request, c)); return r; }).catch(() => caches.match(e.request, { ignoreSearch: true })));
  } else if (u.hostname === 'tile.openstreetmap.org' || u.hostname.endsWith('fonts.gstatic.com') || u.hostname.endsWith('fonts.googleapis.com')) {
    e.respondWith(caches.open('parkai-tiles').then(c => c.match(e.request).then(hit => hit || fetch(e.request).then(r => { if (r.ok || r.type === 'opaque') c.put(e.request, r.clone()); return r; }))));
  }
});
