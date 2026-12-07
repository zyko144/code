/* Scènes originales : données explicites, conduite à droite, aucun tirage au hasard. */
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const crypto = require('node:crypto');
const root = path.join(__dirname, '..');
const read = p => fs.readFileSync(path.join(root, p), 'utf8');
const rows = JSON.parse(read('data/situations-illustrees.json'));
const ctx = { window: {} }; vm.createContext(ctx);
for (const name of ['sign-assets.js', 'signs.js', 'sign-info.js']) vm.runInContext(read('public/' + name), ctx);
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const text = (x,y,t,size=24,color='#172b46') => `<text x="${x}" y="${y}" fill="${color}" font-family="Arial,sans-serif" font-size="${size}" text-anchor="middle" font-weight="700">${esc(t)}</text>`;
const rect = (x,y,w,h,fill,rx=0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}"/>`;
const line = (x1,y1,x2,y2,stroke='#fff',width=5,dash='') => `<path d="M${x1} ${y1} L${x2} ${y2}" stroke="${stroke}" stroke-width="${width}" ${dash ? `stroke-dasharray="${dash}"` : ''} fill="none"/>`;
const pathSvg = (d,stroke,width,dash='') => `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${width}" ${dash ? `stroke-dasharray="${dash}"` : ''}/>`;
const car = (x,y,rot=0,label='A',color='#f6a23d') => `<g transform="translate(${x} ${y}) rotate(${rot})">${rect(-24,-43,48,86,color,12)}${rect(-19,-24,38,19,'#153e56',4)}${rect(-18,20,36,13,'#153e56',4)}${rect(-29,-26,5,17,'#162436',2)}${rect(24,-26,5,17,'#162436',2)}${pathSvg('M-8 -50 L0 -60 L8 -50','#fff',4)}</g>${text(x,y+8,label, label==='Moi'?23:30,'#fff')}`;
const person = (x,y,color='#793aa3') => `<g transform="translate(${x} ${y})"><circle cy="-20" r="11" fill="${color}"/>${pathSvg('M0 -7 V20 M-20 1 L0 7 L20 -6 M0 20 L-17 42 M0 20 L17 40',color,10)}</g>`;
const bike = (x,y,rot=0) => `<g transform="translate(${x} ${y}) rotate(${rot})"><circle cx="-23" cy="15" r="16" fill="none" stroke="#18362d" stroke-width="5"/><circle cx="23" cy="15" r="16" fill="none" stroke="#18362d" stroke-width="5"/>${pathSvg('M-23 15 L-7 -10 L6 15 H-23 M-7 -10 H15 L23 15 M6 15 L15 -10 L12 -20','#145b37',5)}<circle cx="0" cy="-35" r="10" fill="#fc9f32"/>${pathSvg('M0 -23 L-10 -5 L8 0 L6 15 M0 -22 L12 -12','#dd4f39',7)}</g>`;
const zebra = () => Array.from({length:6},(_,i)=>rect(390+i*32,365,20,60,'#fff')).join('');
const note = (t,x=180,y=160) => `<g>${rect(x-145,y-28,290,48,'#fff',10)}${text(x,y+4,t,22)}</g>`;
function inset(sign,key) {
  if (!sign) return '';
  let svg = ctx.window.SIGNS[sign];
  if (!svg) throw Error('Panneau inconnu '+sign);
  svg=svg.replace(/<svg\b([^>]*)>/, (_,a)=>`<svg ${a.replace(/\s(?:width|height|x|y)="[^"]*"/g,'')} x="766" y="91" width="155" height="155">`);
  // Références locales distinctes même quand deux scènes partagent un panneau.
  svg=svg.replace(/sign_/g,key+'_sign_');
  return rect(746,60,195,sign==='chaines'?280:220,'#ffffff',16)+text(843,84,'Signal rencontré',19)+svg+(sign==='chaines'?rect(752,255,183,70,'#fff',4)+text(843,279,'CHAÎNES À NEIGE',16)+text(843,304,'OBLIGATOIRES',16):'');
}
function draw(row,index) {
  const s=row.scene;
  let body=rect(0,0,960,540,'#d7e8d0');
  const cross=/cross|stop-|yield-|priority-|branch|blocked|signal-stop/.test(s);
  const road=rect(380,0,200,540,'#526071')+line(480,0,480,540,'#fff',4,'22 20');
  body+=road;
  if(cross) body+=rect(0,220,960,140,'#526071')+line(0,290,375,290,'#fff',4,'22 20')+line(585,290,960,290,'#fff',4,'22 20');
  let meX=530,meY=464;
  if(row.sign==='v110'){meY=365;body+=car(530,480);}
  if(row.sign==='sens_interdit')body+=note('Branche visée : droite',190,170);
  if(s.startsWith('curve')) {
    const d=s==='curve-left'?'M480 560 V390 Q480 240 230 180 L40 140':s==='curve-double'?'M480 560 V410 Q480 320 650 280 T650 90':'M480 560 V390 Q480 230 730 180 L960 140';
    body=rect(0,0,960,540,'#d7e8d0')+pathSvg(d,'#526071',200)+pathSvg(d,'#fff',4,'22 20');
  }
  if(s.startsWith('narrow')) {
    body=rect(0,0,960,540,'#d7e8d0')+`<path d="M380 0 H580 V140 L525 205 V335 L580 400 V540 H380 V400 L435 335 V205 L380 140 Z" fill="#526071"/>`;
    if(s!=='narrow')body+=car(s==='narrow-engaged'?480:430,s==='narrow-engaged'?265:95,180);
  }
  if(s==='cross-right'||s==='yield-right'||s==='priority-right')body+=car(680,255,270);
  if(s==='cross-left'||s==='stop-left')body+=car(190,325,90);
  if(s.startsWith('stop-'))body+=line(485,395,575,395,'#fff',10);
  if(s.startsWith('yield-')||s==='priority-right')body+=s==='priority-right'?line(640,225,640,285,'#fff',7,'12 9'):line(485,395,575,395,'#fff',7,'12 9');
  if(s==='priority-right')body+=note('A attend',180,190);
  if(s==='parking-exit') {
    body=rect(0,0,960,540,'#d7e8d0')+rect(0,190,960,170,'#526071')+rect(410,360,240,180,'#abb8c4')+line(0,275,960,275,'#fff',4,'22 20')+car(180,315,90)+note('Parking privé',220,460);
  }
  if(s==='roundabout') {
    body=rect(0,0,960,540,'#d7e8d0')+rect(390,300,180,240,'#526071')+rect(0,185,960,150,'#526071')+`<circle cx="480" cy="255" r="140" fill="#526071"/><circle cx="480" cy="255" r="69" fill="#93bf7b" stroke="#fff" stroke-width="5"/>`+line(485,414,565,414,'#fff',7,'12 9')+car(355,265,180)+text(480,262,'Giratoire',22);
  }
  if(s==='blocked')body+=car(530,130)+car(530,235)+car(530,335)+note('Sortie occupée',180,160);
  if(s==='ped-cross'||s==='ped-intent'||s==='ped-near')body+=zebra()+person(s==='ped-cross'?510:620,390)+note(s==='ped-intent'?'Intention de traverser':'Passage piéton',190,160);
  if(s==='school')body+=rect(70,80,240,165,'#f8e2bc',8)+rect(115,120,40,45,'#70adcc')+rect(220,120,40,45,'#70adcc')+text(190,220,'ÉCOLE',28)+person(630,320)+person(680,365,'#d4772e');
  if(s==='cycle-side'||s==='cycle-lane')body+=rect(602,0,85,540,'#a7cfc2')+line(605,0,605,540,'#fff',5)+bike(645,320,-90);
  if(s==='cycle-opposite')body+=bike(550,300,-90)+car(430,150,180)+note('Hors agglomération',180,140)+note('Écart disponible < 1,50 m',180,200);
  if(s==='door') {
    body+=rect(590,280,80,220,'#9aa9bb')+car(630,370,0,'Moi','#368cf2')+bike(578,475,-90)+note('Portière côté chaussée',200,190);meY=-200;
  }
  if(s==='bus')body+=rect(600,180,90,240,'#9aa9bb')+rect(610,215,65,155,'#e9b33f',12)+text(643,302,'BUS',22)+rect(690,145,100,45,'#1c5e9f',5)+text(740,176,'ARRÊT',20,'#fff')+`<circle cx="615" cy="225" r="7" fill="#ffb000"/>`+note('Clignotant gauche',190,180);
  if(s==='solid'||s==='mixed'||s==='follow') {
    body+=car(530,210);
    if(s==='solid')body+=line(480,0,480,540,'#526071',12)+line(480,0,480,540,'#fff',5);
    if(s==='mixed')body+=line(480,0,480,540,'#526071',16)+line(473,0,473,540,'#fff',4)+line(488,0,488,540,'#fff',4,'24 20');
  }
  if(s==='rail-open')body+=line(80,230,720,230,'#243444',8)+line(80,265,720,265,'#243444',8)+Array.from({length:17},(_,i)=>line(80+i*40,215,80+i*40,280,'#897a61',6)).join('')+line(620,210,620,120,'#fff',12)+line(620,210,620,120,'#d94141',5,'15 15');
  if(s==='rocks')body+=`<path d="M630 65 L710 130 L640 190 L700 250 L620 340 L720 540 H960 V0 Z" fill="#a49c88"/>`+`<g fill="#655f52"><path d="M550 310 l16 -25 24 20 -13 21Z"/><path d="M590 210 l22 -20 11 28Z"/></g>`;
  if(s==='wind')body+=line(140,90,140,300,'#667581',9)+`<path d="M145 100 L320 140 L310 195 L145 195 Z" fill="#ea6446"/>`+line(210,115,205,192,'#fff',24)+line(270,130,265,194,'#fff',24);
  if(s==='works')body+=Array.from({length:5},(_,i)=>`<path d="M${590+i*28} ${350-i*40} l12 -33 12 33Z" fill="#f07831"/>`).join('')+rect(660,310,95,85,'#d6b77c');
  if(s==='rain'||s==='snow')body+=Array.from({length:22},(_,i)=>s==='rain'?line(50+(i*137)%860,90+(i*67)%380,42+(i*137)%860,110+(i*67)%380,'#8ebfdf',3):`<circle cx="${45+(i*137)%860}" cy="${90+(i*67)%380}" r="5" fill="#fff"/>`).join('');
  if(s==='bump'||s==='bump-double')body+=rect(385,280,190,30,'#364354')+line(390,285,570,285,'#fff',4)+line(390,305,570,305,'#fff',4)+(s==='bump-double'?rect(385,225,190,30,'#364354'):'');
  if(s==='cow')body+=`<g fill="#806146"><path d="M595 280 h90 l20 18 -15 25 h-16 l-3 40 h-12 l-3 -38 h-35 l-5 38 h-12 l-1 -44 -14 -12Z"/><path d="M604 280 l-18 -14 4 25Z"/></g>`+note('Troupeau',180,190);
  if(s==='deer')body+=`<g fill="#806146"><path d="M605 290 l65 -12 12 -35 18 2 -3 32 -17 22 17 45 -10 6 -26 -44 -35 3 -16 42 -11 -3 14 -51Z"/>${pathSvg('M690 252 L685 219 M688 234 L675 223 M691 237 L705 220','#806146',5)}</g>`+note('Lisière de forêt',180,190);
  if(s==='slope')body+=note('Longue descente',190,190);
  if(s==='island')body+=rect(430,220,65,110,'#dfd4af',22)+line(430,220,430,330,'#fff',5);
  if(s==='park')body+=rect(600,290,110,230,'#9eacba')+line(600,300,710,300)+line(600,405,710,405)+line(600,510,710,510);
  if(s==='truck')body+=rect(498,400,65,112,'#368cf2',6)+rect(503,372,55,35,'#3698ee',5)+text(530,450,'Moi',23,'#fff');
  if(s==='truck')meY=-200;
  if(s==='walk-side') { body+=person(635,430)+text(635,500,'Moi',26);meY=-200; }
  if(s==='town')body+=rect(70,100,180,160,'#f8dfc7',8)+rect(80,350,230,170,'#d4c3e6',8)+rect(650,330,210,180,'#efdcaf',8);
  if(s==='country')body+=rect(50,350,220,150,'#bdd68b',10);
  if(s==='motorway'||row.sign==='v130')body+=rect(120,0,210,540,'#526071')+rect(335,0,30,540,'#909fac')+line(225,0,225,540,'#fff',4,'35 20')+line(580,0,580,540,'#fff',4);
  if(s==='escape')body+=`<path d="M580 320 L700 160 L870 80 L920 150 L760 230 L580 460Z" fill="#cbb48e"/>`+note('Freins en défaillance',190,190);
  if(s==='signal-stop'||s==='signal-ahead'||s==='blocked'||row.sign?.startsWith('feu_'))body+=line(485,410,575,410,'#fff',8);
  if(row.sign==='route_auto'){body+=bike(530,465,-90)+text(530,520,'Moi',25);meY=-200;}
  if(meY>0)body+=car(meX,meY,0,'Moi','#368cf2');
  body+=inset(row.sign,row.key);
  body+=rect(14,12,310,48,'#fff',12)+text(169,44,`Situation ${String(index+1).padStart(2,'0')} · Vue de dessus`,21);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 540" role="img" aria-labelledby="${row.key}_title"><title id="${row.key}_title">${esc(row.q)}</title>${body}</svg>`;
}
const assets={};const audit=[];let dsl='';
const priorityUrl='https://www.legifrance.gouv.fr/codes/section_lc/LEGITEXT000006074228/LEGISCTA000006159602/';
const signs=JSON.parse(read('public/images/signs/sources.json'));
const extraRules=['R415-5','R415-5','R415-9','R415-6','R415-7','R415-10','R415-2','R415-11','R412-30','R412-31','Prudence au croisement','R415-11','R414-4','R417-7','R412-11','R412-19','R412-20'];
const extraNotes=[
 'Sans signalisation, je cède le passage aux véhicules qui viennent de ma droite.',
 'Sans signalisation, A doit laisser passer les véhicules venant de sa droite. Je reste prêt à réagir.',
 'En quittant un parking ou une propriété, je cède le passage à tous les usagers de la route abordée.',
 'L’arrêt au stop ne suffit pas : je dois aussi laisser passer les véhicules de la route abordée.',
 'Au cédez-le-passage, l’arrêt est nécessaire seulement si la circulation ou la visibilité l’exige.',
 'À l’entrée d’un carrefour à sens giratoire, je cède le passage aux usagers déjà présents sur l’anneau.',
 'Même au vert, je ne m’engage pas si je risque de bloquer le carrefour.',
 'Le feu vert ne dispense jamais de laisser un piéton terminer sa traversée régulière.',
 'Un feu rouge impose l’arrêt absolu. La scène ne comporte aucune autorisation conditionnelle.',
 'Le jaune fixe impose l’arrêt, sauf impossibilité de s’arrêter dans des conditions de sécurité suffisantes.',
 'La priorité ne justifie pas de provoquer un face-à-face avec un véhicule déjà engagé.',
 'Je cède le passage au piéton engagé régulièrement ou manifestant clairement son intention de traverser.',
 'Hors agglomération, je laisse au moins 1,50 m en dépassant un cycliste. Ici, le véhicule opposé empêche la manœuvre sûre.',
 'Je ne dois pas ouvrir une portière si cela met en danger un autre usager. Je contrôle avant toute ouverture.',
 'En agglomération, je ralentis et au besoin je m’arrête pour laisser un véhicule de transport en commun quitter son arrêt signalé.',
 'La lenteur d’une voiture ne permet pas de franchir la ligne continue pour la dépasser.',
 'Pour une ligne mixte, je considère celle de mon côté au début du dépassement. La manœuvre doit être achevée avant la fin de la ligne discontinue et respecter toutes les autres conditions de sécurité.'
];
fs.mkdirSync(path.join(root,'public/images/situations'),{recursive:true});
rows.forEach((r,i)=>{
  assets[r.key]=r.override ? read(r.override).replace(/\r\n/g, '\n') : draw(r,i);
  const hash = crypto.createHash('sha256').update(assets[r.key]).digest('hex');
  if (hash !== r.reviewSha256) throw Error(`Scène ${r.key} modifiée : nouvelle inspection visuelle nécessaire avant activation.`);
  fs.writeFileSync(path.join(root,'public/images/situations',r.key+'.svg'),assets[r.key]);
  const special=i>=67;
  const explanation=special?extraNotes[i-67]:`${ctx.window.SIGN_INFO[r.sign][1]} : ${r.answers[0]}. ${ctx.window.SIGN_INFO[r.sign][2]}`;
  let sub='Signalisation',cat=5;
  if(special){
    const subs=['Priorité à droite','Priorité à droite','Intersections','Stop','Cédez-le-passage','Intersections','Intersections','Feux tricolores','Feux tricolores','Feux tricolores','Croisements','Piétons','Cyclistes','Ouverture des portières','Transports en commun','Marquages au sol','Marquages au sol'];
    sub=subs[i-67];cat= sub==='Ouverture des portières'?6:['Piétons','Cyclistes','Transports en commun'].includes(sub)?4:5;
  }
  const choices=i%2?`- ${r.answers[1]}\n+ ${r.answers[0]}`:`+ ${r.answers[0]}\n- ${r.answers[1]}`;
  dsl+=`C ${cat}\nQ ${sub}|2|${r.q}\n${choices}\nI ${r.key}\nE ${explanation}\n\n`;
  audit.push({key:r.key,question:r.q,scene:r.scene,sign:r.sign,rule:special?extraRules[i-67]:signs[r.sign].code,reference:special?(extraRules[i-67].startsWith('R415')?priorityUrl:extraRules[i-67].startsWith('R417')?'https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000006842289/':extraRules[i-67]==='R414-4'?'https://www.legifrance.gouv.fr/codes/section_lc/LEGITEXT000006074228/LEGISCTA000006177131/':'https://www.legifrance.gouv.fr/codes/section_lc/LEGITEXT000006074228/LEGISCTA000006159599/'):signs[r.sign].reference,reviewStatus:'visually-reviewed',reviewDate:r.reviewDate,reviewChecks:r.reviewChecks,sha256:hash});
});
fs.writeFileSync(path.join(root,'data/cz_scenes_verifiees.txt'),dsl);
fs.writeFileSync(path.join(root,'public/situations.js'),'/* Généré par scripts/build_situations.cjs ; scènes pédagogiques originales. */\nObject.assign(window.SIGNS, '+JSON.stringify(assets)+');\n');
fs.writeFileSync(path.join(root,'public/images/situations/review.json'),JSON.stringify(audit,null,2));
console.log(`OK -> ${rows.length} questions originales et ${rows.length} scènes distinctes`);
