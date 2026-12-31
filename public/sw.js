self.addEventListener('install', (event) => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('fetch', (event) => {
  // Mantiene la conexión en vivo siempre actualizada con Google Sheets y Vercel
  event.respondWith(fetch(event.request));
});
