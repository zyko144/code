// Tests automatisés de CodeRoute : node --test tests/
// Ils démarrent un petit serveur sur public/ et pilotent l'appli dans Chrome (Playwright).
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');

const ROOT = path.join(__dirname, '..', 'public');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
let server, browser, page, base;

before(async () => {
  server = http.createServer((req, res) => {
    const u = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    const f = path.join(ROOT, u === '/' ? 'index.html' : u);
    if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' });
    fs.createReadStream(f).pipe(res);
  });
  await new Promise(r => server.listen(0, r));
  base = `http://127.0.0.1:${server.address().port}/`;
  browser = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome' });
  page = await browser.newPage();
  await page.addInitScript(() => localStorage.setItem('coderoute_v1', JSON.stringify({ onboarded: true })));
  await page.goto(base + '#accueil');
  await page.waitForFunction(() => window.__coderouteTest && window.__coderouteTest.bank().length > 0);
});
after(async () => { await browser.close(); server.close(); });

const run = (fn, arg) => page.evaluate(fn, arg);

test('correction stricte des questions à plusieurs réponses', async () => {
  const r = await run(() => {
    const { isRight } = window.__coderouteTest, q = { c: [0, 2] };
    return [isRight(q, [0, 2]), isRight(q, [2, 0]), isRight(q, [0]), isRight(q, [0, 1, 2]), isRight(q, []), isRight({ c: [1] }, [1])];
  });
  assert.deepEqual(r, [true, true, false, false, false, true]);
});

test('chaque question de la banque est cohérente', async () => {
  const bad = await run(() => window.__coderouteTest.bank().filter(q => q.a.length < 2 || !q.c.length || q.c.length === q.a.length || q.c.some(i => i >= q.a.length) || !q.e).map(q => q.id));
  assert.deepEqual(bad, []);
});

test('examens blancs figés : 40 questions, 4 par thème, sans doublon', async () => {
  const fx = JSON.parse(fs.readFileSync(path.join(ROOT, 'series.json'), 'utf8'));
  assert.equal(fx.exam.length, 30);
  const res = await run(fx => {
    const { seriesQs, bank } = window.__coderouteTest, by = Object.fromEntries(bank().map(q => [q.id, q]));
    return fx.exam.map((ids, i) => {
      const qs = seriesQs('exam', i + 1), cats = {};
      qs.forEach(q => cats[q.cat] = (cats[q.cat] || 0) + 1);
      return { n: qs.length, uniq: new Set(qs.map(q => q.id)).size, same: JSON.stringify(qs.map(q => q.id)) === JSON.stringify(ids), cats: Object.values(cats), known: ids.every(id => by[id]) };
    });
  }, fx);
  res.forEach((r, i) => {
    assert.equal(r.n, 40, `examen ${i + 1}`); assert.equal(r.uniq, 40); assert.ok(r.same, `examen ${i + 1} différent de series.json`);
    assert.deepEqual(r.cats, Array(10).fill(4)); assert.ok(r.known);
  });
});

test('séries de thème figées : 10 questions du bon thème', async () => {
  const res = await run(() => {
    const { seriesQs } = window.__coderouteTest, out = [];
    for (let c = 1; c <= 10; c++) for (const n of [1, 30, 60]) { const qs = seriesQs('theme', n, c); out.push({ c, n, len: qs.length, ok: qs.every(q => q.cat === c), uniq: new Set(qs.map(q => q.id)).size }); }
    return out;
  });
  res.forEach(r => { assert.equal(r.len, 10, `thème ${r.c} série ${r.n}`); assert.ok(r.ok); assert.equal(r.uniq, 10); });
});

test('répétition espacée : réussite = boîte suivante, erreur = retour à zéro', async () => {
  const r = await run(() => {
    const T = window.__coderouteTest, S = T.state(), q = T.bank().find(x => x.c.length === 1);
    delete S.att[q.id];
    const wrong = q.a.findIndex((_, i) => !q.c.includes(i));
    const steps = [];
    for (let k = 0; k < 3; k++) { T.record(q, q.c.slice(), 1000); const a = S.att[q.id]; steps.push([a.box, Math.round((a.due - Date.now()) / T.DAY)]); }
    T.record(q, [wrong], 1000); const a = S.att[q.id];
    return { steps, afterWrong: [a.box, a.lastOk, a.cerr], intervals: T.INTERVALS };
  });
  assert.deepEqual(r.steps, [[1, r.intervals[1]], [2, r.intervals[2]], [3, r.intervals[3]]]);
  assert.deepEqual(r.afterWrong, [0, false, 1]);
});

test('fusion des progressions : rien ne se perd', async () => {
  const out = await run(() => {
    const { merge } = window.__coderouteTest;
    const local = { att: { Q0001: { n: 3, last: 3, lastOk: true } }, fav: ['Q0001'], exams: [{ d: 1, score: 30 }], days: { '2026-12-01': 5 }, sres: { 'exam-1': { best: 30, n: 1, total: 40 } }, lessons: { 'a|b': 1 }, lquiz: { 'a|b': 2 } };
    const remote = { att: { Q0001: { n: 1, last: 9 }, Q0002: { n: 2, last: 2 } }, fav: ['Q0002'], exams: [{ d: 1, score: 30 }, { d: 2, score: 36 }], days: { '2026-12-01': 8, '2026-12-02': 4 }, sres: { 'exam-1': { best: 36, n: 2, total: 40 } }, lessons: { 'c|d': 1 }, lquiz: { 'a|b': 3 } };
    const m = merge(local, remote);
    return { att1: m.att.Q0001.n, att2: !!m.att.Q0002, fav: m.fav.sort(), exams: m.exams.length, day1: m.days['2026-12-01'], day2: m.days['2026-12-02'], best: m.sres['exam-1'].best, lessons: Object.keys(m.lessons).sort(), quiz: m.lquiz['a|b'] };
  });
  assert.deepEqual(out, { att1: 3, att2: true, fav: ['Q0001', 'Q0002'], exams: 2, day1: 8, day2: 4, best: 36, lessons: ['a|b', 'c|d'], quiz: 3 });
});

test('un examen à 35/40 est réussi, 34/40 échoué', async () => {
  for (const [good, passed] of [[35, true], [34, false]]) {
    await page.goto(base + '#examen'); await page.waitForSelector('.sn');
    await run(() => { const S = window.__coderouteTest.state(); S.session = null; });
    await page.click('.sn[data-n="3"]'); await page.waitForTimeout(200);
    const ex = await run(good => {
      const T = window.__coderouteTest, S = T.state(), ss = S.session, by = Object.fromEntries(T.bank().map(q => [q.id, q]));
      ss.ids.forEach((id, k) => { const q = by[id]; ss.answers[id] = k < good ? q.c.slice() : [q.a.findIndex((_, i) => !q.c.includes(i))]; });
      return true;
    }, good);
    assert.ok(ex);
    await page.click('#end'); const conf = page.locator('#dlg button.pri'); if (await conf.count()) await conf.first().click();
    await page.waitForTimeout(300);
    const last = await run(() => window.__coderouteTest.state().exams.slice(-1)[0]);
    assert.equal(last.score, good); assert.equal(last.passed, passed);
  }
});
