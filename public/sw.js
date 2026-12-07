/* Service worker : met en cache l'application et les questions pour un usage hors connexion */
const CACHE = 'coderoute-v41';
const CORE = ['./', 'index.html', 'styles.css', 'app.js', 'sign-assets.js', 'signs.js', 'situations.js', 'sign-info.js', 'config.js', 'questions.json', 'lessons.json', 'series.json', 'icons/icon-192.png', 'vendor/qrcode.js', 'images/lessons/manifest.json', 'images/manifest.json', 'images/signs/manifest.json', 'images/illustrations.json', 'manifest.webmanifest', 'icons/icon.svg'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE && k !== 'coderoute-state' && k !== 'coderoute-media').map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  // réseau d'abord (contenu à jour), cache en secours hors connexion
  e.respondWith(fetch(e.request).then(r => { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return r; }).catch(() => caches.match(e.request).then(r => r || caches.match('index.html'))));
});

/* Rappel quotidien : déclenché par la synchronisation périodique (appli installée, Android/Chrome) */
async function readState() { try { const r = await (await caches.open('coderoute-state')).match('/__state'); return r ? await r.json() : null; } catch (e) { return null; } }
const localDay = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
self.addEventListener('periodicsync', e => {
  if (e.tag !== 'daily-reminder') return;
  e.waitUntil((async () => {
    const st = await readState();
    if (!st || !st.on) return;
    const now = new Date(), day = localDay();
    if (now.getHours() < st.hour || now.getHours() >= 22) return;
    if (st.day === day && st.practiced) return;
    if (st.lastNotified === day) return;
    const body = st.due > 0 ? `Ta révision du jour t’attend : ${st.due} question${st.due > 1 ? 's' : ''} à revoir.` : `Quelques minutes pour atteindre ton objectif de ${st.goal} questions ?`;
    await self.registration.showNotification('', { body, icon: 'icons/icon.svg', badge: 'icons/icon.svg', tag: 'daily-reminder', data: { url: './#revision' } });
    st.lastNotified = day;
    try { await (await caches.open('coderoute-state')).put('/__state', new Response(JSON.stringify(st), { headers: { 'Content-Type': 'application/json' } })); } catch (err) { }
  })());
});
/* Notification push envoyée par api/remind.js */
self.addEventListener('push', e => {
  let d = {}; try { d = e.data ? e.data.json() : {}; } catch (err) { d = { body: e.data && e.data.text() }; }
  e.waitUntil(self.registration.showNotification(typeof d.title === 'string' ? d.title : '', { body: d.body || 'Ta révision du jour t’attend.', icon: 'icons/icon-192.png', badge: 'icons/icon-192.png', tag: 'daily-reminder', data: { url: d.url || './?source=app#express' } }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const url = new URL((e.notification.data && e.notification.data.url) || './', self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
    for (const c of list) if ('focus' in c) { c.navigate(url).catch(() => { }); return c.focus(); }
    return self.clients.openWindow(url);
  }));
});
