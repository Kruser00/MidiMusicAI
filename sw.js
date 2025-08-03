const CACHE_NAME = 'promptdj-midi-cache-v1';
const ASSETS_TO_CACHE = [
  '/',
  '/index.html',
  '/index.css',
  '/index.tsx',
  '/components/PlayPauseButton.ts',
  '/components/PromptController.ts',
  '/components/PromptDjMidi.ts',
  '/components/ToastMessage.ts',
  '/components/WeightKnob.ts',
  '/types.ts',
  '/utils/AudioAnalyser.ts',
  '/utils/LiveMusicHelper.ts',
  '/utils/MidiDispatcher.ts',
  '/utils/audio.ts',
  '/utils/throttle.ts',
  '/icons/icon-192.svg',
  '/icons/icon-512.svg'
];

// Install event: cache the application shell
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      console.log('Service Worker: Caching app shell');
      return cache.addAll(ASSETS_TO_CACHE);
    }).catch(err => {
      console.error("Cache addAll failed: ", err);
    })
  );
});

// Activate event: clean up old caches
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName !== CACHE_NAME) {
            console.log('Service Worker: Deleting old cache', cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
});

// Fetch event: serve from cache, fall back to network, and cache new assets
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET' || !event.request.url.startsWith('http')) {
    return;
  }
  
  event.respondWith(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.match(event.request).then((response) => {
        if (response) {
          return response;
        }

        return fetch(event.request).then((networkResponse) => {
          if (networkResponse && networkResponse.status === 200) {
             const responseToCache = networkResponse.clone();
             cache.put(event.request, responseToCache);
          }
          return networkResponse;
        });
      });
    })
  );
});
