const CACHE_NAME = 'ywn-fopms-v9-apk';
const CORE_ASSETS = [
  '/',
  '/index.html',
  '/remote-loader.js',
  '/github-sync.js',
  '/supabase-sync.js',
  '/manifest.json',
  '/assets/images/icon-192.png',
  '/assets/images/icon-512.png',
  '/assets/images/icon-512-maskable.png'
];
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE_NAME).then(c => c.addAll(CORE_ASSETS)));
  self.skipWaiting();
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener('fetch', (e) => {
  const path = new URL(e.request.url).pathname;
  if (path.includes('/assets/data/data.json') || path.startsWith('/api/')) {
    e.respondWith(fetch(e.request, { cache: 'no-store' }));
    return;
  }
  e.respondWith(
    fetch(e.request)
      .then(r => {
        if (e.request.method === 'GET' && r.ok) {
          const cl = r.clone();
          caches.open(CACHE_NAME).then(c => c.put(e.request, cl));
        }
        return r;
      })
      .catch(() => caches.match(e.request))
  );
});
