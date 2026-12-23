// Lets the game open and play without internet.
//
// With internet, the newest files are used and a copy is kept. Without internet, or when it is
// too slow, the kept copy is used. So a new upload reaches everyone the next time they open the
// game online, and there is no version number to remember.

const CACHE = 'lineup-four';
const WAIT = 3000; // how long to wait for a slow connection, in milliseconds
const REST = 30000; // after a slow answer, use only the kept copy for this long

const FILES = [
  './',
  'manifest.webmanifest',
  'icon.svg',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/icon-maskable-512.png',
  'icons/apple-touch-icon.png',
  'css/style.css',
  'fonts/anek-latin.woff2',
  'fonts/anek-latin-ext.woff2',
  'js/ai-client.js',
  'js/ai-worker.js',
  'js/board-view.js',
  'js/board.js',
  'js/heuristics.js',
  'js/main.js',
  'js/search.js',
  'js/sound.js',
  'js/storage.js',
  'js/text.js',
];

let restUntil = 0;

/** Always asks the server for the newest file, never the browser's own short-term copy. */
async function getNewest(url) {
  const response = await fetch(url, { cache: 'no-cache' });
  if (!response.ok) return response;
  // GitHub Pages lets browsers reuse a file for 10 minutes. That could mix old and new files.
  return new Response(response.body, {
    headers: { 'content-type': response.headers.get('content-type'), 'cache-control': 'no-cache' },
  });
}

async function keep(key, response) {
  const cache = await caches.open(CACHE);
  await cache.put(key, response);
}

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    Promise.all(
      FILES.map(async (file) => {
        const url = new URL(file, self.registration.scope).href;
        const response = await getNewest(url);
        if (!response.ok) throw new Error(`${file} is missing`);
        await keep(url, response);
      }),
    ),
  );
});

self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()));

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const { scope } = self.registration;
  if (request.method !== 'GET' || !request.url.startsWith(scope)) return;
  let key = request.url;
  if (request.mode === 'navigate') {
    // The game page has one kept copy, also when opened as index.html or with ?something.
    const page = key.split(/[?#]/)[0];
    if (page !== scope && page !== `${scope}index.html`) return;
    key = scope;
  }

  const fresh = getNewest(key).then(async (response) => {
    if (response.ok) await keep(key, response.clone());
    return response;
  });
  event.waitUntil(fresh.catch(() => {}));
  event.respondWith(answer(key, fresh));
});

async function answer(key, fresh) {
  const cache = await caches.open(CACHE);
  const kept = await cache.match(key);
  if (!kept) return fresh;
  if (Date.now() < restUntil) return kept;

  const tooSlow = new Promise((resolve) => setTimeout(resolve, WAIT, 'slow'));
  const response = await Promise.race([fresh.catch(() => null), tooSlow]);
  if (response === 'slow') restUntil = Date.now() + REST;
  return response?.ok ? response : kept;
}
