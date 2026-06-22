// sw.js - Service Worker para sa Honeybaked PWA

const CACHE_NAME = 'honeybaked-v1';

// Ang mga files nga i-cache para mogana ang app bisag offline
const urlsToCache = [
  '/',
  '/index.html',
  '/manifest.json',
  '/icons/android-chrome-512x512.png',
  '/icons/apple-touch-icon.png'
];

// I-install ang service worker - i-save ang mga files sa cache
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => {
        console.log('Cache opened successfully');
        return cache.addAll(urlsToCache);
      })
      .catch(error => {
        console.log('Cache failed:', error);
      })
  );
});

// I-fetch ang mga requests - kung naa sa cache, kuhaon didto
self.addEventListener('fetch', event => {
  event.respondWith(
    caches.match(event.request)
      .then(response => {
        // Kung naa sa cache, ibalik ang cached version
        if (response) {
          return response;
        }
        // Kung wala, adto sa internet
        return fetch(event.request);
      })
  );
});

// I-activate - tangtangon ang daan nga caches
self.addEventListener('activate', event => {
  const cacheWhitelist = [CACHE_NAME];
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames.map(cacheName => {
          if (cacheWhitelist.indexOf(cacheName) === -1) {
            console.log('Deleting old cache:', cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
});