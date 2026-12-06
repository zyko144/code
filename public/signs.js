/* Bibliothèque de visuels originaux (SVG) : panneaux, feux, voyants, schémas */
(function () {
  const R = '#C8102E', B = '#0B4EA2', Y = '#F2C200', K = '#111', W = '#fff', G = '#2E7D32';
  const S = (vb, body) => `<svg viewBox="${vb}" xmlns="http://www.w3.org/2000/svg" role="img">${body}</svg>`;
  const sign = body => S('0 0 200 200', body);

  // Cadres
  const tri = (inner, bg = W) => sign(`<path d="M100 14 L190 172 H10 Z" fill="${R}" stroke="${R}" stroke-width="10" stroke-linejoin="round"/><path d="M100 46 L162 156 H38 Z" fill="${bg}" stroke-linejoin="round"/><g>${inner}</g>`);
  const triY = inner => tri(inner, Y);
  const ring = inner => sign(`<circle cx="100" cy="100" r="92" fill="${R}"/><circle cx="100" cy="100" r="70" fill="${W}"/>${inner}`);
  const disc = inner => sign(`<circle cx="100" cy="100" r="92" fill="${B}"/>${inner}`);
  const sq = (inner, c = B) => sign(`<rect x="12" y="12" width="176" height="176" rx="14" fill="${c}" stroke="${W}" stroke-width="5"/>${inner}`);
  const bar = `<path d="M38 162 L162 38" stroke="${R}" stroke-width="16"/>`;

  // Glyphes
  const arrow = (d, c = K, w = 12) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const walker = (x, y, s = 1, c = K) => `<g transform="translate(${x} ${y}) scale(${s})" fill="${c}" stroke="${c}" stroke-linecap="round" stroke-width="7"><circle cx="0" cy="-34" r="8" stroke="none"/><path d="M0 -22 L-3 4 M-3 4 L-14 30 M-3 4 L10 30 M-2 -16 L-16 -2 M-2 -16 L14 -6" fill="none"/></g>`;
  const child = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})" fill="${K}" stroke="${K}" stroke-linecap="round" stroke-width="6"><circle cx="0" cy="-22" r="7" stroke="none"/><path d="M0 -12 L0 8 M0 8 L-8 24 M0 8 L9 24 M0 -8 L-10 4 M0 -8 L10 2" fill="none"/></g>`;
  const bike = (x, y, s = 1, c = K) => `<g transform="translate(${x} ${y}) scale(${s})" fill="none" stroke="${c}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"><circle cx="-22" cy="12" r="14"/><circle cx="24" cy="12" r="14"/><path d="M-22 12 L-6 -12 L16 -12 L24 12 M-6 -12 L2 12 L16 -12 M-10 -18 H0 M16 -12 L12 -24 H22"/></g>`;
  const car = (x, y, s = 1, c = K, rot = 0) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})"><rect x="-26" y="-12" width="52" height="20" rx="6" fill="${c}"/><path d="M-16 -12 L-10 -24 H12 L18 -12 Z" fill="${c}"/><circle cx="-14" cy="9" r="7" fill="${c}" stroke="${W}" stroke-width="3"/><circle cx="14" cy="9" r="7" fill="${c}" stroke="${W}" stroke-width="3"/></g>`;
  const num = (n, size = 64, c = K) => `<text x="100" y="${100 + size * 0.36}" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-weight="700" font-size="${size}" fill="${c}">${n}</text>`;
  const txt = (x, y, t, size, c = K, w = 700) => `<text x="${x}" y="${y}" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-weight="${w}" font-size="${size}" fill="${c}">${t}</text>`;

  // Vue de dessus (scènes)
  const sc = body => S('0 0 320 200', `<rect width="320" height="200" fill="#5b7a3a"/>${body}`);
  const road = d => `<path d="${d}" fill="#3a3a3a"/>`;
  const topCar = (x, y, rot, c = '#E0E0E0', me = false) => `<g transform="translate(${x} ${y}) rotate(${rot})"><rect x="-11" y="-20" width="22" height="40" rx="6" fill="${c}" stroke="${me ? '#43B581' : '#111'}" stroke-width="${me ? 3 : 1.5}"/><rect x="-8" y="-12" width="16" height="9" rx="2" fill="#223"/><rect x="-8" y="6" width="16" height="7" rx="2" fill="#223"/></g>`;
  const dash = (x1, y1, x2, y2, c = W, w = 3, da = '12 10') => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${w}" stroke-dasharray="${da}"/>`;
  const line = (x1, y1, x2, y2, c = W, w = 3) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${w}"/>`;
  const label = (x, y, t) => `<g><rect x="${x - t.length * 4 - 6}" y="${y - 13}" width="${t.length * 8 + 12}" height="20" rx="4" fill="rgba(0,0,0,.65)"/>${txt(x, y + 2, t, 13, W, 600)}</g>`;
  const cross = road('M130 0 H190 V200 H130 Z') + road('M0 70 H320 V130 H0 Z') + dash(160, 0, 160, 66) + dash(160, 134, 160, 200) + dash(0, 100, 126, 100) + dash(194, 100, 320, 100);

  // Voyants
  const lamp = (inner, c) => S('0 0 200 200', `<rect width="200" height="200" rx="28" fill="#0d0d0d"/><g fill="${c}" stroke="${c}">${inner}</g>`);

  const L = {
    // DANGER
    virage_d: tri(arrow('M84 150 V112 Q84 92 112 84', K, 12) + `<path d="M108 70 L130 82 L110 96 Z" fill="${K}"/>`),
    virage_g: tri(arrow('M116 150 V112 Q116 92 88 84', K, 12) + `<path d="M92 70 L70 82 L90 96 Z" fill="${K}"/>`),
    double_virage: tri(arrow('M88 150 V132 Q88 118 108 112 Q120 106 104 92 Q92 82 100 74', K, 10) + `<path d="M92 76 L102 60 L112 78 Z" fill="${K}"/>`),
    cassis: tri(`<path d="M50 144 H82 Q100 116 118 144 H150" fill="none" stroke="${K}" stroke-width="10"/>`),
    dos_ane: tri(`<path d="M50 144 H76 Q100 104 124 144 H150" fill="${K}" stroke="${K}" stroke-width="6"/>`),
    retreci: tri(`<path d="M78 150 L86 110 L86 84 M122 150 L114 110 L114 84" fill="none" stroke="${K}" stroke-width="9"/>`),
    glissant: tri(car(100, 104, 0.9) + arrow('M70 146 Q82 130 94 146 Q106 160 118 140', K, 6) + arrow('M100 150 Q112 134 124 150', K, 6)),
    pieton: tri(walker(100, 124, 1)),
    enfants: tri(child(88, 128, 1) + child(114, 132, 0.85)),
    cyclistes: tri(bike(100, 126, 0.9)),
    animaux: tri(`<path d="M66 118 Q66 104 80 104 H122 Q130 96 136 100 L140 112 Q132 116 126 114 L124 136 H116 L114 122 H86 L84 136 H76 L74 122 Q66 122 66 118Z" fill="${K}"/>`),
    animaux_sauv: tri(`<path d="M70 140 L78 118 Q74 110 82 106 L118 104 L126 92 L120 78 L128 80 L132 92 L138 82 L142 86 L134 100 L138 108 L128 112 L124 140 H116 L114 124 H90 L86 140 Z" fill="${K}"/>`),
    descente: tri(`<path d="M46 152 L154 152 L46 96 Z" fill="${K}"/>` + txt(76, 144, '10%', 19, W)),
    carrefour: tri(`<path d="M74 92 L126 150 M126 92 L74 150" stroke="${K}" stroke-width="12"/>`),
    feux: tri(`<rect x="86" y="74" width="28" height="78" rx="6" fill="${K}"/><circle cx="100" cy="88" r="8" fill="#E53935"/><circle cx="100" cy="113" r="8" fill="${Y}"/><circle cx="100" cy="138" r="8" fill="#43A047"/>`),
    danger: tri(`<rect x="92" y="78" width="16" height="48" rx="4" fill="${K}"/><circle cx="100" cy="142" r="9" fill="${K}"/>`),
    pn_barrieres: tri(`<path d="M62 152 V96 M138 152 V96" stroke="${K}" stroke-width="7"/><rect x="56" y="102" width="88" height="14" fill="${K}"/><rect x="56" y="126" width="88" height="14" fill="${K}"/><path d="M74 102 h12 v14 h-12z M104 102 h12 v14 h-12z M89 126 h12 v14 h-12z M119 126 h12 v14 h-12z" fill="${W}"/>`),
    chute_pierres: tri(`<path d="M68 84 L68 152 H132 Z" fill="${K}"/><circle cx="112" cy="104" r="8" fill="${K}"/><circle cx="124" cy="122" r="6" fill="${K}"/><circle cx="104" cy="128" r="7" fill="${K}"/>`),
    vent: tri(`<path d="M74 80 V152" stroke="${K}" stroke-width="6"/><path d="M76 82 Q110 86 136 102 Q112 100 76 118 Z" fill="${R}" stroke="${K}" stroke-width="3"/>`),
    travaux: triY(`<g fill="${K}"><circle cx="96" cy="86" r="8"/><path d="M90 98 L82 128 L72 148 H82 L92 130 L100 148 H110 L100 124 L104 104 Z"/><path d="M104 108 L130 92 L134 98 L110 114 Z"/><path d="M122 148 H156 L144 128 Q136 124 130 134 Z"/></g>`),
    // PRIORITÉ
    stop: sign(`<path d="M62 8 H138 L192 62 V138 L138 192 H62 L8 138 V62 Z" fill="${R}" stroke="${W}" stroke-width="6"/>` + txt(100, 118, 'STOP', 52, W)),
    cedez: sign(`<path d="M100 186 L10 30 H190 Z" fill="${R}" stroke="${R}" stroke-width="10" stroke-linejoin="round"/><path d="M100 154 L44 52 H156 Z" fill="${W}"/>`),
    prio_route: sign(`<path d="M100 8 L192 100 L100 192 L8 100 Z" fill="${W}" stroke="#ccc" stroke-width="2"/><path d="M100 34 L166 100 L100 166 L34 100 Z" fill="${Y}"/>`),
    fin_prio: sign(`<path d="M100 8 L192 100 L100 192 L8 100 Z" fill="${W}" stroke="#ccc" stroke-width="2"/><path d="M100 34 L166 100 L100 166 L34 100 Z" fill="${Y}"/><path d="M50 150 L150 50" stroke="${K}" stroke-width="14"/>`),
    prio_inter: tri(`<path d="M100 66 V156" stroke="${K}" stroke-width="16"/><path d="M76 120 H124" stroke="${K}" stroke-width="7"/>`),
    prio_sens: sq(arrow('M76 50 V132', R, 12) + `<path d="M60 124 L76 150 L92 124 Z" fill="${R}"/>` + arrow('M124 158 V64', W, 16) + `<path d="M104 74 L124 44 L144 74 Z" fill="${W}"/>`),
    cedez_sens: ring(arrow('M80 52 V124', K, 13) + `<path d="M63 116 L80 144 L97 116 Z" fill="${K}"/>` + arrow('M120 150 V76', R, 11) + `<path d="M106 84 L120 60 L134 84 Z" fill="${R}"/>`),
    // INTERDICTION
    sens_interdit: sign(`<circle cx="100" cy="100" r="92" fill="${R}"/><rect x="34" y="84" width="132" height="32" fill="${W}"/>`),
    interdit_tous: ring(''),
    v30: ring(num(30, 70)), v50: ring(num(50, 70)), v70: ring(num(70, 70)), v80: ring(num(80, 70)), v90: ring(num(90, 70)), v110: ring(num(110, 58)), v130: ring(num(130, 58)),
    depasser_interdit: ring(car(76, 104, 0.95, '#C8102E') + car(124, 104, 0.95, K)),
    tourner_g_interdit: ring(arrow('M120 150 V104 Q120 84 92 84', K, 13) + `<path d="M96 66 L70 84 L96 102 Z" fill="${K}"/>` + bar),
    tourner_d_interdit: ring(arrow('M80 150 V104 Q80 84 108 84', K, 13) + `<path d="M104 66 L130 84 L104 102 Z" fill="${K}"/>` + bar),
    demitour_interdit: ring(arrow('M120 150 V92 Q120 66 100 66 Q80 66 80 92 V118', K, 12) + `<path d="M64 110 L80 136 L96 110 Z" fill="${K}"/>` + bar),
    stat_interdit: sign(`<circle cx="100" cy="100" r="92" fill="${R}"/><circle cx="100" cy="100" r="72" fill="${B}"/><path d="M50 50 L150 150" stroke="${R}" stroke-width="18"/>`),
    arret_stat_interdit: sign(`<circle cx="100" cy="100" r="92" fill="${R}"/><circle cx="100" cy="100" r="72" fill="${B}"/><path d="M50 50 L150 150 M150 50 L50 150" stroke="${R}" stroke-width="18"/>`),
    klaxon_interdit: ring(`<path d="M62 92 H86 L128 66 V134 L86 108 H62 Z" fill="${K}"/>` + bar),
    fin_vit: sign(`<circle cx="100" cy="100" r="92" fill="${W}" stroke="${K}" stroke-width="3"/>` + num(70, 70, '#555') + `<path d="M44 150 L150 44" stroke="${K}" stroke-width="10"/>`),
    fin_interdictions: sign(`<circle cx="100" cy="100" r="92" fill="${W}" stroke="${K}" stroke-width="3"/><g stroke="${K}" stroke-width="5"><path d="M40 136 L136 40"/><path d="M50 146 L146 50"/><path d="M60 156 L156 60"/><path d="M70 164 L164 70"/></g>`),
    interdit_pl: ring(`<rect x="52" y="78" width="70" height="44" fill="${K}"/><path d="M122 92 H140 L150 106 V122 H122 Z" fill="${K}"/><circle cx="72" cy="128" r="9" fill="${K}"/><circle cx="134" cy="128" r="9" fill="${K}"/>`),
    interdit_pietons: ring(walker(100, 112, 1)),
    // OBLIGATION
    oblig_droite: disc(arrow('M80 150 V100 Q80 80 108 80', W, 16) + `<path d="M104 58 L138 80 L104 102 Z" fill="${W}"/>`),
    oblig_gauche: disc(arrow('M120 150 V100 Q120 80 92 80', W, 16) + `<path d="M96 58 L62 80 L96 102 Z" fill="${W}"/>`),
    oblig_tout_droit: disc(arrow('M100 160 V70', W, 18) + `<path d="M72 78 L100 40 L128 78 Z" fill="${W}"/>`),
    contourner_d: disc(arrow('M66 66 L126 126', W, 18) + `<path d="M100 140 L144 144 L140 100 Z" fill="${W}"/>`),
    piste_cyclable: disc(bike(100, 104, 1.25, W)),
    chaines: disc(`<g fill="none" stroke="${W}" stroke-width="7"><circle cx="100" cy="100" r="44"/><path d="M100 56 V144 M56 100 H144 M69 69 L131 131 M131 69 L69 131"/></g>`),
    vmin: disc(num(30, 70, W)),
    // INDICATION
    parking: sq(txt(100, 140, 'P', 120, W)),
    impasse: sq(`<rect x="86" y="70" width="28" height="100" fill="${W}"/><rect x="50" y="40" width="100" height="30" fill="#E53935"/>`),
    sens_unique: sq(arrow('M100 170 V70', W, 18) + `<path d="M72 78 L100 40 L128 78 Z" fill="${W}"/>`),
    passage_pieton_ind: sq(`<path d="M100 30 L172 162 H28 Z" fill="${W}"/>` + walker(102, 134, 1.05) + `<path d="M50 150 H150" stroke="${K}" stroke-width="3" stroke-dasharray="12 6"/>`),
    zone30: sign(`<rect x="8" y="20" width="184" height="160" rx="12" fill="${W}" stroke="${K}" stroke-width="3"/><circle cx="100" cy="88" r="52" fill="${R}"/><circle cx="100" cy="88" r="40" fill="${W}"/>` + txt(100, 106, '30', 48, K) + txt(100, 168, 'ZONE', 30, K)),
    zone_rencontre: sign(`<rect x="8" y="20" width="184" height="160" rx="12" fill="${W}" stroke="${K}" stroke-width="3"/><rect x="20" y="32" width="160" height="104" rx="6" fill="${B}"/>` + walker(70, 112, 0.85, W) + child(104, 118, 0.8).replace(/#111/g, W) + car(146, 118, 0.6, W) + txt(100, 166, '20', 28, R)),
    autoroute: sq(`<path d="M60 170 L88 60 M140 170 L112 60" stroke="${W}" stroke-width="12"/><path d="M100 170 V140 M100 120 V96 M100 78 V62" stroke="${W}" stroke-width="7"/><path d="M50 58 Q100 22 150 58 V70 H50 Z" fill="${W}"/>`),
    fin_autoroute: sq(`<path d="M60 170 L88 60 M140 170 L112 60" stroke="${W}" stroke-width="12"/><path d="M50 58 Q100 22 150 58 V70 H50 Z" fill="${W}"/><path d="M30 170 L170 30" stroke="${R}" stroke-width="14"/>`),
    route_auto: sq(car(100, 110, 1.9, W)),
    agglo: S('0 0 260 140', `<rect x="6" y="6" width="248" height="128" rx="10" fill="${W}" stroke="${R}" stroke-width="12"/>` + txt(130, 86, 'VILLENEUVE', 34, K)),
    fin_agglo: S('0 0 260 140', `<rect x="6" y="6" width="248" height="128" rx="10" fill="${W}" stroke="${R}" stroke-width="12"/>` + txt(130, 86, 'VILLENEUVE', 34, K) + `<path d="M22 124 L238 16" stroke="${R}" stroke-width="12"/>`),
    hopital: sq(`<rect x="34" y="34" width="132" height="132" fill="${W}"/>` + txt(100, 140, 'H', 112, B)),
    voie_detresse: sq(`<path d="M80 170 L96 40 H104 L120 170" fill="#c9a36b"/><path d="M60 170 L90 60 M140 170 L110 60" stroke="${W}" stroke-width="6"/>`),
    // FEUX
    feu_rouge: S('0 0 120 240', `<rect x="20" y="10" width="80" height="220" rx="16" fill="#1a1a1a"/><circle cx="60" cy="52" r="26" fill="#FF3B30"/><circle cx="60" cy="120" r="26" fill="#3a3220"/><circle cx="60" cy="188" r="26" fill="#1d3322"/>`),
    feu_orange: S('0 0 120 240', `<rect x="20" y="10" width="80" height="220" rx="16" fill="#1a1a1a"/><circle cx="60" cy="52" r="26" fill="#3a1d1d"/><circle cx="60" cy="120" r="26" fill="#FFB300"/><circle cx="60" cy="188" r="26" fill="#1d3322"/>`),
    feu_vert: S('0 0 120 240', `<rect x="20" y="10" width="80" height="220" rx="16" fill="#1a1a1a"/><circle cx="60" cy="52" r="26" fill="#3a1d1d"/><circle cx="60" cy="120" r="26" fill="#3a3220"/><circle cx="60" cy="188" r="26" fill="#2ECC71"/>`),
    feu_clignotant: S('0 0 120 160', `<rect x="20" y="10" width="80" height="140" rx="16" fill="#1a1a1a"/><circle cx="60" cy="80" r="28" fill="#FFB300"><animate attributeName="opacity" values="1;.15;1" dur="1s" repeatCount="indefinite"/></circle>`),
    feu_pn: S('0 0 240 160', `<rect x="10" y="30" width="220" height="90" rx="45" fill="#1a1a1a"/><circle cx="62" cy="75" r="28" fill="#FF3B30"><animate attributeName="opacity" values="1;.15;1" dur="1s" repeatCount="indefinite"/></circle><circle cx="178" cy="75" r="28" fill="#FF3B30"><animate attributeName="opacity" values=".15;1;.15" dur="1s" repeatCount="indefinite"/></circle>`),
    // VOYANTS
    v_huile: lamp(`<path d="M40 120 H130 L158 96 L166 104 L138 136 H52 Z" stroke="none"/><path d="M60 120 V104 H96 V120" fill="none" stroke-width="8"/><path d="M168 112 q4 10 0 14 q-4 -4 0 -14z" stroke="none"/>`, '#FF3B30'),
    v_batterie: lamp(`<rect x="40" y="70" width="120" height="76" rx="6" fill="none" stroke-width="10"/><rect x="58" y="56" width="20" height="14" stroke="none"/><rect x="122" y="56" width="20" height="14" stroke="none"/><path d="M60 106 H82 M120 106 H142 M131 95 V117" stroke-width="8"/>`, '#FF3B30'),
    v_temp: lamp(`<path d="M100 40 V128" stroke-width="12"/><circle cx="100" cy="138" r="16" stroke="none"/><path d="M100 60 H124 M100 82 H124 M100 104 H124" stroke-width="7"/><path d="M50 160 q12 -10 25 0 t25 0 t25 0 t25 0" fill="none" stroke-width="7"/>`, '#FF3B30'),
    v_frein: lamp(`<circle cx="100" cy="100" r="46" fill="none" stroke-width="10"/><path d="M42 64 Q28 100 42 136 M158 64 Q172 100 158 136" fill="none" stroke-width="9"/><text x="100" y="118" text-anchor="middle" font-family="Arial" font-weight="700" font-size="56" stroke="none">!</text>`, '#FF3B30'),
    v_airbag: lamp(`<circle cx="80" cy="56" r="13" stroke="none"/><path d="M78 74 L70 126 H100 L112 158" fill="none" stroke-width="12" stroke-linecap="round"/><circle cx="134" cy="96" r="26" stroke="none"/>`, '#FF3B30'),
    v_ceinture: lamp(`<circle cx="100" cy="50" r="14" stroke="none"/><path d="M76 74 H124 V150 H76 Z" stroke="none"/><path d="M70 72 L132 152" stroke="#0d0d0d" stroke-width="10"/>`, '#FF3B30'),
    v_moteur: lamp(`<path d="M44 86 H62 V72 H112 L122 82 H142 V100 H156 V82 H164 V140 H156 V122 H142 V140 H84 L70 126 H62 V112 H44 Z" stroke="none"/>`, '#FFB300'),
    v_abs: lamp(`<circle cx="100" cy="100" r="46" fill="none" stroke-width="9"/><path d="M42 64 Q28 100 42 136 M158 64 Q172 100 158 136" fill="none" stroke-width="9"/><text x="100" y="114" text-anchor="middle" font-family="Arial" font-weight="700" font-size="36" stroke="none">ABS</text>`, '#FFB300'),
    v_ab_brouillard: lamp(`<path d="M120 60 Q74 60 74 100 Q74 140 120 140 Z" stroke="none"/><path d="M68 76 H34 M68 100 H34 M68 124 H34" stroke-width="8"/><path d="M50 64 Q60 100 50 136" fill="none" stroke-width="6"/>`, '#FFB300'),
    v_croisement: lamp(`<path d="M86 60 Q140 60 140 100 Q140 140 86 140 Z" stroke="none"/><path d="M76 70 L36 84 M76 96 L36 110 M76 122 L36 136" stroke-width="8"/>`, '#2ECC71'),
    v_route: lamp(`<path d="M86 60 Q140 60 140 100 Q140 140 86 140 Z" stroke="none"/><path d="M76 70 H34 M76 90 H34 M76 110 H34 M76 130 H34" stroke-width="8"/>`, '#2F80ED'),
    v_esp: lamp(`<rect x="66" y="40" width="68" height="80" rx="14" stroke="none"/><path d="M44 150 q14 -14 28 0 t28 0 M100 166 q14 -14 28 0 t28 0" fill="none" stroke-width="7"/>`, '#FFB300'),
    v_pneus: lamp(`<path d="M50 60 Q46 100 56 140 H144 Q154 100 150 60 Q140 74 100 74 Q60 74 50 60 Z" fill="none" stroke-width="10"/><text x="100" y="128" text-anchor="middle" font-family="Arial" font-weight="700" font-size="50" stroke="none">!</text>`, '#FFB300'),
    // SCÈNES
    sc_carrefour: sc(cross + topCar(176, 172, 0, '#E0E0E0', true) + topCar(286, 85, -90, '#E05B5B') + label(160, 192 - 180, 'Aucun panneau')),
    sc_carrefour_gauche: sc(cross + topCar(176, 172, 0, '#E0E0E0', true) + topCar(34, 115, 90, '#5aa0e0') + label(160, 14, 'Aucun panneau')),
    sc_tourne_gauche: sc(cross + topCar(176, 160, 0, '#E0E0E0', true) + arrow('M176 136 Q176 96 120 88', '#43B581', 5) + topCar(144, 30, 180, '#E05B5B') + label(80, 190, 'Je tourne à gauche')),
    sc_rondpoint: sc(road('M130 0 H190 V200 H130 Z') + road('M0 70 H320 V130 H0 Z') + `<circle cx="160" cy="100" r="62" fill="#3a3a3a"/><circle cx="160" cy="100" r="28" fill="#5b7a3a" stroke="${W}" stroke-width="3"/>` + topCar(176, 182, 0, '#E0E0E0', true) + topCar(206, 84, 200, '#E05B5B') + line(140, 150, 190, 150, W, 3) + label(80, 190, 'Cédez le passage')),
    sc_ligne_continue: sc(road('M0 50 H320 V150 H0 Z') + line(0, 100, 320, 100, W, 4) + topCar(80, 125, 90, '#E0E0E0', true) + topCar(240, 75, -90, '#E05B5B')),
    sc_ligne_discontinue: sc(road('M0 50 H320 V150 H0 Z') + dash(0, 100, 320, 100, W, 4, '30 40') + topCar(80, 125, 90, '#E0E0E0', true) + topCar(150, 125, 90, '#888')),
    sc_ligne_annonce: sc(road('M0 50 H320 V150 H0 Z') + dash(0, 100, 220, 100, W, 4, '40 12') + line(220, 100, 320, 100, W, 4) + topCar(80, 125, 90, '#E0E0E0', true)),
    sc_ligne_mixte: sc(road('M0 50 H320 V150 H0 Z') + line(0, 97, 320, 97, W, 3) + dash(0, 105, 320, 105, W, 3, '20 20') + topCar(80, 127, 90, '#E0E0E0', true) + label(160, 30, 'Ligne mixte : discontinue de mon côté')),
    sc_autoroute: sc(road('M0 30 H320 V170 H0 Z') + line(0, 36, 320, 36) + dash(0, 72, 320, 72, W, 3, '38 14') + dash(0, 108, 320, 108, W, 3, '38 14') + line(0, 144, 320, 144) + `<rect x="0" y="146" width="320" height="22" fill="#4a4a4a"/>` + topCar(60, 126, 90, '#E0E0E0', true) + topCar(180, 90, 90, '#888') + topCar(250, 54, 90, '#5aa0e0') + label(250, 162, "Bande d'arrêt d'urgence")),
    sc_pluie: sc(road('M0 60 H320 V140 H0 Z') + dash(0, 100, 320, 100) + topCar(110, 120, 90, '#E0E0E0', true) + topCar(220, 120, 90, '#888') + Array.from({ length: 60 }, (_, i) => `<line x1="${(i * 53) % 320}" y1="${(i * 37) % 200}" x2="${(i * 53) % 320 - 6}" y2="${(i * 37) % 200 + 14}" stroke="#bcd" stroke-width="1.5" opacity=".7"/>`).join('') + `<ellipse cx="160" cy="125" rx="40" ry="8" fill="#6b8bb0" opacity=".6"/>`),
    sc_brouillard: sc(road('M0 60 H320 V140 H0 Z') + dash(0, 100, 320, 100) + topCar(70, 120, 90, '#E0E0E0', true) + `<rect width="320" height="200" fill="#ddd" opacity=".55"/><rect x="150" width="170" height="200" fill="#eee" opacity=".55"/>` + topCar(250, 120, 90, '#888') + label(160, 30, 'Visibilité < 50 m')),
    sc_nuit: sc(road('M0 60 H320 V140 H0 Z') + dash(0, 100, 320, 100) + `<rect width="320" height="200" fill="#000" opacity=".6"/>` + `<path d="M92 112 L230 92 L230 136 Z" fill="#ffe9a0" opacity=".35"/>` + topCar(70, 120, 90, '#E0E0E0', true) + `<path d="M300 76 L250 70 L250 88 Z" fill="#fff" opacity=".7"/>` + topCar(300, 80, -90, '#888') + label(160, 30, 'Route non éclairée')),
    sc_pente: sc(`<path d="M0 60 L320 160 V200 H0 Z" fill="#3a3a3a"/><path d="M0 52 L320 152" stroke="#aaa" stroke-width="10"/>` + `<g transform="translate(160 100) rotate(17)"><rect x="-50" y="-30" width="100" height="26" rx="8" fill="#E0E0E0"/><path d="M-34 -30 L-22 -48 H18 L30 -30Z" fill="#E0E0E0"/><circle cx="-30" cy="-2" r="12" fill="#222"/><circle cx="30" cy="-2" r="12" fill="#222"/></g>` + label(160, 190, 'Stationnement en descente')),
    sc_velo: sc(road('M0 50 H320 V150 H0 Z') + dash(0, 100, 320, 100) + bike(220, 132, 0.45, W) + topCar(150, 120, 90, '#E0E0E0', true) + arrow('M190 104 V128', '#43B581', 3) + label(260, 80, '? m')),
    sc_distance: sc(road('M0 60 H320 V140 H0 Z') + dash(0, 100, 320, 100) + topCar(70, 120, 90, '#E0E0E0', true) + topCar(250, 120, 90, '#888') + arrow('M96 152 H224', '#DDA34D', 3) + label(160, 172, 'Intervalle ?')),
    sc_bus: sc(road('M0 50 H320 V150 H0 Z') + dash(0, 100, 320, 100) + `<rect x="160" y="112" width="110" height="32" rx="4" fill="#2F80ED"/>` + `<path d="M150 150 H280" stroke="${Y}" stroke-width="4" stroke-dasharray="6 4"/>` + topCar(70, 125, 90, '#E0E0E0', true) + label(215, 40, 'Bus à l’arrêt — agglomération')),
    sc_pieton: sc(road('M0 50 H320 V150 H0 Z') + Array.from({ length: 6 }, (_, i) => `<rect x="190" y="${56 + i * 16}" width="40" height="9" fill="${W}"/>`).join('') + topCar(80, 125, 90, '#E0E0E0', true) + walker(212, 160, 0.4, '#DDA34D')),
    sc_accident: sc(road('M0 60 H320 V140 H0 Z') + dash(0, 100, 320, 100) + topCar(210, 118, 60, '#888') + topCar(240, 84, -130, '#E05B5B') + `<path d="M100 132 L112 110 L124 132 Z" fill="${R}" stroke="${W}" stroke-width="2"/>` + topCar(40, 120, 90, '#E0E0E0', true) + label(160, 30, 'Accident devant moi')),
    sc_pl_angle: sc(road('M0 50 H320 V150 H0 Z') + `<rect x="120" y="106" width="120" height="34" rx="3" fill="#ddd"/><rect x="240" y="108" width="26" height="30" rx="3" fill="#bbb"/>` + `<path d="M266 140 L320 170 L320 110 Z M120 140 L60 170 L60 110 Z" fill="${R}" opacity=".35"/>` + bike(290, 160, 0.3, W) + label(160, 30, 'Angles morts du poids lourd')),
    sc_portiere: sc(road('M0 40 H320 V160 H0 Z') + `<rect x="0" y="160" width="320" height="40" fill="#9a9a9a"/>` + topCar(150, 140, 90, '#E0E0E0', true) + `<path d="M140 126 L128 104" stroke="#E0E0E0" stroke-width="5"/>` + bike(70, 108, 0.35, W) + label(160, 24, 'J’ouvre ma portière')),
  };
  window.SIGNS = L;
})();
