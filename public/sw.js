/* Service worker : met en cache l'application et les questions pour un usage hors connexion */
const CACHE = 'coderoute-v10';
const CORE = ['./', 'index.html', 'styles.css', 'app.js', 'signs.js', 'sign-info.js', 'config.js', 'questions.json', 'lessons.json', 'images/manifest.json', 'images/signs/manifest.json', 'images/illustrations.json', 'manifest.webmanifest', 'icons/icon.svg'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  // réseau d'abord (contenu à jour), cache en secours hors connexion
  e.respondWith(fetch(e.request).then(r => { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return r; }).catch(() => caches.match(e.request).then(r => r || caches.match('index.html'))));
});
