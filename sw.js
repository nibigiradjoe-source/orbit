/* Orbit offline worker. Everything is cached per version and served from the cache, so a visit costs no data.
   Only the page itself is checked in the background; a new version of this file replaces the app cache.
   The Python engine (vendor/py, about 39 MB) has its own cache: it is downloaded once, only when code is first run.
   Its package list (pyodide-lock.json) stays with the app version, so new libraries appear without downloading the engine again. */
const VERSION = 'orbit-v30', ENGINE = 'orbit-py-314.0.8';
const SHELL = ['./', 'index.html', 'css/app.css', 'js/app.js', 'js/py.js', 'js/py-worker.js', 'js/uni.js', 'js/assess.js', 'js/vis.js', 'js/vist.js', 'js/visc.js', 'js/vism.js', 'js/visd.js', 'js/visl.js', 'js/visg.js', 'js/visa.js', 'js/visp.js', 'js/visb.js', 'js/lab.js', 'js/record.js', 'js/sky.js', 'js/scenes.js',
  'content/catalog.json', 'content/concepts.json', 'content/university.json', 'content/tasks.json', 'content/labs.json', 'content/projects.json', 'content/curriculum.json', 'content/data/rides.csv', 'content/data/hotels.csv', 'content/data/waste.csv', 'content/data/bookings.csv', 'content/data/hotel.sql','content/data/orbit_shell.py','content/data/noshow.csv', 'content/data/orbit_torch.py', 'content/data/names.txt', 'manifest.webmanifest',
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
  e.waitUntil((async () => { for (const k of await caches.keys()) if (k !== VERSION && k !== ENGINE) await caches.delete(k); await self.clients.claim(); })());
});
self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return;
  e.respondWith((async () => {
    const c = await caches.open(url.pathname.includes('/vendor/py/') && !url.pathname.endsWith('pyodide-lock.json') ? ENGINE : VERSION);
    const hit = await c.match(req, { ignoreSearch: true });
    if (hit) return hit;
    try { const res = await fetch(req); if (res.ok) c.put(req, res.clone()); return res; }
    catch (_) { return req.mode === 'navigate' ? (await (await caches.open(VERSION)).match('index.html')) : new Response('', { status: 504 }); }
  })());
});
