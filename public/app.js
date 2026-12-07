{
/* ======================================================================
   Drivo — application (vanilla JS, aucune étape de build)
   ====================================================================== */
const CFG = Object.assign({ appName: 'Drivo', supabaseUrl: '', supabaseKey: '' }, window.CODEROUTE_CONFIG || {});
const EXAM = { n: 40, minutes: 30, pass: 35 };
const INTERVALS = [0, 1, 3, 7, 15, 30]; // jours (répétition espacée)
const KEY = 'coderoute_v1';
const CC = ['#a1a1a6', '#5b8def', '#a78bfa', '#f59e0b', '#f472b6', '#eab308', '#2dd4bf', '#38bdf8', '#fb7185', '#84cc16', '#f97316'];
const cc = id => CC[id] || CC[0];
const LEVELS = ['Débutant', 'En progression', 'Niveau intermédiaire', 'Bon niveau', 'Prêt à envisager l’examen'];

const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const today = (d = new Date()) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const DAY = 864e5;
const pct = (a, b) => b ? Math.round(a / b * 100) : 0;
const plural = (n, w) => n + ' ' + w + (n > 1 ? 's' : '');
const randPick = (pool, n) => shuffle(pool).slice(0, n); /* tirage 100 % aléatoire */
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const fmtTime = s => { s = Math.max(0, Math.round(s)); const m = Math.floor(s / 60); return m + ':' + String(s % 60).padStart(2, '0'); };
const fmtDur = ms => { const m = Math.round(ms / 6e4); return m < 60 ? m + ' min' : Math.floor(m / 60) + ' h ' + String(m % 60).padStart(2, '0'); };
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

const ICON = {
  mute: '<path d="M11 5 6 9H2v6h4l5 4V5Z"/><path d="m22 9-6 6M16 9l6 6"/>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
  volume: '<path d="M11 5 6 9H2v6h4l5 4V5Z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14"/>',
  shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/>',
  cal: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
  phone: '<rect x="6" y="2" width="12" height="20" rx="3"/><path d="M11 18h2"/>',
  share: '<path d="M12 3v12"/><path d="m7 8 5-5 5 5"/><path d="M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"/>',
  list: '<path d="M9 6h11M9 12h11M9 18h11"/><path d="m3 6 1.5 1.5L7 5M3 12l1.5 1.5L7 11M3 18l1.5 1.5L7 17"/>',
  bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
  lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  home: '<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  book: '<path d="M4 19.5V5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2.5zM4 19.5A2.5 2.5 0 0 0 6.5 22H19"/>',
  timer: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2M9 2h6"/>',
  sign: '<path d="M12 2.5 21.5 12 12 21.5 2.5 12z"/><path d="M12 8v5M12 16h.01"/>',
  x: '<circle cx="12" cy="12" r="9"/><path d="M15 9l-6 6M9 9l6 6"/>',
  chart: '<path d="M4 20V11M10 20V4M16 20v-6M22 20H2"/>',
  star: '<path d="M12 3l2.8 5.7 6.2.9-4.5 4.4 1 6.2L12 17.3 6.5 20.2l1-6.2L3 9.6l6.2-.9z"/>',
  repeat: '<path d="M17 2l4 4-4 4M3 11V9a3 3 0 0 1 3-3h15M7 22l-4-4 4-4M21 13v2a3 3 0 0 1-3 3H3"/>',
  image: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-9 9"/>',
  zap: '<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',
  flag: '<path d="M4 22V4M4 4h12l-2 4 2 4H4"/>',
  shuffle: '<path d="M16 3h5v5M4 20 21 3M21 16v5h-5M15 15l6 6M4 4l5 5"/>',
  layers: '<path d="m12 2 10 5-10 5L2 7z"/><path d="m2 12 10 5 10-5M2 17l10 5 10-5"/>',
  close: '<path d="M18 6L6 18M6 6l12 12"/>',
  chev: '<path d="m9 6 6 6-6 6"/>',
  left: '<path d="m15 18-6-6 6-6"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  moon: '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
  cap: '<path d="M22 10 12 5 2 10l10 5 10-5z"/><path d="M6 12v5c3 2.5 9 2.5 12 0v-5M22 10v6"/>',
  note: '<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6M8 13h8M8 17h5"/>',
  cloud: '<path d="M17.5 19a4.5 4.5 0 1 0-1.3-8.8A6 6 0 0 0 4.5 13 3 3 0 0 0 6 19z"/>',
};
const ico = (k, cls = '') => `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${ICON[k]}</svg>`;

/* ===== Thème clair / sombre ===== */
const Theme = {
  get() { try { return JSON.parse(localStorage.getItem('coderoute_theme') || '"auto"'); } catch (e) { return 'auto'; } },
  eff(t = this.get()) { return t === 'auto' ? (matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark') : t; },
  set(t) { try { localStorage.setItem('coderoute_theme', JSON.stringify(t)); } catch (e) { } this.apply(); },
  apply() { document.documentElement.dataset.theme = this.eff(); const m = document.querySelector('meta[name=theme-color]'); if (m) m.content = this.eff() === 'light' ? '#f5f6fa' : '#0f0f10'; document.querySelectorAll('.themebtn').forEach(b => b.innerHTML = ico(this.eff() === 'light' ? 'moon' : 'sun')); },
  toggle() { this.set(this.eff() === 'light' ? 'dark' : 'light'); },
};
matchMedia('(prefers-color-scheme: light)').addEventListener?.('change', () => Theme.get() === 'auto' && Theme.apply());

/* Visuel d'un panneau : image validée dans images/signs/ si elle existe, sinon dessin SVG */
let SIGN_FILES = new Set();
const sg = k => SIGN_FILES.has(k) ? `<img src="images/signs/${k}.svg" alt="" onerror="this.outerHTML=window.SIGNS['${k}']||''">` : (window.SIGNS[k] || '');

/* Tuile colorée animée */
const GR = { violet: ['#4f7cff', '#8b5cf6'], teal: ['#14b8a6', '#38bdf8'], rose: ['#f43f5e', '#fb923c'], amber: ['#f59e0b', '#ec4899'], pink: ['#ec4899', '#8b5cf6'], sky: ['#0ea5e9', '#6366f1'], orange: ['#f97316', '#ef4444'], gold: ['#eab308', '#f97316'] };
const tile = o => `<${o.href ? 'a href="' + o.href + '"' : 'button'} class="tile aurora" ${o.id ? 'id="' + o.id + '"' : ''} ${o.data || ''} style="--g1:${GR[o.g][0]};--g2:${GR[o.g][1]}"><div class="tt"><span class="ti">${ico(o.i)}</span>${o.r != null ? `<span class="badge2">${o.r}</span>` : ''}</div><div><b>${o.t}</b>${o.s ? `<span class="s">${o.s}</span>` : ''}</div></${o.href ? 'a' : 'button'}>`;

/* ===== Stockage local ===== */
const def = () => ({ lessons: {}, lquiz: {}, badges: {}, fixed: {}, remind: { on: true, hour: 18 }, sres: {}, att: {}, fav: [], exams: [], days: {}, time: 0, goal: 20, session: null, recentCat: null, series: 0, rev: 0 });
let S;
try { S = Object.assign(def(), JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { S = def(); }
/* Les séries de thème sont passées de 20 à 10 questions : les anciens scores ne correspondent plus aux nouvelles séries */
const dropOldTheme = st => { Object.keys(st.sres || {}).forEach(k => { if (k.startsWith('theme-') && st.sres[k].total !== 10) delete st.sres[k]; }); return st; };
dropOldTheme(S);
if (!S.remind || (!S.remind.on && !S.remind.set)) S.remind = Object.assign({ hour: 18 }, S.remind, { on: true }); // rappels activés par défaut
function save() {
  S.rev = Date.now();
  try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { }
  Cloud.schedule();
  if (S.remind && S.remind.on) { clearTimeout(remindTimer); remindTimer = setTimeout(() => Remind.touch(), 1500); }
}


/* ===== Rappel quotidien : vraies notifications push =====
   L'appareil s'abonne (Web Push), l'abonnement est rangé dans Supabase via des fonctions sécurisées
   (supabase/migrations/0003_push.sql) et api/remind.js (crons Vercel) envoie le rappel à l'heure choisie,
   sauf si l'utilisateur a déjà révisé dans la journée (push_touch). */
const VAPID = 'BPrghp9MyY42AICAQAXg8JsIMP-0aXokl_HJVnv9jRhb5GU0kbfMBhvmzz4nXjASYRLCT96Z0pwSTDl7n3ECrGc';
const Remind = {
  notif: () => 'Notification' in window,
  push: () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window,
  ios: () => /iphone|ipad|ipod/i.test(navigator.userAgent),
  standalone: () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true,
  perm: () => ('Notification' in window ? Notification.permission : 'unsupported'),
  needsAsk() { return S.remind && S.remind.on && this.push() && this.perm() === 'default'; },
  rpc(fn, body) {
    if (!CFG.supabaseUrl || !CFG.supabaseKey) return Promise.resolve(null);
    return fetch(CFG.supabaseUrl + '/rest/v1/rpc/' + fn, { method: 'POST', headers: { apikey: CFG.supabaseKey, Authorization: 'Bearer ' + CFG.supabaseKey, 'Content-Type': 'application/json' }, body: JSON.stringify(body), keepalive: true }).catch(() => null);
  },
  key() { const b = atob(VAPID.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - VAPID.length % 4) % 4)); return Uint8Array.from(b, c => c.charCodeAt(0)); },
  async subscribe() {
    const reg = await navigator.serviceWorker.ready;
    let sub = await reg.pushManager.getSubscription();
    if (!sub) sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: this.key() });
    const j = sub.toJSON();
    const r = await this.rpc('push_upsert', { p_endpoint: j.endpoint, p_sub: j, p_hour: (S.remind || {}).hour ?? 18 });
    S.remind = Object.assign({}, S.remind, { ep: j.endpoint, synced: today() });
    if ((S.days[today()] || 0) > 0) await this.touch(true);
    if (S.examDate) await this.rpc('push_set_exam', { p_endpoint: j.endpoint, p_date: S.examDate });
    save();
    return !!(r && r.ok);
  },
  async enable(hour) {
    if (!this.push()) return this.ios() && !this.standalone() ? 'install' : 'unsupported';
    const perm = await Notification.requestPermission();
    if (perm !== 'granted') return 'denied';
    S.remind = Object.assign({}, S.remind, { on: true, set: true, hour: hour ?? (S.remind || {}).hour ?? 18 }); save();
    try { return (await this.subscribe()) ? 'ok' : 'offline'; } catch (e) { return 'offline'; }
  },
  async disable() {
    S.remind = Object.assign({}, S.remind, { on: false, set: true }); save();
    try { const reg = await navigator.serviceWorker.ready; const sub = await reg.pushManager.getSubscription(); if (sub) { await this.rpc('push_delete', { p_endpoint: sub.endpoint }); await sub.unsubscribe(); } } catch (e) { }
  },
  async setHour(h) {
    S.remind = Object.assign({}, S.remind, { hour: h, set: true }); save();
    if (!S.remind.on) return toast(`Heure enregistrée : ${h} h (active le rappel pour le recevoir)`);
    if (this.perm() !== 'granted') return toast(this.push() ? 'Autorise d’abord les notifications pour recevoir le rappel' : (this.ios() && !this.standalone() ? 'Sur iPhone, règle l’heure dans l’appli installée' : 'Notifications indisponibles sur ce navigateur'));
    try { toast((await this.subscribe()) ? `Rappel enregistré pour ${h} h` : 'Pas de connexion : réessaie plus tard'); } catch (e) { toast('Enregistrement impossible, réessaie'); }
  },
  // au lancement : renouvelle l'abonnement une fois par jour si tout est autorisé
  async boot() {
    if (!S.remind || !S.remind.on || !this.push() || this.perm() !== 'granted') return;
    if (S.remind.synced === today() && S.remind.ep) return;
    try { await this.subscribe(); } catch (e) { }
  },
  // déjà révisé aujourd'hui : pas de rappel ce soir
  async touch(force) {
    const r = S.remind || {};
    if (!r.on || !r.ep || (S.days[today()] || 0) === 0 || (!force && r.touched === today())) return;
    S.remind = Object.assign({}, r, { touched: today() });
    try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { }
    await this.rpc('push_touch', { p_endpoint: r.ep, p_day: today() });
  },
  async test() { try { const reg = await navigator.serviceWorker.ready; await reg.showNotification('Drivo', { body: 'Les rappels sont activés. À demain pour ta révision !', icon: 'icons/icon-192.png', badge: 'icons/icon-192.png', tag: 'coderoute-test' }); } catch (e) { } }
};
function remindMsg(res) {
  return { ok: 'Rappels activés', offline: 'Rappels activés : ils seront enregistrés au retour du réseau', denied: 'Notifications refusées : autorise-les dans les réglages du téléphone', install: 'Sur iPhone, installe d’abord l’appli sur l’écran d’accueil', unsupported: 'Les notifications ne sont pas disponibles sur ce navigateur' }[res];
}
let remindTimer = 0;

/* ===== Installation de l'appli (PWA, sans store) ===== */
const Install = {
  deferred: null,
  standalone: () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true,
  ios: () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1),
  android: () => /android/i.test(navigator.userAgent),
  async run() {
    if (!this.deferred) return go('installer');
    this.deferred.prompt();
    const r = await this.deferred.userChoice.catch(() => ({}));
    this.deferred = null;
    if (r.outcome === 'accepted') toast('Drivo est installée sur ton appareil');
    route();
  }
};
addEventListener('beforeinstallprompt', e => { e.preventDefault(); Install.deferred = e; if (/^#(accueil|installer|progres-reglages)?$/.test(location.hash)) route(); });
addEventListener('appinstalled', () => { Install.deferred = null; S.installHide = true; save(); });
const loadScript = src => new Promise((res, rej) => { const el = document.createElement('script'); el.src = src; el.onload = res; el.onerror = rej; document.head.appendChild(el); });
function remindBanner() {
  if (!Remind.needsAsk() || S.remindHide === today()) return '';
  return `<div class="card instban"><span class="ibi">${ico('bell')}</span><span class="ibt"><b>Active les rappels de révision</b><span>Une notification par jour, seulement si tu n’as pas encore révisé.</span></span>
    <span class="iba"><button class="btn pri sm" id="rb-go">Activer</button><button class="btn ghost sm" id="rb-x">Plus tard</button></span></div>`;
}
function installBanner() {
  if (Install.standalone() || S.installHide) return '';
  return `<div class="card instban"><span class="ibi">${ico('phone')}</span><span class="ibt"><b>Installe Drivo sur ton téléphone</b><span>Une icône sur l’écran d’accueil, plein écran, utilisable sans réseau. Gratuit, sans passer par un store.</span></span>
    <span class="iba"><button class="btn pri sm" id="ib-go">Installer</button><button class="btn ghost sm" id="ib-x">Plus tard</button></span></div>`;
}
function bindInstallBanner() {
  const rb = $('#rb-go'); if (rb) { rb.onclick = async () => { const r = await Remind.enable(); toast(remindMsg(r)); if (r === 'ok') Remind.test(); route(); }; $('#rb-x').onclick = () => { S.remindHide = today(); save(); route(); }; }
  const g = $('#ib-go'); if (!g) return;
  g.onclick = () => Install.run();
  $('#ib-x').onclick = () => { S.installHide = true; save(); route(); };
}
function installPage() {
  const url = location.origin + (location.host === 'drivo-code.vercel.app' ? '/' : '/site');
  const done = Install.standalone();
  V().innerHTML = `${header('Installer l’appli', 'Drivo s’installe comme une vraie appli, directement depuis le site : pas d’App Store, pas de Play Store, pas de compte nécessaire.')}
  <div class="stagger homestack">
  ${done ? `<div class="card empty">${ico('check')}<div><b>C’est déjà installé.</b><br>Tu utilises Drivo depuis l’icône de ton écran d’accueil.</div></div>` : ''}
  ${!done && Install.deferred ? `<section class="hero aurora" style="--g1:#4f7cff;--g2:#8b5cf6"><span class="eyebrow"><span class="dot"></span>Ton appareil est compatible</span><h2>Installer en un appui</h2><p>L’icône Drivo apparaîtra sur ton écran d’accueil.</p><div class="row"><button class="btn pri" id="in-go">Installer maintenant${ico('arrow', 'arr')}</button></div></section>` : ''}
  <div class="grid g2">
    <div class="card inst ${Install.android() ? 'me' : ''}"><h2>${ico('phone')}Android</h2><ol>
      <li>Ouvre le site dans <b>Chrome</b>.</li>
      <li>Appuie sur le menu <b>⋮</b> en haut à droite.</li>
      <li>Choisis <b>Installer l’application</b> ou <b>Ajouter à l’écran d’accueil</b>.</li>
      <li>Confirme : l’icône apparaît avec tes autres applis.</li></ol></div>
    <div class="card inst ${Install.ios() ? 'me' : ''}"><h2>${ico('phone')}iPhone et iPad</h2><ol>
      <li>Ouvre le site dans <b>Safari</b> (pas dans Instagram, Snapchat ou un autre navigateur intégré).</li>
      <li>Appuie sur le bouton <b>Partager</b> ${ico('share')} en bas de l’écran.</li>
      <li>Fais défiler et choisis <b>Sur l’écran d’accueil</b>.</li>
      <li>Appuie sur <b>Ajouter</b> en haut à droite.</li></ol></div>
  </div>
  <div class="card inst"><h2>Sur ordinateur</h2><p class="muted" style="margin:6px 0 0;font-size:14px">Avec Chrome ou Edge, clique sur l’icône d’installation à droite de la barre d’adresse, puis sur <b>Installer</b>.</p></div>
  <div class="card share"><h2>Partager avec tes potes</h2>
    <p class="muted" style="margin:6px 0 12px;font-size:14px">Ils scannent le code avec l’appareil photo de leur téléphone, puis suivent les étapes ci-dessus.</p>
    <div class="qr" id="qr" aria-label="QR code vers ${esc(url)}"><span class="muted small">Chargement du QR code…</span></div>
    <div class="qrurl">${esc(url)}</div>
    <div class="row" style="margin-top:12px;justify-content:center"><button class="btn pri" id="sh-go">${ico('share')}Partager le lien</button><button class="btn ghost" id="sh-cp">Copier</button></div>
  </div>
  <p class="notice">Ta progression reste enregistrée sur ton appareil. Crée un compte (gratuit) pour la retrouver sur un autre téléphone.</p>
  </div>`;
  const ig = $('#in-go'); if (ig) ig.onclick = () => Install.run();
  $('#sh-go').onclick = async () => { if (navigator.share) { try { await navigator.share({ title: 'Drivo', text: 'Apprends le Code de la route gratuitement avec Drivo', url }); } catch (e) { } } else { $('#sh-cp').click(); } };
  $('#sh-cp').onclick = async () => { try { await navigator.clipboard.writeText(url); toast('Lien copié'); } catch (e) { toast(url); } };
  loadScript('vendor/qrcode.js').then(() => {
    const qr = qrcode(0, 'M'); qr.addData(url); qr.make();
    const box = $('#qr'); if (box) box.innerHTML = qr.createSvgTag({ cellSize: 6, margin: 2, scalable: true });
  }).catch(() => { const box = $('#qr'); if (box) box.innerHTML = '<span class="muted small">QR code indisponible hors connexion : partage le lien ci-dessous.</span>'; });
}

/* ===== Premier lancement : 3 écrans de présentation ===== */
function onboarding() {
  if (S.onboarded || Object.keys(S.att).length) return;
  const slides = [
    ['cap', 'Apprends avec le parcours', 'Pour chaque thème : lis la leçon, fais le mini-quiz, puis réussis une série de 10 questions. Le bouton « Continuer » de l’accueil t’indique toujours la prochaine étape.'],
    ['book', 'Entraîne-toi à ton rythme', 'Séries par thème, séries de 40 questions, « Mes erreurs » et « Révision du jour » : tes questions ratées reviennent automatiquement jusqu’à ce que tu les maîtrises.'],
    ['timer', 'Passe des examens blancs', '40 questions en conditions réelles, réussite à 35/40, avec l’option 20 secondes par question. Installe l’appli sur ton téléphone pour réviser partout.']
  ];
  let i = 0;
  const box = document.createElement('div'); box.className = 'onb'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', 'Présentation de Drivo');
  document.body.appendChild(box);
  const close = () => { S.onboarded = true; save(); box.remove(); };
  const draw = () => {
    const [ic, t, d] = slides[i], last = i === slides.length - 1;
    box.innerHTML = `<div class="onbc"><button class="onbskip" id="ob-x">Passer</button>
      <div class="onbi">${ico(ic)}</div><h2>${t}</h2><p>${d}</p>
      <div class="onbdots">${slides.map((_, k) => `<span class="${k === i ? 'on' : ''}"></span>`).join('')}</div>
      <button class="btn pri" id="ob-n">${last ? 'C’est parti' : 'Suivant'}${ico('arrow', 'arr')}</button></div>`;
    $('#ob-x').onclick = close; $('#ob-n').onclick = () => { if (last) { close(); if (Remind.needsAsk()) Remind.enable().then(r => { if (r === 'ok') toast('Rappels activés : on te préviendra pour réviser'); }); } else { i++; draw(); } };
    $('#ob-n').focus();
  };
  draw();
}

/* Télécharge toutes les images dans le cache pour un usage hors connexion */
async function downloadMedia(btn, bar) {
  if (!('caches' in window)) return toast('Ton navigateur ne permet pas le téléchargement hors connexion');
  const urls = new Set();
  Object.values(ILLUSTRATIONS).forEach(v => { if (v && typeof v === 'object' && v.src) urls.add(v.src); if (v && typeof v === 'object' && !v.src) Object.values(v).forEach(x => x && x.src && urls.add(x.src)); });
  SIGN_FILES.forEach(k => urls.add(`images/signs/${k}.svg`));
  PHOTOS.forEach(id => urls.add(`images/questions/${id}.webp`));
  LESSON_IMGS.forEach(f => urls.add(`images/lessons/${f}`));
  const list = [...urls]; let done = 0, fail = 0;
  btn.disabled = true; bar.style.display = ''; const fill = bar.querySelector('i');
  const c = await caches.open('coderoute-media');
  for (let i = 0; i < list.length; i += 6) {
    await Promise.all(list.slice(i, i + 6).map(async u => { try { if (!(await c.match(u))) { const r = await fetch(u); if (r.ok) await c.put(u, r); else fail++; } } catch (e) { fail++; } done++; }));
    fill.style.width = (done / list.length * 100) + '%'; btn.textContent = `Téléchargement… ${done}/${list.length}`;
  }
  S.mediaOk = !fail; save();
  toast(fail ? `${list.length - fail} images téléchargées, ${fail} en échec : réessaie avec une meilleure connexion` : `${list.length} images disponibles hors connexion`);
  route();
}

/* ===== Appli installée : barre de titre personnalisée (Window Controls Overlay) ===== */
(() => {
  const app = matchMedia('(display-mode: standalone), (display-mode: window-controls-overlay)').matches || navigator.standalone === true;
  if (app) document.title = 'Drivo';
  const b = id => document.getElementById(id);
  if (!b('wco')) return;
  b('wco-back').onclick = () => history.back();
  b('wco-fwd').onclick = () => history.forward();
  b('wco-home').onclick = () => { location.hash = '#accueil'; };
  b('wco-reload').onclick = () => location.reload();
})();
let LESSONS = { lessons: [], fiches: [] };
let DB = null, Q = [], byId = {}, CATS = [], PHOTOS = new Set(), ILLUSTRATIONS = {}, FIXED = null, LESSON_IMGS = new Set();

/* ===== Données ===== */
async function loadData() {
  try {
    const r = await fetch('questions.json');
    if (!r.ok) throw new Error(r.status);
    DB = await r.json();
  } catch (e) {
    V().innerHTML = `<div class="empty"><h2>Impossible de charger les questions</h2><p>Vérifie ta connexion puis recharge la page.</p><button class="btn pri" onclick="location.reload()">Recharger</button></div>`;
    return;
  }
  Q = DB.questions; CATS = DB.categories;
  Q.forEach(q => byId[q.id] = q);
  loadOverrides();
  const get = u => fetch(u).then(r => r.ok ? r.json() : null).catch(() => null);
  const [les, ph, sf, il, fx, li] = await Promise.all([get('lessons.json'), get('images/manifest.json'), get('images/signs/manifest.json'), get('images/illustrations.json'), get('series.json'), get('images/lessons/manifest.json')]);
  if (li) li.forEach(f => LESSON_IMGS.add(f));
  if (les) LESSONS = les; if (ph) ph.forEach(id => PHOTOS.add(id)); if (sf) sf.forEach(k => SIGN_FILES.add(k)); if (il) ILLUSTRATIONS = il; if (fx) FIXED = fx;
  route();
  Cloud.init();
}

/* ===== Statistiques dérivées ===== */
function catStats(c) {
  const qs = Q.filter(q => q.cat === c);
  let seen = 0, ok = 0, n = 0, mastered = 0;
  qs.forEach(q => { const a = S.att[q.id]; if (a) { seen++; ok += a.ok; n += a.n; if (a.box >= 3) mastered++; } });
  return { total: qs.length, seen, rate: pct(ok, n), attempts: n, mastered, cover: pct(seen, qs.length) };
}
function globalStats() {
  let seen = 0, ok = 0, ko = 0, mastered = 0;
  for (const id in S.att) { const a = S.att[id]; if (!byId[id]) continue; seen++; ok += a.ok; ko += a.ko; if (a.box >= 3) mastered++; }
  return { seen, ok, ko, mastered, rate: pct(ok, ok + ko), left: Q.length - seen };
}
function streak() {
  let n = 0, d = new Date();
  if (!S.days[today(d)]) d = new Date(Date.now() - DAY);
  while (S.days[today(d)]) { n++; d = new Date(d.getTime() - DAY); }
  return n;
}
const errorsList = () => Q.filter(q => S.att[q.id] && S.att[q.id].lastOk === false);
const dueList = () => { const now = Date.now(); return Q.filter(q => { const a = S.att[q.id]; return a && a.due <= now && (a.box < 5 || a.lastOk === false); }); };
function readiness() {
  const g = globalStats(), cs = CATS.map(c => catStats(c.id));
  const recent = S.exams.filter(e => Date.now() - e.d < 14 * DAY).slice(-3);
  const crit = [
    { t: 'Au moins 300 questions différentes travaillées', ok: g.seen >= 300 },
    { t: 'Taux de réussite global d’au moins 80 %', ok: g.rate >= 80 && g.ok + g.ko >= 100 },
    { t: 'Chaque thème travaillé à plus de 50 %', ok: cs.every(c => c.cover >= 50) },
    { t: '3 examens blancs récents (14 jours) tous à 35/40 ou plus', ok: recent.length === 3 && recent.every(e => e.score >= EXAM.pass) },
  ];
  let level = LEVELS[0];
  if (g.seen >= 100) level = LEVELS[1];
  if (g.seen >= 250 && g.rate >= 70 && cs.every(c => c.cover >= 25)) level = LEVELS[2];
  if (crit[0].ok && crit[1].ok && S.exams.some(e => e.score >= 33)) level = LEVELS[3];
  if (crit.every(c => c.ok)) level = LEVELS[4];
  return { level, crit };
}

/* ===== Réponses ===== */
function isRight(q, sel) { return [...sel].sort().join() === [...q.c].sort().join(); }
function record(q, sel, ms) {
  const ok = isRight(q, sel);
  const a = S.att[q.id] || (S.att[q.id] = { n: 0, ok: 0, ko: 0, cerr: 0, box: 0, due: 0, last: 0, t: 0 });
  if (ok && a.lastOk === false) { S.fixed = S.fixed || {}; S.fixed[today()] = (S.fixed[today()] || 0) + 1; }
  a.n++; a.last = Date.now(); a.t += ms || 0; a.lastOk = ok; a.lastSel = sel.slice();
  if (ok) { a.ok++; a.cerr = 0; a.box = Math.min(a.box + 1, 5); a.due = Date.now() + INTERVALS[a.box] * DAY; }
  else { a.ko++; a.cerr++; a.box = 0; a.due = Date.now() + 10 * 6e4; }
  S.days[today()] = (S.days[today()] || 0) + 1;
  S.dayok = S.dayok || {}; const dk = S.dayok[today()] || (S.dayok[today()] = [0, 0]); dk[1]++; if (ok) dk[0]++;
  S.time += Math.min(ms || 0, 3 * 6e4);
  return ok;
}

/* ===== Sélection des questions ===== */
/* Examens blancs : questions « type examen » en priorité (situations, plusieurs réponses, difficulté 3),
   comme à l'ETG. Par thème : 3 questions type examen + 1 question de difficulté au moins moyenne. */
const examLike = q => q.diff === 3 || q.c.length > 1 || /situation/i.test(q.q);
const EXAM_HARD = 3;
function examPools(cat) {
  const all = Q.filter(q => q.cat === cat && q.diff >= 2);
  return [all.filter(examLike), all.filter(q => !examLike(q))];
}
function pickExam() {
  const per = Math.floor(EXAM.n / CATS.length), out = [];
  CATS.forEach(c => { const [hard, rest] = examPools(c.id); const h = randPick(hard, EXAM_HARD); out.push(...h, ...randPick(rest.length ? rest : hard.filter(q => !h.includes(q)), per - h.length)); });
  if (out.length < EXAM.n) out.push(...randPick(Q.filter(q => !out.includes(q)), EXAM.n - out.length));
  return shuffle(out);
}

/* ===== Séries numérotées (comme les applis d'auto-école) =====
   Contenu fixe et reproductible : chaque série n a toujours les mêmes questions
   (tant que la banque ne change pas), et les séries couvrent toute la banque à tour de rôle. */
const SERIES = { exam: 30, mix: 70, theme: 60, themeSize: 10 };
const hash = str => { let h = 2166136261; for (const c of str) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
const rng = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const seeded = (arr, seed) => { const r = rng(seed), a = arr.slice().sort((x, y) => x.id < y.id ? -1 : 1); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const slice = (perm, start, n) => Array.from({ length: Math.min(n, perm.length) }, (_, i) => perm[(start + i) % perm.length]);
function seriesQs(kind, n, cat) {
  /* Contenu figé (public/series.json) : ajouter des questions ne change plus les séries existantes */
  const fixed = FIXED && (kind === 'theme' ? FIXED.theme && FIXED.theme[cat] && FIXED.theme[cat][n - 1] : FIXED[kind] && FIXED[kind][n - 1]);
  if (fixed) { const qs = fixed.map(id => byId[id]).filter(Boolean); if (qs.length === fixed.length) return qs; }
  return seriesCompute(kind, n, cat);
}
function seriesCompute(kind, n, cat) {
  if (kind === 'theme') { const perm = seeded(Q.filter(q => q.cat === cat), hash('theme' + cat)); return slice(perm, (n - 1) * SERIES.themeSize, SERIES.themeSize); }
  const per = Math.floor(EXAM.n / CATS.length), out = [];
  if (kind === 'exam') {
    CATS.forEach(c => {
      const [hard, rest] = examPools(c.id), nh = Math.min(EXAM_HARD, hard.length);
      out.push(...slice(seeded(hard, hash('examH' + c.id)), (n - 1) * nh, nh));
      out.push(...slice(seeded(rest.length ? rest : hard, hash('examR' + c.id)), (n - 1) * (per - nh), per - nh));
    });
    return seeded(out, hash(kind + '#' + n));
  }
  CATS.forEach(c => out.push(...slice(seeded(Q.filter(q => q.cat === c.id), hash(kind + c.id)), (n - 1) * per, per)));
  return seeded(out, hash(kind + '#' + n));
}
const skey = (kind, n, cat) => kind === 'theme' ? `theme-${cat}-${n}` : `${kind}-${n}`;
/* Séries de 40 : à faire dans l'ordre, la suivante se débloque quand la précédente est terminée */
const seriesLocked = (kind, n) => kind === 'mix' && n > 1 && !(S.sres || {})['mix-' + (n - 1)];
function seriesGrid(kind, total, cat, pass) {
  return `<div class="sgrid stagger">${Array.from({ length: total }, (_, i) => {
    const n = i + 1, r = (S.sres || {})[skey(kind, n, cat)];
    if (seriesLocked(kind, n)) return `<button class="sn locked" data-n="${n}" aria-disabled="true" aria-label="Série ${n} verrouillée"><b>${n}</b><span>${ico('lock')}</span></button>`;
    const st = !r ? '' : (pass ? r.best >= pass : r.best / r.total >= .8) ? 'good' : 'bad';
    const nx = !r && kind === 'mix' ? ' next' : '';
    return `<button class="sn ${st}${nx}" data-n="${n}"><b>${n}</b><span>${r ? r.best + '/' + r.total : '—'}</span></button>`;
  }).join('')}</div>`;
}
function startSeries(kind, n, cat, immediate, perQ) {
  const qs = seriesQs(kind, n, cat);
  const title = kind === 'exam' ? `Examen blanc n°${n}` : kind === 'mix' ? `Série de 40 n°${n}` : `${CATS.find(c => c.id === cat).name} · série ${n}`;
  newSession({ kind: kind === 'exam' ? 'exam' : 'train', title, qs, immediate, cat, key: skey(kind, n, cat), limit: kind === 'exam' ? EXAM.minutes * 6e4 : 0, perQ: kind === 'exam' ? perQ || 0 : 0 });
}

/* ===== Sessions ===== */
function newSession(o) {
  if (!o.qs.length) return toast('Aucune question disponible');
  const orders = {}; o.qs.forEach(q => orders[q.id] = shuffle(q.a.map((_, i) => i)));
  S.session = { key: o.key || null, kind: o.kind, title: o.title, ids: o.qs.map(q => q.id), orders, answers: {}, checked: {}, idx: 0, immediate: o.perQ ? false : o.immediate, start: Date.now(), limit: o.limit || 0, qStart: Date.now(), perQ: o.perQ || 0, qDl: o.perQ ? Date.now() + o.perQ : 0 };
  if (o.cat) S.recentCat = o.cat;
  if (o.challenge) S.session.challenge = o.challenge;
  save(); play();
}

/* ===== Effets : confettis, erreur, animations ===== */
const cv = $('#confetti'), cx = cv.getContext('2d');
let parts = [], raf = 0, confTimer = 0;
function confetti(big) {
  if (reduced) return;
  const dpr = devicePixelRatio || 1;
  cv.width = innerWidth * dpr; cv.height = innerHeight * dpr;
  const cols = ['#43b581', '#f4f4f5', '#f59e0b', '#5b8def', '#f472b6', '#a78bfa', '#eab308', '#2dd4bf'];
  const n = big ? 220 : 90;
  for (let i = 0; i < n; i++) {
    const side = big && i % 2;
    parts.push({
      x: big ? (side ? cv.width : 0) : cv.width / 2 + (Math.random() - .5) * cv.width * .2, y: big ? cv.height * .7 : cv.height * .55,
      vx: (big ? (side ? -1 : 1) * (4 + Math.random() * 10) : (Math.random() - .5) * 16) * dpr, vy: -(8 + Math.random() * (big ? 14 : 9)) * dpr,
      s: (5 + Math.random() * 6) * dpr, r: Math.random() * 6, vr: (Math.random() - .5) * .3, c: cols[i % cols.length], life: 0, round: Math.random() < .3, dpr,
    });
  }
  if (!raf) raf = requestAnimationFrame(tick);
}
function tick() {
  cx.clearRect(0, 0, cv.width, cv.height);
  parts = parts.filter(p => p.y < cv.height + 40 && p.life < 260);
  parts.forEach(p => {
    p.life++; p.vy += .32 * p.dpr; p.vx *= .985; p.x += p.vx; p.y += p.vy; p.r += p.vr;
    cx.save(); cx.translate(p.x, p.y); cx.rotate(p.r); cx.fillStyle = p.c;
    if (p.round) { cx.beginPath(); cx.arc(0, 0, p.s / 2, 0, 7); cx.fill(); } else cx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2 * (1 + Math.abs(Math.sin(p.life / 6))));
    cx.restore();
  });
  raf = parts.length ? requestAnimationFrame(tick) : 0;
  if (!raf) cx.clearRect(0, 0, cv.width, cv.height);
}
function fail(el) {
  if (el) { el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); }
  if (!reduced) { const f = document.createElement('div'); f.className = 'flash'; document.body.appendChild(f); setTimeout(() => f.remove(), 700); }
  try { navigator.vibrate && navigator.vibrate([60, 40, 60]); } catch (e) { }
}
function toast(t) {
  document.querySelectorAll('.toast').forEach(x => x.remove());
  const d = document.createElement('div'); d.className = 'toast'; d.textContent = t; document.body.appendChild(d);
  setTimeout(() => d.remove(), 2600);
}
const words = t => t.split(' ').map((w, i) => `<span class="w" style="--i:${i}">${w}</span>`).join(' ');
function animate(root = V()) {
  root.querySelectorAll('.stagger').forEach(s => [...s.children].forEach((c, i) => c.style.setProperty('--i', Math.min(i, 14))));
  requestAnimationFrame(() => requestAnimationFrame(() => {
    root.querySelectorAll('.bar i[data-w]').forEach(b => b.style.width = b.dataset.w + '%');
    root.querySelectorAll('circle.fg[data-off]').forEach(c => c.style.strokeDashoffset = c.dataset.off);
  }));
  root.querySelectorAll('[data-count]').forEach(el => {
    const to = +el.dataset.count, suf = el.dataset.suf || '';
    if (reduced || !to) { el.textContent = to + suf; return; }
    const t0 = performance.now(), dur = 800;
    const step = t => { const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3); el.textContent = Math.round(to * e) + suf; if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  });
}
const bar = (w, extra = '') => `<div class="bar" ${extra}><i data-w="${Math.max(0, Math.min(100, w))}"></i></div>`;
const num = (n, suf = '') => `<span data-count="${n}" data-suf="${suf}">0${suf}</span>`;
document.addEventListener('pointerdown', e => {
  const b = e.target.closest('.btn'); if (!b || b.disabled || reduced) return;
  const r = b.getBoundingClientRect(), s = Math.max(r.width, r.height), sp = document.createElement('span');
  sp.className = 'ripple'; sp.style.cssText = `width:${s}px;height:${s}px;left:${e.clientX - r.left - s / 2}px;top:${e.clientY - r.top - s / 2}px`;
  b.appendChild(sp); setTimeout(() => sp.remove(), 600);
});

/* ===== Navigation ===== */
const NAV = [
  ['', [['accueil', 'Accueil', 'home'], ['cours', 'Cours', 'cap'], ['entrainement', 'S’entraîner', 'book'], ['examen', 'Examens blancs', 'timer'], ['panneaux', 'Panneaux', 'sign']]],
  ['Révisions', [['revision', 'Révision du jour', 'repeat', () => dueList().length], ['erreurs', 'Mes erreurs', 'x', () => errorsList().length], ['favoris', 'Mes favoris', 'star', () => S.fav.length]]],
  ['Suivi', [['progres', 'Mes progrès', 'chart'], ['amis', 'Amis', 'users']]],
];
const BNAV = [['accueil', 'Accueil', 'home'], ['cours', 'Cours', 'cap'], ['entrainement', 'S’entraîner', 'book'], ['examen', 'Examens', 'timer'], ['progres', 'Progrès', 'chart']];
const PARENT = { glossaire: 'cours', arret: 'cours', jeu: 'cours', jour: 'cours', resultat: '', pieges: 'entrainement', cartes: 'cours', faibles: 'entrainement', express: '', defi: '', amis: 'progres', admin: 'progres', transfert: 'progres', lecon: 'cours', fiche: 'cours', panneaux: 'cours', theme: 'entrainement', revision: 'entrainement', erreurs: 'entrainement', favoris: 'entrainement', jouer: '', bilan: '' };
function renderNav(cur) {
  const side = cur in PARENT && PARENT[cur] && !['revision', 'erreurs', 'favoris', 'panneaux'].includes(cur) ? PARENT[cur] : cur;
  $('#sidenav').innerHTML = '<div class="pill" id="pill"></div>' + (Cloud.admin ? [...NAV, ['Admin', [['admin', 'Espace admin', 'shield']]]] : NAV).map(([sec, items]) => (sec ? `<div class="navsec">${sec}</div>` : '') + items.map(([k, t, i, cnt]) => {
    const n = cnt && DB ? cnt() : 0;
    return `<a href="#${k}" data-k="${k}" class="${side === k ? 'on' : ''}">${ico(i)}<span>${t}</span>${n ? `<span class="cnt">${n}</span>` : ''}</a>`;
  }).join('')).join('');
  const bcur = cur in PARENT ? PARENT[cur] || side : cur;
  $('#bnav').innerHTML = BNAV.map(([k, t, i]) => `<a href="#${k}" class="${bcur === k ? 'on' : ''}">${ico(i)}<span>${t}</span></a>`).join('');
  movePill();
  renderAccount();
}
let lastPill = null;
function movePill() {
  const p = $('#pill'), a = $('#sidenav a.on');
  if (!p) return;
  if (!a) { p.style.height = '0px'; return; }
  const y = a.offsetTop, h = a.offsetHeight;
  if (lastPill === null || reduced) { p.style.transition = 'none'; p.style.transform = `translateY(${lastPill ?? y}px)`; p.style.height = h + 'px'; void p.offsetWidth; p.style.transition = ''; }
  else { p.style.transform = `translateY(${lastPill}px)`; p.style.height = h + 'px'; void p.offsetWidth; }
  p.style.transform = `translateY(${y}px)`; lastPill = y;
}
let timerId = 0;
function route() {
  clearInterval(timerId); Speech.stop();
  parts = []; clearTimeout(confTimer); closeDialog();
  const h = (location.hash || '#accueil').slice(1);
  let [v, arg] = h.split(/-(.+)/);
  if (v === 'themes') v = 'entrainement';
  if (v === 'stats') v = 'progres';
  const views = { accueil: home, cours: () => coursPage(arg), lecon: () => lessonPage(arg), fiche: () => fichePage(arg), entrainement: () => train(arg), theme: () => theme(+arg), examen: () => examSetup(arg), panneaux: () => signsPage(arg), progres: () => progress(arg), confidentialite: () => legal('conf'), mentions: () => legal('ment'), installer: installPage, revision, erreurs, favoris, express, faibles, pieges, cartes, glossaire, arret, jeu, jour: jourJ, resultat: resultatPage, defi: () => defiPage(arg), transfert: () => transfertPage(arg), amis: () => amis(arg), admin: () => adminPage(arg), jouer: () => S.session ? play() : home() };
  if (!views[v]) v = 'accueil';
  V().style.removeProperty('--c');
  renderNav(v);
  views[v]();
  try { const ta = V().querySelector('.tabs a.on'); if (ta) ta.parentNode.scrollLeft = ta.offsetLeft - 24; } catch (e) { }
  try { const h = V().querySelector('h1'); const wp = document.getElementById('wco-page'); if (wp) wp.textContent = h ? h.textContent.trim() : ''; } catch (e) { }
  Theme.apply();
  if (v !== 'jouer') { V().classList.remove('enter'); void V().offsetWidth; V().classList.add('enter'); animate(); }
  toTop();
}
/* Remonter en haut de page de façon fiable sur mobile (iOS ignore parfois scrollTo pendant l'élan du défilement) */
try { if ('scrollRestoration' in history) history.scrollRestoration = 'manual'; } catch (e) { }
function toTop(smooth) {
  const f = () => { window.scrollTo({ top: 0, left: 0, behavior: smooth ? 'smooth' : 'instant' }); if (!smooth) { document.documentElement.scrollTop = 0; document.body.scrollTop = 0; } };
  f(); if (!smooth) { requestAnimationFrame(f); setTimeout(f, 80); setTimeout(f, 250); }
}
/* Appuyer sur l'onglet où l'on est déjà remonte en haut, comme dans les applis */
document.addEventListener('click', e => {
  const a = e.target.closest('#bnav a, #sidenav a'); if (!a) return;
  if (a.getAttribute('href') === location.hash || (a.getAttribute('href') === '#accueil' && !location.hash)) { e.preventDefault(); toTop(true); }
});
addEventListener('hashchange', route);
const go = h => { if (location.hash === '#' + h) route(); else location.hash = h; };
const V = () => $('#view');

const isWide = k => /^(sc_|agglo|fin_agglo|feu_pn)/.test(k);
function illustrationFor(q) {
  const photo = ILLUSTRATIONS.$byText?.[q.q];
  if (photo?.kind === 'question-photo') return photo;
  if (q.img && window.SIGNS[q.img]) return null;
  const exact = ILLUSTRATIONS[q.id];
  if (exact && exact.question === q.q) return exact;
  return ILLUSTRATIONS.$byText?.[q.q] || ILLUSTRATIONS.$bySub?.[q.sub] || null;
}
const a11ySvg = h => h ? h.replace(/<svg ([^>]*?)role="img"(?![^>]*aria-label)/g, '<svg $1role="img" aria-label="Illustration de la question"') : h;
function imgHTML(q) { return a11ySvg(imgHTMLraw(q)); }
function imgHTMLraw(q) {
  if (PHOTOS.has(q.id)) return `<div class="qimg photo"><img src="images/questions/${q.id}.webp" alt="" loading="eager" decoding="async"></div>`;
  const illustration = illustrationFor(q);
  if (illustration && illustration.src) return `<div class="qimg photo"><img src="${esc(illustration.src)}" alt="${esc(illustration.alt)}" width="1280" height="720" loading="eager" decoding="async"></div>`;
  if (illustration && illustration.svg && window.SIGNS[illustration.svg]) return `<div class="qimg ${isWide(illustration.svg) ? '' : 'sq'}">${sg(illustration.svg)}</div>`;
  return q.img && window.SIGNS[q.img] ? `<div class="qimg ${isWide(q.img) ? '' : 'sq'}">${sg(q.img)}</div>` : '';
}
const thumb = q => {
  if (PHOTOS.has(q.id)) return `<img src="images/questions/${q.id}.webp" alt="" loading="lazy">`;
  const illustration = illustrationFor(q);
  if (illustration && illustration.src) return `<img src="${esc(illustration.src)}" alt="" loading="lazy" decoding="async">`;
  const key = illustration && illustration.svg || q.img;
  return key && sg(key) || '';
};
const tabs = (base, cur, items) => `<div class="tabs">${items.map(([k, t]) => `<a href="#${base}${k ? '-' + k : ''}" class="${cur === k ? 'on' : ''}">${t}</a>`).join('')}</div>`;
const row = o => `<${o.href ? 'a href="' + o.href + '"' : 'button'} class="li" ${o.id ? 'id="' + o.id + '"' : ''} ${o.data || ''} style="--c:${o.c || 'var(--ink2)'}"><span class="lic">${o.n != null ? o.n : ico(o.i)}</span><span class="lit"><b>${o.t}</b>${o.s ? `<span>${o.s}</span>` : ''}${o.p != null ? bar(o.p) : ''}</span>${o.r != null ? `<span class="lir">${o.r}</span>` : ''}${ico('chev', 'chev')}</${o.href ? 'a' : 'button'}>`;
const back = (h, t) => `<a href="#${h}" class="backlink">${ico('left')}${t}</a>`;
const header = (t, s, right = '') => `<div class="top"><div><h1 class="words">${words(t)}</h1>${s ? `<p class="sub">${s}</p>` : ''}</div>${right}</div>`;

/* ===== Accueil ===== */
function nextStep() {
  const g = globalStats(), due = dueList().length;
  const least = CATS.map(c => ({ c, s: catStats(c.id) })).sort((a, b) => a.s.cover - b.s.cover)[0];
  if (S.session) return { k: 'resume', e: 'Série en cours', t: 'Reprendre ta série', s: `${esc(S.session.title)} · question ${Math.min(S.session.idx + 1, S.session.ids.length)} sur ${S.session.ids.length}`, b: 'Reprendre', c: '#8b5cf6', g: 'violet' };
  const pathCur = CATS.map(c => themePath(c.id)).find(p => !p.done);
  if (due >= 10) return { k: 'rev', e: 'Révision', t: 'Ta révision du jour est prête', s: `${due} questions à revoir pour ancrer ce que tu as appris.`, b: 'Réviser', c: '#2dd4bf', g: 'teal' };
  if (pathCur) { const nx = pathNext(pathCur), c = CATS.find(x => x.id === pathCur.id); return { k: 'path', href: nx.href, e: `Mon parcours · thème ${c.id}`, t: `${c.name} : ${nx.label.toLowerCase()}`, s: `${esc(nx.sub)} · ${CATS.filter(x => themePath(x.id).done).length}/${CATS.length} thèmes validés`, b: 'Continuer', c: cc(c.id) }; }
  if (g.seen < 150) return { k: 'cat', id: least.c.id, e: 'Thème ' + least.c.id, t: least.c.name, s: `Thème le moins travaillé : ${least.s.seen}/${least.s.total} questions vues. Une série de 10 questions t’attend.`, b: 'Commencer', c: cc(least.c.id) };
  return { k: 'exam', e: 'Examen', t: 'Passe un examen blanc', s: '40 questions en 30 minutes, dans les conditions du jour J.', b: 'Commencer', c: '#a78bfa', g: 'violet' };
}
function lastScores() {
  const items = Object.entries(S.sres || {}).filter(([, r]) => r.d).map(([k, r]) => {
    const [kind, a, b] = k.split('-');
    const score = r.last ?? r.best, p = pct(score, r.total);
    let t, href, pass;
    if (kind === 'exam') { t = `Examen blanc n°${a}`; pass = score >= EXAM.pass; const e = S.exams.slice().reverse().find(x => x.title === t); href = e ? '#examen-r' + e.d : '#examen'; }
    else if (kind === 'mix') { t = `Série de 40 n°${a}`; pass = p >= 80; href = '#entrainement-series'; }
    else { const c = CATS.find(x => x.id === +a); t = `${c ? c.name : 'Thème'} · série ${b}`; pass = p >= 80; href = '#theme-' + a; }
    return { d: r.d, t, href, score, total: r.total, p, pass };
  }).sort((x, y) => y.d - x.d).slice(0, 4);
  if (!items.length) return '';
  const when = d => { const days = Math.round((new Date(today()) - new Date(today(new Date(d)))) / DAY); return days <= 0 ? 'Aujourd’hui' : days === 1 ? 'Hier' : new Date(d).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' }); };
  const ex = S.exams, best = ex.length ? Math.max(...ex.map(e => e.score)) : null;
  return `<div><div class="row" style="justify-content:space-between;align-items:flex-end"><h2 class="sec">Derniers scores</h2><a href="#progres" class="small" style="color:var(--ink2);margin-bottom:10px;text-decoration:none">${best != null ? `Meilleur examen ${best}/${EXAM.n} · ` : ''}Tout voir ›</a></div>
  <div class="list">${items.map(o => row({ href: o.href, n: `<span class="scn">${o.score}<small>/${o.total}</small></span>`, c: o.pass ? 'var(--ok)' : o.p >= 60 ? 'var(--warn)' : 'var(--ko)', t: esc(o.t), s: `${when(o.d)} · ${o.pass ? 'réussi' : o.p + ' %'}`, p: o.p })).join('')}</div></div>`;
}
function home() {
  const g = globalStats(), done = S.days[today()] || 0, st = streak(), rd = readiness(), ns = nextStep();
  const prog = pct(g.mastered, Q.length), li = LEVELS.indexOf(rd.level);
  const h = new Date().getHours();
  V().innerHTML = `
  ${header(h < 18 ? 'Bonjour' : 'Bonsoir', new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }), '<button class="themebtn mob" aria-label="Changer de thème"></button>')}
  <div class="stagger homestack">
    <section class="hero aurora" style="--c:${ns.c};--g1:${ns.g ? GR[ns.g][0] : ns.c};--g2:${ns.g ? GR[ns.g][1] : '#8b5cf6'}">
      <span class="eyebrow"><span class="dot"></span>${ns.e}</span>
      <h2>${esc(ns.t)}</h2><p>${ns.s}</p>
      <div class="row"><button class="btn pri" id="ns-go">${ns.b}${ico('arrow', 'arr')}</button>${ns.k === 'resume' ? '<button class="btn ghost" id="drop">Abandonner</button>' : ''}</div>
    </section>
    <div class="grid g3 kpis homekpis" >
      <a class="card kpi aurora" href="#progres" style="--g1:#4f7cff;--g2:#8b5cf6"><span>Progression</span><b>${num(prog, '%')}</b>${bar(prog, 'style="--c:var(--ink)"')}<span class="kstreak">${g.seen}/${Q.length} vues</span></a>
      <a class="card kpi aurora" href="#progres-pret" style="--g1:#8b5cf6;--g2:#ec4899"><span>Niveau</span><b class="lvl">${rd.level}</b><div class="steps">${LEVELS.map((l, i) => `<i class="${i <= li ? 'on' : ''}"></i>`).join('')}</div></a>
      <a class="card kpi aurora" href="#progres-reglages" style="--g1:#f59e0b;--g2:#f97316"><span>Objectif du jour</span><b>${num(done)}<small> / ${goalEff()}</small></b>${bar(pct(done, goalEff()), `style="--c:${done >= goalEff() ? 'var(--ok)' : 'var(--ink)'}"`)}<span class="kstreak">${plural(st, 'jour')} de suite</span></a>
    </div>
    ${examCountdown()}${remindBanner()}${installBanner()}
    <div><h2 class="sec">Accès rapide</h2>
    <div class="tiles stagger">
      ${tile({ href: '#examen', i: 'timer', g: 'violet', t: 'Examen blanc', s: '40 questions · 30 min' })}
      ${tile({ href: '#revision', i: 'repeat', g: 'teal', t: 'Révision du jour', s: 'Les questions à revoir', r: dueList().length })}
      ${tile({ href: '#erreurs', i: 'x', g: 'rose', t: 'Mes erreurs', s: 'Retravaille ce qui coince', r: errorsList().length })}
      ${tile({ href: '#express', i: 'zap', g: 'gold', t: 'Révision express', s: '5 questions · 2 minutes' })}
      ${tile({ href: '#amis', i: 'users', g: 'sky', t: 'Amis et défis', s: 'Compare-toi à tes potes' })}
      ${tile({ href: '#cours', i: 'cap', g: 'amber', t: 'Mon parcours', s: `${CATS.filter(c => themePath(c.id).done).length}/${CATS.length} thèmes validés` })}
    </div></div>
    ${(() => { const r = toReview(); if (!r.weak.length) return ''; return `<div><div class="row" style="justify-content:space-between;align-items:flex-end"><h2 class="sec">À revoir en priorité</h2><a href="#progres-revoir" class="small" style="color:var(--ink2);margin-bottom:10px;text-decoration:none">Tout voir ›</a></div><div class="list">${r.weak.slice(0, 3).map(o => row({ href: '#progres-revoir', n: o.rate + '%', c: o.rate < 50 ? '#f43f5e' : '#f59e0b', t: esc(o.sub), s: esc(CATS.find(c => c.id === o.cat).name), p: o.rate })).join('')}</div></div>`; })()}
    ${lastScores()}
    <p class="notice">${Q.length} questions pédagogiques originales et gratuites. Elles ne sont pas des questions officielles de l’examen et ont été rédigées d’après la réglementation en vigueur au ${DB.version.split('-').reverse().join('/')}.</p>
  </div>`;
  $('#ns-go').onclick = () => ({ path: () => { location.hash = ns.href; }, resume: play, rev: () => go('revision'), exam: () => go('examen'), cat: () => newSession({ kind: 'train', title: CATS.find(c => c.id === ns.id).name, qs: randPick(Q.filter(q => q.cat === ns.id), 10), immediate: true, cat: ns.id }) })[ns.k]();
  bindInstallBanner();
  if (ns.k === 'resume') $('#drop').onclick = () => { S.session = null; save(); route(); };
}

/* ===== S'entraîner ===== */
function train(tab = '') {
  if (!['', 'series', 'revisions', 'modes'].includes(tab)) tab = '';
  let body = '';
  if (!tab) body = `<div class="list stagger">${CATS.map(c => { const s = catStats(c.id); return row({ href: '#theme-' + c.id, n: c.id, c: cc(c.id), t: esc(c.name), s: `${s.seen}/${s.total} vues${s.attempts ? ' · ' + s.rate + ' % de réussite' : ''}`, p: s.cover, r: s.cover + ' %' }); }).join('')}</div>`;
  if (tab === 'series') {
    const done = Object.keys(S.sres || {}).filter(k => k.startsWith('mix-')).length;
    body = `<div class="card aurora" style="--g1:#0ea5e9;--g2:#6366f1;margin-bottom:14px"><div class="row" style="justify-content:space-between"><div><h2>${SERIES.mix} séries de 40 questions</h2><p class="muted small" style="margin:4px 0 0">Questions de tous les thèmes, sans chrono. Fais-les dans l’ordre : chaque série terminée débloque la suivante · ${done}/${SERIES.mix} faites</p></div><div class="toggle" style="margin:0;padding:10px 14px"><span class="small"><b>Correction après chaque question</b></span><button class="sw" id="mx-imm" aria-label="Correction immédiate"></button></div></div></div>
    ${seriesGrid('mix', SERIES.mix)}`;
  }
  if (tab === 'revisions') {
    const weak = CATS.map(c => ({ c, s: catStats(c.id) })).filter(x => x.s.attempts >= 5).sort((a, b) => a.s.rate - b.s.rate)[0];
    body = `<div class="tiles stagger">
      ${tile({ href: '#revision', i: 'repeat', g: 'teal', t: 'Révision du jour', s: 'Chaque question revient au bon moment', r: dueList().length })}
      ${tile({ href: '#erreurs', i: 'x', g: 'rose', t: 'Mes erreurs', s: 'Dernière réponse fausse', r: errorsList().length })}
      ${tile({ href: '#favoris', i: 'star', g: 'gold', t: 'Mes favoris', s: 'Questions marquées d’une étoile', r: S.fav.length })}
      ${weak ? tile({ id: 'm-weak', i: 'flag', g: 'pink', t: 'Mon point faible', s: `${esc(weak.c.name)} · ${weak.s.rate} %`, data: `data-c="${weak.c.id}"` }) : tile({ href: '#entrainement', i: 'flag', g: 'pink', t: 'Mon point faible', s: 'Apparaît après quelques séries' })}
    </div>`;
  }
  if (tab === 'modes') body = `<div class="tiles stagger">
      ${tile({ id: 'm-img', i: 'image', g: 'pink', t: 'Questions en images', s: 'Panneaux, situations, voyants' })}
      ${tile({ id: 'm-rand', i: 'shuffle', g: 'sky', t: 'Série aléatoire', s: '20 questions mélangées' })}
      ${tile({ href: '#pieges', i: 'flag', g: 'rose', t: 'Questions pièges', s: 'Les plus ratées par les membres' })}
      ${tile({ href: '#express', i: 'zap', g: 'gold', t: 'Révision express', s: '5 questions · 2 minutes' })}
      ${tile({ href: '#cartes', i: 'sign', g: 'teal', t: 'Cartes panneaux', s: 'Retourne la carte, retiens le panneau' })}
      ${tile({ href: '#jeu', i: 'zap', g: 'orange', t: 'Panneaux en 60 s', s: S.signRecord ? 'Ton record : ' + S.signRecord : 'Bats ton record' })}
    </div>`;
  V().innerHTML = `${header('S’entraîner', { '': 'Les 10 thèmes de l’examen théorique général.', series: 'Entraîne-toi sur des séries complètes de 40 questions.', revisions: 'Retravaille ce que tu maîtrises mal.', modes: 'Des séries mélangées pour varier.' }[tab])}
  ${tabs('entrainement', tab, [['', 'Thèmes'], ['series', 'Séries de 40'], ['revisions', 'Révisions'], ['modes', 'Modes']])}${body}`;
  if (tab === 'series') { const sw = $('#mx-imm'); sw.onclick = () => sw.classList.toggle('on'); V().querySelectorAll('.sn').forEach(b => b.onclick = () => { const n = +b.dataset.n; if (seriesLocked('mix', n)) { b.classList.remove('nope'); void b.offsetWidth; b.classList.add('nope'); return toast(`Termine d’abord la série n°${n - 1}`); } startSeries('mix', n, null, sw.classList.contains('on')); }); }
  const on = (id, f) => { const e = $('#' + id); if (e) e.onclick = f; };
  on('m-weak', () => go('theme-' + $('#m-weak').dataset.c));
  on('m-img', () => newSession({ kind: 'train', title: 'Questions en images', qs: randPick(Q.filter(q => q.img || PHOTOS.has(q.id) || illustrationFor(q)), 20), immediate: true }));
  on('m-rand', () => newSession({ kind: 'train', title: 'Série aléatoire', qs: randPick(Q, 20), immediate: true }));
}
function chipGroup(el) {
  el.querySelectorAll('.chip').forEach(b => b.onclick = () => { el.querySelectorAll('.chip').forEach(x => x.classList.remove('on')); b.classList.add('on'); el.dispatchEvent(new Event('change')); });
}
/* ===== Page d'un thème ===== */
function theme(id) {
  const c = CATS.find(x => x.id === id); if (!c) return train();
  const s = catStats(id), R = 34, C = 2 * Math.PI * R;
  V().style.setProperty('--c', cc(id));
  V().innerHTML = `${back('entrainement', 'Thèmes')}
  <div class="stagger">
  <div class="card themehead aurora" style="--g1:${cc(id)};--g2:#8b5cf6">
    <div class="ring"><svg viewBox="0 0 80 80"><circle cx="40" cy="40" r="${R}" stroke="var(--card2)" stroke-width="7" fill="none"/><circle class="fg" cx="40" cy="40" r="${R}" stroke="var(--c)" stroke-width="7" fill="none" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${C}" data-off="${C * (1 - s.cover / 100)}"/></svg><b>${num(s.cover, '%')}</b></div>
    <div style="flex:1"><span class="tag">Thème ${c.id}</span><h1 style="font-size:clamp(22px,3vw,30px);margin-top:6px">${esc(c.name)}</h1><p class="muted small" style="margin:6px 0 0">${s.total} questions · ${s.seen} vues · ${s.mastered} maîtrisées${s.attempts ? ' · ' + s.rate + ' % de réussite' : ''}</p></div>
  </div>
  <button class="btn pri" id="t-20" style="margin-top:12px;width:100%">Série aléatoire${ico('shuffle', 'arr')}</button>
  <div><div class="row" style="justify-content:space-between;align-items:flex-end"><h2 class="sec">Séries du thème · ${SERIES.theme} séries de ${SERIES.themeSize} questions</h2><span class="muted small" style="margin-bottom:10px">${Object.keys(S.sres || {}).filter(k => k.startsWith('theme-' + id + '-')).length}/${SERIES.theme} faites</span></div>${seriesGrid('theme', SERIES.theme, id)}</div>
  <div><h2 class="sec">Sous-thèmes</h2>
  <div class="list stagger">${c.subs.map((sb, i) => { const qs = Q.filter(q => q.cat === id && q.sub === sb), seen = qs.filter(q => S.att[q.id]).length; return row({ data: `data-sub="${i}"`, n: String(i + 1).padStart(2, '0'), t: esc(sb), s: `${seen}/${qs.length} vues`, p: pct(seen, qs.length), c: cc(id) }); }).join('')}</div></div>
  </div>`;
  const start = (qs, imm, title) => newSession({ kind: 'train', title: title || c.name, qs, immediate: imm, cat: id });
  $('#t-20').onclick = () => start(randPick(Q.filter(q => q.cat === id), 10), true);
  V().querySelectorAll('[data-sub]').forEach(b => b.onclick = () => { const sb = c.subs[+b.dataset.sub]; start(randPick(Q.filter(q => q.cat === id && q.sub === sb), 10), true, c.name + ' · ' + sb); });
  V().querySelectorAll('.sn').forEach(b => b.onclick = () => startSeries('theme', +b.dataset.n, id, true));
}
/* ===== Examens ===== */
/* Analyse des derniers examens : temps par question et erreurs les plus fréquentes */
function lessonHref(cat, sub) { const i = lessonsOf(cat).findIndex(l => l.sub === sub); return i < 0 ? null : `#lecon-${cat}-${i}`; }
function examStats() {
  const ex = S.exams.filter(e => e.items).slice(-5);
  if (!ex.length) return '';
  let tSum = 0, tN = 0; const subs = {}, cats = {};
  ex.forEach(e => {
    const hasT = Array.isArray(e.qt) && e.qt.some(x => x > 0);
    if (!hasT) { tSum += e.dur / 1000; tN += e.total; }
    e.items.forEach(([id, sel], k) => {
      const q = byId[id]; if (!q) return;
      const ok = isRight(q, sel), t = hasT ? e.qt[k] || 0 : null;
      if (hasT) { tSum += t; tN++; }
      const key = q.cat + '|' + q.sub, o = subs[key] || (subs[key] = { cat: q.cat, sub: q.sub, n: 0, ko: 0, t: 0, tn: 0 });
      o.n++; if (!ok) o.ko++; if (t != null) { o.t += t; o.tn++; }
      const c = cats[q.cat] || (cats[q.cat] = [0, 0]); c[1]++; if (ok) c[0]++;
    });
  });
  const avg = tN ? Math.round(tSum / tN) : 0;
  const worst = Object.values(subs).filter(o => o.ko).sort((a, b) => b.ko - a.ko || b.ko / b.n - a.ko / a.n).slice(0, 5);
  const slow = Object.values(subs).filter(o => o.tn >= 2).map(o => Object.assign({}, o, { avg: Math.round(o.t / o.tn) })).sort((a, b) => b.avg - a.avg).slice(0, 3);
  const weakCat = Object.entries(cats).map(([id, [ok, n]]) => ({ id: +id, r: pct(ok, n) })).sort((a, b) => a.r - b.r)[0];
  const fmt = sec => sec >= 60 ? `${Math.floor(sec / 60)} min ${String(sec % 60).padStart(2, '0')}` : `${sec} s`;
  return `<div><h2 class="sec">Analyse de ${ex.length > 1 ? `tes ${ex.length} derniers examens` : 'ton dernier examen'}</h2>
  <div class="grid g2 kpis">
    <div class="card kpi"><span>Temps par question</span><b>${fmt(avg)}</b><span class="muted small" style="margin-top:4px">20 s à l’examen</span></div>
    <div class="card kpi"><span>Erreurs</span><b>${num(ex.reduce((a, e) => a + (e.total - e.score), 0))}<small> / ${ex.reduce((a, e) => a + e.total, 0)}</small></b><span class="muted small" style="margin-top:4px">questions</span></div>
  </div>
  ${weakCat ? `<div class="list" style="margin-top:10px">${row({ href: '#cours-' + weakCat.id, n: weakCat.r + '%', c: weakCat.r < 60 ? 'var(--ko)' : 'var(--warn)', t: 'Thème le plus faible : ' + esc(CATS.find(c => c.id === weakCat.id).name), s: 'Bonnes réponses sur ce thème · revoir le cours', p: weakCat.r })}</div>` : ''}
  ${worst.length ? `<h2 class="sec" style="margin-top:16px">Erreurs les plus fréquentes</h2><div class="list">${worst.map(o => row({ href: lessonHref(o.cat, o.sub) || '#theme-' + o.cat, n: o.ko + '×', c: o.ko / o.n >= .5 ? 'var(--ko)' : 'var(--warn)', t: esc(o.sub), s: `${esc(CATS.find(c => c.id === o.cat).name)} · ${o.ko} erreur${o.ko > 1 ? 's' : ''} sur ${o.n} · revoir la leçon`, p: pct(o.n - o.ko, o.n) })).join('')}</div>` : ''}
  ${slow.length ? `<h2 class="sec" style="margin-top:16px">Là où tu hésites le plus</h2><div class="list">${slow.map(o => row({ href: lessonHref(o.cat, o.sub) || '#theme-' + o.cat, n: fmt(o.avg).replace(' min ', ':'), c: o.avg > 30 ? 'var(--warn)' : 'var(--ink2)', t: esc(o.sub), s: `${esc(CATS.find(c => c.id === o.cat).name)} · temps moyen par question` })).join('')}</div>` : ''}
  </div>`;
}
function examSetup(arg) {
  if (arg && arg.startsWith('r')) return examReview(+arg.slice(1));
  const ex = S.exams, best = ex.length ? Math.max(...ex.map(e => e.score)) : 0, last5 = ex.slice(-5);
  V().innerHTML = `${header('Examens blancs', 'Les conditions de l’épreuve théorique générale.')}
  <div class="stagger">
  <section class="hero aurora" style="--c:#a78bfa;--g1:#4f7cff;--g2:#8b5cf6">
    <div class="examfacts"><div><b>${EXAM.n}</b><span>questions</span></div><div><b>${EXAM.minutes}</b><span>minutes</span></div><div><b>${EXAM.pass}/${EXAM.n}</b><span>pour réussir</span></div></div>
    <div class="toggle"><span><b>Mode officiel</b><span class="muted small">Aucune correction avant la fin (recommandé)</span></span><button class="sw on" id="e-off" aria-label="Mode officiel"></button></div>
    <div class="toggle"><span><b>20 secondes par question</b><span class="muted small">Comme le jour J : passage automatique, sans retour en arrière</span></span><button class="sw ${S.perQ ? 'on' : ''}" id="e-pq" aria-label="20 secondes par question"></button></div>
    <button class="btn pri full" style="margin-top:14px" id="e-go">Examen aléatoire${ico('arrow', 'arr')}</button>
    <a class="btn ghost full" style="margin-top:10px" href="#jour-j">${ico('check')}Le jour de l’examen : quoi apporter</a>
    <button class="btn full" style="margin-top:10px" id="e-real">${ico('timer')}Conditions réelles : 20 s par question</button>
    <p class="muted small" style="margin:12px 0 0">Comme à l’examen, la plupart des questions sont des situations ou des questions à plusieurs réponses. L’examen aléatoire tire 40 questions au hasard, 4 par thème. Les examens numérotés ont toujours les mêmes questions : idéal pour suivre tes progrès.</p>
  </section>
  <div class="grid g3 kpis" style="margin-top:12px">
    <div class="card kpi"><span>Réussis</span><b>${num(ex.filter(e => e.passed).length)}<small> / ${ex.length}</small></b></div>
    <div class="card kpi"><span>Meilleur score</span><b>${ex.length ? num(best) : '—'}<small>${ex.length ? ' / 40' : ''}</small></b></div>
    <div class="card kpi"><span>Moyenne récente</span><b>${last5.length ? (last5.reduce((a, e) => a + e.score, 0) / last5.length).toFixed(1) : '—'}</b></div>
  </div>
  <div><div class="row" style="justify-content:space-between;align-items:flex-end"><h2 class="sec">${SERIES.exam} examens blancs</h2><span class="muted small" style="margin-bottom:10px">${Object.keys(S.sres || {}).filter(k => k.startsWith('exam-')).length}/${SERIES.exam} faits · vert = réussi</span></div>${seriesGrid('exam', SERIES.exam, null, EXAM.pass)}</div>
  ${ex.length >= 1 ? `<div style="margin-top:12px">${chartCard('ch2', [['exam', 'Examens']])}</div>` : ''}
  ${examStats()}
  <div><h2 class="sec">Mes résultats</h2>
  ${ex.length ? `<div class="list stagger">${ex.slice().reverse().slice(0, 30).map(e => e.items ? row({ href: '#examen-r' + e.d, i: e.passed ? 'check' : 'close', c: e.passed ? 'var(--ok)' : 'var(--ko)', t: `${e.score}/${e.total} · ${e.passed ? 'Réussi' : 'Échec'}`, s: `${esc(e.title || 'Examen blanc')} · ${new Date(e.d).toLocaleString('fr-FR', { dateStyle: 'medium', timeStyle: 'short' })} · ${fmtTime(e.dur / 1000)}`, r: 'Revoir' }) : `<div class="li static" style="--c:${e.passed ? 'var(--ok)' : 'var(--ko)'}"><span class="lic">${ico(e.passed ? 'check' : 'close')}</span><span class="lit"><b>${e.score}/${e.total} · ${e.passed ? 'Réussi' : 'Échec'}</b><span>${new Date(e.d).toLocaleString('fr-FR', { dateStyle: 'medium', timeStyle: 'short' })} · ${fmtTime(e.dur / 1000)}</span></span></div>`).join('')}</div>` : `<div class="card empty">${ico('timer')}<div>Tes examens apparaîtront ici.</div></div>`}</div>
  </div>`;
  const sw = $('#e-off'), pq = $('#e-pq'); sw.onclick = () => sw.classList.toggle('on');
  pq.onclick = () => { pq.classList.toggle('on'); S.perQ = pq.classList.contains('on'); if (S.perQ) sw.classList.add('on'); save(); };
  const perQ = () => pq.classList.contains('on') ? 20000 : 0;
  $('#e-real').onclick = realExam;
  $('#e-go').onclick = () => newSession({ kind: 'exam', title: 'Examen blanc aléatoire', qs: pickExam(), immediate: !sw.classList.contains('on'), limit: EXAM.minutes * 6e4, perQ: perQ() });
  V().querySelectorAll('.sn').forEach(b => b.onclick = () => startSeries('exam', +b.dataset.n, null, !sw.classList.contains('on'), perQ()));
  mountChart('ch2', [['exam']]);
}
function examReview(d) {
  const e = S.exams.find(x => x.d === d);
  if (!e || !e.items) { V().innerHTML = `${back('examen', 'Examens')}<div class="card empty">Cet examen n’a pas de détail enregistré.</div>`; return; }
  const res = e.items.map(([id, sel]) => ({ q: byId[id], sel })).filter(r => r.q).map(r => Object.assign(r, { ok: isRight(r.q, r.sel) }));
  const wrong = res.filter(r => !r.ok);
  V().innerHTML = `${back('examen', 'Examens')}${header(`${e.score}/${e.total} · ${e.passed ? 'Réussi' : 'Échec'}`, `${esc(e.title || 'Examen blanc')} · ${new Date(e.d).toLocaleString('fr-FR', { dateStyle: 'long', timeStyle: 'short' })} · ${fmtTime(e.dur / 1000)}`, wrong.length ? `<button class="btn pri" id="xr-err">Retravailler mes ${wrong.length} erreur${wrong.length > 1 ? 's' : ''}</button>` : '')}
  <div class="row" style="justify-content:flex-end"><div class="chips" id="xr-f"><button class="chip on" data-v="ko">Mes erreurs (${wrong.length})</button><button class="chip" data-v="all">Toutes (${res.length})</button></div></div>
  ${REV_LEGEND}
  <div class="rev stagger" id="xr-l"></div>`;
  const list = f => { $('#xr-l').innerHTML = res.map((r, i) => (f === 'all' || !r.ok) ? reviewItem(r.q, r.sel, r.ok, i + 1) : '').join('') || '<div class="empty">Aucune erreur dans cet examen.</div>'; animate($('#xr-l').parentNode); };
  list('ko'); chipGroup($('#xr-f')); $('#xr-f').addEventListener('change', () => list($('#xr-f .on').dataset.v));
  if (wrong.length) $('#xr-err').onclick = () => newSession({ kind: 'train', title: 'Erreurs de l’examen', qs: wrong.map(r => r.q), immediate: true });
}

/* ===== Panneaux ===== */
function signsPage(fam) {
  const fams = window.SIGN_FAMILIES, info = window.SIGN_INFO;
  const slug = f => f.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z]+/g, '-').replace(/-$/, '');
  const cur = fams.find(f => slug(f) === fam) || fams[0];
  const keys = Object.keys(info).filter(k => info[k][0] === cur && window.SIGNS[k]);
  V().innerHTML = `${header('Panneaux', 'Les panneaux, feux et voyants classés par famille.', `<div class="row"><a class="btn pri" href="#cartes">${ico('layers')}Cartes mémo</a><a class="btn" href="#jeu">${ico('zap')}Jeu 60 s</a><button class="btn" id="sg-q1">${ico('image')}Quel est ce panneau ?</button><button class="btn" id="sg-q2">${ico('sign')}Retrouve le panneau</button></div>`)}
  <div class="tabs">${fams.map(f => `<a href="#panneaux-${slug(f)}" class="${f === cur ? 'on' : ''}">${f}</a>`).join('')}</div>
  <div class="signs stagger">${keys.map(k => `<button class="sgn ${isWide(k) ? 'wide' : ''}" data-k="${k}">${sg(k)}<span>${esc(info[k][1])}</span></button>`).join('')}</div>`;
  V().querySelectorAll('.sgn').forEach(b => b.onclick = () => {
    const k = b.dataset.k, [f, name, mean] = info[k];
    const rel = Q.filter(q => q.img === k);
    dialog(`<div style="display:grid;place-items:center;padding:8px 0 14px"><div class="sign-preview" style="width:${isWide(k) ? 220 : 150}px">${sg(k)}</div></div>
      <span class="tag">${esc(f)}</span><h2 style="margin-top:8px">${esc(name)}</h2>${mean ? `<p class="muted" style="margin:6px 0 0">${esc(mean)}</p>` : ''}
      <div class="row" style="margin-top:18px"><button class="btn ghost" data-close>Fermer</button>${rel.length ? `<button class="btn pri" id="sg-q" style="flex:1">${plural(rel.length, 'question')} liée${rel.length > 1 ? 's' : ''}</button>` : ''}</div>`, d => {
      const q = d.querySelector('#sg-q'); if (q) q.onclick = () => { closeDialog(); newSession({ kind: 'train', title: name, qs: shuffle(rel), immediate: true }); };
    });
  });
  $('#sg-q1').onclick = () => signQuiz('name');
  $('#sg-q2').onclick = () => signQuiz('pick');
}

/* Quiz panneaux : « Quel est ce panneau ? » ou « Retrouve le panneau » (10 manches) */
function signQuiz(mode) {
  const info = window.SIGN_INFO, keys = Object.keys(info).filter(k => window.SIGNS[k]);
  const rounds = shuffle(keys).slice(0, 10);
  let i = 0, score = 0;
  const draw = () => {
    if (i >= rounds.length) {
      const good = score >= 8;
      V().innerHTML = `<div class="card score"><div class="muted" style="font-weight:600">Quiz panneaux</div><div class="big">${num(score)}<small> / ${rounds.length}</small></div><div class="badge ${good ? 'ok' : 'ko'}">${good ? 'Très bien' : 'Continue à t’entraîner'}</div>
        <div class="row" style="justify-content:center;margin-top:22px"><button class="btn pri" id="sq-again">Rejouer</button><a class="btn ghost" href="#panneaux">Retour aux panneaux</a></div></div>`;
      animate(); $('#sq-again').onclick = () => signQuiz(mode); if (good) confetti(true); return;
    }
    const k = rounds[i], fam = info[k][0];
    const pool = keys.filter(x => x !== k && info[x][1] !== info[k][1]);
    const same = shuffle(pool.filter(x => info[x][0] === fam)), other = shuffle(pool.filter(x => info[x][0] !== fam));
    const opts = shuffle([k, ...[...same, ...other].slice(0, 3)]);
    V().innerHTML = `<div class="qhead"><a class="icon" href="#panneaux" aria-label="Quitter">${ico('close')}</a><div class="t"><b>${mode === 'name' ? 'Quel est ce panneau ?' : 'Retrouve le panneau'}</b><span>Manche ${i + 1} sur ${rounds.length} · ${score} bonne${score > 1 ? 's' : ''} réponse${score > 1 ? 's' : ''}</span></div></div>
      <div class="bar qprog"><i style="width:${i / rounds.length * 100}%"></i></div>
      <div class="qcard anim" id="qc">${mode === 'name' ? `<div class="qimg ${isWide(k) ? '' : 'sq'}">${sg(k)}</div>` : ''}
      <div class="qbody">${mode === 'pick' ? `<p class="qtext">${esc(info[k][1])}</p><p class="hint">${esc(info[k][2] || info[k][0])}</p><div class="sq-opts">${opts.map(o => `<button class="sq-opt" data-k="${o}">${sg(o)}</button>`).join('')}</div>`
      : `<div class="ans">${opts.map((o, j) => `<button class="a" data-k="${o}" style="--i:${j}"><span class="k">${'ABCD'[j]}</span><span>${esc(info[o][1])}</span></button>`).join('')}</div>`}
      <div class="qfoot" id="qf"></div></div></div>`;
    V().querySelectorAll('[data-k]').forEach(b => b.onclick = () => {
      const ok = b.dataset.k === k;
      V().querySelectorAll('[data-k]').forEach(x => { x.disabled = true; if (x.dataset.k === k) x.classList.add('good'); });
      if (!ok) b.classList.add('bad');
      if (ok) { score++; confetti(false); } else fail($('#qc'));
      $('#qf').innerHTML = `${info[k][2] ? `<p class="muted small" style="width:100%;margin:0 0 4px"><b style="color:var(--ink)">${esc(info[k][1])}</b> · ${esc(info[k][2])}</p>` : ''}<button class="btn pri" id="sq-n">${i === rounds.length - 1 ? 'Voir le résultat' : 'Suivant'}${ico('arrow', 'arr')}</button>`;
      $('#sq-n').onclick = () => { i++; draw(); window.scrollTo(0, 0); };
    });
  };
  draw();
}

/* ===== Écran de question ===== */
function play() {
  const ss = S.session; if (!ss) return go('accueil');
  clearInterval(timerId);
  renderNav('jouer');
  if (location.hash !== '#jouer') history.replaceState(null, '', '#jouer');
  const id = ss.ids[ss.idx], q = byId[id];
  if (!q) { S.session = null; save(); return go('accueil'); }
  if (ss.cur !== id) { if (ss.cur) { ss.qt = ss.qt || {}; ss.qt[ss.cur] = (ss.qt[ss.cur] || 0) + Math.min(Date.now() - ss.qStart, 180000); } ss.cur = id; ss.qStart = Date.now(); if (ss.perQ) ss.qDl = Date.now() + ss.perQ; save(); }
  const sel = ss.answers[id] || [], checked = !!ss.checked[id], ord = ss.orders[id], linear = ss.immediate;
  const n = ss.ids.length, answered = ss.ids.filter(i => (ss.answers[i] || []).length).length, isFav = S.fav.includes(id);
  const cls = i => { const on = sel.includes(i); if (!checked) return on ? 'sel' : ''; if (q.c.includes(i)) return on ? 'good' : 'miss'; return on ? 'bad' : ''; };
  const ok = checked && isRight(q, sel), fresh = play.last !== id, catName = CATS.find(c => c.id === q.cat).name;
  V().style.setProperty('--c', cc(q.cat));
  V().innerHTML = `
  <div class="qhead">
    <button class="icon" id="quit" aria-label="Quitter">${ico('close')}</button>
    <h1 class="sr-only">${esc(ss.title)}, question ${ss.idx + 1} sur ${n}</h1><div class="t"><b>${esc(ss.title)}</b><span>${catName !== ss.title ? `<span class="tag">${esc(catName)}</span>` : ''}<span>Question ${ss.idx + 1}/${n}</span></span></div>
    ${ss.limit ? `<div class="timer" id="tm" role="timer" aria-label="Temps restant"></div>` : ''}
    <button class="icon vbtn ${S.voice !== false ? 'von' : ''}" id="say" aria-pressed="${S.voice !== false}" aria-label="${S.voice !== false ? 'Couper la voix' : 'Activer la voix'}">${ico(S.voice !== false ? 'volume' : 'mute')}</button>
    <button class="icon ${isFav ? 'on' : ''}" id="fav" aria-label="Favori">${ico('star')}</button>
  </div>
  <div class="bar qprog" style="--c:var(--ink)"><i style="width:${(ss.idx + (checked || !linear && sel.length ? 1 : 0)) / n * 100}%"></i></div>
  ${ss.perQ ? `<div class="qclock" id="qclock" role="timer" aria-label="Temps restant pour cette question"><div class="qcbar"><i id="qcb"></i></div><b id="qcs">20</b></div>` : ''}
  <div class="qcard ${fresh ? 'anim' : ''}" id="qc">
    ${imgHTML(q)}
    <div class="qbody">
      <p class="qtext">${esc(q.q)}</p>
      <div class="qtype ${q.c.length > 1 ? 'multi' : ''}">${ico(q.c.length > 1 ? 'list' : 'check')}${q.c.length > 1 ? 'Plusieurs réponses possibles : coche toutes les bonnes' : 'Une seule bonne réponse'}</div>
      <div class="ans">${ord.map((i, k) => `<button class="a ${cls(i)}" data-i="${i}" style="--i:${k}" ${checked ? 'disabled' : ''}><span class="k">${'ABCDEF'[k]}</span><span>${esc(q.a[i])}</span></button>`).join('')}</div>
      ${checked ? verdictHTML(q, ok) : ''}
      <div class="qfoot" id="qf"></div>
    </div>
  </div>
  ${!linear && !ss.perQ ? `<div class="navgrid">${ss.ids.map((x, i) => `<button data-j="${i}" class="${(ss.answers[x] || []).length ? 'done' : ''} ${i === ss.idx ? 'cur' : ''}">${i + 1}</button>`).join('')}</div>` : ''}
  <p class="small qreport"><a href="#" id="report">Signaler une erreur dans cette question</a></p>`;
  if (fresh) window.scrollTo(0, 0);
  play.last = id;
  // voix automatique : lit la question à l'affichage, puis la correction quand elle apparaît
  if (S.voice !== false && Speech.ok()) {
    if (fresh) { play.said = null; Speech.speak(Speech.question(q, ord, false), true); }
    else if (checked && play.said !== id) { play.said = id; Speech.speak(`${ok ? 'Bonne réponse.' : 'Mauvaise réponse. Réponse attendue : ' + q.c.map(i => q.a[i]).join(', ') + '.'} ${q.e}`, true); }
  }

  V().querySelectorAll('.a').forEach(b => b.onclick = () => {
    const i = +b.dataset.i, cur = ss.answers[id] || [];
    ss.answers[id] = cur.includes(i) ? cur.filter(x => x !== i) : q.c.length > 1 ? [...cur, i] : [i];
    save(); play();
  });
  $('#say').onclick = () => { S.voice = S.voice === false; save(); if (S.voice) { play.said = checked ? id : null; Speech.speak(Speech.question(q, ord, checked)); toast('Voix activée'); } else { Speech.stop(); toast('Voix coupée'); } const b = $('#say'); b.classList.toggle('von', S.voice); b.setAttribute('aria-pressed', S.voice); b.setAttribute('aria-label', S.voice ? 'Couper la voix' : 'Activer la voix'); b.innerHTML = ico(S.voice ? 'volume' : 'mute'); };
  $('#fav').onclick = () => { S.fav = isFav ? S.fav.filter(x => x !== id) : [...S.fav, id]; save(); play(); toast(isFav ? 'Retirée des favoris' : 'Ajoutée aux favoris'); };
  $('#quit').onclick = () => dialog(`<h2>Quitter la série ?</h2><p class="muted small">${ss.kind === 'exam' ? 'L’examen est conservé : tu pourras le reprendre depuis l’accueil (le chronomètre continue).' : 'Ta progression est conservée : tu pourras reprendre depuis l’accueil.'}</p><div class="row" style="margin-top:16px"><button class="btn ghost" data-close>Continuer</button><button class="btn pri" id="dq" style="flex:1">Quitter</button></div>`, d => d.querySelector('#dq').onclick = () => { closeDialog(); go('accueil'); });
  $('#report').onclick = e => { e.preventDefault(); report(q); };
  V().querySelectorAll('[data-j]').forEach(b => b.onclick = () => { ss.idx = +b.dataset.j; save(); play(); });

  const f = $('#qf'), last = ss.idx === n - 1;
  if (linear) {
    if (!checked) {
      f.innerHTML = `<button class="btn pri" id="val" ${sel.length ? '' : 'disabled'}>Valider</button>`;
      $('#val').onclick = () => {
        ss.checked[id] = true;
        const good = ss.kind === 'exam' ? isRight(q, sel) : record(q, sel, Date.now() - ss.qStart);
        save(); play();
        if (good) { confetti(false); $('#qc').classList.add('pop'); } else fail($('#qc'));
      };
    } else {
      f.innerHTML = `<button class="btn pri" id="next">${last ? 'Voir le bilan' : 'Question suivante'}${ico('arrow', 'arr')}</button>`;
      $('#next').onclick = () => { if (last) finish(); else { ss.idx++; save(); play(); } };
    }
  } else if (ss.perQ) {
    f.innerHTML = `<button class="btn pri" id="pq-next">${last ? 'Rendre la copie' : 'Valider et continuer'}${ico('arrow', 'arr')}</button>`;
    $('#pq-next').onclick = () => { if (last) finish(); else { ss.idx++; save(); play(); } };
  } else {
    f.innerHTML = `<button class="btn" id="prev" ${ss.idx ? '' : 'disabled'}>Précédente</button>${last ? '' : `<button class="btn ${sel.length ? 'pri' : ''}" id="nx">Suivante</button>`}<button class="btn ${last ? 'pri' : 'ghost'}" id="end">${ss.kind === 'exam' ? 'Rendre la copie' : 'Terminer la série'}</button>`;
    $('#prev').onclick = () => { ss.idx--; save(); play(); };
    if (!last) $('#nx').onclick = () => { ss.idx++; save(); play(); };
    $('#end').onclick = () => {
      const miss = n - answered;
      dialog(`<h2>${ss.kind === 'exam' ? 'Rendre la copie ?' : 'Terminer la série ?'}</h2><p class="muted small">${miss ? `<b style="color:var(--warn)">${plural(miss, 'question')} sans réponse</b>, comptée${miss > 1 ? 's' : ''} fausse${miss > 1 ? 's' : ''}.` : 'Toutes les questions ont une réponse.'} Les corrections s’afficheront ensuite.</p><div class="row" style="margin-top:16px"><button class="btn ghost" data-close>Revenir</button><button class="btn pri" id="dok" style="flex:1">Valider</button></div>`, d => d.querySelector('#dok').onclick = () => { closeDialog(); finish(); });
    };
  }
  if (ss.limit || ss.perQ) {
    const tm = $('#tm'), qcb = $('#qcb'), qcs = $('#qcs'), qc = $('#qclock');
    const upd = () => {
      if (ss.limit) { const left = (ss.start + ss.limit - Date.now()) / 1000; tm.textContent = fmtTime(left); tm.classList.toggle('low', left < 120); if (left <= 0) { clearInterval(timerId); return finish(true); } }
      if (ss.perQ) {
        const ql = Math.max(0, ss.qDl - Date.now());
        qcb.style.width = (ql / ss.perQ * 100) + '%'; qcs.textContent = Math.ceil(ql / 1000); qc.classList.toggle('low', ql < 5000);
        if (ql <= 0) { clearInterval(timerId); if (last) finish(); else { ss.idx++; save(); play(); } }
      }
    };
    upd(); timerId = setInterval(upd, ss.perQ ? 200 : 1000);
  }
}
function verdictHTML(q, ok) {
  return `<div class="verdict ${ok ? 'ok' : 'ko'}"><h4>${ico(ok ? 'check' : 'close')}${ok ? 'Bonne réponse' : 'Mauvaise réponse'}</h4>
  ${ok ? '' : `<p><b>Réponse${q.c.length > 1 ? 's' : ''} attendue${q.c.length > 1 ? 's' : ''} :</b> ${q.c.map(i => esc(q.a[i])).join(' · ')}</p>`}
  <p>${esc(q.e)}</p>${q.tip ? `<div class="tip">${esc(q.tip)}</div>` : ''}${lessonLink(q)}</div>`;
}
const REASONS = [['wrong_answer', 'La bonne réponse est fausse'], ['unclear', 'Question pas claire'], ['image', 'Problème d’image'], ['outdated', 'Règle plus à jour'], ['typo', 'Faute d’orthographe'], ['other', 'Autre']];
async function sendReport(r) {
  if (!Cloud.sb) return false;
  const { error } = await Cloud.sb.from('question_reports').insert({ question_id: r.id, reason: r.reason, message: r.message || null, user_id: Cloud.user ? Cloud.user.id : null, bank_version: DB.version });
  return !error;
}
async function flushReports() {
  const list = S.pendingReports || []; if (!list.length || !Cloud.sb) return;
  const left = [];
  for (const r of list) if (!(await sendReport(r))) left.push(r);
  S.pendingReports = left; save();
}
function report(q) {
  const done = (S.reported || []).includes(q.id);
  dialog(`<h2>Signaler la question ${q.id}</h2>
    <p class="muted small" style="margin:6px 0 12px">${done ? 'Tu as déjà signalé cette question. Tu peux ajouter une autre remarque.' : 'Ton signalement est envoyé à l’équipe, qui vérifie la question. Merci !'}</p>
    <div class="lbl">Quel est le problème ?</div><div class="chips" id="rp-r">${REASONS.map(([k, t], i) => `<button class="chip ${i ? '' : 'on'}" data-v="${k}">${t}</button>`).join('')}</div>
    <div class="lbl">Précise si tu veux (facultatif)</div>
    <textarea id="rp-m" class="sel" rows="3" maxlength="1000" placeholder="Ex. : la réponse B est aussi juste parce que…" style="width:100%;resize:vertical;font:inherit"></textarea>
    <div class="row" style="margin-top:14px"><button class="btn ghost" data-close>Annuler</button><button class="btn pri" id="rp-go" style="flex:1">Envoyer</button></div>`, d => {
    chipGroup(d.querySelector('#rp-r'));
    d.querySelector('#rp-go').onclick = async e => {
      const btn = e.currentTarget; btn.disabled = true; btn.textContent = 'Envoi…';
      const r = { id: q.id, reason: d.querySelector('#rp-r .on').dataset.v, message: d.querySelector('#rp-m').value.trim().slice(0, 1000) };
      const ok = await sendReport(r).catch(() => false);
      S.reported = [...new Set([...(S.reported || []), q.id])];
      if (!ok) S.pendingReports = [...(S.pendingReports || []), r];
      save(); closeDialog();
      toast(ok ? 'Signalement envoyé, merci !' : 'Pas de connexion : le signalement partira automatiquement plus tard');
    };
  });
}

/* ===== Bilan ===== */
function finish(timeout) {
  clearInterval(timerId);
  const ss = S.session; if (!ss) return go('accueil');
  const dur = Date.now() - ss.start, per = Math.round(dur / ss.ids.length);
  if (ss.cur) { ss.qt = ss.qt || {}; ss.qt[ss.cur] = (ss.qt[ss.cur] || 0) + Math.min(Date.now() - ss.qStart, 180000); ss.cur = null; }
  const res = ss.ids.map(id => { const q = byId[id], sel = ss.answers[id] || []; const ok = ss.kind === 'train' && ss.checked[id] ? isRight(q, sel) : record(q, sel, per); return { q, sel, ok }; });
  const score = res.filter(r => r.ok).length, n = res.length;
  const cats = {}; res.forEach(r => { const c = cats[r.q.cat] || (cats[r.q.cat] = [0, 0]); c[1]++; if (r.ok) c[0]++; });
  let passed = null;
  if (ss.kind === 'exam') { passed = score >= EXAM.pass; S.exams.push({ d: Date.now(), score, total: n, dur, passed, cats, title: ss.title, items: res.map(r => [r.q.id, r.sel]), qt: ss.ids.map(id => Math.round(((ss.qt || {})[id] || 0) / 1000)) }); }
  if (ss.key) { S.sres = S.sres || {}; const r = S.sres[ss.key] || { best: 0, n: 0, total: n }; S.sres[ss.key] = { best: Math.max(r.best, score), last: score, n: r.n + 1, total: n, d: Date.now() }; }
  if (ss.challenge && score > ss.challenge.s) S.defiWins = (S.defiWins || 0) + 1;
  checkBadges();
  S.series++; S.session = null; save(); checkAch();
  renderResult({ title: ss.title, kind: ss.kind, res, score, n, dur, passed, cats, timeout, ch: ss.challenge });
}
function renderResult(R) {
  history.replaceState(null, '', '#bilan');
  renderNav('bilan');
  const p = pct(R.score, R.n), good = R.kind === 'exam' ? R.passed : p >= 80;
  const catsSorted = Object.entries(R.cats).map(([c, v]) => ({ c: CATS.find(x => x.id === +c), v })).sort((a, b) => b.v[0] / b.v[1] - a.v[0] / a.v[1]);
  const wrong = R.res.filter(r => !r.ok);
  V().innerHTML = `${challengeBanner(R)}
  <div class="card score">
    ${R.timeout ? '<p class="muted small">Temps écoulé : la copie a été rendue automatiquement.</p>' : ''}
    <div class="muted" style="font-weight:600">${esc(R.title)}</div>
    <div class="big">${num(R.score)}<small> / ${R.n}</small></div>
    ${R.kind === 'exam' ? `<div class="badge ${R.passed ? 'ok' : 'ko'}">${R.passed ? 'Examen réussi' : `Échec · il fallait ${EXAM.pass}/${EXAM.n}`}</div>` : `<div class="badge ${good ? 'ok' : 'ko'}">${p} % de bonnes réponses</div>`}
    <div class="grid g4" style="margin-top:24px;text-align:left">
      <div class="stat"><b style="color:var(--ok)">${num(R.score)}</b><span>justes</span></div><div class="stat"><b style="color:var(--ko)">${num(R.n - R.score)}</b><span>fausses</span></div>
      <div class="stat"><b>${num(p, '%')}</b><span>réussite</span></div><div class="stat"><b>${fmtTime(R.dur / 1000)}</b><span>temps</span></div>
    </div>
    <div class="row" style="justify-content:center;margin-top:24px">
      ${wrong.length ? `<button class="btn pri" id="r-err">Revoir mes erreurs (${wrong.length})</button>` : ''}
      <button class="btn" id="r-again">${R.kind === 'exam' ? 'Refaire un examen' : 'Nouvelle série'}</button>
      ${R.n >= 10 ? `<button class="btn" id="r-img">${ico('image')}Partager en image</button>` : ''}
      ${R.n >= 5 ? `<button class="btn" id="r-defi">${ico('users')}${R.ch ? 'Renvoyer le défi' : 'Défier un ami'}</button>` : ''}
      <a class="btn ghost" href="#accueil">Accueil</a>
    </div>
  </div>
  ${R.kind === 'exam' ? `<div class="grid g2" style="margin-top:12px"><div class="card"><h2>Résultats par thème</h2>${catsSorted.map(x => `<div class="catrow"><span>${esc(x.c.name)}</span><span class="v">${x.v[0]}/${x.v[1]}</span>${bar(pct(x.v[0], x.v[1]), `style="--c:${x.v[0] === x.v[1] ? 'var(--ok)' : x.v[0] / x.v[1] < .5 ? 'var(--ko)' : 'var(--ink)'}"`)}</div>`).join('')}</div>
  <div class="card"><h2>Points forts</h2><p class="muted small">${catsSorted.filter(x => x.v[0] === x.v[1]).map(x => esc(x.c.name)).join(' · ') || '—'}</p><h2 style="margin-top:16px">Points faibles</h2><p class="muted small">${catsSorted.filter(x => x.v[0] < x.v[1]).reverse().slice(0, 4).map(x => esc(x.c.name)).join(' · ') || 'Aucun'}</p></div></div>` : ''}
  <div class="row" style="margin-top:26px;justify-content:space-between"><h2 style="font-size:19px">Corrections</h2><div class="chips" id="r-f"><button class="chip ${wrong.length ? 'on' : ''}" data-v="ko">Mes erreurs (${wrong.length})</button><button class="chip ${wrong.length ? '' : 'on'}" data-v="all">Toutes (${R.n})</button></div></div>
  ${REV_LEGEND}
  <div class="rev stagger" id="r-list"></div>`;
  const list = f => { $('#r-list').innerHTML = R.res.filter(r => f === 'all' || !r.ok).map(r => reviewItem(r.q, r.sel, r.ok, R.res.indexOf(r) + 1)).join('') || '<div class="empty">Aucune erreur, bravo !</div>'; animate($('#r-list').parentNode); };
  list(wrong.length ? 'ko' : 'all'); chipGroup($('#r-f')); $('#r-f').addEventListener('change', () => list($('#r-f .on').dataset.v));
  if (wrong.length) $('#r-err').onclick = () => newSession({ kind: 'train', title: 'Revoir mes erreurs', qs: wrong.map(r => r.q), immediate: true });
  const rd = $('#r-defi'); if (rd) rd.onclick = () => shareChallenge(R);
  const ri = $('#r-img'); if (ri) ri.onclick = () => shareImage(R);
  $('#r-again').onclick = () => go(R.kind === 'exam' ? 'examen' : S.recentCat ? 'theme-' + S.recentCat : 'entrainement');
  V().classList.remove('enter'); void V().offsetWidth; V().classList.add('enter'); animate(); window.scrollTo(0, 0);
  if (good) { confetti(true); confTimer = setTimeout(() => confetti(true), 500); } else if (R.kind === 'exam') fail(V().querySelector('.score'));
}
function reviewItem(q, sel, ok, n) {
  const t = thumb(q), none = sel && !sel.length, multi = q.c.length > 1;
  const status = ok ? ['ok', 'check', 'Juste'] : none ? ['none', 'timer', 'Sans réponse'] : ['ko', 'close', 'Faux'];
  const row = (a, i) => {
    const good = q.c.includes(i), mine = sel && sel.includes(i);
    const st = good && mine ? 'gm' : good ? 'gx' : mine ? 'wm' : '';
    const lab = good && mine ? 'Ta réponse · juste' : good ? (sel ? 'Bonne réponse oubliée' : 'Bonne réponse') : mine ? 'Ta réponse · fausse' : '';
    return `<li class="${st}"><span class="ri">${good ? ico('check') : mine ? ico('close') : ''}</span><span class="rt">${esc(a)}${lab ? `<em>${lab}</em>` : ''}</span></li>`;
  };
  return `<div class="revi ${status[0]}">
    <div class="rh"><span class="rn">${n || ''}</span><span class="rs ${status[0]}">${ico(status[1])}${status[2]}</span><span class="rty">${multi ? 'Plusieurs réponses' : 'Une seule réponse'}</span></div>
    ${t ? `<div class="im">${t}</div>` : ''}<div class="q">${esc(q.q)}</div>
    <ul>${q.a.map(row).join('')}</ul>
    <div class="rexp"><b>Explication</b><p>${esc(q.e)}</p>${q.tip ? `<div class="tip">${esc(q.tip)}</div>` : ''}${lessonLink(q)}</div>
    <div class="row" style="gap:6px"><button class="replink" data-say="${q.id}">${ico('volume')}Écouter</button><button class="replink" data-report="${q.id}">${ico('flag')}Signaler une erreur</button></div></div>`;
}
const REV_LEGEND = `<div class="rlegend"><span><i class="gm"></i>Ta réponse juste</span><span><i class="wm"></i>Ta réponse fausse</span><span><i class="gx"></i>Bonne réponse oubliée</span></div>`;

/* ===== Révisions ===== */
function revision() {
  const due = dueList(), now = Date.now();
  const failed = due.filter(q => S.att[q.id].lastOk === false);
  const young = due.filter(q => S.att[q.id].lastOk !== false && S.att[q.id].box <= 2);
  const old = due.filter(q => S.att[q.id].lastOk !== false && S.att[q.id].box > 2);
  const soon = days => Q.filter(q => { const a = S.att[q.id]; return a && a.due > now && a.due <= now + days * DAY && (a.box < 5 || a.lastOk === false); }).length;
  const row = (n, c, t, d) => n ? `<div class="li"><span class="lic" style="--c:${c}">${n}</span><span class="lit"><b>${t}</b><span>${d}</span></span></div>` : '';
  V().innerHTML = `${back('entrainement-revisions', 'Révisions')}${header('Révision du jour', 'Chaque question revient au bon moment pour que tu la retiennes : vite si tu l’as ratée, de plus en plus tard si tu la réussis.')}
  <div class="stagger homestack">
  <div class="card" style="display:flex;gap:16px;align-items:center;flex-wrap:wrap"><div class="stat" style="flex:1"><b>${num(due.length)}</b><span>${due.length > 1 ? 'questions' : 'question'} à revoir aujourd’hui</span></div>
  <button class="btn pri" id="rv-go" ${due.length ? '' : 'disabled'}>Réviser ${Math.min(due.length, 30) || ''}</button></div>
  ${due.length ? `<div><h2 class="sec">Pourquoi ces questions aujourd’hui</h2><div class="list">
    ${row(failed.length, 'var(--ko)', 'Ratées récemment', 'Tu t’es trompé : elles reviennent dès le lendemain')}
    ${row(young.length, 'var(--warn)', 'À consolider', 'Réussies une ou deux fois : on vérifie qu’elles restent en mémoire (après 1 puis 3 jours)')}
    ${row(old.length, 'var(--ok)', 'À ancrer', 'Bien connues : un dernier rappel espacé (7, 15 puis 30 jours)')}
  </div>${due.length > 30 ? `<p class="muted small" style="margin-top:8px">Une séance contient 30 questions au plus, en commençant par celles que tu as ratées.</p>` : ''}</div>` : `<div class="empty">${ico('repeat')}<div>${Object.keys(S.att).length ? 'Rien à réviser pour le moment. Reviens demain ou lance une nouvelle série.' : 'Commence par une série d’entraînement : tes révisions se programmeront automatiquement.'}</div></div>`}
  ${Object.keys(S.att).length ? `<div class="grid g2 kpis" style="margin-top:4px"><div class="card kpi"><span>Demain</span><b>${soon(1)}</b><span class="muted small">questions prévues</span></div><div class="card kpi"><span>Cette semaine</span><b>${soon(7)}</b><span class="muted small">questions prévues</span></div></div>` : ''}
  </div>`;
  if (due.length) $('#rv-go').onclick = () => newSession({ kind: 'train', title: 'Révision du jour', qs: [...shuffle(failed), ...shuffle([...young, ...old])].slice(0, 30), immediate: true });
}
function erreurs() {
  const all = errorsList();
  const fixedWeek = Object.entries(S.fixed || {}).filter(([d]) => (Date.now() - new Date(d)) / DAY < 7).reduce((n, [, v]) => n + v, 0);
  if (!all.length) {
    V().innerHTML = `${back('entrainement-revisions', 'Révisions')}${header('Mes erreurs', 'Les questions dont ta dernière réponse était fausse.')}
    <div class="card empty">${ico('check')}<div><b>Aucune erreur à retravailler.</b><br>${fixedWeek ? `Tu as corrigé ${plural(fixedWeek, 'erreur')} cette semaine, bravo.` : 'Tes erreurs apparaîtront ici après un entraînement ou un examen.'}</div></div>`;
    return;
  }
  const tough = all.filter(q => S.att[q.id].ko >= 2);
  const bySub = {}; all.forEach(q => { const k = q.cat + '|' + q.sub; (bySub[k] = bySub[k] || { cat: q.cat, sub: q.sub, qs: [] }).qs.push(q); });
  const subs = Object.values(bySub).sort((x, y) => y.qs.length - x.qs.length);
  const st = { cat: 0, sort: 'recent' };
  V().innerHTML = `${back('entrainement-revisions', 'Révisions')}${header('Mes erreurs', 'Une question sort de la liste dès que tu y réponds juste.', `<a class="btn" href="#faibles">${ico('flag')}Mes points faibles</a>`)}
  <div class="stagger homestack">
  <section class="hero aurora errhero" style="--g1:#f43f5e;--g2:#8b5cf6">
    <div class="ehs"><div><b data-count="${all.length}">${all.length}</b><span>à retravailler</span></div><div><b data-count="${tough.length}">${tough.length}</b><span>ratées plusieurs fois</span></div><div><b data-count="${fixedWeek}">${fixedWeek}</b><span>corrigées en 7 jours</span></div></div>
    <div class="row" style="margin-top:14px"><button class="btn pri" id="er-go">Réviser mes erreurs${ico('arrow', 'arr')}</button>${tough.length ? `<button class="btn ghost" id="er-tough">Les plus tenaces (${tough.length})</button>` : ''}</div>
  </section>
  <div><h2 class="sec">Là où tu te trompes le plus</h2>
  <div class="list">${subs.slice(0, 4).map(o => { const h = lessonHref(o.cat, o.sub); return `<div class="li errsub" style="--c:${cc(o.cat)}"><span class="lic">${o.qs.length}</span><span class="lit"><b>${esc(o.sub)}</b><span>${esc(CATS.find(c => c.id === o.cat).name)}</span></span><span class="errsub-a">${h ? `<a class="btn sm ghost" href="${h}">Leçon</a>` : ''}<button class="btn sm" data-sub="${esc(o.cat + '|' + o.sub)}">Réviser</button></span></div>`; }).join('')}</div></div>
  <div>
    <div class="row" style="justify-content:space-between;align-items:center;margin-top:6px"><h2 class="sec" style="margin:0">Toutes mes erreurs</h2>
      <div class="seg" id="er-s"><button class="on" data-v="recent">Récentes</button><button data-v="tough">Les plus ratées</button></div></div>
    <div class="chips scrollx" id="er-c" style="margin-top:10px"><button class="chip on" data-v="0">Tous (${all.length})</button>${CATS.filter(c => all.some(q => q.cat === c.id)).map(c => `<button class="chip" data-v="${c.id}">${esc(c.name)} (${all.filter(q => q.cat === c.id).length})</button>`).join('')}</div>
    <div class="errlist" id="er-l"></div>
  </div>
  </div>`;
  const cur = () => all.filter(q => !st.cat || q.cat === st.cat).sort((a, b) => st.sort === 'tough' ? (S.att[b.id].ko - S.att[a.id].ko) || (S.att[b.id].last - S.att[a.id].last) : S.att[b.id].last - S.att[a.id].last);
  const ago = t => { const d = Math.round((new Date(today()) - new Date(today(new Date(t)))) / DAY); return d <= 0 ? 'aujourd’hui' : d === 1 ? 'hier' : `il y a ${d} jours`; };
  const item = q => {
    const a = S.att[q.id], sel = a.lastSel || [], t = thumb(q);
    const wrongPicked = sel.filter(i => !q.c.includes(i)), missed = q.c.filter(i => !sel.includes(i));
    const why = !sel.length ? ['Tu n’as pas répondu à cette question.']
      : [...wrongPicked.map(i => `Tu as coché « ${esc(q.a[i])} » : cette réponse est fausse.`),
         ...(!missed.length ? [] : sel.some(i => q.c.includes(i)) ? [`Il fallait aussi cocher ${missed.map(i => `« ${esc(q.a[i])} »`).join(' et ')}.`]
           : q.c.length > 1 ? [`Les bonnes réponses étaient ${q.c.map(i => `« ${esc(q.a[i])} »`).join(' et ')}.`] : [`La bonne réponse était « ${esc(q.a[q.c[0]])} ».`])];
    const whyAll = !sel.length ? why : [...why, ...(q.c.length > 1 ? ['Rappel : il faut cocher toutes les bonnes réponses, et elles seules.'] : [])];
    const li = (txt, i) => {
      const good = q.c.includes(i), mine = sel.includes(i);
      const cls = good && mine ? 'gm' : good ? 'gx' : mine ? 'wm' : '';
      const lab = good && mine ? 'Ta réponse · juste' : good ? 'Bonne réponse' + (sel.length ? ' que tu n’as pas cochée' : '') : mine ? 'Ta réponse · fausse' : '';
      return `<li class="${cls}"><span class="ri">${good ? ico('check') : mine ? ico('close') : ''}</span><span class="rt">${esc(txt)}${lab ? `<em>${lab}</em>` : ''}</span></li>`;
    };
    return `<div class="revi erritem2" style="--c:${cc(q.cat)}">
      <div class="eitop"><span class="eitag">${esc(q.sub)}</span>${a.ko >= 2 ? `<span class="eitough">Ratée ${a.ko} fois</span>` : ''}<span class="eiago">${ago(a.last)}</span></div>
      ${t ? `<div class="im">${t}</div>` : ''}<div class="q">${esc(q.q)}</div>
      <div class="rty2">${q.c.length > 1 ? 'Plusieurs réponses possibles' : 'Une seule bonne réponse'}</div>
      <ul>${q.a.map(li).join('')}</ul>
      <div class="ewhy"><b>${ico('close')}Pourquoi c’est faux</b>${whyAll.map(w => `<p>${w}</p>`).join('')}</div>
      <div class="rexp"><b>Explication</b><p>${esc(q.e)}</p>${q.tip ? `<div class="tip">${esc(q.tip)}</div>` : ''}${lessonLink(q)}</div>
      <div class="eiact"><button class="btn sm pri" data-one="${q.id}">Retenter cette question</button><button class="replink" data-report="${q.id}">${ico('flag')}Signaler</button></div>
    </div>`;
  };
  const draw = () => { const l = cur(); $('#er-l').innerHTML = l.map(item).join('') || '<div class="empty">Aucune erreur dans ce thème.</div>'; animate($('#er-l').parentNode); };
  chipGroup($('#er-c')); $('#er-c').addEventListener('change', () => { st.cat = +$('#er-c .on').dataset.v; draw(); });
  $('#er-s').querySelectorAll('button').forEach(b => b.onclick = () => { $('#er-s .on').classList.remove('on'); b.classList.add('on'); st.sort = b.dataset.v; draw(); });
  V().querySelector('.stagger').addEventListener('click', e => {
    const one = e.target.closest('[data-one]'); if (one) return newSession({ kind: 'train', title: 'Retenter une erreur', qs: [byId[one.dataset.one]], immediate: true });
    const sb = e.target.closest('[data-sub]'); if (sb) { const o = bySub[sb.dataset.sub]; return newSession({ kind: 'train', title: `Erreurs · ${o.sub}`, qs: shuffle(o.qs), immediate: true }); }
  });
  $('#er-go').onclick = () => newSession({ kind: 'train', title: 'Mes erreurs', qs: shuffle(cur()).slice(0, 20), immediate: true });
  if (tough.length) $('#er-tough').onclick = () => newSession({ kind: 'train', title: 'Erreurs tenaces', qs: shuffle(tough).slice(0, 20), immediate: true });
  draw();
}
function favoris() {
  const fav = S.fav.map(id => byId[id]).filter(Boolean);
  V().innerHTML = `${back('entrainement-revisions', 'Révisions')}${header('Mes favoris', 'Ajoute une question avec l’étoile pendant un entraînement.', fav.length ? `<button class="btn pri" id="fv-go">S’entraîner sur mes favoris</button>` : '')}
  ${fav.length ? `<div class="rev stagger">${fav.map(q => `<div>${reviewItem(q, null, true)}<button class="btn ghost" data-rm="${q.id}" style="margin-top:4px;min-height:36px;font-size:13px">Retirer des favoris</button></div>`).join('')}</div>` : `<div class="card empty">${ico('star')}<div>Aucun favori pour l’instant.</div></div>`}`;
  if (!fav.length) return;
  $('#fv-go').onclick = () => newSession({ kind: 'train', title: 'Mes favoris', qs: shuffle(fav), immediate: true });
  V().querySelectorAll('[data-rm]').forEach(b => b.onclick = () => { S.fav = S.fav.filter(x => x !== b.dataset.rm); save(); route(); });
}

/* ===== Cours et fiches ===== */
const lessonsOf = cat => LESSONS.lessons.filter(l => l.cat === cat);
const lkey = l => l.cat + '|' + l.sub;
/* Image d'une leçon : images/lessons/c05-priorite-a-droite.webp (même nom que dans images-lecons-a-generer.csv) */
const lessonImgFile = l => `c${String(l.cat).padStart(2, '0')}-${l.sub.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}.webp`;
const isRead = l => !!(S.lessons || {})[lkey(l)];
const quizDone = l => (S.lquiz || {})[lkey(l)] != null || !Q.some(q => q.cat === l.cat && q.sub === l.sub);
function lessonLink(q) {
  const list = lessonsOf(q.cat), i = list.findIndex(l => l.sub === q.sub);
  return i < 0 ? '' : `<a class="lessonlink" href="#lecon-${q.cat}-${i}">${ico('cap')}Revoir le cours « ${esc(q.sub)} »</a>`;
}
function nextLesson() {
  for (const c of CATS) { const list = lessonsOf(c.id), i = list.findIndex(l => !isRead(l)); if (i >= 0) return { c, i, l: list[i] }; }
  return null;
}
/* ===== Parcours guidé : leçons → mini-quiz → série de 10 réussie → thème validé → examen ===== */
const SERIES_OK = 8; // une série de thème est validée à 8/10
function themePath(id) {
  const list = lessonsOf(id), read = list.filter(isRead).length, quiz = list.filter(quizDone).length;
  const best = Math.max(0, ...Object.entries(S.sres || {}).filter(([k]) => k.startsWith('theme-' + id + '-')).map(([, r]) => r.best));
  const steps = [read === list.length, quiz === list.length, best >= SERIES_OK];
  return { id, list, read, quiz, best, steps, done: steps.every(Boolean), started: read || quiz || best };
}
function pathNext(p) {
  const i = p.list.findIndex(l => !isRead(l) || !quizDone(l));
  if (i >= 0) return { href: `#lecon-${p.id}-${i}`, label: isRead(p.list[i]) ? 'Faire le mini-quiz' : 'Lire la leçon', sub: p.list[i].sub };
  return { href: '#theme-' + p.id, label: 'Réussir une série de 10', sub: `Au moins ${SERIES_OK}/10 sur une série du thème` };
}
function parcoursHTML() {
  const P = CATS.map(c => themePath(c.id)), nDone = P.filter(p => p.done).length, cur = P.find(p => !p.done);
  const allDone = !cur, nx = cur && pathNext(cur);
  const node = (p, k) => {
    const c = CATS.find(x => x.id === p.id), state = p.done ? 'done' : p === cur ? 'cur' : p.started ? 'wip' : '';
    return `<div class="pnode ${state}" style="--c:${cc(p.id)};--i:${k}">
      <a class="pbadge" href="#cours-${p.id}" aria-label="${p.done ? 'Validé : ' : 'Thème ' + p.id + ' : '}${esc(c.name)}">${p.done ? ico('check') : p.id}</a>
      <div class="pbody">
        <a href="#cours-${p.id}" class="ptitle"><b>${esc(c.name)}</b>${p.done ? '<span class="pchip ok">Validé</span>' : p === cur ? '<span class="pchip cur">En cours</span>' : ''}</a>
        <div class="psteps">
          <span class="${p.steps[0] ? 'on' : ''}">${ico(p.steps[0] ? 'check' : 'cap')}Leçons ${p.read}/${p.list.length}</span>
          <span class="${p.steps[1] ? 'on' : ''}">${ico(p.steps[1] ? 'check' : 'note')}Quiz ${p.quiz}/${p.list.length}</span>
          <span class="${p.steps[2] ? 'on' : ''}">${ico(p.steps[2] ? 'check' : 'book')}Série ${p.best ? p.best + '/10' : '—'}</span>
        </div>
        ${p === cur ? `<a class="btn pri sm" href="${nx.href}">${nx.label}${ico('arrow', 'arr')}</a>` : ''}
      </div>
    </div>`;
  };
  return `<section class="hero aurora" style="--g1:#4f7cff;--g2:#8b5cf6;margin-bottom:14px">
      <span class="eyebrow"><span class="dot"></span>Mon parcours · ${nDone}/${CATS.length} thèmes validés</span>
      <h2>${allDone ? 'Parcours terminé : place aux examens blancs' : nDone ? 'Continue sur ta lancée' : 'Commence ton parcours'}</h2>
      <p>${allDone ? 'Tu as validé les 10 thèmes. Enchaîne les examens blancs jusqu’à réussir régulièrement 35/40.' : `Pour valider un thème : lis ses leçons, fais leurs mini-quiz, puis réussis une série de 10 avec au moins ${SERIES_OK}/10.`}</p>
      ${bar(pct(nDone, CATS.length), 'style="--c:#fff"')}
      <div class="row" style="margin-top:14px"><a class="btn pri" href="${allDone ? '#examen' : nx.href}">${allDone ? 'Passer un examen blanc' : `${esc(CATS.find(c => c.id === cur.id).name)} · ${nx.label}`}${ico('arrow', 'arr')}</a></div>
    </section>
    <div class="path">${P.map(node).join('')}
      <div class="pnode final ${allDone ? 'cur' : 'locked'}" style="--c:#8b5cf6;--i:10">
        <span class="pbadge">${ico(allDone ? 'timer' : 'lock')}</span>
        <div class="pbody"><span class="ptitle"><b>Examen blanc final</b>${allDone ? '<span class="pchip cur">Débloqué</span>' : ''}</span>
        <p class="muted small" style="margin:4px 0 0">${allDone ? 'Objectif : 35/40 ou plus, plusieurs fois de suite.' : `Se débloque quand les 10 thèmes sont validés. Tu peux déjà t’entraîner avec les examens blancs.`}</p>
        ${allDone ? '<a class="btn pri sm" href="#examen">C’est parti' + ico('arrow', 'arr') + '</a>' : ''}</div>
      </div>
    </div>`;
}
function bindParcours() {}
function checkBadges() {
  S.badges = S.badges || {};
  const fresh = CATS.filter(c => !S.badges[c.id] && themePath(c.id).done);
  fresh.forEach(c => S.badges[c.id] = Date.now());
  if (!fresh.length) return;
  save();
  setTimeout(() => { confetti(true); toast(`Thème validé : ${fresh.map(c => c.name).join(', ')}`); }, 700);
}
function coursPage(arg = '') {
  if (/^\d+$/.test(arg)) return coursTheme(+arg);
  const tab = ['fiches', 'lecons', 'outils'].includes(arg) ? arg : '';
  const total = LESSONS.lessons.length, read = LESSONS.lessons.filter(isRead).length, nx = nextLesson();
  let body;
  if (!tab) body = parcoursHTML();
  else if (tab === 'outils') body = `<div class="tiles stagger">
      ${tile({ href: '#glossaire', i: 'book', g: 'violet', t: 'Glossaire', s: 'Les mots du code expliqués' })}
      ${tile({ href: '#arret', i: 'timer', g: 'rose', t: 'Distance d’arrêt', s: 'Calcule selon ta vitesse' })}
      ${tile({ href: '#cartes', i: 'layers', g: 'teal', t: 'Cartes panneaux', s: 'Retourne, retiens' })}
      ${tile({ href: '#jeu', i: 'zap', g: 'gold', t: 'Panneaux en 60 s', s: S.signRecord ? 'Ton record : ' + S.signRecord : 'Bats ton record' })}
      ${tile({ href: '#jour-j', i: 'check', g: 'sky', t: 'Le jour de l’examen', s: 'Quoi apporter, comment ça se passe' })}
      ${tile({ href: '#resultat', i: 'star', g: 'pink', t: 'Mon résultat', s: S.examResult && S.examResult.ok ? 'Code obtenu' : 'Noter le résultat de ton code' })}
    </div>`;
  else if (tab === 'fiches') body = `<div class="tiles stagger">${LESSONS.fiches.map((f, i) => tile({ href: '#fiche-' + f.slug, i: 'note', g: ['violet', 'teal', 'rose', 'amber', 'sky', 'pink', 'orange', 'gold'][i % 8], t: esc(f.title), s: esc(f.sub) })).join('')}</div>`;
  else body = `${nx ? `<section class="hero aurora" style="--g1:${cc(nx.c.id)};--g2:#8b5cf6;margin-bottom:12px"><span class="eyebrow"><span class="dot" style="background:${cc(nx.c.id)}"></span>${read ? 'Continuer' : 'Commencer'} · ${esc(nx.c.name)}</span><h2>${esc(nx.l.sub)}</h2><p>${esc(nx.l.intro)}</p><a class="btn pri" href="#lecon-${nx.c.id}-${nx.i}">Lire la leçon${ico('arrow', 'arr')}</a></section>` : `<div class="card" style="margin-bottom:12px"><h2>Toutes les leçons sont lues</h2><p class="muted small" style="margin:6px 0 0">Révise avec les fiches ou passe un examen blanc.</p></div>`}
    <div class="list stagger">${CATS.map(c => { const list = lessonsOf(c.id), r = list.filter(isRead).length; return row({ href: '#cours-' + c.id, n: c.id, c: cc(c.id), t: esc(c.name), s: `${r}/${list.length} leçons lues`, p: pct(r, list.length), r: pct(r, list.length) + ' %' }); }).join('')}</div>`;
  V().innerHTML = `${header('Cours', tab === 'fiches' ? 'Les fiches pour réviser en quelques minutes.' : tab === 'outils' ? 'Glossaire, calculs, jeux et préparation du jour J.' : !tab ? 'Ton chemin vers l’examen, thème par thème.' : `${read}/${total} leçons lues · un cours par sous-thème, avec un mini-quiz.`, `<a class="btn" href="#panneaux">${ico('sign')}Panneaux</a>`)}
  ${tabs('cours', tab, [['', 'Parcours'], ['lecons', 'Leçons'], ['fiches', 'Fiches'], ['outils', 'Outils']])}${body}`;
  if (!tab) bindParcours();
}
function coursTheme(id) {
  const c = CATS.find(x => x.id === id); if (!c) return coursPage();
  const list = lessonsOf(id), r = list.filter(isRead).length, q = list.filter(l => S.lquiz && S.lquiz[lkey(l)] != null).length;
  V().style.setProperty('--c', cc(id));
  V().innerHTML = `${back('cours', 'Cours')}
  <div class="card themehead aurora" style="--g1:${cc(id)};--g2:#8b5cf6"><div style="flex:1"><span class="tag">Thème ${id}</span><h1 style="font-size:clamp(22px,3vw,30px);margin-top:6px">${esc(c.name)}</h1><p class="muted small" style="margin:6px 0 10px">${r}/${list.length} leçons lues</p>${bar(pct(r, list.length), `style="--c:${cc(id)}"`)}</div></div>
  <button class="card aurora traincta" id="ct-train" style="--g1:${cc(id)};--g2:#8b5cf6">
    <span class="tci">${ico('book')}</span>
    <span class="tct"><b>S’entraîner sur ce thème</b><span>Séries de 10 questions sur « ${esc(c.name)} »</span></span>
    ${ico('arrow', 'arr')}
  </button>
  <h2 class="sec">Leçons</h2>
  <div class="list stagger">${list.map((l, i) => row({ href: `#lecon-${id}-${i}`, n: isRead(l) ? ico('check') : String(i + 1).padStart(2, '0'), c: isRead(l) ? 'var(--ok)' : cc(id), t: esc(l.sub), s: esc(l.sum), r: S.lquiz && S.lquiz[lkey(l)] != null ? `Quiz ${S.lquiz[lkey(l)]}/3` : null })).join('')}</div>`;
  $('#ct-train').onclick = () => {
    const todo = list.findIndex(l => !isRead(l) || !quizDone(l));
    if (todo < 0) return go('theme-' + id);
    const left = list.filter(l => !isRead(l)).length, leftQ = list.filter(l => !quizDone(l)).length;
    dialog(`<h2>Avant de t’entraîner</h2>
      <p class="muted" style="margin:8px 0 14px"><b>Conseil :</b> pour bien réussir les questions de ce thème, commence par les cours. Lis chaque leçon puis fais son mini-quiz de 3 questions : tu retiens mieux une règle que tu viens de comprendre.</p>
      <div class="advlist">
        <div class="${left ? '' : 'ok'}">${ico(left ? 'cap' : 'check')}<span>${left ? `${plural(left, 'leçon')} à lire` : 'Toutes les leçons sont lues'}</span></div>
        <div class="${leftQ ? '' : 'ok'}">${ico(leftQ ? 'note' : 'check')}<span>${leftQ ? `${leftQ} mini-quiz à faire` : 'Tous les mini-quiz sont faits'}</span></div>
      </div>
      <div class="row" style="margin-top:18px"><a class="btn pri" href="#lecon-${id}-${todo}" style="flex:1" data-close>Reprendre les cours${ico('arrow', 'arr')}</a></div>
      <button class="btn ghost full" id="ct-anyway" style="margin-top:8px">M’entraîner quand même</button>`, d => {
      d.querySelector('#ct-anyway').onclick = () => { closeDialog(); go('theme-' + id); };
    });
  };
}
function lessonPage(arg) {
  const [cs, is] = String(arg).split('-'), cat = +cs, i = +is, list = lessonsOf(cat), l = list[i], c = CATS.find(x => x.id === cat);
  if (!l || !c) return coursPage();
  V().style.setProperty('--c', cc(cat));
  const pool = Q.filter(q => q.cat === cat && q.sub === l.sub);
  const quiz = seeded(pool, hash('lesson' + lkey(l))).slice(0, 3);
  const next = list[i + 1] ? `#lecon-${cat}-${i + 1}` : null;
  V().innerHTML = `${back('cours-' + cat, c.name)}
  <article class="lesson">
    <span class="tag">Thème ${cat} · Leçon ${i + 1} sur ${list.length}</span>
    <h1 class="words" style="font-size:clamp(26px,3.6vw,38px);margin:8px 0 12px">${words(esc(l.sub))}</h1>
    <p class="lead">${esc(l.intro)}</p>
    ${l.photo ? `<figure class="lessonphoto"><img src="${esc(l.photo.src)}" alt="${esc(l.photo.alt)}" width="1280" height="720" decoding="async"></figure>` : l.img && window.SIGNS[l.img] ? `<div class="qimg ${isWide(l.img) ? '' : 'sq'} lessonimg">${sg(l.img)}</div>` : ''}
    <div class="stagger">
      <section class="card"><h2>L’essentiel</h2><ol class="rules">${l.rules.map(r => `<li>${esc(r)}</li>`).join('')}</ol></section>
      ${l.ex.length ? `<section class="card exc"><h2>Exemple</h2>${l.ex.map(x => `<p>${esc(x)}</p>`).join('')}</section>` : ''}
      ${l.trap.length ? `<section class="card trapc"><h2>Piège à éviter</h2>${l.trap.map(x => `<p>${esc(x)}</p>`).join('')}</section>` : ''}
      ${l.tip ? `<div class="tip">${esc(l.tip)}</div>` : ''}
      <section class="card aurora sumc" style="--g1:${cc(cat)};--g2:#8b5cf6"><h2>À retenir</h2><p>${esc(l.sum)}</p></section>
      ${quiz.length ? `<section><h2 class="sec">Mini-quiz · ${quiz.length} question${quiz.length > 1 ? 's' : ''}</h2><div id="lq"></div></section>` : ''}
      <div class="row" style="margin-top:6px">
        <button class="btn ${isRead(l) ? '' : 'pri'}" id="l-read">${isRead(l) ? ico('check') + 'Leçon lue' : 'J’ai compris'}</button>
        ${pool.length ? `<button class="btn" id="l-train">S’entraîner (${Math.min(10, pool.length)} questions)</button>` : ''}
        ${next ? `<a class="btn ghost" href="${next}">Leçon suivante${ico('arrow', 'arr')}</a>` : `<a class="btn ghost" href="#cours-${cat}">Fin du thème</a>`}
      </div>
    </div>
  </article>`;
  const markRead = () => { if (!isRead(l)) { S.lessons = S.lessons || {}; S.lessons[lkey(l)] = Date.now(); save(); } const b = $('#l-read'); if (b) { b.classList.remove('pri'); b.innerHTML = ico('check') + 'Leçon lue'; } };
  $('#l-read').onclick = () => { markRead(); toast('Leçon marquée comme lue'); };
  const tr = $('#l-train'); if (tr) tr.onclick = () => { markRead(); newSession({ kind: 'train', title: l.sub, qs: randPick(pool, 10), immediate: true, cat }); };
  // mini-quiz en ligne
  let k = 0, score = 0;
  const drawQ = () => {
    const box = $('#lq'); if (!box) return;
    if (k >= quiz.length) { S.lquiz = S.lquiz || {}; S.lquiz[lkey(l)] = Math.max(score, S.lquiz[lkey(l)] || 0); save(); checkBadges(); box.innerHTML = `<div class="card" style="text-align:center"><div class="big2">${score}/${quiz.length}</div><p class="muted small" style="margin:6px 0 0">${score === quiz.length ? 'Parfait, tu as compris l’essentiel.' : 'Relis les points qui coincent, puis entraîne-toi.'}</p></div>`; markRead(); if (score === quiz.length) confetti(false); return; }
    const q = quiz[k], ord = seeded(q.a.map((a, j) => ({ id: String(j), j })), hash(q.id)).map(o => o.j); let sel = [];
    box.innerHTML = `<div class="qcard anim" id="lqc">${imgHTML(q)}<div class="qbody"><div class="hint">Question ${k + 1} sur ${quiz.length} · une ou plusieurs réponses</div><p class="qtext">${esc(q.q)}</p><div class="ans">${ord.map((j, n) => `<button class="a" data-j="${j}" style="--i:${n}"><span class="k">${'ABCDEF'[n]}</span><span>${esc(q.a[j])}</span></button>`).join('')}</div><div class="qfoot"><button class="btn pri" id="lq-v" disabled>Valider</button></div></div></div>`;
    box.querySelectorAll('.a').forEach(b => b.onclick = () => { const j = +b.dataset.j; sel = sel.includes(j) ? sel.filter(x => x !== j) : [...sel, j]; b.classList.toggle('sel'); $('#lq-v').disabled = !sel.length; });
    $('#lq-v').onclick = () => {
      const ok = isRight(q, sel); if (ok) score++;
      box.querySelectorAll('.a').forEach(b => { const j = +b.dataset.j; b.disabled = true; b.classList.remove('sel'); if (q.c.includes(j)) b.classList.add(sel.includes(j) ? 'good' : 'miss'); else if (sel.includes(j)) b.classList.add('bad'); });
      $('#lqc .qfoot').insertAdjacentHTML('beforebegin', `<div class="verdict ${ok ? 'ok' : 'ko'}"><h4>${ico(ok ? 'check' : 'close')}${ok ? 'Bonne réponse' : 'Mauvaise réponse'}</h4><p>${esc(q.e)}</p></div>`);
      $('#lqc .qfoot').innerHTML = `<button class="btn pri" id="lq-n">${k === quiz.length - 1 ? 'Voir mon score' : 'Question suivante'}${ico('arrow', 'arr')}</button>`;
      $('#lq-n').onclick = () => { k++; drawQ(); };
      if (ok) confetti(false); else fail($('#lqc'));
    };
  };
  drawQ();
}
function fichePage(slug) {
  const f = LESSONS.fiches.find(x => x.slug === slug); if (!f) return coursPage('fiches');
  V().innerHTML = `${back('cours-fiches', 'Fiches de révision')}${header(esc(f.title), esc(f.sub))}
  <div class="stagger fiche">${f.blocks.map(b => b.t === 'table' ? `<div class="card ftable-wrap"><table class="ftable stack"><thead><tr>${b.head.map(h => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${b.rows.map(r => `<tr>${r.map((c, i) => `<td data-l="${esc(b.head[i] || '')}">${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`
    : b.t === 'list' ? `<div class="card"><ul class="flist">${b.items.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>` : `<p class="notice" style="margin-top:4px">${esc(b.text)}</p>`).join('')}</div>`;
}

/* ===== Courbe des scores ===== */
function chartData(kind) {
  if (kind === 'exam') return S.exams.slice(-30).map(e => ({ y: e.score, max: e.total, c: e.passed ? 'var(--ok)' : 'var(--ko)', label: new Date(e.d).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' }) + ' · ' + (e.title || 'Examen') + ' · ' + e.score + '/' + e.total }));
  if (kind === 'series') return Object.entries(S.sres || {}).filter(([k]) => !k.startsWith('exam-')).map(([k, r]) => r).filter(r => r.d).sort((a, b) => a.d - b.d).slice(-30).map(r => { const p = pct(r.last ?? r.best, r.total); return { y: p, max: 100, c: p >= 80 ? 'var(--ok)' : p >= 60 ? 'var(--warn)' : 'var(--ko)', label: new Date(r.d).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' }) + ' · ' + p + ' %' }; });
  const out = [];
  for (let i = 29; i >= 0; i--) { const k = today(new Date(Date.now() - i * DAY)), v = (S.dayok || {})[k]; if (v && v[1]) out.push({ y: pct(v[0], v[1]), max: 100, c: pct(v[0], v[1]) >= 80 ? 'var(--ok)' : pct(v[0], v[1]) >= 60 ? 'var(--warn)' : 'var(--ko)', label: new Date(Date.now() - i * DAY).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' }) + ' · ' + pct(v[0], v[1]) + ' % sur ' + v[1] + ' questions' }); }
  return out;
}
function chartCard(id, kinds) {
  return `<div class="card chartcard"><div class="row" style="justify-content:space-between"><h2>Évolution de mes résultats</h2>${kinds.length < 2 ? '' : `<div class="seg sm" id="${id}-seg">${kinds.map(([k, t], i) => `<button data-k="${k}" class="${i ? '' : 'on'}">${t}</button>`).join('')}</div>`}</div><p class="muted small" id="${id}-sub" style="margin:4px 0 0"></p><div class="chart" id="${id}"><svg></svg><div class="tip2" hidden></div></div></div>`;
}
function mountChart(id, kinds) {
  const box = document.getElementById(id); if (!box) return;
  let kind = kinds[0][0];
  const ro = new ResizeObserver(() => draw());
  const subs = { exam: 'Score sur 40 de tes derniers examens blancs · ligne pointillée = seuil de réussite (35)', series: 'Score en % de tes dernières séries d’entraînement', day: 'Taux de bonnes réponses par jour sur 30 jours' };
  const draw = () => {
    if (!box.isConnected) { ro.disconnect(); return; }
    const pts = chartData(kind), svg = box.querySelector('svg'), tip = box.querySelector('.tip2');
    const sub = document.getElementById(id + '-sub'); if (sub) sub.textContent = subs[kind];
    const W = box.clientWidth, H = box.clientHeight;
    if (pts.length < 2) { svg.innerHTML = `<text x="${W / 2}" y="${H / 2}" text-anchor="middle" fill="var(--ink3)" font-size="14">${pts.length ? 'Encore un résultat et ta courbe apparaît' : 'Ta courbe apparaîtra après tes premiers résultats'}</text>`; return; }
    const max = pts[0].max, pl = 34, pr = 14, pt = 16, pb = 22, iw = W - pl - pr, ih = H - pt - pb;
    const X = i => pl + (pts.length === 1 ? iw / 2 : i * iw / (pts.length - 1)), Y = v => pt + ih - v / max * ih;
    const ticks = max === 40 ? [0, 10, 20, 30, 40] : [0, 25, 50, 75, 100];
    const d = pts.map((p, i) => (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(p.y).toFixed(1)).join(' ');
    const thr = kind === 'exam' ? EXAM.pass : 80;
    svg.innerHTML = `<defs><linearGradient id="${id}-l" x1="0" x2="1"><stop offset="0" stop-color="#4f7cff"/><stop offset="1" stop-color="#8b5cf6"/></linearGradient><linearGradient id="${id}-a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8b5cf6" stop-opacity=".35"/><stop offset="1" stop-color="#4f7cff" stop-opacity="0"/></linearGradient></defs>
      ${ticks.map(t => `<line x1="${pl}" x2="${W - pr}" y1="${Y(t)}" y2="${Y(t)}" stroke="var(--line)" stroke-width="1"/><text x="${pl - 8}" y="${Y(t) + 4}" text-anchor="end" font-size="11" fill="var(--ink3)">${t}</text>`).join('')}
      <line x1="${pl}" x2="${W - pr}" y1="${Y(thr)}" y2="${Y(thr)}" stroke="var(--ok)" stroke-width="1.5" stroke-dasharray="5 5" opacity=".8"/>
      <path d="${d} L${X(pts.length - 1)} ${pt + ih} L${X(0)} ${pt + ih} Z" fill="url(#${id}-a)" class="area"/>
      <path d="${d}" fill="none" stroke="url(#${id}-l)" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" pathLength="1" class="line"/>
      ${pts.map((p, i) => `<circle cx="${X(i)}" cy="${Y(p.y)}" r="${W < 420 ? 4 : 5}" fill="${p.c}" stroke="var(--card)" stroke-width="2" class="dot" style="--i:${i}"/>`).join('')}`;
    box.onpointermove = e => {
      const r = box.getBoundingClientRect(), x = e.clientX - r.left;
      let k = 0, best = 1e9; pts.forEach((p, i) => { const dd = Math.abs(X(i) - x); if (dd < best) { best = dd; k = i; } });
      tip.hidden = false; tip.textContent = pts[k].label;
      tip.style.left = Math.min(Math.max(X(k), 70), W - 70) + 'px'; tip.style.top = (Y(pts[k].y) - 12) + 'px';
    };
    box.onpointerleave = () => tip.hidden = true;
  };
  ro.observe(box);
  document.querySelectorAll(`#${id}-seg button`).forEach(b => b.onclick = () => { document.querySelectorAll(`#${id}-seg button`).forEach(x => x.classList.remove('on')); b.classList.add('on'); kind = b.dataset.k; draw(); });
}

/* ===== Ce que je dois revoir ===== */
function toReview() {
  const subs = {};
  Q.forEach(q => { const a = S.att[q.id], k = q.cat + '|' + q.sub; const o = subs[k] || (subs[k] = { cat: q.cat, sub: q.sub, n: 0, ok: 0, qs: [], seen: 0 }); o.qs.push(q); if (a) { o.n += a.n; o.ok += a.ok; o.seen++; } });
  const all = Object.values(subs);
  const weak = all.filter(o => o.n >= 3).map(o => Object.assign(o, { rate: pct(o.ok, o.n) })).filter(o => o.rate < 75).sort((a, b) => a.rate - b.rate);
  const never = all.filter(o => !o.seen);
  const stubborn = Q.filter(q => { const a = S.att[q.id]; return a && a.lastOk === false && a.ko >= 2; });
  return { weak, never, stubborn };
}

/* ===== Progrès ===== */
function progress(tab = '') {
  if (!['', 'revoir', 'themes', 'pret', 'badges', 'reglages'].includes(tab)) tab = '';
  const g = globalStats(), rd = readiness();
  let body = '';
  if (!tab) {
    const days = Array.from({ length: 14 }, (_, i) => { const d = new Date(Date.now() - (13 - i) * DAY); return { k: today(d), v: S.days[today(d)] || 0 }; });
    const maxD = Math.max(1, ...days.map(d => d.v));
    body = `<div class="stagger"><div class="grid g4">
      <div class="card stat"><b>${num(g.seen)}</b><span>questions réalisées</span></div>
      <div class="card stat"><b>${g.ok + g.ko ? num(g.rate, '%') : '—'}</b><span>taux de réussite</span></div>
      <div class="card stat"><b>${num(g.mastered)}</b><span>maîtrisées</span></div>
      <div class="card stat"><b>${fmtDur(S.time)}</b><span>d’apprentissage</span></div>
    </div>
    <div style="margin-top:12px">${chartCard('ch1', [['exam', 'Examens'], ['series', 'Séries'], ['day', 'Par jour']])}</div>
    <div class="grid g2" style="margin-top:12px">
      <div class="card"><h2>Activité sur 14 jours</h2><div class="hist">${days.map((d, i) => `<div class="${d.v ? 'v' : ''}" style="height:${d.v / maxD * 100}%;--i:${i}" title="${d.k}"><span>${d.v || ''}</span></div>`).join('')}</div></div>
      <div class="card aurora" style="--g1:#f59e0b;--g2:#f97316"><h2>Régularité</h2><div class="stat" style="margin-top:10px"><b>${num(streak())}</b><span>jour${streak() > 1 ? 's' : ''} de suite · ${plural(S.series, 'série')} terminée${S.series > 1 ? 's' : ''}</span></div><a class="btn" href="#progres-reglages" style="margin-top:14px">Modifier mon objectif</a></div>
    </div></div>`;
  }
  if (tab === 'revoir') {
    const r = toReview(), due = dueList().length, cname = id => CATS.find(c => c.id === id).name;
    const plan = [];
    if (due) plan.push(['repeat', 'teal', `Fais ta révision du jour (${due} question${due > 1 ? 's' : ''})`, '#revision']);
    if (weakSubs(1).length) plan.push(['note', 'violet', 'Relis ta fiche « Mes points faibles »', '#faibles']);
    if (r.weak[0]) plan.push(['flag', 'rose', `Retravaille « ${esc(r.weak[0].sub)} » (${r.weak[0].rate} %)`, null, 'w0']);
    if (r.never[0]) plan.push(['book', 'sky', `Découvre « ${esc(r.never[0].sub)} », jamais travaillé`, null, 'n0']);
    plan.push(['timer', 'violet', 'Passe un examen blanc pour faire le point', '#examen']);
    body = `<div class="stagger">
      <div class="card aurora" style="--g1:#4f7cff;--g2:#8b5cf6"><h2>Ton plan pour aujourd’hui</h2><div class="plan">${plan.slice(0, 4).map((p, i) => `<${p[3] ? `a href="${p[3]}"` : `button data-plan="${p[4]}"`} class="planrow" style="--g1:${GR[p[1]][0]};--g2:${GR[p[1]][1]}"><span class="pn">${i + 1}</span><span>${p[2]}</span>${ico('chev', 'chev')}</${p[3] ? 'a' : 'button'}>`).join('')}</div></div>
      <div><h2 class="sec">Sous-thèmes à retravailler</h2>${r.weak.length ? `<div class="list">${r.weak.slice(0, 12).map((o, i) => row({ data: `data-w="${i}"`, n: o.rate + '%', c: o.rate < 50 ? '#f43f5e' : '#f59e0b', t: esc(o.sub), s: `${esc(cname(o.cat))} · ${o.ok}/${o.n} bonnes réponses`, p: o.rate })).join('')}</div>` : `<div class="card empty">${ico('check')}<div>${Object.keys(S.att).length ? 'Aucun sous-thème sous 75 % de réussite. Continue comme ça.' : 'Fais quelques séries : tes points faibles apparaîtront ici.'}</div></div>`}</div>
      ${r.stubborn.length ? `<div><h2 class="sec">Questions ratées plusieurs fois</h2><div class="card" style="display:flex;gap:14px;align-items:center;flex-wrap:wrap"><div class="stat" style="flex:1"><b>${num(r.stubborn.length)}</b><span>question${r.stubborn.length > 1 ? 's' : ''} qui te résistent</span></div><button class="btn pri" id="rv-stub">Les retravailler</button></div></div>` : ''}
      ${r.never.length ? `<div><h2 class="sec">Jamais travaillés · ${r.never.length} sous-thèmes</h2><div class="list">${r.never.slice(0, 8).map((o, i) => row({ data: `data-nv="${i}"`, n: o.qs.length, c: cc(o.cat), t: esc(o.sub), s: `${esc(cname(o.cat))} · ${o.qs.length} questions` })).join('')}</div></div>` : ''}
    </div>`;
    setTimeout(() => {
      const go10 = (o) => newSession({ kind: 'train', title: o.sub, qs: randPick(o.qs, 10), immediate: true, cat: o.cat });
      V().querySelectorAll('[data-w]').forEach(b => b.onclick = () => go10(r.weak[+b.dataset.w]));
      V().querySelectorAll('[data-nv]').forEach(b => b.onclick = () => go10(r.never[+b.dataset.nv]));
      V().querySelectorAll('[data-plan]').forEach(b => b.onclick = () => go10(b.dataset.plan === 'w0' ? r.weak[0] : r.never[0]));
      const st = $('#rv-stub'); if (st) st.onclick = () => newSession({ kind: 'train', title: 'Questions qui résistent', qs: shuffle(r.stubborn).slice(0, 20), immediate: true });
    });
  }
  if (tab === 'reglages') {
    const t = Theme.get();
    body = `<div class="stagger" style="display:grid;gap:12px">
      <div class="card"><h2>Apparence</h2><p class="muted small" style="margin:4px 0 12px">Choisis le thème de l’application.</p><div class="seg" id="thm">${[['auto', 'Automatique'], ['light', 'Clair'], ['dark', 'Sombre']].map(([k, l]) => `<button data-t="${k}" class="${t === k ? 'on' : ''}">${l}</button>`).join('')}</div></div>
      <div class="card"><h2>Objectif quotidien</h2><p class="muted small" style="margin:4px 0 12px">Nombre de questions à faire chaque jour.</p><div class="chips">${[10, 20, 30, 50].map(n => `<button class="chip ${S.goal === n ? 'on' : ''}" data-goal="${n}">${n} par jour</button>`).join('')}</div></div>
      <div class="card"><h2>Date de mon examen</h2><p class="muted small" style="margin:4px 0 12px">Affiche un compte à rebours sur l’accueil et adapte l’objectif du jour.</p><div class="row" style="flex-wrap:nowrap"><input class="inp" type="date" id="exd" value="${S.examDate || ''}" min="${today()}" aria-label="Date de l’examen">${S.examDate ? '<button class="btn ghost" id="exd-x">Effacer</button>' : ''}</div>${examInfo() ? `<p class="muted small" style="margin:10px 0 0">Objectif conseillé : ${examInfo().goal} questions par jour jusqu’à l’examen.</p>` : ''}</div>
      <div class="card"><h2>Changer d’appareil</h2><p class="muted small" style="margin:4px 0 12px">Passe ta progression sur un autre téléphone, un ordinateur ou l’appli installée, sans créer de compte.</p><div class="row"><button class="btn" id="tr-send">${ico('share')}Envoyer</button><button class="btn" id="tr-recv">${ico('arrow')}Recevoir</button></div></div>
      ${Cloud.admin ? `<a class="card li" href="#admin" style="text-decoration:none"><span class="lic" style="--c:#8b5cf6">${ico('shield')}</span><span class="lit"><b>Espace admin</b><span>Membres, scores, activité et signalements</span></span></a>` : ''}
      <a class="card li" href="#installer" style="text-decoration:none"><span class="lic" style="--c:#6d6cfb">${ico('phone')}</span><span class="lit"><b>Installer l’appli</b><span>${Install.standalone() ? 'Déjà installée sur cet appareil' : 'Sur ton téléphone, sans store · partager avec tes potes'}</span></span></a>
      <div class="card"><h2>Rappel quotidien</h2><p class="muted small" style="margin:4px 0 12px">Une notification sur ton téléphone si tu n’as pas encore révisé dans la journée.</p>
        <div class="toggle" style="margin:0"><span><b>Me rappeler de réviser</b><span class="muted small" id="rm-st">${!S.remind || !S.remind.on ? 'Désactivé' : Remind.perm() === 'granted' ? 'Activé' : Remind.perm() === 'denied' ? 'Notifications bloquées dans le navigateur' : 'Activé · autorisation à donner'}</span></span><button class="sw ${S.remind && S.remind.on ? 'on' : ''}" id="rm-sw" aria-label="Rappel quotidien"></button></div>
        <div class="lbl">Heure du rappel</div><div class="chips" id="rm-h">${[8, 12, 18, 20].map(h => `<button class="chip ${((S.remind || {}).hour ?? 18) === h ? 'on' : ''}" data-v="${h}">${h} h</button>`).join('')}</div>
        ${Remind.needsAsk() ? `<button class="btn pri" id="rm-ask" style="margin-top:12px">${ico('bell')}Autoriser les notifications</button>` : ''}
        <p class="muted small" style="margin:12px 0 0">${!Remind.push() ? (Remind.ios() ? 'Sur iPhone, les notifications marchent une fois l’appli installée sur l’écran d’accueil (iOS 16.4 ou plus récent).' : 'Ce navigateur ne gère pas les notifications. Essaie avec Chrome, ou installe l’appli.') : 'Le rappel arrive vers l’heure choisie (heure de Paris), un peu plus tard parfois. Rien n’est envoyé les jours où tu as déjà révisé.'}</p>
      </div>
      <div class="card"><h2>Compte</h2><p class="muted small" style="margin:4px 0 12px">${Cloud.user ? 'Connecté : ' + esc(Cloud.user.email) + `<br><span class="syncline ${Cloud.state}">${{ ok: Cloud.last ? 'Synchronisé à ' + new Date(Cloud.last).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }) : 'Synchronisé', wait: 'Synchronisation en cours…', offline: 'Hors connexion : tes réponses seront envoyées au retour du réseau', err: 'Erreur de synchronisation, nouvel essai automatique' }[Cloud.state] || ''}</span>` : Cloud.enabled() ? 'Crée un compte gratuit pour sauvegarder ta progression et la retrouver sur tous tes appareils.' : 'Mode invité : ta progression reste sur cet appareil.'}</p>${Cloud.enabled() ? `<div class="row"><button class="btn" id="mac2">${ico('user')}${Cloud.user ? 'Gérer mon compte' : 'Se connecter / créer un compte'}</button>${Cloud.user ? `<button class="btn ghost" id="sync-now">Synchroniser maintenant</button>` : ''}</div>` : ''}</div>
      <div class="card"><h2>Réviser sans réseau</h2><p class="muted small" style="margin:4px 0 12px">Les questions et les cours marchent déjà hors connexion. Télécharge aussi toutes les images (environ 15 Mo) pour les avoir dans le métro ou en avion.</p><button class="btn" id="dl-media">${S.mediaOk ? 'Mettre à jour les images téléchargées' : 'Télécharger les images'}</button><div class="bar" id="dl-bar" style="display:none;margin-top:10px"><i style="width:0%"></i></div></div>
      <div class="card"><h2>Données</h2><p class="muted small" style="margin:4px 0 12px">Efface toutes tes réponses, examens et favoris.</p><button class="btn danger" id="st-reset">Réinitialiser ma progression</button></div>
      <p class="small muted"><a href="#confidentialite" style="color:inherit">Confidentialité</a> · <a href="#mentions" style="color:inherit">Mentions légales</a> · Banque de questions version ${DB.version.split('-').reverse().join('/')}</p>
    </div>`;
  }
  if (tab === 'badges') body = badgesHTML();
  if (tab === 'themes') body = `<div class="list stagger">${CATS.map(c => { const s = catStats(c.id); return row({ href: '#theme-' + c.id, n: c.id, c: cc(c.id), t: esc(c.name), s: `${s.mastered} maîtrisées · ${s.seen}/${s.total} vues`, p: pct(s.mastered, s.total), r: s.attempts ? s.rate + ' %' : '—' }); }).join('')}</div><p class="muted small" style="margin-top:10px">Barre : questions maîtrisées · pourcentage : taux de réussite.</p>`;
  if (tab === 'pret') {
    const li = LEVELS.indexOf(rd.level);
    body = `<div class="stagger"><div class="card"><div class="muted small">Ton niveau actuel</div><h2 style="font-size:24px;margin:6px 0 16px">${rd.level}</h2>
      <div class="ladder">${LEVELS.map((l, i) => `<div class="${i <= li ? 'on' : ''}"><i></i><span>${l}</span></div>`).join('')}</div></div>
    <div><h2 class="sec">Critères pour « Prêt à envisager l’examen »</h2>
    <div class="list">${rd.crit.map(c => `<div class="li static" style="--c:${c.ok ? 'var(--ok)' : 'var(--ink3)'}"><span class="lic">${ico(c.ok ? 'check' : 'close')}</span><span class="lit"><b>${c.t}</b></span></div>`).join('')}</div></div>
    <p class="notice">Indicateur explicable, fondé uniquement sur tes résultats réels. Il ne garantit pas la réussite à l’examen.</p></div>`;
  }
  V().innerHTML = `${header('Mes progrès', Cloud.user ? 'Synchronisés avec ton compte.' : 'Enregistrés sur cet appareil. Crée un compte pour les retrouver partout.', Cloud.enabled() ? `<button class="btn" id="mac">${ico('user')}${Cloud.user ? 'Mon compte' : 'Se connecter'}</button>` : '')}
  ${tabs('progres', tab, [['', 'Résumé'], ['revoir', 'À revoir'], ['themes', 'Thèmes'], ['pret', 'Suis-je prêt ?'], ['badges', 'Badges'], ['reglages', 'Réglages']])}${body}`;
  if (!tab) mountChart('ch1', [['exam'], ['series'], ['day']]);
  V().querySelectorAll('[data-goal]').forEach(b => b.onclick = () => { S.goal = +b.dataset.goal; save(); route(); });
  const sn = $('#sync-now'); if (sn) sn.onclick = async () => { sn.disabled = true; sn.textContent = 'Synchronisation…'; await Cloud.push(); toast(Cloud.state === 'ok' ? 'Progression synchronisée' : 'Synchronisation impossible pour le moment'); route(); };
  const dl = $('#dl-media'); if (dl) dl.onclick = () => downloadMedia(dl, $('#dl-bar'));
  const exd = $('#exd'); if (exd) exd.onchange = () => { S.examDate = exd.value || null; save(); if (S.remind && S.remind.ep) Remind.rpc('push_set_exam', { p_endpoint: S.remind.ep, p_date: S.examDate }); route(); };
  const exx = $('#exd-x'); if (exx) exx.onclick = () => { S.examDate = null; save(); if (S.remind && S.remind.ep) Remind.rpc('push_set_exam', { p_endpoint: S.remind.ep, p_date: null }); route(); };
  const trs = $('#tr-send'); if (trs) trs.onclick = sendTransfer;
  const trr = $('#tr-recv'); if (trr) trr.onclick = () => receiveTransfer();
  const rmh = $('#rm-h'); if (rmh) { chipGroup(rmh); rmh.addEventListener('change', () => Remind.setHour(+$('#rm-h .on').dataset.v)); }
  const rma = $('#rm-ask'); if (rma) rma.onclick = async () => { const res = await Remind.enable(); toast(remindMsg(res)); if (res === 'ok') Remind.test(); route(); };
  const rms = $('#rm-sw'); if (rms) rms.onclick = async () => {
    if (S.remind && S.remind.on) { await Remind.disable(); toast('Rappel désactivé'); return route(); }
    const res = await Remind.enable(+$('#rm-h .on').dataset.v);
    toast(remindMsg(res)); if (res === 'ok') Remind.test();
    route();
  };
  const mac = $('#mac'); if (mac) mac.onclick = accountDialog;
  const mac2 = $('#mac2'); if (mac2) mac2.onclick = accountDialog;
  V().querySelectorAll('#thm [data-t]').forEach(b => b.onclick = () => { Theme.set(b.dataset.t); route(); });
  const r = $('#st-reset');
  if (r) r.onclick = () => dialog(`<h2>Tout effacer ?</h2><p class="muted small">Réponses, examens, favoris et objectifs seront supprimés${Cloud.user ? ', aussi sur ton compte' : ' de cet appareil'}. Cette action est définitive.</p><div class="row" style="margin-top:16px"><button class="btn ghost" data-close>Annuler</button><button class="btn danger" id="rs" style="flex:1">Effacer</button></div>`, d => d.querySelector('#rs').onclick = () => { S = def(); save(); closeDialog(); route(); });
}

/* ===== Pages légales ===== */
function legal(kind) {
  const blank = t => `<span style="color:var(--warn)">[${t}]</span>`;
  const conf = `<h2>Données enregistrées</h2><p>Sans compte, ta progression (réponses, examens, favoris, objectif) est enregistrée uniquement dans le navigateur de ton appareil (stockage local). Elle n’est envoyée nulle part.</p>
    <p>Avec un compte, ton adresse e-mail et ta progression sont enregistrées chez Supabase, notre hébergeur de base de données, afin de synchroniser tes appareils. Chaque utilisateur ne peut accéder qu’à ses propres données.</p>
    <h2>Finalité</h2><p>Ces données servent uniquement à faire fonctionner l’application : suivi de progression, révisions, statistiques. Elles ne sont ni vendues ni utilisées pour de la publicité.</p>
    <h2>Cookies</h2><p>L’application n’utilise pas de cookies publicitaires ni de traceurs tiers.</p>
    <h2>Tes droits</h2><p>Tu peux effacer ta progression à tout moment depuis Progrès › Réglages. Pour supprimer ton compte ou exercer tes droits d’accès, de rectification et d’effacement (RGPD), écris à ${blank('adresse e-mail de contact')}.</p>`;
  const ment = `<h2>Éditeur</h2><p>${blank('Nom ou raison sociale de l’éditeur')} · ${blank('adresse')} · ${blank('adresse e-mail de contact')}</p>
    <h2>Hébergement</h2><p>Site hébergé par Vercel Inc. Base de données hébergée par Supabase.</p>
    <h2>Contenu pédagogique</h2><p>Les questions sont des contenus pédagogiques originaux, non officiels. Elles ne reprennent pas de questions réelles de l’examen du Code de la route et ne remplacent pas une formation en école de conduite. Version de la banque : ${DB.version.split('-').reverse().join('/')}.</p>
    <h2>Visuels</h2><p>Les scènes associent des dessins originaux et des images de synthèse créées pour l’application. Les panneaux reprennent les modèles français : <a href="images/signs/credits.html">sources, auteurs et licences des 67 panneaux</a>.</p>`;
  V().innerHTML = `${header(kind === 'conf' ? 'Confidentialité' : 'Mentions légales', '')}<div class="card legal">${kind === 'conf' ? conf : ment}</div>`;
}

/* ===== Compte & synchronisation (Supabase) ===== */
const Cloud = {
  sb: null, user: null, state: 'off', timer: 0, pending: false, admin: false,
  async rpc(fn, args) { const { data, error } = await this.sb.rpc(fn, args || {}); if (error) throw error; return data; },
  async afterLogin() {
    try { this.admin = !!(await this.rpc('admin_is')); } catch (e) { this.admin = false; }
    try { const [me] = await this.rpc('profile_me'); Social.me = me; if (me.pseudo === 'Élève' && S.pseudo) await this.rpc('profile_set_pseudo', { p_pseudo: S.pseudo }); } catch (e) { }
    renderNav((location.hash.slice(1) || 'accueil').split('-')[0]);
    if (S.pendFriend) { const c = S.pendFriend; S.pendFriend = null; save(); location.hash = 'amis-' + c; }
  },
  enabled: () => !!(CFG.supabaseUrl && CFG.supabaseKey),
  async init() {
    if (!this.enabled()) { renderAccount(); return; }
    try {
      await new Promise((ok, ko) => { const s = document.createElement('script'); s.src = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.min.js'; s.onload = ok; s.onerror = ko; document.head.appendChild(s); });
      this.sb = window.supabase.createClient(CFG.supabaseUrl, CFG.supabaseKey);
      const { data } = await this.sb.auth.getSession();
      this.user = data.session?.user || null;
      this.sb.auth.onAuthStateChange((ev, sess) => { const was = this.user; this.user = sess?.user || null; if (!was && this.user) { this.pull(true); this.afterLogin(); } if (was && !this.user) { this.admin = false; Social.me = null; } renderAccount(); });
      if (this.user) { await this.pull(false); this.afterLogin(); }
    } catch (e) { this.state = 'err'; }
    renderAccount();
    addEventListener('online', () => { if (this.pending) this.push(); flushReports(); });
    flushReports();
  },
  schedule() { if (!this.user) return; this.pending = true; this.state = 'wait'; clearTimeout(this.timer); this.timer = setTimeout(() => this.push(), 1500); renderAccount(); },
  async push() {
    if (!this.user) return;
    if (!navigator.onLine) { this.state = 'offline'; renderAccount(); return; }
    const data = Object.assign({}, S, { session: null });
    const { error } = await this.sb.from('user_progress').upsert({ user_id: this.user.id, data, updated_at: new Date().toISOString() });
    this.state = error ? 'err' : 'ok'; if (!error) { this.pending = false; this.last = Date.now(); }
    renderAccount();
  },
  async pull(askMerge) {
    const { data, error } = await this.sb.from('user_progress').select('data').eq('user_id', this.user.id).maybeSingle();
    if (error) { this.state = 'err'; renderAccount(); return; }
    const remote = data?.data, localHas = Object.keys(S.att).length || S.exams.length;
    if (!remote) { if (localHas) await this.push(); else this.state = 'ok'; renderAccount(); return; }
    if (askMerge && localHas) {
      dialog(`<h2>Progression trouvée sur ton compte</h2><p class="muted small">Cet appareil contient aussi une progression. Que veux-tu faire ?</p><div class="grid" style="margin-top:16px"><button class="btn pri" id="mg">Fusionner les deux (recommandé)</button><button class="btn" id="rm">Garder seulement celle du compte</button></div>`, d => {
        d.querySelector('#mg').onclick = async () => { S = merge(S, remote); save(); closeDialog(); await this.push(); route(); toast('Progressions fusionnées'); };
        d.querySelector('#rm').onclick = () => { const sess = S.session; S = dropOldTheme(Object.assign(def(), remote, { session: sess })); try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } closeDialog(); this.state = 'ok'; route(); };
      });
      return;
    }
    S = merge(S, remote); try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { }
    this.state = 'ok'; route();
  },
};
function merge(a, b) {
  const out = Object.assign(def(), b, a);
  out.att = Object.assign({}, b.att);
  for (const id in a.att) { const x = a.att[id], y = out.att[id]; if (!y || x.n > y.n || (x.n === y.n && x.last > y.last)) out.att[id] = x; }
  out.fav = [...new Set([...(b.fav || []), ...(a.fav || [])])];
  const seen = new Set(); out.exams = [...(b.exams || []), ...(a.exams || [])].filter(e => !seen.has(e.d) && seen.add(e.d)).sort((x, y) => x.d - y.d);
  out.days = Object.assign({}, b.days); for (const k in a.days) out.days[k] = Math.max(a.days[k], out.days[k] || 0);
  out.dayok = Object.assign({}, b.dayok); for (const k in (a.dayok || {})) { const x = a.dayok[k], y = out.dayok[k]; if (!y || x[1] > y[1]) out.dayok[k] = x; }
  out.time = Math.max(a.time || 0, b.time || 0); out.series = Math.max(a.series || 0, b.series || 0);
  out.sres = Object.assign({}, b.sres); for (const k in (a.sres || {})) { const x = a.sres[k], y = out.sres[k]; if (!y || x.n > y.n || x.best > y.best) out.sres[k] = Object.assign({}, y, x, { best: Math.max(x.best, y ? y.best : 0), n: Math.max(x.n, y ? y.n : 0) }); }
  out.lessons = Object.assign({}, b.lessons, a.lessons);
  out.badges = Object.assign({}, b.badges, a.badges);
  out.fixed = Object.assign({}, b.fixed); for (const k in (a.fixed || {})) out.fixed[k] = Math.max(a.fixed[k], out.fixed[k] || 0);
  out.lquiz = Object.assign({}, b.lquiz); for (const k in (a.lquiz || {})) out.lquiz[k] = Math.max(a.lquiz[k], out.lquiz[k] || 0);
  out.session = a.session;
  return dropOldTheme(out);
}
function renderAccount() {
  const el = $('#acct'); if (!el) return;
  const hm = Cloud.last ? new Date(Cloud.last).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }) : '';
  const st = { ok: [hm ? 'Synchronisé à ' + hm : 'Synchronisé', 'ok'], wait: ['Synchronisation…', ''], offline: ['Hors connexion · en attente', ''], err: ['Erreur de synchronisation', ''], off: ['', ''] }[Cloud.state] || ['', ''];
  if (!Cloud.enabled()) el.innerHTML = `<div class="acctbtn" style="cursor:default"><span class="av">${ico('user')}</span><span>Mode invité<span class="sync">Progression sur cet appareil</span></span></div>`;
  else if (!Cloud.user) el.innerHTML = `<button class="acctbtn" id="ac">${'<span class="av">' + ico('user') + '</span>'}<span>Se connecter<span class="sync">Sauvegarde et synchronisation</span></span></button>`;
  else el.innerHTML = `<button class="acctbtn" id="ac"><span class="av">${esc((Cloud.user.email || '?')[0].toUpperCase())}</span><span style="overflow:hidden;text-overflow:ellipsis">${esc(Cloud.user.email)}<span class="sync ${st[1]}">${st[0]}</span></span></button>`;
  const b = $('#ac'); if (b) b.onclick = accountDialog;
  const m = $('#mac'); if (m) m.onclick = accountDialog;
}
function accountDialog() {
  if (!Cloud.enabled()) return toast('Comptes non configurés sur ce déploiement');
  if (Cloud.user) return dialog(`<h2>Mon compte</h2><p class="muted small">${esc(Cloud.user.email)}</p><p class="small" style="margin:10px 0 0">Ta progression est sauvegardée et synchronisée entre tes appareils.</p><div class="grid" style="margin-top:14px;gap:8px"><a class="btn" href="#amis" data-close>${ico('users')}Mes amis et le classement</a>${Cloud.admin ? `<a class="btn" href="#admin" data-close>${ico('shield')}Espace admin</a>` : ''}</div><div class="row" style="margin-top:18px"><button class="btn ghost" data-close>Fermer</button><button class="btn" id="lo" style="flex:1">Se déconnecter</button></div>`, d => d.querySelector('#lo').onclick = async () => { await Cloud.sb.auth.signOut(); Cloud.user = null; Cloud.state = 'off'; Cloud.admin = false; Social.me = null; renderNav('accueil'); closeDialog(); renderAccount(); toast('Déconnecté'); });
  let mode = 'in';
  const draw = () => dialog(`<h2>${mode === 'in' ? 'Connexion' : mode === 'up' ? 'Créer un compte' : 'Mot de passe oublié'}</h2><p class="muted small">${mode === 'reset' ? 'Tu recevras un lien par e-mail pour choisir un nouveau mot de passe.' : 'Sauvegarde ta progression et retrouve-la sur tous tes appareils. Gratuit.'}</p>
    <form id="af" style="display:grid;gap:10px;margin-top:14px"><input class="inp" id="em" type="email" placeholder="Adresse e-mail" autocomplete="email" required>${mode !== 'reset' ? `<input class="inp" id="pw" type="password" placeholder="Mot de passe (8 caractères min.)" minlength="8" autocomplete="${mode === 'up' ? 'new-password' : 'current-password'}" required>` : ''}
    <p class="small" id="am" style="margin:0;min-height:18px;color:var(--warn)"></p><button class="btn pri" type="submit">${mode === 'in' ? 'Se connecter' : mode === 'up' ? 'Créer mon compte' : 'Envoyer le lien'}</button></form>
    <div class="row" style="justify-content:space-between;margin-top:14px">${mode === 'in' ? '<button class="btn ghost" id="sw1">Créer un compte</button><button class="btn ghost" id="sw2">Mot de passe oublié</button>' : '<button class="btn ghost" id="sw0">J’ai déjà un compte</button>'}</div>`, d => {
    const sw = (id, m) => { const b = d.querySelector(id); if (b) b.onclick = () => { mode = m; draw(); }; };
    sw('#sw0', 'in'); sw('#sw1', 'up'); sw('#sw2', 'reset');
    d.querySelector('#af').onsubmit = async e => {
      e.preventDefault();
      const em = d.querySelector('#em').value.trim(), pw = d.querySelector('#pw')?.value, msg = d.querySelector('#am');
      msg.textContent = '…';
      let r;
      if (mode === 'in') r = await Cloud.sb.auth.signInWithPassword({ email: em, password: pw });
      if (mode === 'up') r = await Cloud.sb.auth.signUp({ email: em, password: pw, options: { emailRedirectTo: location.origin + '/?source=app' } });
      if (mode === 'reset') r = await Cloud.sb.auth.resetPasswordForEmail(em, { redirectTo: location.origin + '/?source=app' });
      if (r.error) { msg.textContent = r.error.message; return; }
      if (mode === 'up' && !r.data.session) { msg.style.color = 'var(--ok)'; msg.textContent = 'Compte créé : confirme ton adresse via l’e-mail reçu.'; return; }
      if (mode === 'reset') { msg.style.color = 'var(--ok)'; msg.textContent = 'E-mail envoyé.'; return; }
      closeDialog(); toast('Connecté');
    };
  });
  draw();
}

/* ===== Révision express : 5 questions en 2 minutes (lancée aussi depuis la notification) ===== */
function express() {
  const due = dueList(), err = errorsList().filter(q => !due.includes(q));
  let qs = [...shuffle(due), ...shuffle(err)].slice(0, 5);
  if (qs.length < 5) qs = qs.concat(randPick(Q.filter(q => !qs.includes(q)), 5 - qs.length));
  newSession({ kind: 'train', title: 'Révision express', qs, immediate: true });
}

/* ===== Mes points faibles : les sous-thèmes les plus ratés, avec la règle à retenir ===== */
function weakSubs(limit = 10) {
  const m = {};
  for (const id in S.att) {
    const q = byId[id]; if (!q) continue; const a = S.att[id], k = q.cat + '|' + q.sub;
    const s = m[k] || (m[k] = { cat: q.cat, sub: q.sub, ok: 0, ko: 0 }); s.ok += a.ok || 0; s.ko += a.ko || 0;
  }
  return Object.values(m).filter(s => s.ko > 0).map(s => Object.assign(s, { rate: pct(s.ok, s.ok + s.ko) })).sort((a, b) => a.rate - b.rate || b.ko - a.ko).slice(0, limit);
}
function faibles() {
  const list = weakSubs(10);
  V().innerHTML = `${header('Mes points faibles', 'Tes sous-thèmes les plus ratés, avec la règle à retenir. Parfait pour la veille de l’examen.', list.length ? `<button class="btn noprint" id="pf-print">${ico('note')}Imprimer</button>` : '')}
  ${list.length ? `<div class="stagger" style="display:grid;gap:12px">${list.map((s, i) => {
    const l = lessonsOf(s.cat).find(x => x.sub === s.sub), href = lessonHref(s.cat, s.sub), cat = CATS.find(c => c.id === s.cat);
    return `<div class="card pf"><div class="pfh"><span class="pfn">${i + 1}</span><div style="flex:1;min-width:0"><span class="tag">${esc(cat ? cat.name : '')}</span><h2>${esc(s.sub)}</h2><p class="muted small" style="margin:2px 0 0">${s.rate} % de réussite · ${s.ko} erreur${s.ko > 1 ? 's' : ''}</p></div></div>
      ${l ? `<ul class="pfr">${l.rules.slice(0, 3).map(r => `<li>${esc(r)}</li>`).join('')}</ul>${l.trap ? `<div class="pft"><b>Piège</b> ${esc(Array.isArray(l.trap) ? l.trap[0] : l.trap)}</div>` : ''}` : ''}
      <div class="row noprint" style="margin-top:12px">${href ? `<a class="btn ghost" href="${href}">${ico('book')}Revoir la leçon</a>` : ''}<button class="btn" data-pfsub="${esc(s.cat + '|' + s.sub)}">${ico('repeat')}S’entraîner</button></div></div>`;
  }).join('')}</div>` : `<div class="card empty">${ico('check')}<div>Pas encore de point faible repéré. Fais quelques séries : tes sous-thèmes les plus ratés apparaîtront ici.</div></div>`}`;
  const pp = $('#pf-print'); if (pp) pp.onclick = () => window.print();
  V().querySelectorAll('[data-pfsub]').forEach(b => b.onclick = () => {
    const [c, sub] = b.dataset.pfsub.split(/\|(.+)/);
    newSession({ kind: 'train', title: sub, qs: randPick(Q.filter(q => q.cat === +c && q.sub === sub), 10), immediate: true, cat: +c });
  });
}

/* ===== Date d'examen : compte à rebours et objectif conseillé ===== */
function examInfo() {
  if (!S.examDate) return null;
  const d = new Date(S.examDate + 'T00:00:00'), t = new Date(today() + 'T00:00:00');
  const days = Math.round((d - t) / DAY); if (isNaN(days) || days < 0) return null;
  const left = Math.max(0, Q.length - globalStats().mastered);
  const goal = Math.min(150, Math.max(S.goal, Math.ceil(left / Math.max(days, 1) / 5) * 5));
  return { days, goal, date: d };
}
const goalEff = () => { const e = examInfo(); return e ? e.goal : S.goal; };
function examCountdown() {
  const e = examInfo(); if (!e) return '';
  const when = e.days === 0 ? 'C’est aujourd’hui' : e.days === 1 ? 'C’est demain' : `Dans ${e.days} jours`;
  return `<a class="card exd" href="#jour-j"><span class="exdn"><b>${e.days === 0 ? 'J' : 'J-' + e.days}</b></span><span class="exdt"><b>${when} : examen du ${e.date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })}</b><span>Objectif conseillé : ${e.goal} questions par jour${weakSubs(1).length ? ' · pense à revoir tes points faibles' : ''}</span></span></a>`;
}

/* ===== Lecture à voix haute ===== */
const Speech = {
  ok: () => 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window,
  voice: null, keep: [], last: '', started: false,
  pick() {
    const vs = speechSynthesis.getVoices() || [];
    this.voice = vs.find(v => /^fr[-_]FR/i.test(v.lang) && v.localService) || vs.find(v => /^fr[-_]FR/i.test(v.lang)) || vs.find(v => /^fr/i.test(v.lang)) || null;
  },
  // découpe en phrases courtes : certains navigateurs coupent ou ignorent les textes longs
  chunks(text) {
    const parts = text.replace(/\s+/g, ' ').match(/[^.!?]+[.!?]*/g) || [text], out = [];
    parts.forEach(p => { p = p.trim(); if (!p) return; while (p.length > 180) { const i = p.lastIndexOf(' ', 180); out.push(p.slice(0, i > 0 ? i : 180)); p = p.slice(i > 0 ? i + 1 : 180); } out.push(p); });
    return out;
  },
  speak(text, auto) {
    if (!this.ok()) { if (!auto) toast('La lecture vocale n’est pas disponible sur ce navigateur'); return; }
    const syn = speechSynthesis;
    if (!auto && (syn.speaking || syn.pending) && this.last === text) { this.stop(); return; }
    if (syn.speaking || syn.pending) syn.cancel();
    try { if (syn.paused) syn.resume(); } catch (e) { }
    if (!this.voice) this.pick();
    this.last = text; this.started = false;
    this.keep = this.chunks(text).map((t, i, all) => {
      const u = new SpeechSynthesisUtterance(t); u.lang = 'fr-FR'; u.rate = 1; u.pitch = 1; u.volume = 1;
      if (this.voice) u.voice = this.voice;
      u.onstart = () => { this.started = true; };
      if (i === all.length - 1) u.onend = () => { this.last = ''; this.keep = []; };
      u.onerror = e => { if (e.error !== 'interrupted' && e.error !== 'canceled') { this.last = ''; toast('Lecture vocale impossible sur cet appareil'); } };
      return u;
    });
    this.keep.forEach(u => syn.speak(u));
    clearTimeout(this.chk);
    this.chk = setTimeout(() => { if (this.last === text && !this.started && !syn.speaking && !this.hinted) { this.hinted = true; toast(/iphone|ipad/i.test(navigator.userAgent) ? 'Pas de son ? Désactive le mode silencieux et monte le volume' : 'Pas de son ? Monte le volume ou installe une voix française dans les réglages du téléphone'); } }, 2500);
  },
  stop() { try { if (this.ok()) speechSynthesis.cancel(); } catch (e) { } this.last = ''; this.keep = []; clearTimeout(this.chk); },
  question(q, ord, withExp) {
    const ans = (ord || q.a.map((_, i) => i)).map((i, k) => `Réponse ${'ABCDEF'[k]} : ${q.a[i]}.`).join(' ');
    return `${q.q} ${ans}${q.c.length > 1 ? ' Attention : plusieurs réponses possibles.' : ''}${withExp ? ` Bonne réponse : ${q.c.map(i => q.a[i]).join(', ')}. ${q.e}` : ''}`;
  }
};
if (Speech.ok()) { Speech.pick(); try { speechSynthesis.onvoiceschanged = () => Speech.pick(); } catch (e) { } }
document.addEventListener('click', e => { const b = e.target.closest('[data-say]'); if (b && byId[b.dataset.say]) { e.preventDefault(); Speech.speak(Speech.question(byId[b.dataset.say], null, true)); } });

/* ===== Défi entre amis : un lien qui contient les mêmes questions et le score à battre ===== */
const b64u = s => btoa(unescape(encodeURIComponent(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const ub64u = s => decodeURIComponent(escape(atob(s.replace(/-/g, '+').replace(/_/g, '/'))));
const myName = () => (Social.me && Social.me.pseudo !== 'Élève' && Social.me.pseudo) || S.pseudo || '';
function askName(then) {
  if (myName()) return then(myName());
  dialog(`<h2>Ton prénom ou pseudo</h2><p class="muted small">Il sera affiché à tes amis avec ton score.</p><form id="pn" style="display:grid;gap:10px;margin-top:12px"><input class="inp" id="pnv" maxlength="24" minlength="2" required placeholder="Ex. Ath"><button class="btn pri">Continuer</button></form>`, d => {
    d.querySelector('#pnv').focus();
    d.querySelector('#pn').onsubmit = e => { e.preventDefault(); S.pseudo = d.querySelector('#pnv').value.trim().slice(0, 24); save(); closeDialog(); if (Cloud.user) Cloud.rpc('profile_set_pseudo', { p_pseudo: S.pseudo }).catch(() => { }); then(S.pseudo); };
  });
}
function shareChallenge(R) {
  askName(async name => {
    const p = { b: name, t: R.title, s: R.score, n: R.n, q: R.res.map(r => parseInt(r.q.id.slice(1), 10).toString(36)).join('.') };
    const url = location.origin + location.pathname + '#defi-' + b64u(JSON.stringify(p));
    const text = `J’ai fait ${R.score}/${R.n} sur « ${R.title} » avec Drivo. Mêmes questions pour toi : à toi de battre mon score !`;
    if (navigator.share) { try { await navigator.share({ title: 'Défi Drivo', text, url }); return; } catch (e) { if (e && e.name === 'AbortError') return; } }
    try { await navigator.clipboard.writeText(text + ' ' + url); toast('Lien du défi copié : envoie-le à tes amis'); } catch (e) { toast(url); }
  });
}
function defiPage(arg) {
  let p = null; try { p = JSON.parse(ub64u(arg || '')); } catch (e) { }
  const qs = p && typeof p.q === 'string' ? p.q.split('.').map(x => byId['Q' + String(parseInt(x, 36)).padStart(4, '0')]).filter(Boolean) : [];
  if (!p || qs.length < 5) { V().innerHTML = `${header('Défi', '')}<div class="card empty">${ico('close')}<div>Ce lien de défi est incomplet ou abîmé. Demande à ton ami de te le renvoyer.</div></div>`; return; }
  const by = String(p.b || 'Un ami').slice(0, 24), title = String(p.t || 'Série').slice(0, 60);
  V().innerHTML = `${header('Défi', 'Mêmes questions, même score à battre.')}
  <section class="hero aurora" style="--g1:#4f7cff;--g2:#8b5cf6"><span class="eyebrow"><span class="dot"></span>${esc(by)} te défie</span>
    <h2 style="font-size:clamp(22px,4vw,30px);margin:8px 0 6px">Score à battre : ${+p.s || 0}/${+p.n || qs.length}</h2>
    <p class="sub" style="margin:0 0 16px">« ${esc(title)} » · ${qs.length} questions · corrections à la fin</p>
    <button class="btn pri" id="df-go">Relever le défi ${ico('arrow')}</button></section>`;
  $('#df-go').onclick = () => newSession({ kind: 'train', title: 'Défi de ' + by, qs, immediate: false, challenge: { by, s: +p.s || 0, n: +p.n || qs.length } });
}
function challengeBanner(R) {
  if (!R.ch) return '';
  const d = R.score - R.ch.s, res = d > 0 ? ['ok', 'Défi gagné !'] : d === 0 ? ['', 'Égalité !'] : ['ko', 'Défi perdu'];
  return `<div class="card chb ${res[0]}"><b>${res[1]}</b><span>Toi : ${R.score}/${R.n} · ${esc(R.ch.by)} : ${R.ch.s}/${R.ch.n}</span></div>`;
}

/* ===== Appels aux fonctions Supabase ===== */
async function rpcAnon(fn, body) {
  if (!Cloud.enabled()) throw new Error('off');
  const r = await fetch(CFG.supabaseUrl + '/rest/v1/rpc/' + fn, { method: 'POST', headers: { apikey: CFG.supabaseKey, Authorization: 'Bearer ' + CFG.supabaseKey, 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  if (!r.ok) throw new Error(await r.text());
  return r.json();
}

/* ===== Changer d'appareil sans compte (code valable 30 min, une seule fois) ===== */
async function sendTransfer() {
  dialog(`<h2>Envoyer ma progression</h2><p class="muted small">Préparation du code…</p>`);
  try {
    const code = await rpcAnon('transfer_put', { p_data: Object.assign({}, S, { session: null }) });
    const url = location.origin + location.pathname + '#transfert-' + code, nice = code.slice(0, 4) + '-' + code.slice(4);
    dialog(`<h2>Ton code de transfert</h2><p class="muted small">Sur l’autre appareil ou dans l’appli installée : Progrès › Réglages › <b>Recevoir</b>, puis tape ce code. Valable 30 minutes, une seule fois.</p>
      <div class="tcode">${nice}</div><div class="qr" id="tqr" style="margin:12px auto 0;max-width:180px"></div>
      <p class="muted small" style="text-align:center">Ou scanne ce QR code avec l’autre téléphone.</p><div class="row" style="margin-top:12px"><button class="btn ghost" id="tcp">Copier le code</button><button class="btn pri" data-close style="flex:1">Terminé</button></div>`, d => {
      d.querySelector('#tcp').onclick = async () => { try { await navigator.clipboard.writeText(code); toast('Code copié'); } catch (e) { } };
      loadScript('vendor/qrcode.js').then(() => { const qr = qrcode(0, 'M'); qr.addData(url); qr.make(); const b = d.querySelector('#tqr'); if (b) b.innerHTML = qr.createSvgTag({ cellSize: 5, margin: 2, scalable: true }); }).catch(() => { });
    });
  } catch (e) { closeDialog(); toast('Transfert impossible pour le moment (connexion ?)'); }
}
function receiveTransfer(pre) {
  dialog(`<h2>Recevoir une progression</h2><p class="muted small">Tape le code affiché sur l’autre appareil.</p><form id="tf" style="display:grid;gap:10px;margin-top:12px"><input class="inp" id="tfv" maxlength="9" required placeholder="ABCD-1234" autocapitalize="characters" autocomplete="off" style="text-transform:uppercase;letter-spacing:.12em;text-align:center;font-weight:700" value="${esc(pre || '')}"><p class="small" id="tfm" style="margin:0;min-height:18px;color:var(--warn)"></p><button class="btn pri">Récupérer</button></form>`, d => {
    d.querySelector('#tf').onsubmit = async e => {
      e.preventDefault(); const m = d.querySelector('#tfm'); m.textContent = '…';
      const code = d.querySelector('#tfv').value.replace(/[^0-9a-z]/gi, '').toUpperCase();
      let data = null; try { data = await rpcAnon('transfer_take', { p_code: code }); } catch (err) { m.textContent = 'Connexion impossible, réessaie.'; return; }
      if (!data || !data.att) { m.textContent = 'Code inconnu, déjà utilisé ou expiré.'; return; }
      const apply = mode => { const sess = S.session; S = mode === 'merge' ? merge(S, data) : dropOldTheme(Object.assign(def(), data, { session: sess, onboarded: true })); save(); closeDialog(); history.replaceState(null, '', '#accueil'); route(); toast('Progression récupérée'); };
      const localHas = Object.keys(S.att).length || S.exams.length;
      if (!localHas) return apply('replace');
      dialog(`<h2>Cet appareil a déjà une progression</h2><p class="muted small">Que veux-tu faire ?</p><div class="grid" style="margin-top:16px"><button class="btn pri" id="tmg">Fusionner les deux (recommandé)</button><button class="btn" id="trp">Remplacer par celle reçue</button></div>`, d2 => { d2.querySelector('#tmg').onclick = () => apply('merge'); d2.querySelector('#trp').onclick = () => apply('replace'); });
    };
  });
}
function transfertPage(arg) { history.replaceState(null, '', '#progres-reglages'); progress('reglages'); receiveTransfer(arg ? arg.slice(0, 4) + '-' + arg.slice(4, 8) : ''); }

/* ===== Amis et classement ===== */
const Social = { me: null, board: null };
const ago = t => { if (!t) return 'jamais'; const d = Math.floor((Date.now() - new Date(t)) / DAY); return d <= 0 ? 'aujourd’hui' : d === 1 ? 'hier' : `il y a ${d} j`; };
function amis(arg) {
  const code = (arg || '').replace(/[^0-9a-z]/gi, '').toUpperCase();
  if (!Cloud.enabled()) { V().innerHTML = `${header('Amis', '')}<div class="card empty">${ico('users')}<div>Les comptes ne sont pas disponibles sur ce déploiement.</div></div>`; return; }
  if (!Cloud.user) {
    if (code) { S.pendFriend = code; save(); }
    V().innerHTML = `${header('Amis', 'Défie tes potes et compare vos révisions de la semaine.')}<div class="card empty">${ico('users')}<div><b>Connecte-toi pour ajouter des amis.</b><br>Le classement compare les questions faites cette semaine, les jours de suite et le meilleur examen.${code ? '<br>Ton ami sera ajouté dès que tu seras connecté.' : ''}<div class="row" style="margin-top:12px"><button class="btn pri" id="am-log">${ico('user')}Se connecter / créer un compte</button></div></div></div>`;
    $('#am-log').onclick = accountDialog; return;
  }
  V().innerHTML = `${header('Amis', 'Défie tes potes et compare vos révisions de la semaine.')}<div class="loader"><div class="spin"></div><div>Chargement du classement…</div></div>`;
  (async () => {
    try {
      if (code) { const r = await Cloud.rpc('friend_add', { p_code: code }); toast({ ok: 'Ami ajouté', self: 'C’est ton propre code', unknown: 'Code ami inconnu', full: 'Tu as déjà 50 amis' }[r] || 'Impossible d’ajouter cet ami'); history.replaceState(null, '', '#amis'); }
      if (Cloud.pending) await Cloud.push();
      const [me] = await Cloud.rpc('profile_me'); Social.me = me;
      if (me.pseudo === 'Élève' && S.pseudo) { await Cloud.rpc('profile_set_pseudo', { p_pseudo: S.pseudo }); me.pseudo = S.pseudo; }
      Social.board = await Cloud.rpc('friends_board');
      if (location.hash.startsWith('#amis')) amisRender();
    } catch (e) { if (location.hash.startsWith('#amis')) V().innerHTML = `${header('Amis', '')}<div class="card empty">${ico('close')}<div>Classement indisponible pour le moment. Vérifie ta connexion et réessaie.</div></div>`; }
  })();
}
function amisRender() {
  const me = Social.me, b = Social.board || [], url = location.origin + location.pathname + '#amis-' + me.friend_code;
  V().innerHTML = `${header('Amis', 'Défie tes potes et compare vos révisions de la semaine.')}
  <div class="stagger" style="display:grid;gap:12px">
    <div><h2 class="sec">Classement de la semaine</h2>
    <div class="list">${b.map((r, i) => `<div class="li static fr ${r.is_me ? 'me' : ''}" style="--c:${i === 0 ? '#eab308' : i === 1 ? '#a1a1aa' : i === 2 ? '#d97706' : 'var(--ink3)'}"><span class="lic">${i + 1}</span><span class="lit"><b>${esc(r.pseudo)}${r.is_me ? ' (toi)' : ''}</b><span>${r.week} question${r.week > 1 ? 's' : ''} cette semaine · ${r.streak} j de suite · ${r.rate} % de réussite${r.best_exam ? ` · meilleur examen ${r.best_exam}/40` : ''}</span></span><span class="lir">${ago(r.last_active)}</span>${r.is_me ? '' : `<button class="icon sm" data-unf="${r.user_id}" aria-label="Retirer ${esc(r.pseudo)} de mes amis">${ico('close')}</button>`}</div>`).join('')}</div>
    ${b.length <= 1 ? '<p class="muted small" style="margin-top:8px">Ajoute un ami avec son code, ou envoie-lui ton lien.</p>' : ''}</div>
    <div class="card"><h2>Inviter un ami</h2><p class="muted small" style="margin:4px 0 12px">Ton code ami : <b class="fcode">${esc(me.friend_code)}</b>. Ton ami peut aussi scanner ce QR code.</p><div class="qr" id="am-qr" style="max-width:170px;margin:0 0 12px"></div><div class="row"><button class="btn pri" id="am-sh">${ico('share')}Envoyer mon lien</button><button class="btn ghost" id="am-cp">Copier</button></div></div>
    <div class="card"><h2>Ajouter un ami</h2><form id="am-add" class="row" style="margin-top:10px;flex-wrap:nowrap"><input class="inp" id="am-c" maxlength="6" placeholder="Code ami (6 caractères)" autocapitalize="characters" autocomplete="off" style="text-transform:uppercase" required><button class="btn">Ajouter</button></form></div>
    <div class="card"><h2>Mon pseudo</h2><form id="am-ps" class="row" style="margin-top:10px;flex-wrap:nowrap"><input class="inp" id="am-p" maxlength="24" minlength="2" value="${esc(me.pseudo)}" required><button class="btn">Enregistrer</button></form></div>
  </div>`;
  $('#am-sh').onclick = async () => { const text = `Ajoute-moi sur Drivo pour qu’on compare nos révisions du code (mon code : ${me.friend_code})`; if (navigator.share) { try { await navigator.share({ title: 'Drivo', text, url }); return; } catch (e) { if (e && e.name === 'AbortError') return; } } $('#am-cp').click(); };
  $('#am-cp').onclick = async () => { try { await navigator.clipboard.writeText(url); toast('Lien copié'); } catch (e) { toast(url); } };
  loadScript('vendor/qrcode.js').then(() => { const qr = qrcode(0, 'M'); qr.addData(url); qr.make(); const b = $('#am-qr'); if (b) b.innerHTML = qr.createSvgTag({ cellSize: 5, margin: 2, scalable: true }); }).catch(() => { });
  $('#am-add').onsubmit = e => { e.preventDefault(); location.hash = 'amis-' + $('#am-c').value.trim(); };
  $('#am-ps').onsubmit = async e => { e.preventDefault(); const v = $('#am-p').value.trim(); try { await Cloud.rpc('profile_set_pseudo', { p_pseudo: v }); S.pseudo = v; save(); toast('Pseudo enregistré'); amis(); } catch (err) { toast('Impossible d’enregistrer'); } };
  V().querySelectorAll('[data-unf]').forEach(x => x.onclick = () => dialog(`<h2>Retirer cet ami ?</h2><p class="muted small">Vous ne verrez plus vos scores respectifs.</p><div class="row" style="margin-top:16px"><button class="btn ghost" data-close>Annuler</button><button class="btn danger" id="unf-ok" style="flex:1">Retirer</button></div>`, d => d.querySelector('#unf-ok').onclick = async () => { closeDialog(); try { await Cloud.rpc('friend_remove', { p_user: x.dataset.unf }); amis(); } catch (e) { toast('Impossible pour le moment'); } }));
}

/* ===== Espace admin : membres, scores, activité, signalements ===== */
const Admin = { members: null, reports: null, sort: 'recent', q: '' };
const REASON_LBL = { wrong_answer: 'Mauvaise réponse', unclear: 'Pas clair', image: 'Image', outdated: 'Règle dépassée', typo: 'Faute', other: 'Autre' };
const fmtD = t => t ? new Date(t).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' }) : '—';
function adminPage(tab) {
  tab = ['signalements', 'questions'].includes(tab) ? tab : '';
  if (!Cloud.user || !Cloud.admin) { V().innerHTML = `${header('Espace admin', '')}<div class="card empty">${ico('lock')}<div>Accès réservé à l’administrateur.${Cloud.user ? '' : ' Connecte-toi avec ton compte.'}</div></div>`; return; }
  V().innerHTML = `${header('Espace admin', 'Membres, scores et signalements. Visible seulement par toi.')}${tabs('admin', tab, [['', 'Membres'], ['questions', 'Questions'], ['signalements', 'Signalements']])}<div id="adm"><div class="loader"><div class="spin"></div><div>Chargement…</div></div></div>`;
  (async () => {
    try {
      if (tab === '') { const [m, a] = await Promise.all([Cloud.rpc('admin_members'), Cloud.rpc('admin_activity', { p_days: 30 }).catch(() => null)]); Admin.members = m; Admin.activity = a; adminMembers(); }
      else if (tab === 'questions') { await loadQStats(); adminQuestions(); }
      else { Admin.reports = await Cloud.rpc('admin_reports'); adminReports(); }
    } catch (e) { const el = $('#adm'); if (el) el.innerHTML = `<div class="card empty">${ico('close')}<div>Chargement impossible : ${esc(e.message || 'erreur')}</div></div>`; }
  })();
}
function adminMembers() {
  const el = $('#adm'); if (!el) return;
  const all = Admin.members || [], q = Admin.q.toLowerCase();
  const sorters = { recent: (a, b) => new Date(b.last_active || b.created_at) - new Date(a.last_active || a.created_at), seen: (a, b) => b.seen - a.seen, rate: (a, b) => b.rate - a.rate, week: (a, b) => b.week - a.week };
  const list = all.filter(m => !q || (m.email || '').toLowerCase().includes(q) || (m.pseudo || '').toLowerCase().includes(q)).sort(sorters[Admin.sort]);
  el.innerHTML = `${activityChart(Admin.activity)}<div class="grid g4 stagger" style="margin-bottom:12px">
      <div class="card stat"><b>${num(all.length)}</b><span>membres</span></div>
      <div class="card stat"><b>${num(all.filter(m => m.today_n > 0).length)}</b><span>actifs aujourd’hui</span></div>
      <div class="card stat"><b>${num(all.filter(m => m.week > 0).length)}</b><span>actifs cette semaine</span></div>
      <div class="card stat"><b>${num(all.reduce((s, m) => s + m.exams_ok, 0))}</b><span>examens réussis</span></div></div>
    <div class="row" style="margin-bottom:12px"><input class="inp" id="adq" placeholder="Rechercher un e-mail ou un pseudo" value="${esc(Admin.q)}" style="flex:1;min-width:200px"></div>
    <div class="chips" id="ads" style="margin-bottom:12px">${[['recent', 'Activité récente'], ['week', 'Cette semaine'], ['seen', 'Questions vues'], ['rate', 'Réussite']].map(([k, t]) => `<button class="chip ${Admin.sort === k ? 'on' : ''}" data-v="${k}">${t}</button>`).join('')}</div>
    <div class="list">${list.map(m => `<div class="card adm"><div class="admh"><b>${esc(m.pseudo && m.pseudo !== 'Élève' ? m.pseudo : (m.email || '').split('@')[0])}</b><span class="muted small">${esc(m.email || '')}</span></div>
      <p class="muted small" style="margin:4px 0 10px">Inscrit le ${fmtD(m.created_at)} · dernière activité ${ago(m.last_active)}${m.last_sign_in ? ` · dernière connexion ${fmtD(m.last_sign_in)}` : ''}</p>
      <div class="admk"><span><b>${m.seen}</b>/${Q.length} vues</span><span><b>${m.rate} %</b> réussite</span><span><b>${m.today_n}</b> aujourd’hui</span><span><b>${m.week}</b> cette semaine</span><span><b>${m.exams_ok}/${m.exams}</b> examens réussis</span><span><b>${m.best_exam ? m.best_exam + '/40' : '—'}</b> meilleur examen</span><span><b>${m.series}</b> séries</span><span><b>${m.streak}</b> j de suite</span></div></div>`).join('') || '<p class="muted small">Aucun membre.</p>'}</div>
    <p class="notice">Chiffres calculés à partir de la progression synchronisée de chaque compte. Les visiteurs sans compte n’apparaissent pas ici.</p>`;
  const i = $('#adq'); i.oninput = () => { Admin.q = i.value; const pos = i.selectionStart; adminMembers(); const j = $('#adq'); j.focus(); j.setSelectionRange(pos, pos); };
  V().querySelectorAll('#ads [data-v]').forEach(b => b.onclick = () => { Admin.sort = b.dataset.v; adminMembers(); });
}
function adminReports() {
  const el = $('#adm'); if (!el) return;
  const r = Admin.reports || [], st = { new: 'Nouveau', in_progress: 'En cours', fixed: 'Corrigé', rejected: 'Rejeté' };
  el.innerHTML = r.length ? `<div class="list">${r.map(x => { const q = byId[x.question_id]; return `<div class="card adm"><div class="admh"><b>${esc(x.question_id)} · ${REASON_LBL[x.reason] || esc(x.reason)}</b><span class="muted small">${fmtD(x.created_at)}${x.email ? ' · ' + esc(x.email) : ''}</span></div>
    ${q ? `<p class="small" style="margin:6px 0 4px">${esc(q.q)}</p><p class="muted small" style="margin:0">Bonne réponse : ${q.c.map(i => esc(q.a[i])).join(' · ')}</p>` : '<p class="muted small">Question introuvable dans la banque actuelle.</p>'}
    ${x.message ? `<div class="tip" style="margin-top:8px">${esc(x.message)}</div>` : ''}
    <div class="chips" style="margin-top:10px">${Object.entries(st).map(([k, t]) => `<button class="chip ${x.status === k ? 'on' : ''}" data-rid="${x.id}" data-rs="${k}">${t}</button>`).join('')}</div>${q ? `<button class="btn ghost" data-edit="${x.question_id}" style="margin-top:8px">${ico('note')}Modifier la question</button>` : ''}</div>`; }).join('')}</div>` : `<div class="card empty">${ico('check')}<div>Aucun signalement pour l’instant.</div></div>`;
  el.querySelectorAll('[data-edit]').forEach(b => b.onclick = () => editQuestion(b.dataset.edit, adminReports));
  el.querySelectorAll('[data-rid]').forEach(b => b.onclick = async () => { try { await Cloud.rpc('admin_report_status', { p_id: +b.dataset.rid, p_status: b.dataset.rs }); const x = Admin.reports.find(y => y.id === +b.dataset.rid); if (x) x.status = b.dataset.rs; adminReports(); toast('Statut mis à jour'); } catch (e) { toast('Impossible de modifier'); } });
}

/* ===== Corrections de questions faites depuis l'espace admin ===== */
const ORIG = {};
function applyOverrides(list) {
  (list || []).forEach(o => {
    const q = byId[o.id]; if (!q || !Array.isArray(o.a) || !Array.isArray(o.c)) return;
    if (!ORIG[o.id]) ORIG[o.id] = { q: q.q, a: q.a.slice(), c: q.c.slice(), e: q.e, tip: q.tip };
    Object.assign(q, { q: o.q, a: o.a, c: o.c, e: o.e, tip: o.tip || undefined, edited: true });
  });
}
async function loadOverrides() {
  try { applyOverrides(JSON.parse(localStorage.getItem('drivo_ovr') || '[]')); } catch (e) { }
  if (!CFG.supabaseUrl) return;
  try {
    const r = await fetch(CFG.supabaseUrl + '/rest/v1/question_overrides?select=id,q,a,c,e,tip', { headers: { apikey: CFG.supabaseKey, Authorization: 'Bearer ' + CFG.supabaseKey } });
    if (!r.ok) return; const list = await r.json();
    Object.keys(ORIG).forEach(id => { if (!list.find(o => o.id === id)) { Object.assign(byId[id], ORIG[id], { edited: false }); delete ORIG[id]; } });
    applyOverrides(list); try { localStorage.setItem('drivo_ovr', JSON.stringify(list)); } catch (e) { }
  } catch (e) { }
}

/* ===== Examen en conditions réelles : 20 s par question, pas de retour, résultat à la fin ===== */
function realExam() {
  const box = document.createElement('div'); box.className = 'onb cdown'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true');
  box.innerHTML = `<div class="card" style="text-align:center;max-width:420px"><h2>Examen en conditions réelles</h2><p class="muted small" style="margin:8px 0 0">40 questions · 20 secondes chacune · pas de retour en arrière · résultat à la fin. Il faut ${EXAM.pass}/40.</p><div class="cdn" id="cdn" aria-live="assertive">3</div><button class="btn ghost" id="cd-x">Annuler</button></div>`;
  document.body.appendChild(box);
  let n = 3; const t = setInterval(() => { n--; const el = box.querySelector('#cdn'); if (n > 0) { el.textContent = n; el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); } else { clearInterval(t); box.remove(); newSession({ kind: 'exam', title: 'Examen en conditions réelles', qs: pickExam(), immediate: false, limit: EXAM.minutes * 6e4, perQ: 20000 }); } }, 1000);
  box.querySelector('#cd-x').onclick = () => { clearInterval(t); box.remove(); };
}

/* ===== Questions pièges : celles que les membres ratent le plus ===== */
let QSTATS = null;
async function loadQStats() { if (QSTATS) return QSTATS; try { QSTATS = {}; (await rpcAnon('question_stats', {})).forEach(r => QSTATS[r.id] = r); } catch (e) { QSTATS = null; } return QSTATS; }
async function pieges() {
  V().innerHTML = `${header('Questions pièges', 'Les questions les plus ratées par les membres de Drivo.')}<div class="loader"><div class="spin"></div><div>Calcul des questions les plus ratées…</div></div>`;
  const st = await loadQStats();
  if (!location.hash.startsWith('#pieges')) return;
  const hard = st ? Q.filter(q => st[q.id] && st[q.id].n >= 3 && st[q.id].ko / st[q.id].n >= 0.3).sort((a, b) => st[b.id].ko / st[b.id].n - st[a.id].ko / st[a.id].n).slice(0, 40) : [];
  const fill = hard.length < 20 ? shuffle(Q.filter(q => q.diff === 3 && !hard.includes(q) && !(S.att[q.id] && S.att[q.id].box >= 3))).slice(0, 20 - hard.length) : [];
  const qs = shuffle([...hard.slice(0, 20), ...fill]);
  V().innerHTML = `${header('Questions pièges', 'Les questions les plus ratées par les membres de Drivo.')}
  <section class="hero aurora" style="--g1:#f43f5e;--g2:#8b5cf6"><span class="eyebrow"><span class="dot"></span>${qs.length} questions · correction immédiate</span>
    <h2>Celles qui font tomber tout le monde</h2>
    <p>${hard.length ? `${hard.length} question${hard.length > 1 ? 's' : ''} ratée${hard.length > 1 ? 's' : ''} par au moins 30 % des membres (sur 3 réponses minimum)${fill.length ? `, complétées${fill.length > 1 ? '' : ''} par ${fill.length} question${fill.length > 1 ? 's' : ''} difficile${fill.length > 1 ? 's' : ''} que tu ne maîtrises pas encore` : ''}.` : 'Pas encore assez de réponses des membres : la série est faite de questions difficiles que tu ne maîtrises pas encore. Elle s’affinera avec le temps.'}</p>
    <button class="btn pri" id="pg-go">Lancer la série ${ico('arrow')}</button></section>`;
  $('#pg-go').onclick = () => newSession({ kind: 'train', title: 'Questions pièges', qs, immediate: true });
}

/* ===== Cartes mémo des panneaux ===== */
const SIGN_KEYS = () => Object.keys(window.SIGN_INFO).filter(k => window.SIGNS[k]);
const cardsKnown = () => SIGN_KEYS().filter(k => S.cards && S.cards[k] && S.cards[k].box >= 2).length;
function cartes() {
  S.cards = S.cards || {};
  const keys = SIGN_KEYS(), score = k => (S.cards[k] ? S.cards[k].box * 10 + (Date.now() - S.cards[k].last < DAY ? 5 : 0) : -1) + Math.random() * 3;
  const deck = keys.slice().sort((a, b) => score(a) - score(b)).slice(0, 20);
  let i = 0, flipped = false, known = 0;
  const draw = () => {
    if (i >= deck.length) {
      checkAch();
      V().innerHTML = `${back('panneaux', 'Panneaux')}${header('Cartes mémo', '')}<div class="card score"><div class="muted" style="font-weight:600">Session terminée</div><div class="big">${known}<small> / ${deck.length}</small></div><p class="muted">Panneaux connus dans cette session. Au total : ${cardsKnown()}/${keys.length} panneaux maîtrisés.</p><div class="row" style="justify-content:center;margin-top:18px"><button class="btn pri" id="cd-again">Nouvelle session</button><a class="btn ghost" href="#panneaux">Panneaux</a></div></div>`;
      $('#cd-again').onclick = cartes; return;
    }
    const k = deck[i], [fam, name, mean] = window.SIGN_INFO[k];
    V().innerHTML = `${back('panneaux', 'Panneaux')}${header('Cartes mémo', `Carte ${i + 1}/${deck.length} · ${cardsKnown()}/${keys.length} panneaux maîtrisés`)}
    <div class="bar" style="--c:var(--ink);margin-bottom:14px"><i style="width:${i / deck.length * 100}%"></i></div>
    <button class="fcard ${flipped ? 'flip' : ''}" id="fc" aria-label="${flipped ? esc(name) : 'Retourner la carte'}"><span class="fin">
      <span class="ff"><span class="fsg ${isWide(k) ? 'wide' : ''}">${sg(k)}</span><span class="muted small">Touche pour voir la réponse</span></span>
      <span class="fb"><span class="tag">${esc(fam)}</span><b>${esc(name)}</b>${mean ? `<span class="muted">${esc(mean)}</span>` : ''}</span></span></button>
    <div class="row fcbtn" style="${flipped ? '' : 'visibility:hidden'}"><button class="btn" id="fc-no">${ico('repeat')}À revoir</button><button class="btn pri" id="fc-ok">${ico('check')}Je savais</button></div>`;
    $('#fc').onclick = () => { flipped = !flipped; draw(); };
    const ans = ok => { const c = S.cards[k] || { box: 0 }; S.cards[k] = { box: ok ? Math.min(5, c.box + 1) : 0, last: Date.now() }; if (ok) known++; i++; flipped = false; save(); draw(); };
    const no = $('#fc-no'), yes = $('#fc-ok'); if (flipped) { no.onclick = () => ans(false); yes.onclick = () => ans(true); }
  };
  draw();
}

/* ===== Badges ===== */
const answered = () => Object.values(S.att).reduce((s, a) => s + (a.n || 0), 0);
const ACH = [
  ['q100', 'zap', 'Lancé', '100 réponses données', () => answered() >= 100, () => `${Math.min(answered(), 100)}/100`],
  ['q500', 'zap', 'Assidu', '500 réponses données', () => answered() >= 500, () => `${Math.min(answered(), 500)}/500`],
  ['q1000', 'zap', 'Infatigable', '1 000 réponses données', () => answered() >= 1000, () => `${Math.min(answered(), 1000)}/1000`],
  ['all', 'layers', 'Tour complet', 'Voir toutes les questions de la banque', () => globalStats().seen >= Q.length, () => `${globalStats().seen}/${Q.length}`],
  ['s3', 'flag', 'Régulier', '3 jours de suite', () => streak() >= 3, () => `${Math.min(streak(), 3)}/3`],
  ['s7', 'flag', 'Une semaine', '7 jours de suite', () => streak() >= 7, () => `${Math.min(streak(), 7)}/7`],
  ['s30', 'flag', 'Un mois', '30 jours de suite', () => streak() >= 30, () => `${Math.min(streak(), 30)}/30`],
  ['e1', 'timer', 'Premier succès', 'Réussir un examen blanc', () => S.exams.some(e => e.passed), () => ''],
  ['e5', 'timer', 'Confirmé', 'Réussir 5 examens blancs', () => S.exams.filter(e => e.passed).length >= 5, () => `${Math.min(S.exams.filter(e => e.passed).length, 5)}/5`],
  ['e40', 'star', 'Sans faute', 'Faire 40/40 à un examen blanc', () => S.exams.some(e => e.score === e.total && e.total >= 40), () => ''],
  ['th', 'cap', 'Parcours validé', 'Valider les 10 thèmes du parcours', () => CATS.length && CATS.every(c => themePath(c.id).done), () => `${CATS.filter(c => themePath(c.id).done).length}/${CATS.length}`],
  ['sg', 'sign', 'Œil de lynx', 'Maîtriser 50 panneaux en cartes mémo', () => cardsKnown() >= 50, () => `${Math.min(cardsKnown(), 50)}/50`],
  ['code', 'check', 'Code obtenu', 'Réussir le vrai examen du code', () => !!(S.examResult && S.examResult.ok), () => ''],
  ['df', 'users', 'Champion', 'Gagner un défi contre un ami', () => (S.defiWins || 0) >= 1, () => ''],
];
function checkAch(silent) {
  S.ach = S.ach || {};
  const fresh = ACH.filter(([k, , , , ok]) => !S.ach[k] && ok());
  if (!fresh.length) return;
  fresh.forEach(([k]) => S.ach[k] = Date.now()); save();
  if (!silent) setTimeout(() => toast(fresh.length === 1 ? `Badge débloqué : ${fresh[0][2]}` : `${fresh.length} badges débloqués`), 900);
}
function badgesHTML() {
  S.ach = S.ach || {};
  const n = ACH.filter(([k]) => S.ach[k]).length;
  return `<p class="muted small" style="margin:0 0 12px">${n}/${ACH.length} badges débloqués</p><div class="achs stagger">${ACH.map(([k, i, t, d, , pr]) => { const on = S.ach[k]; const p = on ? '' : pr(); return `<div class="card ach ${on ? 'on' : ''}"><span class="achi">${ico(on ? i : 'lock')}</span><b>${t}</b><span class="muted small">${d}</span><span class="small achp">${on ? 'Débloqué le ' + new Date(on).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' }) : p || 'À débloquer'}</span></div>`; }).join('')}</div>`;
}

/* ===== Admin : modifier une question ===== */
function editQuestion(id, after) {
  const q = byId[id]; if (!q) return toast('Question introuvable');
  let ans = q.a.map((t, i) => ({ t, ok: q.c.includes(i) }));
  const draw = () => dialog(`<h2>Modifier ${esc(id)}</h2><p class="muted small">${q.edited ? 'Déjà corrigée depuis l’admin.' : 'Version d’origine.'} La correction s’applique à tous les membres dès le prochain chargement.</p>
    <form id="eq" style="display:grid;gap:10px;margin-top:12px">
      <label class="lbl" for="eq-q">Énoncé</label><textarea class="inp ta" id="eq-q" rows="3" required>${esc(q.q)}</textarea>
      <div class="lbl">Réponses (coche les bonnes)</div>
      ${ans.map((a, i) => `<div class="row eqa" style="flex-wrap:nowrap"><label class="eqc"><input type="checkbox" data-ok="${i}" ${a.ok ? 'checked' : ''} aria-label="Bonne réponse ${i + 1}"></label><input class="inp" data-t="${i}" value="${esc(a.t)}" required>${ans.length > 2 ? `<button type="button" class="icon sm" data-del="${i}" aria-label="Supprimer la réponse ${i + 1}">${ico('close')}</button>` : ''}</div>`).join('')}
      ${ans.length < 6 ? '<button type="button" class="btn ghost" id="eq-add">Ajouter une réponse</button>' : ''}
      <label class="lbl" for="eq-e">Explication</label><textarea class="inp ta" id="eq-e" rows="4" required>${esc(q.e)}</textarea>
      <label class="lbl" for="eq-t">Astuce (facultatif)</label><input class="inp" id="eq-t" value="${esc(q.tip || '')}">
      <p class="small" id="eq-m" style="margin:0;min-height:18px;color:var(--warn)"></p>
      <div class="row">${q.edited ? '<button type="button" class="btn ghost" id="eq-r">Rétablir l’original</button>' : ''}<button type="button" class="btn ghost" data-close>Annuler</button><button class="btn pri" style="flex:1">Enregistrer</button></div>
    </form>`, d => {
    const sync = () => { ans = ans.map((a, i) => ({ t: d.querySelector(`[data-t="${i}"]`).value, ok: d.querySelector(`[data-ok="${i}"]`).checked })); };
    const keep = () => ({ q: d.querySelector('#eq-q').value, e: d.querySelector('#eq-e').value, t: d.querySelector('#eq-t').value });
    const redraw = () => { const k = keep(); draw(); const d2 = $('#dlg'); d2.querySelector('#eq-q').value = k.q; d2.querySelector('#eq-e').value = k.e; d2.querySelector('#eq-t').value = k.t; };
    const add = d.querySelector('#eq-add'); if (add) add.onclick = () => { sync(); ans.push({ t: '', ok: false }); redraw(); };
    d.querySelectorAll('[data-del]').forEach(b => b.onclick = () => { sync(); ans.splice(+b.dataset.del, 1); redraw(); });
    const rs = d.querySelector('#eq-r'); if (rs) rs.onclick = async () => { try { await Cloud.rpc('admin_question_reset', { p_id: id }); if (ORIG[id]) { Object.assign(q, ORIG[id], { edited: false }); delete ORIG[id]; } closeDialog(); toast('Question rétablie'); after && after(); } catch (e) { d.querySelector('#eq-m').textContent = 'Impossible : ' + (e.message || 'erreur'); } };
    d.querySelector('#eq').onsubmit = async e => {
      e.preventDefault(); sync(); const m = d.querySelector('#eq-m'), k = keep();
      const a = ans.map(x => x.t.trim()), c = ans.map((x, i) => x.ok ? i : -1).filter(i => i >= 0);
      if (a.some(x => !x)) return m.textContent = 'Une réponse est vide.';
      if (!c.length) return m.textContent = 'Coche au moins une bonne réponse.';
      if (c.length === a.length) return m.textContent = 'Toutes les réponses ne peuvent pas être justes.';
      m.textContent = '…';
      try {
        await Cloud.rpc('admin_question_save', { p_id: id, p_q: k.q.trim(), p_a: a, p_c: c, p_e: k.e.trim(), p_tip: k.t.trim() });
        applyOverrides([{ id, q: k.q.trim(), a, c, e: k.e.trim(), tip: k.t.trim() }]);
        closeDialog(); toast('Question corrigée pour tout le monde'); after && after();
      } catch (err) { m.textContent = 'Enregistrement impossible : ' + (err.message || 'erreur'); }
    };
  });
  draw();
}
function adminQuestions() {
  const el = $('#adm'); if (!el) return;
  const st = QSTATS || {}, q = (Admin.qq || '').trim().toLowerCase();
  const rate = x => st[x.id] && st[x.id].n ? Math.round(100 * st[x.id].ko / st[x.id].n) : -1;
  let list = q ? Q.filter(x => x.id.toLowerCase() === q || x.q.toLowerCase().includes(q)) : Q.filter(x => st[x.id] && st[x.id].n >= 2).sort((a, b) => rate(b) - rate(a));
  list = list.slice(0, 40);
  el.innerHTML = `<div class="row" style="margin-bottom:12px"><input class="inp" id="aqq" placeholder="Rechercher par numéro (Q0123) ou par mot" value="${esc(Admin.qq || '')}" style="flex:1;min-width:200px"></div>
    <p class="muted small" style="margin:0 0 10px">${q ? `${list.length} résultat${list.length > 1 ? 's' : ''}` : 'Les questions les plus ratées par les membres (2 réponses minimum). Une question ratée par presque tout le monde est souvent mal formulée.'}</p>
    <div class="list">${list.map(x => `<div class="card adm"><div class="admh"><b>${esc(x.id)}${x.edited ? ' · corrigée' : ''}</b><span class="muted small">${st[x.id] ? `${st[x.id].n} réponse${st[x.id].n > 1 ? 's' : ''} · ${rate(x)} % ratées` : 'pas encore de réponse'}</span></div><p class="small" style="margin:6px 0 4px">${esc(x.q)}</p><p class="muted small" style="margin:0">Bonne réponse : ${x.c.map(i => esc(x.a[i])).join(' · ')}</p><button class="btn ghost" data-edit="${x.id}" style="margin-top:8px">${ico('note')}Modifier</button></div>`).join('') || '<p class="muted small">Aucune question.</p>'}</div>`;
  const i = $('#aqq'); let tm = 0; i.oninput = () => { clearTimeout(tm); tm = setTimeout(() => { Admin.qq = i.value; const pos = i.selectionStart; adminQuestions(); const j = $('#aqq'); j.focus(); j.setSelectionRange(pos, pos); }, 250); };
  el.querySelectorAll('[data-edit]').forEach(b => b.onclick = () => editQuestion(b.dataset.edit, adminQuestions));
}
function activityChart(rows) {
  if (!rows || !rows.length) return '';
  const W = 600, H = 150, max = Math.max(1, ...rows.map(r => r.actives)), bw = W / rows.length;
  const tot = rows.reduce((s, r) => s + r.questions, 0), su = rows.reduce((s, r) => s + r.signups, 0);
  return `<div class="card" style="margin-bottom:12px"><div class="row" style="justify-content:space-between;align-items:baseline"><h2>Activité sur 30 jours</h2><span class="muted small">${num(tot)} questions · ${su} inscription${su > 1 ? 's' : ''}</span></div>
    <svg viewBox="0 0 ${W} ${H + 18}" class="actc" role="img" aria-label="Membres actifs par jour sur 30 jours">
      ${rows.map((r, i) => { const h = r.actives / max * (H - 10); return `<rect x="${i * bw + 2}" y="${H - h}" width="${bw - 4}" height="${Math.max(h, 1)}" rx="3" class="ab"><title>${new Date(r.day).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })} : ${r.actives} actif${r.actives > 1 ? 's' : ''}, ${r.questions} questions, ${r.signups} inscription${r.signups > 1 ? 's' : ''}</title></rect>${r.signups ? `<circle cx="${i * bw + bw / 2}" cy="${H - h - 8}" r="4" class="as"/>` : ''}`; }).join('')}
      <text x="0" y="${H + 15}" class="at">${new Date(rows[0].day).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })}</text><text x="${W}" y="${H + 15}" class="at" text-anchor="end">aujourd’hui</text>
    </svg><div class="rlegend" style="margin:6px 0 0"><span><i class="gm"></i>Membres actifs</span><span><i class="as2"></i>Jour avec inscription</span></div></div>`;
}

/* ===== Glossaire ===== */
const GLOSS = [
  ['Agglomération', 'Espace où les immeubles bâtis sont rapprochés, dont l’entrée et la sortie sont signalées par des panneaux portant son nom. Vitesse limitée à 50 km/h, sauf indication contraire.'],
  ['Chaussée', 'Partie de la route normalement utilisée pour la circulation des véhicules.'],
  ['Voie de circulation', 'Subdivision de la chaussée assez large pour qu’une file de véhicules y circule.'],
  ['Accotement', 'Partie de la route située au bord de la chaussée, qui n’est pas destinée à la circulation des véhicules.'],
  ['Bande d’arrêt d’urgence', 'Partie de l’accotement, au bord de la chaussée, aménagée pour s’arrêter ou stationner seulement en cas de nécessité absolue.'],
  ['Trottoir', 'Partie de la route réservée aux piétons, en général surélevée par rapport à la chaussée.'],
  ['Intersection', 'Lieu où deux routes ou plus se croisent ou se rejoignent au même niveau.'],
  ['Carrefour à sens giratoire', 'Carrefour avec un îlot central qu’on ne peut pas franchir, contourné par une chaussée à sens unique par la droite et annoncé par un panneau spécifique. On cède le passage aux véhicules déjà engagés, sauf signalisation contraire.'],
  ['Piste cyclable', 'Chaussée réservée aux cycles à deux ou trois roues, séparée de celle des voitures.'],
  ['Bande cyclable', 'Voie réservée aux cycles sur une chaussée qui comporte plusieurs voies, délimitée par un marquage.'],
  ['Voie verte', 'Route réservée aux véhicules non motorisés, aux piétons et aux cavaliers.'],
  ['Zone 30', 'Ensemble de rues où la vitesse est limitée à 30 km/h. Sauf indication contraire, les cyclistes peuvent y circuler dans les deux sens.'],
  ['Zone de rencontre', 'Rues en agglomération partagées par tous les usagers. Les piétons peuvent marcher sur la chaussée et sont prioritaires ; la vitesse est limitée à 20 km/h.'],
  ['Aire piétonne', 'Zone réservée aux piétons. Seuls certains véhicules autorisés peuvent y entrer, au pas, sans gêner les piétons.'],
  ['Arrêt', 'Immobilisation courte du véhicule, le temps de faire monter ou descendre quelqu’un ou de charger, le conducteur restant au volant ou tout près pour repartir.'],
  ['Stationnement', 'Immobilisation du véhicule en dehors des cas d’arrêt : le conducteur peut s’éloigner.'],
  ['Distance de sécurité', 'Espace à garder avec le véhicule de devant. Repère : au moins 2 secondes, soit environ 2 traits de la bande d’arrêt d’urgence sur autoroute.'],
  ['Distance d’arrêt', 'Distance parcourue entre le moment où l’on voit le danger et l’arrêt complet : distance parcourue pendant le temps de réaction + distance de freinage.'],
  ['Temps de réaction', 'Temps entre la perception d’un danger et le début du freinage. On retient environ 1 seconde ; il s’allonge avec la fatigue, l’alcool, le téléphone.'],
  ['Angle mort', 'Zone autour du véhicule que le conducteur ne voit pas dans ses rétroviseurs. On la contrôle en tournant la tête avant de changer de voie.'],
  ['Ligne continue', 'Ligne blanche qu’il est interdit de franchir ou de chevaucher.'],
  ['Ligne discontinue', 'Ligne blanche qu’on peut franchir, par exemple pour dépasser, si la manœuvre est sans danger.'],
  ['Priorité à droite', 'Règle par défaut à une intersection sans signalisation : on laisse passer les véhicules qui arrivent par la droite.'],
  ['Usagers vulnérables', 'Piétons, cyclistes, utilisateurs de trottinettes, motards : les moins protégés en cas de choc, à qui l’on doit une prudence particulière.'],
  ['Aquaplaning', 'Perte d’adhérence quand une couche d’eau s’intercale entre les pneus et la route. On lâche l’accélérateur sans freiner brusquement et on tient le volant droit.'],
];
function glossaire() {
  const draw = q => {
    const n = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
    const list = GLOSS.filter(([t, d]) => !q || n(t + ' ' + d).includes(n(q))).sort((a, b) => a[0].localeCompare(b[0], 'fr'));
    $('#gl-l').innerHTML = list.map(([t, d]) => `<div class="card gl"><b>${esc(t)}</b><p>${esc(d)}</p></div>`).join('') || '<p class="muted small">Aucun terme trouvé.</p>';
  };
  V().innerHTML = `${back('cours-outils', 'Outils')}${header('Glossaire', 'Les mots du code expliqués simplement.')}
  <input class="inp" id="gl-q" placeholder="Chercher un mot (chaussée, giratoire…)" style="margin-bottom:12px" autocomplete="off">
  <div class="gll stagger" id="gl-l"></div><p class="notice">Définitions simplifiées, rédigées d’après le Code de la route (article R110-2 notamment).</p>`;
  draw(''); $('#gl-q').oninput = e => draw(e.target.value);
}

/* ===== Calculateur de distance d'arrêt (règles de calcul utilisées au code) ===== */
function arret() {
  let v = 50, wet = false;
  const draw = () => {
    const d = v / 10, react = Math.round(d * 3), dry = Math.round(d * d), stop = Math.round(wet ? dry * 1.5 : dry), brake = Math.max(0, stop - react), cars = Math.round(stop / 4.5);
    const max = 260;
    $('#ar-out').innerHTML = `<div class="grid g3 kpis"><div class="card kpi"><span>Temps de réaction (1 s)</span><b>${react}<small> m</small></b></div><div class="card kpi"><span>Freinage</span><b>${brake}<small> m</small></b></div><div class="card kpi"><span>Distance d’arrêt</span><b>${stop}<small> m</small></b></div></div>
      <div class="card" style="margin-top:12px"><div class="arbar" role="img" aria-label="Distance de réaction ${react} mètres, freinage ${brake} mètres"><i class="r" style="width:${react / max * 100}%"></i><i class="f" style="width:${brake / max * 100}%"></i></div>
      <div class="rlegend" style="margin:8px 0 0"><span><i class="ar1"></i>Réaction</span><span><i class="ar2"></i>Freinage</span></div>
      <p class="small" style="margin:12px 0 0">Soit environ <b>${cars} longueurs de voiture</b>${stop >= 100 ? `, ou ${(stop / 100).toFixed(1).replace('.', ',')} terrain${stop >= 200 ? 's' : ''} de foot` : ''}.</p></div>`;
    $('#ar-v').textContent = v + ' km/h';
  };
  V().innerHTML = `${back('cours-outils', 'Outils')}${header('Distance d’arrêt', 'Combien de mètres pour s’arrêter selon ta vitesse ?')}
  <div class="card"><div class="row" style="justify-content:space-between"><b>Vitesse</b><b id="ar-v"></b></div>
    <input type="range" id="ar-r" min="30" max="130" step="10" value="50" aria-label="Vitesse en km/h" class="rng">
    <div class="seg" id="ar-w" style="margin-top:14px"><button class="on" data-w="0">Route sèche</button><button data-w="1">Route mouillée</button></div></div>
  <div id="ar-out" style="margin-top:12px"></div>
  <div class="card" style="margin-top:12px"><h2>Les règles à retenir pour l’examen</h2><ul class="pfr">
    <li>Distance parcourue en 1 seconde de réaction : chiffre des dizaines × 3 (à 50 km/h : 5 × 3 = 15 m).</li>
    <li>Distance d’arrêt sur route sèche : chiffre des dizaines au carré (à 50 km/h : 5 × 5 = 25 m).</li>
    <li>Sur route mouillée : distance d’arrêt sur route sèche + la moitié (à 50 km/h : 25 + 12,5 ≈ 38 m).</li></ul>
    <p class="muted small" style="margin:10px 0 0">Ce sont des approximations pédagogiques. Fatigue, alcool, téléphone, pneus usés ou véhicule chargé allongent encore la distance.</p></div>`;
  $('#ar-r').oninput = e => { v = +e.target.value; draw(); };
  V().querySelectorAll('#ar-w button').forEach(b => b.onclick = () => { wet = b.dataset.w === '1'; V().querySelectorAll('#ar-w button').forEach(x => x.classList.toggle('on', x === b)); draw(); });
  draw();
}

/* ===== Jour de l'examen (infos vérifiées sur Service-Public, fiche F33694) ===== */
function jourJ() {
  const e = examInfo();
  S.jj = S.jj || {};
  const items = [['conv', 'Ma convocation (envoyée par le centre d’examen)'], ['id', 'Une pièce d’identité acceptée (liste sur Service-Public.fr)'], ['heure', 'L’adresse et l’heure du centre, avec de la marge pour arriver'], ['nuit', 'Une bonne nuit et un repas avant de partir']];
  V().innerHTML = `${back('cours-outils', 'Outils')}${header('Le jour de l’examen', e ? `Ton examen : ${e.date.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })}` : 'Ce qu’il faut savoir pour l’épreuve du code.')}
  <div class="stagger" style="display:grid;gap:12px">
    <div class="card"><h2>À emporter</h2><div class="list" style="margin-top:10px">${items.map(([k, t]) => `<button class="li jj ${S.jj[k] ? 'done' : ''}" data-jj="${k}" style="--c:${S.jj[k] ? 'var(--ok)' : 'var(--ink3)'}"><span class="lic">${S.jj[k] ? ico('check') : ''}</span><span class="lit"><b>${t}</b></span></button>`).join('')}</div></div>
    <div class="card"><h2>L’épreuve</h2><ul class="pfr"><li>40 questions à choix multiples.</li><li>Il faut au moins 35 bonnes réponses pour réussir.</li><li>Certaines questions ont plusieurs bonnes réponses : il faut toutes les cocher.</li><li>Avant de commencer, tu présentes ta convocation et ton justificatif d’identité.</li></ul></div>
    <div class="card"><h2>Après</h2><ul class="pfr"><li>Le résultat arrive par e-mail ou par courrier.</li><li>Le code reste valable 5 ans.</li><li>Le passage coûte 30 € ; en cas d’échec, il faut repayer pour le repasser.</li></ul></div>
    <div class="row"><a class="btn pri" href="#faibles">${ico('flag')}Revoir mes points faibles</a><button class="btn" id="jj-ex">${ico('timer')}Examen en conditions réelles</button>${e && e.days <= 0 ? '<a class="btn" href="#resultat">Noter mon résultat</a>' : ''}</div>
    <p class="notice">Informations vérifiées sur Service-Public.fr (fiche « Permis de conduire : comment passer le code ? »). Les règles peuvent évoluer : en cas de doute, fie-toi à ta convocation.</p>
  </div>`;
  V().querySelectorAll('[data-jj]').forEach(b => b.onclick = () => { S.jj[b.dataset.jj] = !S.jj[b.dataset.jj]; save(); jourJ(); });
  $('#jj-ex').onclick = realExam;
}
function resultatPage() {
  const r = S.examResult;
  V().innerHTML = `${header('Mon résultat', 'Comment s’est passé ton examen du code ?')}
  ${r && r.ok ? `<div class="card score"><div class="big" style="font-size:44px">Code obtenu</div><p class="muted">Bravo ! Enregistré le ${new Date(r.d).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })}. Prochaine étape : la conduite.</p><button class="btn ghost" id="rs-undo">Modifier</button></div>`
    : `<div class="grid g2"><button class="card rsb ok" id="rs-ok">${ico('check')}<b>J’ai eu mon code</b><span class="muted small">Félicitations, on fête ça</span></button><button class="card rsb" id="rs-ko">${ico('repeat')}<b>Pas cette fois</b><span class="muted small">Je choisis une nouvelle date et je m’entraîne</span></button></div>`}`;
  const ok = $('#rs-ok'); if (ok) ok.onclick = () => { S.examResult = { ok: true, d: Date.now() }; S.examDate = null; save(); checkAch(); confetti(true); resultatPage(); };
  const ko = $('#rs-ko'); if (ko) ko.onclick = () => { S.examResult = { ok: false, d: Date.now() }; S.examDate = null; save(); toast('Courage : choisis ta nouvelle date dans les réglages'); go('progres-reglages'); };
  const un = $('#rs-undo'); if (un) un.onclick = () => { S.examResult = null; save(); resultatPage(); };
}

/* ===== Jeu : un maximum de panneaux en 60 secondes ===== */
function jeu() {
  const keys = SIGN_KEYS().filter(k => !['Voyants'].includes(window.SIGN_INFO[k][0]));
  V().innerHTML = `${back('cours-outils', 'Outils')}${header('Panneaux en 60 secondes', 'Reconnais le plus de panneaux possible avant la fin du chrono.')}
  <section class="hero aurora" style="--g1:#14b8a6;--g2:#4f7cff"><span class="eyebrow"><span class="dot"></span>Ton record : ${S.signRecord || 0}</span><h2>Prêt ?</h2><p>Une bonne réponse = 1 point. Une erreur coûte 3 secondes.</p><button class="btn pri" id="jg-go">Jouer ${ico('arrow')}</button></section>`;
  $('#jg-go').onclick = () => {
    let score = 0, end = Date.now() + 60000, last = null, tid = 0;
    const tick = () => { const s = Math.max(0, Math.ceil((end - Date.now()) / 1000)); const el = $('#jg-t'); if (el) el.textContent = s + ' s'; const b = $('#jg-b'); if (b) b.style.width = Math.max(0, (end - Date.now()) / 600) + '%'; if (s <= 0) over(); };
    const over = () => {
      clearInterval(tid); timerId = 0; const rec = score > (S.signRecord || 0); if (rec) S.signRecord = score; save();
      if (rec && score > 0) confetti(true);
      V().innerHTML = `${back('cours-outils', 'Outils')}${header('Panneaux en 60 secondes', '')}<div class="card score"><div class="muted" style="font-weight:600">${rec && score ? 'Nouveau record !' : 'Temps écoulé'}</div><div class="big">${score}<small> panneau${score > 1 ? 'x' : ''}</small></div><p class="muted">Record : ${S.signRecord || 0}</p><div class="row" style="justify-content:center;margin-top:16px"><button class="btn pri" id="jg-re">Rejouer</button><button class="btn" id="jg-sh">${ico('share')}Défier un ami</button></div></div>`;
      $('#jg-re').onclick = jeu;
      $('#jg-sh').onclick = async () => { const text = `J’ai reconnu ${score} panneaux en 60 secondes sur Drivo. Tu fais mieux ?`, url = location.origin + location.pathname + '#jeu'; if (navigator.share) { try { await navigator.share({ title: 'Drivo', text, url }); return; } catch (e) { if (e && e.name === 'AbortError') return; } } try { await navigator.clipboard.writeText(text + ' ' + url); toast('Message copié'); } catch (e) { } };
    };
    const next = () => {
      let k; do { k = keys[Math.floor(Math.random() * keys.length)]; } while (k === last); last = k;
      const fam = window.SIGN_INFO[k][0], name = window.SIGN_INFO[k][1];
      const pool = shuffle(keys.filter(x => x !== k && window.SIGN_INFO[x][1] !== name && window.SIGN_INFO[x][0] === fam)).slice(0, 3);
      const opts = shuffle([k, ...(pool.length >= 3 ? pool : pool.concat(shuffle(keys.filter(x => x !== k && !pool.includes(x))).slice(0, 3 - pool.length)))]);
      V().innerHTML = `<div class="jgh"><b id="jg-t">60 s</b><b>${score} pt${score > 1 ? 's' : ''}</b></div><div class="bar" style="--c:var(--ink);margin:8px 0 14px"><i id="jg-b" style="width:100%"></i></div>
        <div class="jgsign ${isWide(k) ? 'wide' : ''}">${sg(k)}</div>
        <div class="ans">${opts.map((o, i) => `<button class="a" data-o="${o}"><span class="k">${'ABCD'[i]}</span><span>${esc(window.SIGN_INFO[o][1])}</span></button>`).join('')}</div>`;
      tick();
      V().querySelectorAll('[data-o]').forEach(b => b.onclick = () => {
        const good = b.dataset.o === k; b.classList.add(good ? 'good' : 'bad');
        if (good) score++; else { end -= 3000; V().querySelector(`[data-o="${k}"]`).classList.add('good'); if (navigator.vibrate && !reduced) navigator.vibrate(60); }
        V().querySelectorAll('[data-o]').forEach(x => x.disabled = true);
        setTimeout(() => { if (Date.now() < end) next(); }, good ? 250 : 700);
      });
    };
    clearInterval(timerId); tid = setInterval(tick, 200); timerId = tid; next();
  };
}

/* ===== Résultat en image (format story 1080 × 1920) ===== */
async function shareImage(R) {
  const c = document.createElement('canvas'); c.width = 1080; c.height = 1920; const x = c.getContext('2d');
  if (!x.roundRect) x.roundRect = function (a, b, w, h) { this.rect(a, b, w, h); };
  const g = x.createLinearGradient(0, 0, 1080, 1920); g.addColorStop(0, '#1b2350'); g.addColorStop(1, '#3b1d6e'); x.fillStyle = g; x.fillRect(0, 0, 1080, 1920);
  const glow = x.createRadialGradient(900, 300, 50, 900, 300, 700); glow.addColorStop(0, 'rgba(139,92,246,.55)'); glow.addColorStop(1, 'rgba(139,92,246,0)'); x.fillStyle = glow; x.fillRect(0, 0, 1080, 1920);
  const lg = x.createLinearGradient(120, 160, 260, 300); lg.addColorStop(0, '#4f7cff'); lg.addColorStop(1, '#8b5cf6'); x.fillStyle = lg;
  x.beginPath(); x.roundRect(110, 150, 150, 150, 36); x.fill();
  x.strokeStyle = '#fff'; x.lineWidth = 11; x.lineJoin = 'round'; x.lineCap = 'round';
  x.beginPath(); x.moveTo(185, 185); x.lineTo(232, 268); x.lineTo(138, 268); x.closePath(); x.stroke();
  x.beginPath(); x.moveTo(185, 214); x.lineTo(185, 238); x.stroke(); x.fillStyle = '#fff'; x.beginPath(); x.arc(185, 254, 6, 0, 7); x.fill();
  x.font = '800 72px Inter, system-ui, sans-serif'; x.fillText('Drivo', 290, 250);
  x.fillStyle = 'rgba(255,255,255,.75)'; x.font = '600 46px Inter, system-ui, sans-serif'; x.fillText(R.kind === 'exam' ? 'Examen blanc du code' : 'Série du code de la route', 110, 560);
  x.fillStyle = '#fff'; x.font = '800 300px Inter, system-ui, sans-serif'; x.fillText(String(R.score), 100, 880);
  const w = x.measureText(String(R.score)).width; x.fillStyle = 'rgba(255,255,255,.6)'; x.font = '700 120px Inter, system-ui, sans-serif'; x.fillText('/' + R.n, 120 + w, 880);
  const ok = R.kind === 'exam' ? R.passed : R.score / R.n >= 0.8;
  x.fillStyle = ok ? '#22c55e' : '#f59e0b'; x.beginPath(); x.roundRect(110, 960, ok ? 560 : 640, 110, 55); x.fill();
  x.fillStyle = '#0b0b10'; x.font = '800 52px Inter, system-ui, sans-serif'; x.fillText(R.kind === 'exam' ? (ok ? 'Examen réussi' : 'Encore un effort') : `${Math.round(R.score / R.n * 100)} % de réussite`, 150, 1033);
  x.fillStyle = 'rgba(255,255,255,.8)'; x.font = '500 44px Inter, system-ui, sans-serif';
  const sk = streak(); if (sk > 1) x.fillText(`${sk} jours de révision d’affilée`, 110, 1240); x.fillText(new Date().toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }), 110, 1310);
  x.fillStyle = 'rgba(255,255,255,.55)'; x.font = '500 40px Inter, system-ui, sans-serif'; x.fillText('Apprends le code gratuitement', 110, 1760); x.fillText(location.host, 110, 1820);
  const blob = await new Promise(r => c.toBlob(r, 'image/png'));
  const file = new File([blob], 'drivo-resultat.png', { type: 'image/png' });
  if (navigator.canShare && navigator.canShare({ files: [file] })) { try { await navigator.share({ files: [file], title: 'Mon résultat Drivo' }); return; } catch (e) { if (e && e.name === 'AbortError') return; } }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'drivo-resultat.png'; document.body.appendChild(a); a.click(); a.remove(); toast('Image téléchargée');
}

/* ===== Boîte de dialogue & clavier ===== */
function dialog(html, bind) {
  closeDialog();
  const d = document.createElement('div'); d.className = 'dlg'; d.id = 'dlg';
  d.innerHTML = `<div class="card">${html}</div>`;
  d.onclick = e => { if (e.target === d || e.target.closest('[data-close]')) closeDialog(); };
  document.body.appendChild(d); bind && bind(d);
}
document.addEventListener('click', e => { const b = e.target.closest('[data-report]'); if (b && byId[b.dataset.report]) { e.preventDefault(); report(byId[b.dataset.report]); } });
function closeDialog() { const d = $('#dlg'); if (d) d.remove(); }
addEventListener('keydown', e => {
  if (e.key === 'Escape') closeDialog();
  if (!S.session || location.hash !== '#jouer' || $('#dlg') || /INPUT|SELECT/.test(document.activeElement.tagName)) return;
  const k = e.key.toUpperCase(), btns = [...document.querySelectorAll('.a:not([disabled])')];
  if (k.length === 1 && 'ABCDEF'.includes(k) && btns['ABCDEF'.indexOf(k)]) btns['ABCDEF'.indexOf(k)].click();
  if (e.key === 'Enter') { const b = $('#val') || $('#next') || $('#nx'); if (b && !b.disabled) b.click(); }
});
addEventListener('resize', () => { lastPill = null; movePill(); });

/* ===== Démarrage ===== */
document.title = CFG.appName + ' — Code de la route gratuit';
document.addEventListener('click', e => { if (e.target.closest('.themebtn')) { Theme.toggle(); } });
Theme.apply();
document.querySelectorAll('.appname').forEach(e => e.textContent = CFG.appName);
/* Mises à jour : le service worker est revérifié à chaque retour dans l'appli ; quand une nouvelle
   version est en place, la page se recharge au prochain changement de page (jamais au milieu d'une question). */
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
  try {
    const hadCtrl = !!navigator.serviceWorker.controller; let pendingReload = false;
    navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(reg => {
      const check = () => reg.update().catch(() => { });
      document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') check(); });
      setInterval(check, 30 * 60e3);
    }).catch(() => { });
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (!hadCtrl || pendingReload) return; pendingReload = true;
      const go = () => { try { sessionStorage.setItem('drivo_updated', '1'); } catch (e) { } location.reload(); };
      const busy = () => location.hash === '#jouer' || location.hash.startsWith('#examen-q');
      if (!busy()) go(); else window.addEventListener('hashchange', () => { if (!busy()) go(); });
    });
    try { if (sessionStorage.getItem('drivo_updated')) { sessionStorage.removeItem('drivo_updated'); setTimeout(() => toast('Drivo a été mis à jour'), 800); } } catch (e) { }
  } catch (e) { }
}
renderNav('accueil');
/* Points d'accès pour les tests automatisés (tests/app.test.cjs) */
window.__coderouteTest = { isRight, merge, record, seriesQs, def, INTERVALS, DAY, state: () => S, bank: () => Q, finish, b64u, shareImage, byId: () => byId, save: () => save() };
/* Outil de génération de public/series.json (scripts/freeze_series.cjs) */
window.__coderouteSeriesDump = () => ({
  exam: Array.from({ length: SERIES.exam }, (_, i) => seriesCompute('exam', i + 1).map(q => q.id)),
  mix: Array.from({ length: SERIES.mix }, (_, i) => seriesCompute('mix', i + 1).map(q => q.id)),
  theme: Object.fromEntries(CATS.map(c => [c.id, Array.from({ length: SERIES.theme }, (_, i) => seriesCompute('theme', i + 1, c.id).map(q => q.id))]))
});
loadData().then(() => { if (DB) checkAch(true); Remind.boot(); onboarding(); });
}
