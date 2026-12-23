/* Orbit offline worker. Everything is cached per version and served from the cache, so a visit costs no data.
   Only the page itself is checked in the background; a new version of this file replaces the whole cache. */
const VERSION = 'orbit-v11';
const SHELL = ['./', 'index.html', 'css/app.css', 'js/app.js', 'js/sky.js', 'js/scenes.js', 'content/catalog.json', 'content/concepts.json', 'manifest.webmanifest',
  'fonts/young-serif.woff2', 'fonts/atkinson-next.woff2', 'fonts/atkinson-next-ext.woff2', 'fonts/atkinson-mono.woff2', 'fonts/orbit-math.woff2',
  'icons/favicon.svg', 'icons/icon-192.png', 'icons/apple-touch-icon.png', 'brand/orbit-wordmark-night.svg', 'js/vendor/three.min.js'];
self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(VERSION);
    await c.addAll(SHELL.map(u => new Request(u, { cache: 'no-cache' })));
    try {
      const cat = await (await c.match('content/catalog.json')).json();
      const files = [...new Set(cat.courses.map(x => x.content).filter(Boolean))];
      for (const f of files) await c.add(new Request(f, { cache: 'no-cache' })); // one at a time: kinder to a weak connection
    } catch (_) { /* courses are cached when they are first opened instead */ }
    self.skipWaiting();
  })());
});
self.addEventListener('activate', e => {
  e.waitUntil((async () => { for (const k of await caches.keys()) if (k !== VERSION) await caches.delete(k); await self.clients.claim(); })());
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const c = await caches.open(VERSION);
    const hit = await c.match(req, { ignoreSearch: true });
    if (hit) return hit;
    try { const res = await fetch(req); if (res.ok) c.put(req, res.clone()); return res; }
    catch (_) { return req.mode === 'navigate' ? (await c.match('index.html')) : new Response('', { status: 504 }); }
  })());
});
