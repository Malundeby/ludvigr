// Enkel service worker: henter alltid fra nettet, slik at nye versjoner vises med en gang.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', () => {});
