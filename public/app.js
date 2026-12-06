{
/* ======================================================================
   CodeRoute — application (vanilla JS, aucune étape de build)
   ====================================================================== */
const CFG = Object.assign({ appName: 'CodeRoute', supabaseUrl: '', supabaseKey: '' }, window.CODEROUTE_CONFIG || {});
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
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const fmtTime = s => { s = Math.max(0, Math.round(s)); const m = Math.floor(s / 60); return m + ':' + String(s % 60).padStart(2, '0'); };
const fmtDur = ms => { const m = Math.round(ms / 6e4); return m < 60 ? m + ' min' : Math.floor(m / 60) + ' h ' + String(m % 60).padStart(2, '0'); };
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

const ICON = {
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
const def = () => ({ lessons: {}, sres: {}, att: {}, fav: [], exams: [], days: {}, time: 0, goal: 20, session: null, recentCat: null, series: 0, rev: 0 });
let S;
try { S = Object.assign(def(), JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { S = def(); }
function save() {
  S.rev = Date.now();
  try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { }
  Cloud.schedule();
}

let LESSONS = { lessons: [], fiches: [] };
let DB = null, Q = [], byId = {}, CATS = [], PHOTOS = new Set(), ILLUSTRATIONS = {};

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
  try { const l = await fetch('lessons.json'); if (l.ok) LESSONS = await l.json(); } catch (e) { }
  try { const m = await fetch('images/manifest.json'); if (m.ok) (await m.json()).forEach(id => PHOTOS.add(id)); } catch (e) { }
  try { const m = await fetch('images/signs/manifest.json'); if (m.ok) (await m.json()).forEach(k => SIGN_FILES.add(k)); } catch (e) { }
  try { const m = await fetch('images/illustrations.json'); if (m.ok) ILLUSTRATIONS = await m.json(); } catch (e) { }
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
  a.n++; a.last = Date.now(); a.t += ms || 0; a.lastOk = ok; a.lastSel = sel.slice();
  if (ok) { a.ok++; a.cerr = 0; a.box = Math.min(a.box + 1, 5); a.due = Date.now() + INTERVALS[a.box] * DAY; }
  else { a.ko++; a.cerr++; a.box = 0; a.due = Date.now() + 10 * 6e4; }
  S.days[today()] = (S.days[today()] || 0) + 1;
  S.dayok = S.dayok || {}; const dk = S.dayok[today()] || (S.dayok[today()] = [0, 0]); dk[1]++; if (ok) dk[0]++;
  S.time += Math.min(ms || 0, 3 * 6e4);
  return ok;
}

/* ===== Sélection des questions ===== */
function weight(q) {
  const a = S.att[q.id];
  if (!a) return 3;
  let w = 1;
  if (a.lastOk === false) w += 3;
  if (a.box <= 1) w += 1;
  if (Date.now() - a.last > 7 * DAY) w += 1;
  return w;
}
const weightedPick = (pool, n) => pool.map(q => ({ q, k: Math.pow(Math.random(), 1 / weight(q)) })).sort((x, y) => y.k - x.k).slice(0, n).map(x => x.q);
function pickExam() {
  const per = Math.floor(EXAM.n / CATS.length);
  const out = [];
  CATS.forEach(c => out.push(...weightedPick(Q.filter(q => q.cat === c.id), per)));
  if (out.length < EXAM.n) out.push(...weightedPick(Q.filter(q => !out.includes(q)), EXAM.n - out.length));
  return shuffle(out);
}

/* ===== Séries numérotées (comme les applis d'auto-école) =====
   Contenu fixe et reproductible : chaque série n a toujours les mêmes questions
   (tant que la banque ne change pas), et les séries couvrent toute la banque à tour de rôle. */
const SERIES = { exam: 30, mix: 70, theme: 60, themeSize: 20 };
const hash = str => { let h = 2166136261; for (const c of str) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
const rng = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const seeded = (arr, seed) => { const r = rng(seed), a = arr.slice().sort((x, y) => x.id < y.id ? -1 : 1); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const slice = (perm, start, n) => Array.from({ length: Math.min(n, perm.length) }, (_, i) => perm[(start + i) % perm.length]);
function seriesQs(kind, n, cat) {
  if (kind === 'theme') { const perm = seeded(Q.filter(q => q.cat === cat), hash('theme' + cat)); return slice(perm, (n - 1) * SERIES.themeSize, SERIES.themeSize); }
  const per = Math.floor(EXAM.n / CATS.length), out = [];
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
function startSeries(kind, n, cat, immediate) {
  const qs = seriesQs(kind, n, cat);
  const title = kind === 'exam' ? `Examen blanc n°${n}` : kind === 'mix' ? `Série de 40 n°${n}` : `${CATS.find(c => c.id === cat).name} · série ${n}`;
  newSession({ kind: kind === 'exam' ? 'exam' : 'train', title, qs, immediate, cat, key: skey(kind, n, cat), limit: kind === 'exam' ? EXAM.minutes * 6e4 : 0 });
}

/* ===== Sessions ===== */
function newSession(o) {
  if (!o.qs.length) return toast('Aucune question disponible');
  const orders = {}; o.qs.forEach(q => orders[q.id] = shuffle(q.a.map((_, i) => i)));
  S.session = { key: o.key || null, kind: o.kind, title: o.title, ids: o.qs.map(q => q.id), orders, answers: {}, checked: {}, idx: 0, immediate: o.immediate, start: Date.now(), limit: o.limit || 0, qStart: Date.now() };
  if (o.cat) S.recentCat = o.cat;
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
  ['Suivi', [['progres', 'Mes progrès', 'chart']]],
];
const BNAV = [['accueil', 'Accueil', 'home'], ['cours', 'Cours', 'cap'], ['entrainement', 'S’entraîner', 'book'], ['examen', 'Examens', 'timer'], ['progres', 'Progrès', 'chart']];
const PARENT = { lecon: 'cours', fiche: 'cours', panneaux: 'cours', theme: 'entrainement', revision: 'entrainement', erreurs: 'entrainement', favoris: 'entrainement', jouer: '', bilan: '' };
function renderNav(cur) {
  const side = cur in PARENT && PARENT[cur] && !['revision', 'erreurs', 'favoris', 'panneaux'].includes(cur) ? PARENT[cur] : cur;
  $('#sidenav').innerHTML = '<div class="pill" id="pill"></div>' + NAV.map(([sec, items]) => (sec ? `<div class="navsec">${sec}</div>` : '') + items.map(([k, t, i, cnt]) => {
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
  clearInterval(timerId);
  parts = []; clearTimeout(confTimer); closeDialog();
  const h = (location.hash || '#accueil').slice(1);
  let [v, arg] = h.split(/-(.+)/);
  if (v === 'themes') v = 'entrainement';
  if (v === 'stats') v = 'progres';
  const views = { accueil: home, cours: () => coursPage(arg), lecon: () => lessonPage(arg), fiche: () => fichePage(arg), entrainement: () => train(arg), theme: () => theme(+arg), examen: () => examSetup(arg), panneaux: () => signsPage(arg), progres: () => progress(arg), confidentialite: () => legal('conf'), mentions: () => legal('ment'), revision, erreurs, favoris, jouer: () => S.session ? play() : home() };
  if (!views[v]) v = 'accueil';
  V().style.removeProperty('--c');
  renderNav(v);
  views[v]();
  Theme.apply();
  if (v !== 'jouer') { V().classList.remove('enter'); void V().offsetWidth; V().classList.add('enter'); animate(); }
  window.scrollTo(0, 0);
}
addEventListener('hashchange', route);
const go = h => { if (location.hash === '#' + h) route(); else location.hash = h; };
const V = () => $('#view');

const isWide = k => /^(sc_|agglo|fin_agglo|feu_pn)/.test(k);
function illustrationFor(q) {
  if (q.img && window.SIGNS[q.img]) return null;
  const exact = ILLUSTRATIONS[q.id];
  if (exact && exact.question === q.q) return exact;
  return ILLUSTRATIONS.$byText?.[q.q] || ILLUSTRATIONS.$bySub?.[q.sub] || null;
}
function imgHTML(q) {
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
  if (due >= 10) return { k: 'rev', e: 'Révision', t: 'Ta révision du jour est prête', s: `${due} questions à revoir pour ancrer ce que tu as appris.`, b: 'Réviser', c: '#2dd4bf', g: 'teal' };
  if (g.seen < 150) return { k: 'cat', id: least.c.id, e: 'Thème ' + least.c.id, t: least.c.name, s: `Thème le moins travaillé : ${least.s.seen}/${least.s.total} questions vues. Une série de 20 questions t’attend.`, b: 'Commencer', c: cc(least.c.id) };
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
  return `<div><div class="row" style="justify-content:space-between;align-items:flex-end"><h3 class="sec">Derniers scores</h3><a href="#progres" class="small" style="color:var(--ink2);margin-bottom:10px;text-decoration:none">${best != null ? `Meilleur examen ${best}/${EXAM.n} · ` : ''}Tout voir ›</a></div>
  <div class="list">${items.map(o => row({ href: o.href, n: `<span class="scn">${o.score}<small>/${o.total}</small></span>`, c: o.pass ? 'var(--ok)' : o.p >= 60 ? 'var(--warn)' : 'var(--ko)', t: esc(o.t), s: `${when(o.d)} · ${o.pass ? 'réussi' : o.p + ' %'}`, p: o.p })).join('')}</div></div>`;
}
function home() {
  const g = globalStats(), done = S.days[today()] || 0, st = streak(), rd = readiness(), ns = nextStep();
  const prog = pct(g.mastered, Q.length), li = LEVELS.indexOf(rd.level);
  const h = new Date().getHours();
  V().innerHTML = `
  ${header(h < 18 ? 'Bonjour' : 'Bonsoir', new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }), '<button class="themebtn mob" aria-label="Changer de thème"></button>')}
  <div class="stagger">
    <section class="hero aurora" style="--c:${ns.c};--g1:${ns.g ? GR[ns.g][0] : ns.c};--g2:${ns.g ? GR[ns.g][1] : '#8b5cf6'}">
      <span class="eyebrow"><span class="dot"></span>${ns.e}</span>
      <h2>${esc(ns.t)}</h2><p>${ns.s}</p>
      <div class="row"><button class="btn pri" id="ns-go">${ns.b}${ico('arrow', 'arr')}</button>${ns.k === 'resume' ? '<button class="btn ghost" id="drop">Abandonner</button>' : ''}</div>
    </section>
    <div class="grid g3 kpis" style="margin-top:12px">
      <a class="card kpi aurora" href="#progres" style="--g1:#4f7cff;--g2:#8b5cf6"><span>Progression</span><b>${num(prog, '%')}</b>${bar(prog, 'style="--c:var(--ink)"')}</a>
      <a class="card kpi aurora" href="#progres-pret" style="--g1:#8b5cf6;--g2:#ec4899"><span>Niveau</span><b class="lvl">${rd.level}</b><div class="steps">${LEVELS.map((l, i) => `<i class="${i <= li ? 'on' : ''}"></i>`).join('')}</div></a>
      <a class="card kpi aurora" href="#progres-reglages" style="--g1:#f59e0b;--g2:#f97316"><span>Objectif · ${plural(st, 'jour')} de suite</span><b>${num(done)}<small> / ${S.goal}</small></b>${bar(pct(done, S.goal), `style="--c:${done >= S.goal ? 'var(--ok)' : 'var(--ink)'}"`)}</a>
    </div>
    ${(() => { const r = toReview(); if (!r.weak.length) return ''; return `<div><div class="row" style="justify-content:space-between;align-items:flex-end"><h3 class="sec">À revoir en priorité</h3><a href="#progres-revoir" class="small" style="color:var(--ink2);margin-bottom:10px;text-decoration:none">Tout voir ›</a></div><div class="list">${r.weak.slice(0, 3).map(o => row({ href: '#progres-revoir', n: o.rate + '%', c: o.rate < 50 ? '#f43f5e' : '#f59e0b', t: esc(o.sub), s: esc(CATS.find(c => c.id === o.cat).name), p: o.rate })).join('')}</div></div>`; })()}
    ${lastScores()}
    <div><h3 class="sec">Accès rapide</h3>
    <div class="tiles stagger">
      ${tile({ href: '#examen', i: 'timer', g: 'violet', t: 'Examen blanc', s: '40 questions · 30 min' })}
      ${tile({ href: '#revision', i: 'repeat', g: 'teal', t: 'Révision du jour', s: 'Les questions à revoir', r: dueList().length })}
      ${tile({ href: '#erreurs', i: 'x', g: 'rose', t: 'Mes erreurs', s: 'Retravaille ce qui coince', r: errorsList().length })}
      ${tile({ href: '#cours', i: 'cap', g: 'amber', t: 'Cours', s: `${Object.keys(S.lessons || {}).length}/${LESSONS.lessons.length} leçons lues` })}
    </div></div>
    <p class="notice">${Q.length} questions pédagogiques originales et gratuites. Elles ne sont pas des questions officielles de l’examen et ont été rédigées d’après la réglementation en vigueur au ${DB.version.split('-').reverse().join('/')}.</p>
  </div>`;
  $('#ns-go').onclick = () => ({ resume: play, rev: () => go('revision'), exam: () => go('examen'), cat: () => newSession({ kind: 'train', title: CATS.find(c => c.id === ns.id).name, qs: weightedPick(Q.filter(q => q.cat === ns.id), 20), immediate: true, cat: ns.id }) })[ns.k]();
  if (ns.k === 'resume') $('#drop').onclick = () => { S.session = null; save(); route(); };
}

/* ===== S'entraîner ===== */
function train(tab = '') {
  if (!['', 'series', 'revisions', 'modes'].includes(tab)) tab = '';
  let body = '';
  if (!tab) body = `<div class="list stagger">${CATS.map(c => { const s = catStats(c.id); return row({ href: '#theme-' + c.id, n: c.id, c: cc(c.id), t: esc(c.name), s: `${s.seen}/${s.total} vues${s.attempts ? ' · ' + s.rate + ' % de réussite' : ''}`, p: s.cover, r: s.cover + ' %' }); }).join('')}</div>`;
  if (tab === 'series') {
    const done = Object.keys(S.sres || {}).filter(k => k.startsWith('mix-')).length;
    body = `<div class="card aurora" style="--g1:#0ea5e9;--g2:#6366f1;margin-bottom:14px"><div class="row" style="justify-content:space-between"><div><h3>${SERIES.mix} séries de 40 questions</h3><p class="muted small" style="margin:4px 0 0">Questions de tous les thèmes, sans chrono. Fais-les dans l’ordre : chaque série terminée débloque la suivante · ${done}/${SERIES.mix} faites</p></div><div class="toggle" style="margin:0;padding:10px 14px"><span class="small"><b>Correction après chaque question</b></span><button class="sw" id="mx-imm" aria-label="Correction immédiate"></button></div></div></div>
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
      ${tile({ id: 'm-hard', i: 'flag', g: 'orange', t: 'Questions difficiles', s: 'Les plus piégeuses' })}
      ${tile({ id: 'm-int', i: 'zap', g: 'amber', t: 'Mode intensif', s: '50, 100 ou 200 questions' })}
    </div>`;
  V().innerHTML = `${header('S’entraîner', { '': 'Les 10 thèmes de l’examen théorique général.', series: 'Entraîne-toi sur des séries complètes de 40 questions.', revisions: 'Retravaille ce que tu maîtrises mal.', modes: 'Des séries mélangées pour varier.' }[tab])}
  ${tabs('entrainement', tab, [['', 'Thèmes'], ['series', 'Séries de 40'], ['revisions', 'Révisions'], ['modes', 'Modes']])}${body}`;
  if (tab === 'series') { const sw = $('#mx-imm'); sw.onclick = () => sw.classList.toggle('on'); V().querySelectorAll('.sn').forEach(b => b.onclick = () => { const n = +b.dataset.n; if (seriesLocked('mix', n)) { b.classList.remove('nope'); void b.offsetWidth; b.classList.add('nope'); return toast(`Termine d’abord la série n°${n - 1}`); } startSeries('mix', n, null, sw.classList.contains('on')); }); }
  const on = (id, f) => { const e = $('#' + id); if (e) e.onclick = f; };
  on('m-weak', () => go('theme-' + $('#m-weak').dataset.c));
  on('m-img', () => newSession({ kind: 'train', title: 'Questions en images', qs: weightedPick(Q.filter(q => q.img || PHOTOS.has(q.id) || illustrationFor(q)), 20), immediate: true }));
  on('m-rand', () => newSession({ kind: 'train', title: 'Série aléatoire', qs: weightedPick(Q, 20), immediate: true }));
  on('m-hard', () => newSession({ kind: 'train', title: 'Questions difficiles', qs: weightedPick(Q.filter(q => q.diff === 3), 20), immediate: true }));
  on('m-int', intensive);
}
function chipGroup(el) {
  el.querySelectorAll('.chip').forEach(b => b.onclick = () => { el.querySelectorAll('.chip').forEach(x => x.classList.remove('on')); b.classList.add('on'); el.dispatchEvent(new Event('change')); });
}
function intensive() {
  dialog(`<h3>Mode intensif</h3><p class="muted small">Questions de tous les thèmes. Tes réponses sont enregistrées au fur et à mesure : tu peux quitter et reprendre.</p>
  <div class="lbl">Nombre de questions</div><div class="chips" id="in-n">${[50, 100, 200].map((n, i) => `<button class="chip ${i ? '' : 'on'}" data-v="${n}">${n}</button>`).join('')}</div>
  <div class="lbl">Contenu</div><div class="chips" id="in-s"><button class="chip on" data-v="all">Tout</button><button class="chip" data-v="hard">Difficiles</button><button class="chip" data-v="weak">Thèmes faibles</button></div>
  <div class="toggle"><span><b>Correction après chaque question</b></span><button class="sw on" id="in-imm" aria-label="Correction immédiate"></button></div>
  <div class="row" style="margin-top:18px"><button class="btn ghost" data-close>Annuler</button><button class="btn pri" id="in-go" style="flex:1">Commencer</button></div>`, d => {
    chipGroup(d.querySelector('#in-n')); chipGroup(d.querySelector('#in-s'));
    const sw = d.querySelector('#in-imm'); sw.onclick = () => sw.classList.toggle('on');
    d.querySelector('#in-go').onclick = () => {
      const n = +d.querySelector('#in-n .on').dataset.v, s = d.querySelector('#in-s .on').dataset.v;
      let pool = Q;
      if (s === 'hard') pool = Q.filter(q => q.diff === 3);
      if (s === 'weak') { const w = CATS.map(c => ({ id: c.id, r: catStats(c.id) })).sort((a, b) => (a.r.attempts ? a.r.rate : 101) - (b.r.attempts ? b.r.rate : 101)).slice(0, 3).map(x => x.id); pool = Q.filter(q => w.includes(q.cat)); }
      closeDialog(); newSession({ kind: 'train', title: 'Mode intensif', qs: weightedPick(pool, n), immediate: sw.classList.contains('on') });
    };
  });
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
  <div class="grid g2" style="margin-top:12px"><button class="btn pri" id="t-20">Série de 20 questions${ico('arrow', 'arr')}</button><button class="btn" id="t-opt">Personnaliser la série</button></div>
  <div><div class="row" style="justify-content:space-between;align-items:flex-end"><h3 class="sec">Séries du thème · ${SERIES.theme} séries de ${SERIES.themeSize} questions</h3><span class="muted small" style="margin-bottom:10px">${Object.keys(S.sres || {}).filter(k => k.startsWith('theme-' + id + '-')).length}/${SERIES.theme} faites</span></div>${seriesGrid('theme', SERIES.theme, id)}</div>
  <div><h3 class="sec">Sous-thèmes</h3>
  <div class="list stagger">${c.subs.map((sb, i) => { const qs = Q.filter(q => q.cat === id && q.sub === sb), seen = qs.filter(q => S.att[q.id]).length; return row({ data: `data-sub="${i}"`, n: String(i + 1).padStart(2, '0'), t: esc(sb), s: `${seen}/${qs.length} vues`, p: pct(seen, qs.length), c: cc(id) }); }).join('')}</div></div>
  </div>`;
  const start = (qs, imm, title) => newSession({ kind: 'train', title: title || c.name, qs, immediate: imm, cat: id });
  $('#t-20').onclick = () => start(weightedPick(Q.filter(q => q.cat === id), 20), true);
  V().querySelectorAll('[data-sub]').forEach(b => b.onclick = () => { const sb = c.subs[+b.dataset.sub]; start(weightedPick(Q.filter(q => q.cat === id && q.sub === sb), 10), true, c.name + ' · ' + sb); });
  $('#t-opt').onclick = () => themeOptions(c);
  V().querySelectorAll('.sn').forEach(b => b.onclick = () => startSeries('theme', +b.dataset.n, id, true));
}
function themeOptions(c) {
  const id = c.id;
  dialog(`<h3>Personnaliser la série</h3>
    <div class="lbl">Sous-thème</div><select id="t-sub" class="sel"><option value="">Tous les sous-thèmes</option>${c.subs.map(x => `<option>${esc(x)}</option>`).join('')}</select>
    <div class="lbl">Difficulté</div><div class="chips" id="t-diff"><button class="chip on" data-v="0">Toutes</button><button class="chip" data-v="1">Facile</button><button class="chip" data-v="2">Moyenne</button><button class="chip" data-v="3">Difficile</button></div>
    <div class="lbl">Questions</div><div class="chips" id="t-src"><button class="chip on" data-v="all">Toutes</button><button class="chip" data-v="new">Non faites</button><button class="chip" data-v="err">Ratées</button><button class="chip" data-v="fav">Favorites</button></div>
    <div class="lbl">Nombre</div><div class="chips" id="t-n"><button class="chip on" data-v="10">10</button><button class="chip" data-v="20">20</button><button class="chip" data-v="40">40</button><button class="chip" data-v="999">Toutes</button></div>
    <div class="toggle"><span><b>Correction après chaque question</b><span class="muted small" id="t-immhint"></span></span><button class="sw" id="t-imm" aria-label="Correction immédiate"></button></div>
    <p class="muted small" id="t-info" style="margin:12px 0"></p>
    <div class="row"><button class="btn ghost" data-close>Annuler</button><button class="btn pri" id="t-go" style="flex:1">Commencer</button></div>`, d => {
    const q$ = k => d.querySelector(k);
    ['#t-diff', '#t-src', '#t-n'].forEach(k => chipGroup(q$(k)));
    const sw = q$('#t-imm'); let touched = false;
    sw.onclick = () => { touched = true; sw.classList.toggle('on'); upd(); };
    const val = k => q$(k + ' .on').dataset.v;
    const pool = () => Q.filter(q => q.cat === id && (!q$('#t-sub').value || q.sub === q$('#t-sub').value) && (val('#t-diff') === '0' || q.diff === +val('#t-diff')) && (
      val('#t-src') === 'all' || (val('#t-src') === 'new' && !S.att[q.id]) || (val('#t-src') === 'err' && S.att[q.id] && S.att[q.id].lastOk === false) || (val('#t-src') === 'fav' && S.fav.includes(q.id))));
    function upd() {
      const n = Math.min(+val('#t-n'), pool().length);
      if (!touched) sw.classList.toggle('on', +val('#t-n') < 40);
      q$('#t-immhint').textContent = sw.classList.contains('on') ? 'La bonne réponse s’affiche dès que tu valides.' : 'Toutes les corrections à la fin.';
      q$('#t-info').textContent = n ? `${plural(n, 'question')} · environ ${Math.max(1, Math.round(n * .5))} min` : 'Aucune question ne correspond à ces filtres.';
      q$('#t-go').disabled = !n;
    }
    ['#t-diff', '#t-src', '#t-n'].forEach(k => q$(k).addEventListener('change', upd)); q$('#t-sub').onchange = upd; upd();
    q$('#t-go').onclick = () => { const p = pool(); closeDialog(); newSession({ kind: 'train', title: c.name, qs: weightedPick(p, Math.min(+val('#t-n'), p.length)), immediate: sw.classList.contains('on'), cat: id }); };
  });
}

/* ===== Examens ===== */
function examSetup(arg) {
  if (arg && arg.startsWith('r')) return examReview(+arg.slice(1));
  const ex = S.exams, best = ex.length ? Math.max(...ex.map(e => e.score)) : 0, last5 = ex.slice(-5);
  V().innerHTML = `${header('Examens blancs', 'Les conditions de l’épreuve théorique générale.')}
  <div class="stagger">
  <section class="hero aurora" style="--c:#a78bfa;--g1:#4f7cff;--g2:#8b5cf6">
    <div class="examfacts"><div><b>${EXAM.n}</b><span>questions</span></div><div><b>${EXAM.minutes}</b><span>minutes</span></div><div><b>${EXAM.pass}/${EXAM.n}</b><span>pour réussir</span></div></div>
    <div class="toggle"><span><b>Mode officiel</b><span class="muted small">Aucune correction avant la fin (recommandé)</span></span><button class="sw on" id="e-off" aria-label="Mode officiel"></button></div>
    <button class="btn pri full" style="margin-top:14px" id="e-go">Examen aléatoire${ico('arrow', 'arr')}</button>
    <p class="muted small" style="margin:12px 0 0">L’examen aléatoire privilégie les questions jamais vues et tes points faibles. Les examens numérotés ont toujours les mêmes questions : idéal pour suivre tes progrès.</p>
  </section>
  <div class="grid g3 kpis" style="margin-top:12px">
    <div class="card kpi"><span>Réussis</span><b>${num(ex.filter(e => e.passed).length)}<small> / ${ex.length}</small></b></div>
    <div class="card kpi"><span>Meilleur score</span><b>${ex.length ? num(best) : '—'}<small>${ex.length ? ' / 40' : ''}</small></b></div>
    <div class="card kpi"><span>Moyenne récente</span><b>${last5.length ? (last5.reduce((a, e) => a + e.score, 0) / last5.length).toFixed(1) : '—'}</b></div>
  </div>
  <div><div class="row" style="justify-content:space-between;align-items:flex-end"><h3 class="sec">${SERIES.exam} examens blancs</h3><span class="muted small" style="margin-bottom:10px">${Object.keys(S.sres || {}).filter(k => k.startsWith('exam-')).length}/${SERIES.exam} faits · vert = réussi</span></div>${seriesGrid('exam', SERIES.exam, null, EXAM.pass)}</div>
  ${ex.length >= 1 ? `<div style="margin-top:12px">${chartCard('ch2', [['exam', 'Examens']])}</div>` : ''}
  <div><h3 class="sec">Mes résultats</h3>
  ${ex.length ? `<div class="list stagger">${ex.slice().reverse().slice(0, 30).map(e => e.items ? row({ href: '#examen-r' + e.d, i: e.passed ? 'check' : 'close', c: e.passed ? 'var(--ok)' : 'var(--ko)', t: `${e.score}/${e.total} · ${e.passed ? 'Réussi' : 'Échec'}`, s: `${esc(e.title || 'Examen blanc')} · ${new Date(e.d).toLocaleString('fr-FR', { dateStyle: 'medium', timeStyle: 'short' })} · ${fmtTime(e.dur / 1000)}`, r: 'Revoir' }) : `<div class="li static" style="--c:${e.passed ? 'var(--ok)' : 'var(--ko)'}"><span class="lic">${ico(e.passed ? 'check' : 'close')}</span><span class="lit"><b>${e.score}/${e.total} · ${e.passed ? 'Réussi' : 'Échec'}</b><span>${new Date(e.d).toLocaleString('fr-FR', { dateStyle: 'medium', timeStyle: 'short' })} · ${fmtTime(e.dur / 1000)}</span></span></div>`).join('')}</div>` : `<div class="card empty">${ico('timer')}<div>Tes examens apparaîtront ici.</div></div>`}</div>
  </div>`;
  const sw = $('#e-off'); sw.onclick = () => sw.classList.toggle('on');
  $('#e-go').onclick = () => newSession({ kind: 'exam', title: 'Examen blanc aléatoire', qs: pickExam(), immediate: !sw.classList.contains('on'), limit: EXAM.minutes * 6e4 });
  V().querySelectorAll('.sn').forEach(b => b.onclick = () => startSeries('exam', +b.dataset.n, null, !sw.classList.contains('on')));
  mountChart('ch2', [['exam']]);
}
function examReview(d) {
  const e = S.exams.find(x => x.d === d);
  if (!e || !e.items) { V().innerHTML = `${back('examen', 'Examens')}<div class="card empty">Cet examen n’a pas de détail enregistré.</div>`; return; }
  const res = e.items.map(([id, sel]) => ({ q: byId[id], sel })).filter(r => r.q).map(r => Object.assign(r, { ok: isRight(r.q, r.sel) }));
  const wrong = res.filter(r => !r.ok);
  V().innerHTML = `${back('examen', 'Examens')}${header(`${e.score}/${e.total} · ${e.passed ? 'Réussi' : 'Échec'}`, `${esc(e.title || 'Examen blanc')} · ${new Date(e.d).toLocaleString('fr-FR', { dateStyle: 'long', timeStyle: 'short' })} · ${fmtTime(e.dur / 1000)}`, wrong.length ? `<button class="btn pri" id="xr-err">Retravailler mes ${wrong.length} erreur${wrong.length > 1 ? 's' : ''}</button>` : '')}
  <div class="row" style="justify-content:flex-end"><div class="chips" id="xr-f"><button class="chip on" data-v="ko">Erreurs</button><button class="chip" data-v="all">Toutes</button></div></div>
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
  V().innerHTML = `${header('Panneaux', 'Les panneaux, feux et voyants classés par famille.', `<div class="row"><button class="btn" id="sg-q1">${ico('image')}Quel est ce panneau ?</button><button class="btn" id="sg-q2">${ico('sign')}Retrouve le panneau</button></div>`)}
  <div class="tabs">${fams.map(f => `<a href="#panneaux-${slug(f)}" class="${f === cur ? 'on' : ''}">${f}</a>`).join('')}</div>
  <div class="signs stagger">${keys.map(k => `<button class="sgn ${isWide(k) ? 'wide' : ''}" data-k="${k}">${sg(k)}<span>${esc(info[k][1])}</span></button>`).join('')}</div>`;
  V().querySelectorAll('.sgn').forEach(b => b.onclick = () => {
    const k = b.dataset.k, [f, name, mean] = info[k];
    const rel = Q.filter(q => q.img === k);
    dialog(`<div style="display:grid;place-items:center;padding:8px 0 14px"><div style="width:${isWide(k) ? 220 : 150}px">${sg(k)}</div></div>
      <span class="tag">${esc(f)}</span><h3 style="margin-top:8px">${esc(name)}</h3>${mean ? `<p class="muted" style="margin:6px 0 0">${esc(mean)}</p>` : ''}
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
  const sel = ss.answers[id] || [], checked = !!ss.checked[id], ord = ss.orders[id], linear = ss.immediate;
  const n = ss.ids.length, answered = ss.ids.filter(i => (ss.answers[i] || []).length).length, isFav = S.fav.includes(id);
  const cls = i => { const on = sel.includes(i); if (!checked) return on ? 'sel' : ''; if (q.c.includes(i)) return on ? 'good' : 'miss'; return on ? 'bad' : ''; };
  const ok = checked && isRight(q, sel), fresh = play.last !== id, catName = CATS.find(c => c.id === q.cat).name;
  V().style.setProperty('--c', cc(q.cat));
  V().innerHTML = `
  <div class="qhead">
    <button class="icon" id="quit" aria-label="Quitter">${ico('close')}</button>
    <div class="t"><b>${esc(ss.title)}</b><span>${catName !== ss.title ? `<span class="tag">${esc(catName)}</span>` : ''}<span>Question ${ss.idx + 1} sur ${n}${ss.kind === 'exam' ? ' · ' + answered + ' répondue' + (answered > 1 ? 's' : '') : ''}</span></span></div>
    ${ss.limit ? `<div class="timer" id="tm"></div>` : ''}
    <button class="icon ${isFav ? 'on' : ''}" id="fav" aria-label="Favori">${ico('star')}</button>
  </div>
  <div class="bar qprog" style="--c:var(--ink)"><i style="width:${(ss.idx + (checked || !linear && sel.length ? 1 : 0)) / n * 100}%"></i></div>
  <div class="qcard ${fresh ? 'anim' : ''}" id="qc">
    ${imgHTML(q)}
    <div class="qbody">
      <p class="qtext">${esc(q.q)}</p>
      <div class="hint">Une ou plusieurs bonnes réponses${ss.kind !== 'exam' ? ' · ' + ['', 'facile', 'intermédiaire', 'difficile'][q.diff] : ''}</div>
      <div class="ans">${ord.map((i, k) => `<button class="a ${cls(i)}" data-i="${i}" style="--i:${k}" ${checked ? 'disabled' : ''}><span class="k">${'ABCDEF'[k]}</span><span>${esc(q.a[i])}</span></button>`).join('')}</div>
      ${checked ? verdictHTML(q, ok) : ''}
      <div class="qfoot" id="qf"></div>
    </div>
  </div>
  ${!linear ? `<div class="navgrid">${ss.ids.map((x, i) => `<button data-j="${i}" class="${(ss.answers[x] || []).length ? 'done' : ''} ${i === ss.idx ? 'cur' : ''}">${i + 1}</button>`).join('')}</div>` : ''}
  <p class="small" style="margin-top:16px;text-align:center"><a href="#" id="report" style="color:var(--ink3)">Signaler une erreur dans cette question</a></p>`;
  if (fresh) window.scrollTo(0, 0);
  play.last = id;

  V().querySelectorAll('.a').forEach(b => b.onclick = () => {
    const i = +b.dataset.i, cur = ss.answers[id] || [];
    ss.answers[id] = cur.includes(i) ? cur.filter(x => x !== i) : [...cur, i];
    save(); play();
  });
  $('#fav').onclick = () => { S.fav = isFav ? S.fav.filter(x => x !== id) : [...S.fav, id]; save(); play(); toast(isFav ? 'Retirée des favoris' : 'Ajoutée aux favoris'); };
  $('#quit').onclick = () => dialog(`<h3>Quitter la série ?</h3><p class="muted small">${ss.kind === 'exam' ? 'L’examen est conservé : tu pourras le reprendre depuis l’accueil (le chronomètre continue).' : 'Ta progression est conservée : tu pourras reprendre depuis l’accueil.'}</p><div class="row" style="margin-top:16px"><button class="btn ghost" data-close>Continuer</button><button class="btn pri" id="dq" style="flex:1">Quitter</button></div>`, d => d.querySelector('#dq').onclick = () => { closeDialog(); go('accueil'); });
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
      $('#next').onclick = () => { if (last) finish(); else { ss.idx++; ss.qStart = Date.now(); save(); play(); } };
    }
  } else {
    f.innerHTML = `<button class="btn" id="prev" ${ss.idx ? '' : 'disabled'}>Précédente</button>${last ? '' : `<button class="btn ${sel.length ? 'pri' : ''}" id="nx">Suivante</button>`}<button class="btn ${last ? 'pri' : 'ghost'}" id="end">${ss.kind === 'exam' ? 'Rendre la copie' : 'Terminer la série'}</button>`;
    $('#prev').onclick = () => { ss.idx--; save(); play(); };
    if (!last) $('#nx').onclick = () => { ss.idx++; save(); play(); };
    $('#end').onclick = () => {
      const miss = n - answered;
      dialog(`<h3>${ss.kind === 'exam' ? 'Rendre la copie ?' : 'Terminer la série ?'}</h3><p class="muted small">${miss ? `<b style="color:var(--warn)">${plural(miss, 'question')} sans réponse</b>, comptée${miss > 1 ? 's' : ''} fausse${miss > 1 ? 's' : ''}.` : 'Toutes les questions ont une réponse.'} Les corrections s’afficheront ensuite.</p><div class="row" style="margin-top:16px"><button class="btn ghost" data-close>Revenir</button><button class="btn pri" id="dok" style="flex:1">Valider</button></div>`, d => d.querySelector('#dok').onclick = () => { closeDialog(); finish(); });
    };
  }
  if (ss.limit) {
    const tm = $('#tm');
    const upd = () => { const left = (ss.start + ss.limit - Date.now()) / 1000; tm.textContent = fmtTime(left); tm.classList.toggle('low', left < 120); if (left <= 0) { clearInterval(timerId); finish(true); } };
    upd(); timerId = setInterval(upd, 1000);
  }
}
function verdictHTML(q, ok) {
  return `<div class="verdict ${ok ? 'ok' : 'ko'}"><h4>${ico(ok ? 'check' : 'close')}${ok ? 'Bonne réponse' : 'Mauvaise réponse'}</h4>
  ${ok ? '' : `<p><b>Réponse${q.c.length > 1 ? 's' : ''} attendue${q.c.length > 1 ? 's' : ''} :</b> ${q.c.map(i => esc(q.a[i])).join(' · ')}</p>`}
  <p>${esc(q.e)}</p>${q.tip ? `<div class="tip">${esc(q.tip)}</div>` : ''}${lessonLink(q)}</div>`;
}
function report(q) {
  const txt = `Signalement ${q.id} — ${q.q}`;
  dialog(`<h3>Signaler la question ${q.id}</h3><p class="muted small">Copie cette référence et envoie-la avec ta remarque. La question reste utilisable en attendant sa vérification.</p><div class="card" style="background:var(--bg2);font-size:13px;margin:12px 0">${esc(txt)}</div><div class="row"><button class="btn ghost" data-close>Fermer</button><button class="btn pri" id="cp" style="flex:1">Copier la référence</button></div>`, d => d.querySelector('#cp').onclick = async e => { try { await navigator.clipboard.writeText(txt); e.target.textContent = 'Copié'; } catch (_) { e.target.textContent = 'Copie impossible'; } });
}

/* ===== Bilan ===== */
function finish(timeout) {
  clearInterval(timerId);
  const ss = S.session; if (!ss) return go('accueil');
  const dur = Date.now() - ss.start, per = Math.round(dur / ss.ids.length);
  const res = ss.ids.map(id => { const q = byId[id], sel = ss.answers[id] || []; const ok = ss.kind === 'train' && ss.checked[id] ? isRight(q, sel) : record(q, sel, per); return { q, sel, ok }; });
  const score = res.filter(r => r.ok).length, n = res.length;
  const cats = {}; res.forEach(r => { const c = cats[r.q.cat] || (cats[r.q.cat] = [0, 0]); c[1]++; if (r.ok) c[0]++; });
  let passed = null;
  if (ss.kind === 'exam') { passed = score >= EXAM.pass; S.exams.push({ d: Date.now(), score, total: n, dur, passed, cats, title: ss.title, items: res.map(r => [r.q.id, r.sel]) }); }
  if (ss.key) { S.sres = S.sres || {}; const r = S.sres[ss.key] || { best: 0, n: 0, total: n }; S.sres[ss.key] = { best: Math.max(r.best, score), last: score, n: r.n + 1, total: n, d: Date.now() }; }
  S.series++; S.session = null; save();
  renderResult({ title: ss.title, kind: ss.kind, res, score, n, dur, passed, cats, timeout });
}
function renderResult(R) {
  history.replaceState(null, '', '#bilan');
  renderNav('bilan');
  const p = pct(R.score, R.n), good = R.kind === 'exam' ? R.passed : p >= 80;
  const catsSorted = Object.entries(R.cats).map(([c, v]) => ({ c: CATS.find(x => x.id === +c), v })).sort((a, b) => b.v[0] / b.v[1] - a.v[0] / a.v[1]);
  const wrong = R.res.filter(r => !r.ok);
  V().innerHTML = `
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
      <a class="btn ghost" href="#accueil">Accueil</a>
    </div>
  </div>
  ${R.kind === 'exam' ? `<div class="grid g2" style="margin-top:12px"><div class="card"><h3>Résultats par thème</h3>${catsSorted.map(x => `<div class="catrow"><span>${esc(x.c.name)}</span><span class="v">${x.v[0]}/${x.v[1]}</span>${bar(pct(x.v[0], x.v[1]), `style="--c:${x.v[0] === x.v[1] ? 'var(--ok)' : x.v[0] / x.v[1] < .5 ? 'var(--ko)' : 'var(--ink)'}"`)}</div>`).join('')}</div>
  <div class="card"><h3>Points forts</h3><p class="muted small">${catsSorted.filter(x => x.v[0] === x.v[1]).map(x => esc(x.c.name)).join(' · ') || '—'}</p><h3 style="margin-top:16px">Points faibles</h3><p class="muted small">${catsSorted.filter(x => x.v[0] < x.v[1]).reverse().slice(0, 4).map(x => esc(x.c.name)).join(' · ') || 'Aucun'}</p></div></div>` : ''}
  <div class="row" style="margin-top:26px;justify-content:space-between"><h2 style="font-size:19px">Corrections</h2><div class="chips" id="r-f"><button class="chip on" data-v="all">Toutes</button><button class="chip" data-v="ko">Erreurs</button></div></div>
  <div class="rev stagger" id="r-list"></div>`;
  const list = f => { $('#r-list').innerHTML = R.res.filter(r => f === 'all' || !r.ok).map(r => reviewItem(r.q, r.sel, r.ok, R.res.indexOf(r) + 1)).join('') || '<div class="empty">Aucune erreur.</div>'; animate($('#r-list').parentNode); };
  list('all'); chipGroup($('#r-f')); $('#r-f').addEventListener('change', () => list($('#r-f .on').dataset.v));
  if (wrong.length) $('#r-err').onclick = () => newSession({ kind: 'train', title: 'Revoir mes erreurs', qs: wrong.map(r => r.q), immediate: true });
  $('#r-again').onclick = () => go(R.kind === 'exam' ? 'examen' : S.recentCat ? 'theme-' + S.recentCat : 'entrainement');
  V().classList.remove('enter'); void V().offsetWidth; V().classList.add('enter'); animate(); window.scrollTo(0, 0);
  if (good) { confetti(true); confTimer = setTimeout(() => confetti(true), 500); } else if (R.kind === 'exam') fail(V().querySelector('.score'));
}
function reviewItem(q, sel, ok, n) {
  const t = thumb(q);
  return `<div class="revi ${ok ? 'ok' : 'ko'}">${t ? `<div class="im">${t}</div>` : ''}<div class="q">${n ? n + '. ' : ''}${esc(q.q)}</div><ul>${q.a.map((a, i) => `<li class="${q.c.includes(i) ? 'c' : sel && sel.includes(i) ? 'w' : ''}">${esc(a)}${sel && sel.includes(i) ? ' <span class="muted">(ton choix)</span>' : ''}</li>`).join('')}</ul>${sel && !sel.length ? '<p style="color:var(--warn)">Sans réponse</p>' : ''}<p>${esc(q.e)}</p>${q.tip ? `<div class="tip">${esc(q.tip)}</div>` : ''}</div>`;
}

/* ===== Révisions ===== */
function revision() {
  const due = dueList();
  V().innerHTML = `${back('entrainement-revisions', 'Révisions')}${header('Révision du jour', 'Les questions ratées reviennent vite, les questions maîtrisées de plus en plus tard : 1, 3, 7, 15 puis 30 jours.')}
  <div class="stagger"><div class="card" style="display:flex;gap:16px;align-items:center;flex-wrap:wrap"><div class="stat" style="flex:1"><b>${num(due.length)}</b><span>${due.length > 1 ? 'questions' : 'question'} à revoir aujourd’hui</span></div>
  <button class="btn pri" id="rv-go" ${due.length ? '' : 'disabled'}>Réviser ${Math.min(due.length, 30) || ''}</button></div>
  ${due.length ? '' : `<div class="empty">${ico('repeat')}<div>${Object.keys(S.att).length ? 'Rien à réviser pour le moment. Reviens demain ou lance une nouvelle série.' : 'Commence par une série d’entraînement : tes révisions se programmeront automatiquement.'}</div></div>`}</div>`;
  if (due.length) $('#rv-go').onclick = () => newSession({ kind: 'train', title: 'Révision du jour', qs: shuffle(due).slice(0, 30), immediate: true });
}
function erreurs() {
  const all = errorsList();
  V().innerHTML = `${back('entrainement-revisions', 'Révisions')}${header('Mes erreurs', plural(all.length, 'question') + ' dont la dernière réponse était fausse.', all.length ? `<button class="btn pri" id="er-go">Réviser mes erreurs</button>` : '')}
  ${all.length ? `<div class="tabs" id="er-c"><a href="#" class="on" data-v="0">Tous les thèmes</a>${CATS.filter(c => all.some(q => q.cat === c.id)).map(c => `<a href="#" data-v="${c.id}">${esc(c.name)}</a>`).join('')}</div><div class="chips" id="er-d"><button class="chip on" data-v="0">Toutes difficultés</button><button class="chip" data-v="1">Facile</button><button class="chip" data-v="2">Moyenne</button><button class="chip" data-v="3">Difficile</button></div><div class="rev stagger" id="er-l"></div>` : `<div class="card empty">${ico('check')}<div>Aucune erreur enregistrée pour l’instant.</div></div>`}`;
  if (!all.length) return;
  const cur = () => { const c = +$('#er-c .on').dataset.v, d = +$('#er-d .on').dataset.v; return all.filter(q => (!c || q.cat === c) && (!d || q.diff === d)).sort((a, b) => S.att[b.id].last - S.att[a.id].last); };
  const draw = () => { $('#er-l').innerHTML = cur().map(q => { const a = S.att[q.id]; return `<div><div class="muted small" style="margin:0 0 4px 2px">${new Date(a.last).toLocaleDateString('fr-FR')} · ${plural(a.n, 'tentative')} · ${esc(CATS.find(c => c.id === q.cat).name)}</div>${reviewItem(q, a.lastSel || [], false)}</div>`; }).join('') || '<div class="empty">Aucune erreur avec ces filtres.</div>'; animate($('#er-l').parentNode); };
  $('#er-c').querySelectorAll('a').forEach(a => a.onclick = e => { e.preventDefault(); $('#er-c .on').classList.remove('on'); a.classList.add('on'); draw(); });
  chipGroup($('#er-d')); $('#er-d').addEventListener('change', draw); draw();
  $('#er-go').onclick = () => newSession({ kind: 'train', title: 'Mes erreurs', qs: shuffle(cur()), immediate: true });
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
const isRead = l => !!(S.lessons || {})[lkey(l)];
function lessonLink(q) {
  const list = lessonsOf(q.cat), i = list.findIndex(l => l.sub === q.sub);
  return i < 0 ? '' : `<a class="lessonlink" href="#lecon-${q.cat}-${i}">${ico('cap')}Revoir le cours « ${esc(q.sub)} »</a>`;
}
function nextLesson() {
  for (const c of CATS) { const list = lessonsOf(c.id), i = list.findIndex(l => !isRead(l)); if (i >= 0) return { c, i, l: list[i] }; }
  return null;
}
function coursPage(arg = '') {
  if (/^\d+$/.test(arg)) return coursTheme(+arg);
  const tab = arg === 'fiches' ? 'fiches' : '';
  const total = LESSONS.lessons.length, read = LESSONS.lessons.filter(isRead).length, nx = nextLesson();
  let body;
  if (tab === 'fiches') body = `<div class="tiles stagger">${LESSONS.fiches.map((f, i) => tile({ href: '#fiche-' + f.slug, i: 'note', g: ['violet', 'teal', 'rose', 'amber', 'sky', 'pink', 'orange', 'gold'][i % 8], t: esc(f.title), s: esc(f.sub) })).join('')}</div>`;
  else body = `${nx ? `<section class="hero aurora" style="--g1:${cc(nx.c.id)};--g2:#8b5cf6;margin-bottom:12px"><span class="eyebrow"><span class="dot" style="background:${cc(nx.c.id)}"></span>${read ? 'Continuer' : 'Commencer'} · ${esc(nx.c.name)}</span><h2>${esc(nx.l.sub)}</h2><p>${esc(nx.l.intro)}</p><a class="btn pri" href="#lecon-${nx.c.id}-${nx.i}">Lire la leçon${ico('arrow', 'arr')}</a></section>` : `<div class="card" style="margin-bottom:12px"><h3>Toutes les leçons sont lues</h3><p class="muted small" style="margin:6px 0 0">Révise avec les fiches ou passe un examen blanc.</p></div>`}
    <div class="list stagger">${CATS.map(c => { const list = lessonsOf(c.id), r = list.filter(isRead).length; return row({ href: '#cours-' + c.id, n: c.id, c: cc(c.id), t: esc(c.name), s: `${r}/${list.length} leçons lues`, p: pct(r, list.length), r: pct(r, list.length) + ' %' }); }).join('')}</div>`;
  V().innerHTML = `${header('Cours', tab ? 'Les fiches pour réviser en quelques minutes.' : `${read}/${total} leçons lues · un cours par sous-thème, avec un mini-quiz.`, `<a class="btn" href="#panneaux">${ico('sign')}Panneaux</a>`)}
  ${tabs('cours', tab, [['', 'Leçons'], ['fiches', 'Fiches de révision']])}${body}`;
}
function coursTheme(id) {
  const c = CATS.find(x => x.id === id); if (!c) return coursPage();
  const list = lessonsOf(id), r = list.filter(isRead).length;
  V().style.setProperty('--c', cc(id));
  V().innerHTML = `${back('cours', 'Cours')}
  <div class="card themehead aurora" style="--g1:${cc(id)};--g2:#8b5cf6"><div style="flex:1"><span class="tag">Thème ${id}</span><h1 style="font-size:clamp(22px,3vw,30px);margin-top:6px">${esc(c.name)}</h1><p class="muted small" style="margin:6px 0 10px">${r}/${list.length} leçons lues</p>${bar(pct(r, list.length), `style="--c:${cc(id)}"`)}</div></div>
  <div class="list stagger" style="margin-top:12px">${list.map((l, i) => row({ href: `#lecon-${id}-${i}`, n: isRead(l) ? ico('check') : String(i + 1).padStart(2, '0'), c: isRead(l) ? 'var(--ok)' : cc(id), t: esc(l.sub), s: esc(l.sum) })).join('')}</div>
  <a class="btn full" style="margin-top:12px" href="#theme-${id}">S’entraîner sur ce thème${ico('arrow', 'arr')}</a>`;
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
    ${l.img && window.SIGNS[l.img] ? `<div class="qimg ${isWide(l.img) ? '' : 'sq'} lessonimg">${sg(l.img)}</div>` : ''}
    <div class="stagger">
      <section class="card"><h3>L’essentiel</h3><ol class="rules">${l.rules.map(r => `<li>${esc(r)}</li>`).join('')}</ol></section>
      ${l.ex.length ? `<section class="card exc"><h3>Exemple</h3>${l.ex.map(x => `<p>${esc(x)}</p>`).join('')}</section>` : ''}
      ${l.trap.length ? `<section class="card trapc"><h3>Piège à éviter</h3>${l.trap.map(x => `<p>${esc(x)}</p>`).join('')}</section>` : ''}
      ${l.tip ? `<div class="tip">${esc(l.tip)}</div>` : ''}
      <section class="card aurora sumc" style="--g1:${cc(cat)};--g2:#8b5cf6"><h3>À retenir</h3><p>${esc(l.sum)}</p></section>
      ${quiz.length ? `<section><h3 class="sec">Mini-quiz · ${quiz.length} question${quiz.length > 1 ? 's' : ''}</h3><div id="lq"></div></section>` : ''}
      <div class="row" style="margin-top:6px">
        <button class="btn ${isRead(l) ? '' : 'pri'}" id="l-read">${isRead(l) ? ico('check') + 'Leçon lue' : 'J’ai compris'}</button>
        ${pool.length ? `<button class="btn" id="l-train">S’entraîner (${Math.min(10, pool.length)} questions)</button>` : ''}
        ${next ? `<a class="btn ghost" href="${next}">Leçon suivante${ico('arrow', 'arr')}</a>` : `<a class="btn ghost" href="#cours-${cat}">Fin du thème</a>`}
      </div>
    </div>
  </article>`;
  const markRead = () => { if (!isRead(l)) { S.lessons = S.lessons || {}; S.lessons[lkey(l)] = Date.now(); save(); } const b = $('#l-read'); if (b) { b.classList.remove('pri'); b.innerHTML = ico('check') + 'Leçon lue'; } };
  $('#l-read').onclick = () => { markRead(); toast('Leçon marquée comme lue'); };
  const tr = $('#l-train'); if (tr) tr.onclick = () => { markRead(); newSession({ kind: 'train', title: l.sub, qs: weightedPick(pool, 10), immediate: true, cat }); };
  // mini-quiz en ligne
  let k = 0, score = 0;
  const drawQ = () => {
    const box = $('#lq'); if (!box) return;
    if (k >= quiz.length) { box.innerHTML = `<div class="card" style="text-align:center"><div class="big2">${score}/${quiz.length}</div><p class="muted small" style="margin:6px 0 0">${score === quiz.length ? 'Parfait, tu as compris l’essentiel.' : 'Relis les points qui coincent, puis entraîne-toi.'}</p></div>`; markRead(); if (score === quiz.length) confetti(false); return; }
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
  return `<div class="card chartcard"><div class="row" style="justify-content:space-between"><h3>Évolution de mes résultats</h3>${kinds.length < 2 ? '' : `<div class="seg sm" id="${id}-seg">${kinds.map(([k, t], i) => `<button data-k="${k}" class="${i ? '' : 'on'}">${t}</button>`).join('')}</div>`}</div><p class="muted small" id="${id}-sub" style="margin:4px 0 0"></p><div class="chart" id="${id}"><svg></svg><div class="tip2" hidden></div></div></div>`;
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
  if (!['', 'revoir', 'themes', 'pret', 'reglages'].includes(tab)) tab = '';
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
      <div class="card"><h3>Activité sur 14 jours</h3><div class="hist">${days.map((d, i) => `<div class="${d.v ? 'v' : ''}" style="height:${d.v / maxD * 100}%;--i:${i}" title="${d.k}"><span>${d.v || ''}</span></div>`).join('')}</div></div>
      <div class="card aurora" style="--g1:#f59e0b;--g2:#f97316"><h3>Régularité</h3><div class="stat" style="margin-top:10px"><b>${num(streak())}</b><span>jour${streak() > 1 ? 's' : ''} de suite · ${plural(S.series, 'série')} terminée${S.series > 1 ? 's' : ''}</span></div><a class="btn" href="#progres-reglages" style="margin-top:14px">Modifier mon objectif</a></div>
    </div></div>`;
  }
  if (tab === 'revoir') {
    const r = toReview(), due = dueList().length, cname = id => CATS.find(c => c.id === id).name;
    const plan = [];
    if (due) plan.push(['repeat', 'teal', `Fais ta révision du jour (${due} question${due > 1 ? 's' : ''})`, '#revision']);
    if (r.weak[0]) plan.push(['flag', 'rose', `Retravaille « ${esc(r.weak[0].sub)} » (${r.weak[0].rate} %)`, null, 'w0']);
    if (r.never[0]) plan.push(['book', 'sky', `Découvre « ${esc(r.never[0].sub)} », jamais travaillé`, null, 'n0']);
    plan.push(['timer', 'violet', 'Passe un examen blanc pour faire le point', '#examen']);
    body = `<div class="stagger">
      <div class="card aurora" style="--g1:#4f7cff;--g2:#8b5cf6"><h3>Ton plan pour aujourd’hui</h3><div class="plan">${plan.slice(0, 4).map((p, i) => `<${p[3] ? `a href="${p[3]}"` : `button data-plan="${p[4]}"`} class="planrow" style="--g1:${GR[p[1]][0]};--g2:${GR[p[1]][1]}"><span class="pn">${i + 1}</span><span>${p[2]}</span>${ico('chev', 'chev')}</${p[3] ? 'a' : 'button'}>`).join('')}</div></div>
      <div><h3 class="sec">Sous-thèmes à retravailler</h3>${r.weak.length ? `<div class="list">${r.weak.slice(0, 12).map((o, i) => row({ data: `data-w="${i}"`, n: o.rate + '%', c: o.rate < 50 ? '#f43f5e' : '#f59e0b', t: esc(o.sub), s: `${esc(cname(o.cat))} · ${o.ok}/${o.n} bonnes réponses`, p: o.rate })).join('')}</div>` : `<div class="card empty">${ico('check')}<div>${Object.keys(S.att).length ? 'Aucun sous-thème sous 75 % de réussite. Continue comme ça.' : 'Fais quelques séries : tes points faibles apparaîtront ici.'}</div></div>`}</div>
      ${r.stubborn.length ? `<div><h3 class="sec">Questions ratées plusieurs fois</h3><div class="card" style="display:flex;gap:14px;align-items:center;flex-wrap:wrap"><div class="stat" style="flex:1"><b>${num(r.stubborn.length)}</b><span>question${r.stubborn.length > 1 ? 's' : ''} qui te résistent</span></div><button class="btn pri" id="rv-stub">Les retravailler</button></div></div>` : ''}
      ${r.never.length ? `<div><h3 class="sec">Jamais travaillés · ${r.never.length} sous-thèmes</h3><div class="list">${r.never.slice(0, 8).map((o, i) => row({ data: `data-nv="${i}"`, n: o.qs.length, c: cc(o.cat), t: esc(o.sub), s: `${esc(cname(o.cat))} · ${o.qs.length} questions` })).join('')}</div></div>` : ''}
    </div>`;
    setTimeout(() => {
      const go10 = (o) => newSession({ kind: 'train', title: o.sub, qs: weightedPick(o.qs, 10), immediate: true, cat: o.cat });
      V().querySelectorAll('[data-w]').forEach(b => b.onclick = () => go10(r.weak[+b.dataset.w]));
      V().querySelectorAll('[data-nv]').forEach(b => b.onclick = () => go10(r.never[+b.dataset.nv]));
      V().querySelectorAll('[data-plan]').forEach(b => b.onclick = () => go10(b.dataset.plan === 'w0' ? r.weak[0] : r.never[0]));
      const st = $('#rv-stub'); if (st) st.onclick = () => newSession({ kind: 'train', title: 'Questions qui résistent', qs: shuffle(r.stubborn).slice(0, 20), immediate: true });
    });
  }
  if (tab === 'reglages') {
    const t = Theme.get();
    body = `<div class="stagger" style="display:grid;gap:12px">
      <div class="card"><h3>Apparence</h3><p class="muted small" style="margin:4px 0 12px">Choisis le thème de l’application.</p><div class="seg" id="thm">${[['auto', 'Automatique'], ['light', 'Clair'], ['dark', 'Sombre']].map(([k, l]) => `<button data-t="${k}" class="${t === k ? 'on' : ''}">${l}</button>`).join('')}</div></div>
      <div class="card"><h3>Objectif quotidien</h3><p class="muted small" style="margin:4px 0 12px">Nombre de questions à faire chaque jour.</p><div class="chips">${[10, 20, 30, 50].map(n => `<button class="chip ${S.goal === n ? 'on' : ''}" data-goal="${n}">${n} par jour</button>`).join('')}</div></div>
      <div class="card"><h3>Compte</h3><p class="muted small" style="margin:4px 0 12px">${Cloud.user ? 'Connecté : ' + esc(Cloud.user.email) : Cloud.enabled() ? 'Crée un compte gratuit pour sauvegarder ta progression et la retrouver sur tous tes appareils.' : 'Mode invité : ta progression reste sur cet appareil.'}</p>${Cloud.enabled() ? `<button class="btn" id="mac2">${ico('user')}${Cloud.user ? 'Gérer mon compte' : 'Se connecter / créer un compte'}</button>` : ''}</div>
      <div class="card"><h3>Données</h3><p class="muted small" style="margin:4px 0 12px">Efface toutes tes réponses, examens et favoris.</p><button class="btn danger" id="st-reset">Réinitialiser ma progression</button></div>
      <p class="small muted"><a href="#confidentialite" style="color:inherit">Confidentialité</a> · <a href="#mentions" style="color:inherit">Mentions légales</a> · Banque de questions version ${DB.version.split('-').reverse().join('/')}</p>
    </div>`;
  }
  if (tab === 'themes') body = `<div class="list stagger">${CATS.map(c => { const s = catStats(c.id); return row({ href: '#theme-' + c.id, n: c.id, c: cc(c.id), t: esc(c.name), s: `${s.mastered} maîtrisées · ${s.seen}/${s.total} vues`, p: pct(s.mastered, s.total), r: s.attempts ? s.rate + ' %' : '—' }); }).join('')}</div><p class="muted small" style="margin-top:10px">Barre : questions maîtrisées · pourcentage : taux de réussite.</p>`;
  if (tab === 'pret') {
    const li = LEVELS.indexOf(rd.level);
    body = `<div class="stagger"><div class="card"><div class="muted small">Ton niveau actuel</div><h2 style="font-size:24px;margin:6px 0 16px">${rd.level}</h2>
      <div class="ladder">${LEVELS.map((l, i) => `<div class="${i <= li ? 'on' : ''}"><i></i><span>${l}</span></div>`).join('')}</div></div>
    <div><h3 class="sec">Critères pour « Prêt à envisager l’examen »</h3>
    <div class="list">${rd.crit.map(c => `<div class="li static" style="--c:${c.ok ? 'var(--ok)' : 'var(--ink3)'}"><span class="lic">${ico(c.ok ? 'check' : 'close')}</span><span class="lit"><b>${c.t}</b></span></div>`).join('')}</div></div>
    <p class="notice">Indicateur explicable, fondé uniquement sur tes résultats réels. Il ne garantit pas la réussite à l’examen.</p></div>`;
  }
  V().innerHTML = `${header('Mes progrès', Cloud.user ? 'Synchronisés avec ton compte.' : 'Enregistrés sur cet appareil. Crée un compte pour les retrouver partout.', Cloud.enabled() ? `<button class="btn" id="mac">${ico('user')}${Cloud.user ? 'Mon compte' : 'Se connecter'}</button>` : '')}
  ${tabs('progres', tab, [['', 'Résumé'], ['revoir', 'À revoir'], ['themes', 'Thèmes'], ['pret', 'Suis-je prêt ?'], ['reglages', 'Réglages']])}${body}`;
  if (!tab) mountChart('ch1', [['exam'], ['series'], ['day']]);
  V().querySelectorAll('[data-goal]').forEach(b => b.onclick = () => { S.goal = +b.dataset.goal; save(); route(); });
  const mac = $('#mac'); if (mac) mac.onclick = accountDialog;
  const mac2 = $('#mac2'); if (mac2) mac2.onclick = accountDialog;
  V().querySelectorAll('#thm [data-t]').forEach(b => b.onclick = () => { Theme.set(b.dataset.t); route(); });
  const r = $('#st-reset');
  if (r) r.onclick = () => dialog(`<h3>Tout effacer ?</h3><p class="muted small">Réponses, examens, favoris et objectifs seront supprimés${Cloud.user ? ', aussi sur ton compte' : ' de cet appareil'}. Cette action est définitive.</p><div class="row" style="margin-top:16px"><button class="btn ghost" data-close>Annuler</button><button class="btn danger" id="rs" style="flex:1">Effacer</button></div>`, d => d.querySelector('#rs').onclick = () => { S = def(); save(); closeDialog(); route(); });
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
    <h2>Visuels</h2><p>Les panneaux, scènes et voyants associent des dessins originaux et des images de synthèse créées pour l’application.</p>`;
  V().innerHTML = `${header(kind === 'conf' ? 'Confidentialité' : 'Mentions légales', '')}<div class="card legal">${kind === 'conf' ? conf : ment}</div>`;
}

/* ===== Compte & synchronisation (Supabase) ===== */
const Cloud = {
  sb: null, user: null, state: 'off', timer: 0, pending: false,
  enabled: () => !!(CFG.supabaseUrl && CFG.supabaseKey),
  async init() {
    if (!this.enabled()) { renderAccount(); return; }
    try {
      await new Promise((ok, ko) => { const s = document.createElement('script'); s.src = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.min.js'; s.onload = ok; s.onerror = ko; document.head.appendChild(s); });
      this.sb = window.supabase.createClient(CFG.supabaseUrl, CFG.supabaseKey);
      const { data } = await this.sb.auth.getSession();
      this.user = data.session?.user || null;
      this.sb.auth.onAuthStateChange((ev, sess) => { const was = this.user; this.user = sess?.user || null; if (!was && this.user) this.pull(true); renderAccount(); });
      if (this.user) await this.pull(false);
    } catch (e) { this.state = 'err'; }
    renderAccount();
    addEventListener('online', () => this.pending && this.push());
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
      dialog(`<h3>Progression trouvée sur ton compte</h3><p class="muted small">Cet appareil contient aussi une progression. Que veux-tu faire ?</p><div class="grid" style="margin-top:16px"><button class="btn pri" id="mg">Fusionner les deux (recommandé)</button><button class="btn" id="rm">Garder seulement celle du compte</button></div>`, d => {
        d.querySelector('#mg').onclick = async () => { S = merge(S, remote); save(); closeDialog(); await this.push(); route(); toast('Progressions fusionnées'); };
        d.querySelector('#rm').onclick = () => { const sess = S.session; S = Object.assign(def(), remote, { session: sess }); try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } closeDialog(); this.state = 'ok'; route(); };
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
  out.session = a.session;
  return out;
}
function renderAccount() {
  const el = $('#acct'); if (!el) return;
  const st = { ok: ['Synchronisé', 'ok'], wait: ['Synchronisation…', ''], offline: ['Hors connexion · en attente', ''], err: ['Erreur de synchronisation', ''], off: ['', ''] }[Cloud.state] || ['', ''];
  if (!Cloud.enabled()) el.innerHTML = `<div class="acctbtn" style="cursor:default"><span class="av">${ico('user')}</span><span>Mode invité<span class="sync">Progression sur cet appareil</span></span></div>`;
  else if (!Cloud.user) el.innerHTML = `<button class="acctbtn" id="ac">${'<span class="av">' + ico('user') + '</span>'}<span>Se connecter<span class="sync">Sauvegarde et synchronisation</span></span></button>`;
  else el.innerHTML = `<button class="acctbtn" id="ac"><span class="av">${esc((Cloud.user.email || '?')[0].toUpperCase())}</span><span style="overflow:hidden;text-overflow:ellipsis">${esc(Cloud.user.email)}<span class="sync ${st[1]}">${st[0]}</span></span></button>`;
  const b = $('#ac'); if (b) b.onclick = accountDialog;
  const m = $('#mac'); if (m) m.onclick = accountDialog;
}
function accountDialog() {
  if (!Cloud.enabled()) return toast('Comptes non configurés sur ce déploiement');
  if (Cloud.user) return dialog(`<h3>Mon compte</h3><p class="muted small">${esc(Cloud.user.email)}</p><p class="small" style="margin:10px 0 0">Ta progression est sauvegardée et synchronisée entre tes appareils.</p><div class="row" style="margin-top:18px"><button class="btn ghost" data-close>Fermer</button><button class="btn" id="lo" style="flex:1">Se déconnecter</button></div>`, d => d.querySelector('#lo').onclick = async () => { await Cloud.sb.auth.signOut(); Cloud.user = null; Cloud.state = 'off'; closeDialog(); renderAccount(); toast('Déconnecté'); });
  let mode = 'in';
  const draw = () => dialog(`<h3>${mode === 'in' ? 'Connexion' : mode === 'up' ? 'Créer un compte' : 'Mot de passe oublié'}</h3><p class="muted small">${mode === 'reset' ? 'Tu recevras un lien par e-mail pour choisir un nouveau mot de passe.' : 'Sauvegarde ta progression et retrouve-la sur tous tes appareils. Gratuit.'}</p>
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
      if (mode === 'up') r = await Cloud.sb.auth.signUp({ email: em, password: pw, options: { emailRedirectTo: location.origin } });
      if (mode === 'reset') r = await Cloud.sb.auth.resetPasswordForEmail(em, { redirectTo: location.origin });
      if (r.error) { msg.textContent = r.error.message; return; }
      if (mode === 'up' && !r.data.session) { msg.style.color = 'var(--ok)'; msg.textContent = 'Compte créé : confirme ton adresse via l’e-mail reçu.'; return; }
      if (mode === 'reset') { msg.style.color = 'var(--ok)'; msg.textContent = 'E-mail envoyé.'; return; }
      closeDialog(); toast('Connecté');
    };
  });
  draw();
}

/* ===== Boîte de dialogue & clavier ===== */
function dialog(html, bind) {
  closeDialog();
  const d = document.createElement('div'); d.className = 'dlg'; d.id = 'dlg';
  d.innerHTML = `<div class="card">${html}</div>`;
  d.onclick = e => { if (e.target === d || e.target.closest('[data-close]')) closeDialog(); };
  document.body.appendChild(d); bind && bind(d);
}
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
if ('serviceWorker' in navigator && location.protocol === 'https:') { try { navigator.serviceWorker.register('sw.js').catch(() => { }); } catch (e) { } }
renderNav('accueil');
loadData();
}
