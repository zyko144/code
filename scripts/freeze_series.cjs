// Fige le contenu des séries numérotées dans public/series.json.
// À lancer une seule fois (ou volontairement pour tout régénérer) :
//   (cd public && python3 -m http.server 8790 &) ; node scripts/freeze_series.cjs
// Ensuite, ajouter des questions ne modifie plus les séries existantes.
const { chromium } = require('playwright');
const fs = require('fs');
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome' });
  const p = await b.newPage();
  await p.route('**/series.json', r => r.fulfill({ status: 404, body: '' }));
  await p.goto('http://localhost:8790/#accueil');
  await p.waitForFunction(() => window.__coderouteSeriesDump && document.querySelector('#view').children.length);
  const dump = await p.evaluate(() => window.__coderouteSeriesDump());
  dump.frozen = new Date().toISOString().slice(0, 10);
  fs.writeFileSync('public/series.json', JSON.stringify(dump) + '\n');
  console.log('series.json :', dump.exam.length, 'examens,', dump.mix.length, 'séries de 40,', Object.keys(dump.theme).length, 'thèmes');
  await b.close();
})();
