// SYSTEM 2026 :: SERVICE WORKER
// Version: 2.1.0

const CACHE_NAME = 'system-2026-v2.1.0';
const STATIC_ASSETS = [
    '/',
    '/index.html',
    '/manifest.json',
    'https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600;700&family=Inter:wght@400;500;600;700&display=swap',
    'https://cdn.jsdelivr.net/npm/marked/marked.min.js'
];

// Install event - cache static assets
self.addEventListener('install', event => {
    console.log('// SW: INSTALLING...');
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then(cache => {
                console.log('// SW: CACHING STATIC ASSETS');
                return cache.addAll(STATIC_ASSETS);
            })
            .then(() => {
                console.log('// SW: INSTALLED');
                return self.skipWaiting();
            })
            .catch(err => {
                console.log('// SW: INSTALL ERROR:', err);
            })
    );
});

// Activate event - clean up old caches
self.addEventListener('activate', event => {
    console.log('// SW: ACTIVATING...');
    event.waitUntil(
        caches.keys()
            .then(cacheNames => {
                return Promise.all(
                    cacheNames
                        .filter(name => name !== CACHE_NAME)
                        .map(name => {
                            console.log('// SW: DELETING OLD CACHE:', name);
                            return caches.delete(name);
                        })
                );
            })
            .then(() => {
                console.log('// SW: ACTIVATED');
                return self.clients.claim();
            })
    );
});

// Fetch event - network first, fallback to cache
self.addEventListener('fetch', event => {
    const { request } = event;
    const url = new URL(request.url);

    // Skip non-GET requests
    if (request.method !== 'GET') return;

    // Skip chrome-extension and other non-http(s) requests
    if (!url.protocol.startsWith('http')) return;

    // For audio files - network only with error handling
    if (url.pathname.includes('/music/') || url.pathname.endsWith('.mp3')) {
        event.respondWith(
            fetch(request)
                .catch(() => {
                    return new Response('Audio file not available', {
                        status: 404,
                        statusText: 'Not Found'
                    });
                })
        );
        return;
    }

    // For markdown files - network first, no cache
    if (url.pathname.endsWith('.md')) {
        event.respondWith(
            fetch(request)
                .catch(() => {
                    return new Response('# DATA_CORRUPTED\n\nPlik nie jest dostępny offline.', {
                        status: 200,
                        headers: { 'Content-Type': 'text/markdown' }
                    });
                })
        );
        return;
    }

    // For other requests - stale-while-revalidate strategy
    event.respondWith(
        caches.open(CACHE_NAME)
            .then(cache => {
                return cache.match(request)
                    .then(cachedResponse => {
                        const fetchPromise = fetch(request)
                            .then(networkResponse => {
                                // Cache the new response
                                if (networkResponse && networkResponse.status === 200) {
                                    cache.put(request, networkResponse.clone());
                                }
                                return networkResponse;
                            })
                            .catch(() => {
                                // Network failed, return cached or error
                                return cachedResponse || new Response('Offline', {
                                    status: 503,
                                    statusText: 'Service Unavailable'
                                });
                            });

                        // Return cached response immediately, or wait for network
                        return cachedResponse || fetchPromise;
                    });
            })
    );
});

// Handle messages from main thread
self.addEventListener('message', event => {
    if (event.data && event.data.type === 'SKIP_WAITING') {
        self.skipWaiting();
    }
});

console.log('// SYSTEM 2026 :: SERVICE WORKER LOADED');
