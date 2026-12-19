/// <reference lib="webworker" />

// One cache generation per deploy: ServiceWorkerRegister registers /sw.js?v=<commit>, so each deploy
// installs a new worker, which re-caches the offline page and deletes the previous generation (old
// build files, pages pointing at them, replaced logos). The v1 caches also held other hosts' files
// (HLS segments of live streams) without limit; they go the same way.
const CACHE_VERSION = new URL(self.location.href).searchParams.get('v') || 'v2';
const STATIC_CACHE = `static-${CACHE_VERSION}`;
const DYNAMIC_CACHE = `dynamic-${CACHE_VERSION}`;
const IMAGE_CACHE = `images-${CACHE_VERSION}`;
// Its own cache, so trimming the others never removes it.
const OFFLINE_CACHE = `offline-${CACHE_VERSION}`;
// Entry caps, oldest out first: pages and API answers kept for offline use, and logos (one entry per
// size). Build files are not capped: a generation holds one build's files, and capping them could
// remove the ones the cached offline page needs.
const MAX_ENTRIES = { [DYNAMIC_CACHE]: 80, [IMAGE_CACHE]: 300 };

const PRECACHE_URLS = ['/offline'];

// Install: pre-cache offline page
self.addEventListener('install', (event) => {
  event.waitUntil(precacheOfflinePage());
  self.skipWaiting();
});

// The offline page and the build files it uses (CSS, JS), so it renders without the network.
async function precacheOfflinePage() {
  const cache = await caches.open(OFFLINE_CACHE);
  await cache.addAll(PRECACHE_URLS);
  const html = await (await cache.match(PRECACHE_URLS[0])).text();
  const assets = [...new Set(html.match(/\/_next\/static\/[^"'\s<>]+?\.(?:css|js)/g) || [])];
  await cache.addAll(assets).catch(() => {}); // best effort: the page itself is what matters
}

// Activate: clean old caches
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => ![STATIC_CACHE, DYNAMIC_CACHE, IMAGE_CACHE, OFFLINE_CACHE].includes(key))
          .map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

// Fetch: route requests to appropriate caching strategy
self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // Skip non-GET requests
  if (request.method !== 'GET') return;

  // Only this site's own files. Live streams (and their HLS segments), Google Analytics and
  // every other host go straight to the network and are never cached.
  if (url.origin !== self.location.origin) return;

  // Next's RSC payloads (client navigation and <Link> prefetches) are not kept: a page prefetches dozens,
  // which would push out the pages saved for offline use. Offline, Next then loads the page itself,
  // which comes from the cache (or the offline page).
  if (request.headers.get('RSC') === '1' || url.searchParams.has('_rsc')) return;

  // Static assets: cache-first
  if (
    url.pathname.startsWith('/_next/static/') ||
    url.pathname.startsWith('/icons/') ||
    url.pathname.match(/\.(js|css|woff2?|ttf)$/)
  ) {
    event.respondWith(cacheFirst(request, STATIC_CACHE));
    return;
  }

  // Images (logos, also through the image optimizer): cache-first
  if (
    url.pathname.startsWith('/logos/') ||
    url.pathname.startsWith('/_next/image') ||
    url.pathname.match(/\.(png|jpg|jpeg|svg|webp|avif|ico)$/)
  ) {
    event.respondWith(cacheFirst(request, IMAGE_CACHE));
    return;
  }

  // API routes: network-first with cache fallback
  if (url.pathname.startsWith('/api/')) {
    event.respondWith(networkFirst(request, DYNAMIC_CACHE));
    return;
  }

  // Pages (HTML): network-first, offline fallback
  if (request.headers.get('accept')?.includes('text/html')) {
    event.respondWith(networkFirstWithOffline(request));
    return;
  }

  // Everything else: network-first
  event.respondWith(networkFirst(request, DYNAMIC_CACHE));
});

// Store a copy, then trim the cache to its cap.
async function store(cacheName, request, response) {
  const cache = await caches.open(cacheName);
  await cache.put(request, response);
  if (MAX_ENTRIES[cacheName]) trim(cacheName);
}

// Trims run one after another per cache, so the last one sees every finished put. Keys come oldest
// first; a put replaces an older entry for the same URL and moves it to the end.
const trimQueue = {};
function trim(cacheName) {
  trimQueue[cacheName] = (trimQueue[cacheName] || Promise.resolve())
    .then(async () => {
      const cache = await caches.open(cacheName);
      const keys = await cache.keys();
      const excess = keys.length - MAX_ENTRIES[cacheName];
      if (excess > 0) await Promise.all(keys.slice(0, excess).map((key) => cache.delete(key)));
    })
    .catch(() => {});
}

// Cache-first strategy
async function cacheFirst(request, cacheName) {
  const cached = await caches.match(request);
  if (cached) return cached;

  try {
    const response = await fetch(request);
    if (response.ok) {
      store(cacheName, request, response.clone()).catch(() => {});
    }
    return response;
  } catch {
    return new Response('', { status: 408, statusText: 'Offline' });
  }
}

// Network-first strategy
async function networkFirst(request, cacheName) {
  try {
    const response = await fetch(request);
    if (response.ok) {
      store(cacheName, request, response.clone()).catch(() => {});
    }
    return response;
  } catch {
    const cached = await caches.match(request);
    return cached || new Response('', { status: 408, statusText: 'Offline' });
  }
}

// Network-first with offline page fallback for HTML
async function networkFirstWithOffline(request) {
  try {
    const response = await fetch(request);
    if (response.ok) {
      store(DYNAMIC_CACHE, request, response.clone()).catch(() => {});
    }
    return response;
  } catch {
    const cached = await caches.match(request);
    if (cached) return cached;

    // Fallback to offline page
    const offlinePage = await caches.match('/offline');
    return offlinePage || new Response('Offline', {
      status: 503,
      headers: { 'Content-Type': 'text/html' },
    });
  }
}
