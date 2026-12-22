// Önce ağ (güncelleme hemen gelsin), ağ yoksa ya da yavaşsa önbellek.
const CACHE = 'ufle';
const FILES = ['./', 'style.css', 'app.js', 'mic.js', 'player.js', 'pitch.js', 'listener.js', 'tracker.js', 'staff.js', 'art.js', 'fingering.js', 'tunes.js', ...[60, 64, 69, 72, 76, 81, 84, 88, 93, 96].map((m) => `flute/${m}.mp3`), 'manifest.webmanifest',
  'icon-180.png', 'icon-512.png', 'fonts/besley-latin-wght-normal.woff2', 'fonts/besley-latin-ext-wght-normal.woff2', 'img/kagit.png',
  ...['sahne', 'sahne-bere', 'afis-uzun', 'afis-av', 'afis-parmak', 'afis-ezgi', 'kapak-valse', 'mikrofon', 'flut-govde', 'perde-0', 'perde-1', 'mandal-0', 'mandal-1'].map((f) => `img/${f}.webp`),
  'fonts/bricolage-grotesque-latin-wght-normal.woff2', 'fonts/bricolage-grotesque-latin-ext-wght-normal.woff2'];
self.addEventListener('install', (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const old = await cache.match(e.request, { ignoreSearch: true });
    const net = fetch(e.request.url, { cache: 'no-cache' }).then(async (r) => { if (r.ok) await cache.put(e.request.url, r.clone()); return r; });
    if (!old) return net;
    net.catch(() => {});
    e.waitUntil(net.catch(() => {}));
    return Promise.race([net.then((r) => (r.ok ? r : old), () => old), new Promise((ok) => setTimeout(() => ok(old), 3000))]);
  })());
});
