/* Contrôle de la couverture réelle de la banque et du rendu des deux formats. */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.join(__dirname, '..', 'public');
const read = p => fs.readFileSync(path.join(root, p), 'utf8');
const questions = JSON.parse(read('questions.json')).questions;
const illustrations = JSON.parse(read('images/illustrations.json'));
const photos = JSON.parse(read('images/manifest.json'));
const context = { window: {}, PHOTOS: new Set(photos), ILLUSTRATIONS: illustrations, SIGN_FILES: new Set(JSON.parse(read('images/signs/manifest.json'))) };
vm.createContext(context);
vm.runInContext(read('signs.js'), context);
vm.runInContext(`const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));`, context);
const app = read('app.js');
vm.runInContext(app.match(/^const sg = .*$/m)[0], context);
vm.runInContext(app.slice(app.indexOf('const isWide ='), app.indexOf('const tabs =')), context);
const counts = { questions: 0, raster: 0, svg: 0 };
const files = new Set();
const ids = new Set(questions.map(q => q.id));
for (const id of Object.keys(illustrations).filter(id => !id.startsWith('$'))) assert(ids.has(id), `Question inconnue ${id}`);
for (const index of ['$bySub', '$byText']) {
  for (const [label, asset] of Object.entries(illustrations[index])) {
    if (asset.src) assert(fs.existsSync(path.join(root, asset.src)), `Image manquante dans ${index}: ${label}`);
    if (asset.svg) assert(context.window.SIGNS[asset.svg], `SVG inconnu dans ${index}: ${label}`);
  }
}
for (const q of questions) {
  context.q = q;
  const html = vm.runInContext('imgHTML(q)', context);
  const thumbnail = vm.runInContext('thumb(q)', context);
  assert(html.length && thumbnail.length, `Visuel absent ${q.id}`);
  if (html.includes('<img ')) {
    const src = html.match(/src="([^"]+)"/)[1];
    assert(/^images\/(scenes|questions)\/[a-zA-Z0-9_-]+\.webp$/.test(src), src);
    assert(fs.existsSync(path.join(root, src)), `Fichier manquant ${q.id}: ${src}`);
    if (illustrations[q.id]?.src) assert(illustrations[q.id].alt.trim(), `Description absente ${q.id}`);
    files.add(src); counts.raster++;
  } else {
    assert(html.includes('<svg'), `SVG invalide ${q.id}`);
    const key = illustrations[q.id]?.svg || q.img;
    assert(context.window.SIGNS[key], `Clé SVG inconnue ${q.id}: ${key}`);
    counts.svg++;
  }
  counts.questions++;
}
context.ILLUSTRATIONS.ESCAPE_TEST = { question: 'test', src: 'images/scenes/documents.webp', alt: '<img onerror="alert(1)">' };
context.q = { id: 'ESCAPE_TEST', q: 'test' };
assert(vm.runInContext('imgHTML(q)', context).includes('&lt;img onerror=&quot;alert(1)&quot;&gt;'));
// Une insertion peut decaler les numeros : l'exception suit toujours le texte.
const special = questions.find(q => q.q.includes('écouteurs ou un casque audio'));
context.q = { ...special, id: 'Q_INSERTED' };
assert(vm.runInContext('imgHTML(q)', context).includes('headphones.webp'));
// Une nouvelle question d'un sujet connu reçoit aussi son image sans manifeste reconstruit.
context.q = { id: 'Q_NEW', q: 'Nouvelle question de pneumatiques', sub: 'Pneumatiques' };
assert(vm.runInContext('imgHTML(q)', context).includes('tyre.webp'));
// Une ancienne association au même numéro ne doit pas illustrer le mauvais sujet.
context.q = { id: 'Q0001', q: 'Nouvelle question de pneumatiques', sub: 'Pneumatiques' };
assert(vm.runInContext('imgHTML(q)', context).includes('tyre.webp'));
context.PHOTOS.add('Q0001'); context.q = questions[0];
assert(vm.runInContext('imgHTML(q)', context).includes('images/questions/Q0001.webp'), 'Priorité des photos individuelles');
console.log(JSON.stringify({ ...counts, fichiersWebPUtilises: files.size }, null, 2));
