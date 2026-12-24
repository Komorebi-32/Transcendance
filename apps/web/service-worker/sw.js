/**
 * The service worker: a script the browser keeps between visits, between the site and the network.
 * It keeps a copy of the app's own files, so the site opens without a connection.
 * plugin.ts fills in the two __…__ values and writes the result to dist/sw.js at build time.
 */
const CACHE = 'app-__VERSION__'; // a new build gets a new cache
const FILES = __FILES__;

// First visit, or a new build: download every file of the app, all or nothing.
self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(FILES)));
});

// This version takes over (no tab uses the old one any more): delete the older copies.
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((names) => names.filter((name) => name !== CACHE).map((name) => caches.delete(name)))
      .then((deletions) => Promise.all(deletions)),
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;

  // Opening a page: the network first, so an online visitor always gets the latest build.
  if (request.mode === 'navigate') {
    event.respondWith(fetch(request).catch(() => caches.match('/index.html')));
    return;
  }

  // The app's own files: our copy. Anything else, like /api and members' data, is never kept:
  // without respondWith, the browser does what it does without a service worker.
  if (FILES.includes(new URL(request.url).pathname)) {
    event.respondWith(caches.match(request).then((copy) => copy ?? fetch(request)));
  }
});
