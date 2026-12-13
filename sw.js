const CACHE = 'stencilstudio-v3';
const LOCAL = ['./', 'index.html', 'manifest.json', 'icon-192.png', 'icon-512.png'];
const EXTRA = ['https://cdn.tailwindcss.com', 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap'];

self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(async c => {
    await c.addAll(LOCAL);
    for (const u of EXTRA) {
      try { await c.put(u, await fetch(new Request(u, { mode: 'no-cors' }))); } catch (_) {}
    }
  }));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

// Responde rápido desde el caché y se actualiza en segundo plano
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.open(CACHE).then(async c => {
    const cached = await c.match(e.request, { ignoreSearch: true });
    const net = fetch(e.request).then(r => {
      if (r && (r.status === 200 || r.type === 'opaque')) c.put(e.request, r.clone());
      return r;
    }).catch(() => cached);
    return cached || net;
  }));
});
