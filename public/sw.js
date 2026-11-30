const SW_VERSION = '0.8.2';

self.addEventListener('install', () => {
    self.skipWaiting();
});

self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys().then((keys) => Promise.all(keys.map((k) => caches.delete(k))))
            .then(() => self.clients.claim())
    );
});

// Pass-through network fetch only: never cache live snapshots or API responses
self.addEventListener('fetch', (event) => {
    if (event.request.method !== 'GET') return;
});
