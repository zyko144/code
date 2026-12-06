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
  const walker = (x, y, s = 1, c = K) => `<g transform="translate(${x} ${y}) scale(${s})" fill="${c}" stroke="${c}" stroke-linecap="round" stroke-linejoin="round"><circle cx="3" cy="-33" r="7.5" stroke="none"/><path d="M1.5 -23 L-2.5 0" stroke-width="10" fill="none"/><path d="M0.5 -19 L-10 -8 L-14 3 M0.5 -19 L10 -10 L17 -4" stroke-width="5.5" fill="none"/><path d="M-2.5 0 L-9 13 L-19 25 M-2.5 0 L6 13 L8 28" stroke-width="7" fill="none"/></g>`;
  const child = (x, y, s = 1) => walker(x, y, s);
  const bike = (x, y, s = 1, c = K, rider = false) => `<g transform="translate(${x} ${y}) scale(${s})" fill="none" stroke="${c}" stroke-linecap="round" stroke-linejoin="round"><circle cx="-23" cy="14" r="13" stroke-width="5"/><circle cx="23" cy="14" r="13" stroke-width="5"/><path d="M-23 14 L-8 -8 L14 -8 L23 14 M-8 -8 L0 14 L14 -8 M-13 -12 H-3 M14 -8 L11 -18 H18" stroke-width="4.5"/>${rider ? `<circle cx="9" cy="-36" r="6.5" fill="${c}" stroke="none"/><path d="M5 -27 L-6 -10" stroke-width="9"/><path d="M4 -24 L13 -16 L14 -10" stroke-width="4.5"/><path d="M-6 -10 L6 2 L1 14" stroke-width="5.5"/>` : ''}</g>`;
  const car = (x, y, s = 1, c = K, rot = 0) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})"><path d="M-34 6 V-3 Q-34 -9 -27 -10 L-17 -11 L-9 -21 Q-7 -23 -3 -23 H13 Q17 -23 19 -20 L26 -11 L32 -9 Q36 -8 36 -3 V6 Z" fill="${c}"/><path d="M-6 -18 H3 V-12 H-11 Z M7 -18 H14 L19 -12 H7 Z" fill="${W}" opacity=".9"/><circle cx="-19" cy="7" r="7.5" fill="${c}" stroke="${W}" stroke-width="2.5"/><circle cx="20" cy="7" r="7.5" fill="${c}" stroke="${W}" stroke-width="2.5"/></g>`;
  const num = (n, size = 64, c = K) => `<text x="100" y="${100 + size * 0.36}" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-weight="700" font-size="${size}" fill="${c}">${n}</text>`;
  const txt = (x, y, t, size, c = K, w = 700) => `<text x="${x}" y="${y}" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-weight="${w}" font-size="${size}" fill="${c}">${t}</text>`;

  // Vue de dessus (scènes)
  const sc = body => S('0 0 320 200', `<rect width="320" height="200" fill="#5b7a3a"/>${body}`);
  const road = d => `<path d="${d}" fill="#3a3a3a"/>`;
  const topCar = (x, y, rot, c = '#E0E0E0', me = false) => `<g transform="translate(${x} ${y}) rotate(${rot})"><rect x="-11" y="-20" width="22" height="40" rx="6" fill="${c}" stroke="${me ? '#43B581' : '#111'}" stroke-width="${me ? 3 : 1.5}"/><rect x="-8" y="-12" width="16" height="9" rx="2" fill="#223"/><rect x="-8" y="6" width="16" height="7" rx="2" fill="#223"/></g>`;
  const dash = (x1, y1, x2, y2, c = W, w = 3, da = '12 10') => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${w}" stroke-dasharray="${da}"/>`;
  const line = (x1, y1, x2, y2, c = W, w = 3) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${w}"/>`;
  const label = (x, y, t) => { y = Math.max(20, Math.min(y, 188)); return `<g><rect x="${x - t.length * 4 - 6}" y="${y - 13}" width="${t.length * 8 + 12}" height="20" rx="4" fill="rgba(0,0,0,.65)"/>${txt(x, y + 2, t, 13, W, 600)}</g>`; };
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
    glissant: tri(car(100, 106, 0.85) + arrow('M66 140 Q78 126 88 140 T110 140', K, 5) + arrow('M98 148 Q110 134 120 148 T140 146', K, 5)),
    pieton: tri(walker(100, 114, 0.95) + `<g fill="${K}"><rect x="66" y="144" width="12" height="6" rx="1"/><rect x="84" y="144" width="12" height="6" rx="1"/><rect x="102" y="144" width="12" height="6" rx="1"/><rect x="120" y="144" width="12" height="6" rx="1"/></g>`),
    enfants: tri(walker(88, 120, 0.88) + walker(115, 128, 0.66) + arrow('M101 103 L108 110', K, 4)),
    cyclistes: tri(bike(100, 122, 0.9, K, true)),
    animaux: tri(`<path d="M62 113 Q60 101 72 99 L116 99 Q122 91 130 93 L136 87 L139 89 L137 96 Q146 101 142 111 L132 113 L131 139 L123 139 L121 121 L86 121 L84 139 L76 139 L74 120 Q63 121 62 113 Z M62 108 Q54 112 56 124" fill="${K}" stroke="${K}" stroke-width="2" stroke-linejoin="round"/>`),
    animaux_sauv: tri(`<path d="M60 140 L72 122 Q66 112 76 106 L108 101 L120 90 L117 78 L121 76 L125 86 L130 74 L134 75 L131 88 L135 96 L127 103 L123 113 L139 128 L134 133 L117 119 L94 123 L70 142 Z" fill="${K}" stroke="${K}" stroke-width="1.5" stroke-linejoin="round"/>`),
    descente: tri(`<path d="M46 152 L154 152 L46 96 Z" fill="${K}"/>` + txt(76, 144, '10%', 19, W)),
    carrefour: tri(`<path d="M74 92 L126 150 M126 92 L74 150" stroke="${K}" stroke-width="12"/>`),
    feux: tri(`<rect x="86" y="74" width="28" height="78" rx="6" fill="${K}"/><circle cx="100" cy="88" r="8" fill="#E53935"/><circle cx="100" cy="113" r="8" fill="${Y}"/><circle cx="100" cy="138" r="8" fill="#43A047"/>`),
    danger: tri(`<rect x="92" y="78" width="16" height="48" rx="4" fill="${K}"/><circle cx="100" cy="142" r="9" fill="${K}"/>`),
    pn_barrieres: tri(`<path d="M62 152 V96 M138 152 V96" stroke="${K}" stroke-width="7"/><rect x="56" y="102" width="88" height="14" fill="${K}"/><rect x="56" y="126" width="88" height="14" fill="${K}"/><path d="M74 102 h12 v14 h-12z M104 102 h12 v14 h-12z M89 126 h12 v14 h-12z M119 126 h12 v14 h-12z" fill="${W}"/>`),
    chute_pierres: tri(`<path d="M62 152 L62 96 Q78 104 80 126 L96 152 Z" fill="${K}"/><circle cx="104" cy="112" r="7" fill="${K}"/><circle cx="118" cy="128" r="5.5" fill="${K}"/><circle cx="108" cy="140" r="6.5" fill="${K}"/><circle cx="128" cy="146" r="4.5" fill="${K}"/>`),
    vent: tri(`<path d="M72 80 V152" stroke="${K}" stroke-width="5" stroke-linecap="round"/><path d="M74 84 L96 88 L96 116 L74 120 Z" fill="${R}"/><path d="M96 88 L117 92 L117 112 L96 116 Z" fill="${W}"/><path d="M117 92 L138 96 L138 108 L117 112 Z" fill="${R}"/><path d="M74 84 L138 96 L138 108 L74 120 Z" fill="none" stroke="${K}" stroke-width="2.5" stroke-linejoin="round"/>`),
    travaux: triY(`<g fill="${K}" stroke="${K}" stroke-linecap="round" stroke-linejoin="round"><circle cx="90" cy="86" r="7" stroke="none"/><path d="M89 96 L101 117" stroke-width="10" fill="none"/><path d="M101 117 L92 133 L88 148 M101 117 L111 132 L114 148" stroke-width="6.5" fill="none"/><path d="M92 101 L108 110 M93 102 L104 121" stroke-width="5" fill="none"/><path d="M100 99 L124 136" stroke-width="3.5" fill="none"/><path d="M118 135 L131 130 L135 143 L122 147 Z" stroke-width="1"/><path d="M126 151 Q138 128 152 151 Z" stroke-width="1"/></g>`),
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
    demitour_interdit: ring(arrow('M118 150 V96 Q118 70 96 70 Q76 70 76 94 V112', K, 13) + `<path d="M60 106 L76 134 L92 106 Z" fill="${K}"/>` + bar),
    stat_interdit: sign(`<circle cx="100" cy="100" r="92" fill="${R}"/><circle cx="100" cy="100" r="72" fill="${B}"/><path d="M50 50 L150 150" stroke="${R}" stroke-width="18"/>`),
    arret_stat_interdit: sign(`<circle cx="100" cy="100" r="92" fill="${R}"/><circle cx="100" cy="100" r="72" fill="${B}"/><path d="M50 50 L150 150 M150 50 L50 150" stroke="${R}" stroke-width="18"/>`),
    klaxon_interdit: ring(`<path d="M58 88 H74 L112 64 Q118 100 112 136 L74 112 H58 Z" fill="${K}"/><path d="M122 80 Q132 100 122 120 M132 70 Q148 100 132 130" fill="none" stroke="${K}" stroke-width="5" stroke-linecap="round"/>` + bar),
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
    zone_rencontre: sign(`<rect x="8" y="20" width="184" height="160" rx="12" fill="${W}" stroke="${K}" stroke-width="3"/><rect x="18" y="30" width="164" height="108" rx="6" fill="${B}"/>` + walker(62, 112, 1, W) + walker(92, 120, .72, W) + car(140, 118, .8, W) + txt(100, 168, 'ZONE DE RENCONTRE', 16, K)),
    autoroute: sq(`<path d="M60 170 L88 60 M140 170 L112 60" stroke="${W}" stroke-width="12"/><path d="M100 170 V140 M100 120 V96 M100 78 V62" stroke="${W}" stroke-width="7"/><path d="M50 58 Q100 22 150 58 V70 H50 Z" fill="${W}"/>`),
    fin_autoroute: sq(`<path d="M60 170 L88 60 M140 170 L112 60" stroke="${W}" stroke-width="12"/><path d="M50 58 Q100 22 150 58 V70 H50 Z" fill="${W}"/><path d="M30 170 L170 30" stroke="${R}" stroke-width="14"/>`),
    route_auto: sq(car(100, 110, 1.9, W)),
    agglo: S('0 0 260 140', `<rect x="6" y="6" width="248" height="128" rx="10" fill="${W}" stroke="${R}" stroke-width="12"/>` + txt(130, 86, 'VILLENEUVE', 34, K)),
    fin_agglo: S('0 0 260 140', `<rect x="6" y="6" width="248" height="128" rx="10" fill="${W}" stroke="${R}" stroke-width="12"/>` + txt(130, 86, 'VILLENEUVE', 34, K) + `<path d="M22 124 L238 16" stroke="${R}" stroke-width="12"/>`),
    hopital: sq(`<rect x="34" y="34" width="132" height="132" fill="${W}"/>` + txt(100, 140, 'H', 112, B)),
    voie_detresse: sq(`<path d="M74 176 L92 40 H106 L100 176 Z" fill="${W}"/><path d="M104 176 Q112 120 140 60 L156 66 Q132 120 130 176 Z" fill="#c9a36b"/><g fill="#8a6a3a"><circle cx="128" cy="150" r="3"/><circle cx="134" cy="120" r="3"/><circle cx="142" cy="92" r="3"/><circle cx="120" cy="132" r="2.5"/><circle cx="136" cy="104" r="2.5"/></g>`),
    // FEUX
    feu_rouge: S('0 0 120 240', `<rect x="20" y="10" width="80" height="220" rx="16" fill="#1a1a1a"/><circle cx="60" cy="52" r="26" fill="#FF3B30"/><circle cx="60" cy="120" r="26" fill="#3a3220"/><circle cx="60" cy="188" r="26" fill="#1d3322"/>`),
    feu_orange: S('0 0 120 240', `<rect x="20" y="10" width="80" height="220" rx="16" fill="#1a1a1a"/><circle cx="60" cy="52" r="26" fill="#3a1d1d"/><circle cx="60" cy="120" r="26" fill="#FFB300"/><circle cx="60" cy="188" r="26" fill="#1d3322"/>`),
    feu_vert: S('0 0 120 240', `<rect x="20" y="10" width="80" height="220" rx="16" fill="#1a1a1a"/><circle cx="60" cy="52" r="26" fill="#3a1d1d"/><circle cx="60" cy="120" r="26" fill="#3a3220"/><circle cx="60" cy="188" r="26" fill="#2ECC71"/>`),
    feu_clignotant: S('0 0 120 160', `<rect x="20" y="10" width="80" height="140" rx="16" fill="#1a1a1a"/><circle cx="60" cy="80" r="28" fill="#FFB300"><animate attributeName="opacity" values="1;.15;1" dur="1s" repeatCount="indefinite"/></circle>`),
    feu_pn: S('0 0 240 160', `<rect x="10" y="30" width="220" height="90" rx="45" fill="#1a1a1a"/><circle cx="62" cy="75" r="28" fill="#FF3B30"><animate attributeName="opacity" values="1;.15;1" dur="1s" repeatCount="indefinite"/></circle><circle cx="178" cy="75" r="28" fill="#FF3B30"><animate attributeName="opacity" values=".15;1;.15" dur="1s" repeatCount="indefinite"/></circle>`),
    // VOYANTS
    v_huile: lamp(`<path d="M40 112 H60 L70 98 H112 L122 108 L160 92 L164 99 L134 130 H40 Z" stroke="none"/><path d="M84 98 V88 H98 V98" fill="none" stroke-width="7"/><path d="M168 108 Q173 118 168 124 Q163 118 168 108 Z" stroke="none"/><rect x="40" y="112" width="10" height="18" stroke="none"/>`, '#FF3B30'),
    v_batterie: lamp(`<rect x="40" y="70" width="120" height="76" rx="6" fill="none" stroke-width="10"/><rect x="58" y="56" width="20" height="14" stroke="none"/><rect x="122" y="56" width="20" height="14" stroke="none"/><path d="M60 106 H82 M120 106 H142 M131 95 V117" stroke-width="8"/>`, '#FF3B30'),
    v_temp: lamp(`<path d="M100 40 V128" stroke-width="12"/><circle cx="100" cy="138" r="16" stroke="none"/><path d="M100 60 H124 M100 82 H124 M100 104 H124" stroke-width="7"/><path d="M50 160 q12 -10 25 0 t25 0 t25 0 t25 0" fill="none" stroke-width="7"/>`, '#FF3B30'),
    v_frein: lamp(`<circle cx="100" cy="100" r="46" fill="none" stroke-width="10"/><path d="M42 64 Q28 100 42 136 M158 64 Q172 100 158 136" fill="none" stroke-width="9"/><text x="100" y="118" text-anchor="middle" font-family="Arial" font-weight="700" font-size="56" stroke="none">!</text>`, '#FF3B30'),
    v_airbag: lamp(`<circle cx="66" cy="50" r="14" stroke="none"/><path d="M56 70 Q70 64 80 72 L86 116 H112 L118 160 H104 L100 132 H72 Z" stroke="none"/><path d="M84 84 L106 98" stroke-width="8" fill="none" stroke-linecap="round"/><circle cx="138" cy="84" r="30" stroke="none"/>`, '#FF3B30'),
    v_ceinture: lamp(`<circle cx="92" cy="46" r="15" stroke="none"/><path d="M70 72 Q92 64 112 72 L118 128 Q118 140 106 140 H82 L66 166 L54 158 L70 130 Z" stroke="none"/><path d="M78 70 L124 136" stroke="#0d0d0d" stroke-width="12"/><circle cx="118" cy="128" r="9" fill="#0d0d0d" stroke="none"/>`, '#FF3B30'),
    v_moteur: lamp(`<path d="M44 86 H62 V72 H112 L122 82 H142 V100 H156 V82 H164 V140 H156 V122 H142 V140 H84 L70 126 H62 V112 H44 Z" stroke="none"/>`, '#FFB300'),
    v_abs: lamp(`<circle cx="100" cy="100" r="46" fill="none" stroke-width="9"/><path d="M42 64 Q28 100 42 136 M158 64 Q172 100 158 136" fill="none" stroke-width="9"/><text x="100" y="114" text-anchor="middle" font-family="Arial" font-weight="700" font-size="36" stroke="none">ABS</text>`, '#FFB300'),
    v_ab_brouillard: lamp(`<path d="M120 60 Q74 60 74 100 Q74 140 120 140 Z" stroke="none"/><path d="M68 76 H34 M68 100 H34 M68 124 H34" stroke-width="8"/><path d="M50 64 Q60 100 50 136" fill="none" stroke-width="6"/>`, '#FFB300'),
    v_croisement: lamp(`<path d="M86 60 Q140 60 140 100 Q140 140 86 140 Z" stroke="none"/><path d="M76 70 L36 84 M76 96 L36 110 M76 122 L36 136" stroke-width="8"/>`, '#2ECC71'),
    v_route: lamp(`<path d="M86 60 Q140 60 140 100 Q140 140 86 140 Z" stroke="none"/><path d="M76 70 H34 M76 90 H34 M76 110 H34 M76 130 H34" stroke-width="8"/>`, '#2F80ED'),
    v_esp: lamp(`<path d="M62 50 Q66 40 76 40 H124 Q134 40 138 50 L146 76 Q152 80 152 90 V114 H140 V124 H124 V114 H76 V124 H60 V114 H48 V90 Q48 80 54 76 Z" stroke="none"/><rect x="62" y="84" width="16" height="9" rx="3" fill="#0d0d0d" stroke="none"/><rect x="122" y="84" width="16" height="9" rx="3" fill="#0d0d0d" stroke="none"/><path d="M58 150 q10 -12 20 0 t20 0 M102 150 q10 -12 20 0 t20 0" fill="none" stroke-width="7" stroke-linecap="round"/>`, '#FFB300'),
    v_pneus: lamp(`<path d="M50 60 Q46 100 56 140 H144 Q154 100 150 60 Q140 74 100 74 Q60 74 50 60 Z" fill="none" stroke-width="10"/><text x="100" y="128" text-anchor="middle" font-family="Arial" font-weight="700" font-size="50" stroke="none">!</text>`, '#FFB300'),
    // SCÈNES
    sc_carrefour: sc(cross + topCar(176, 172, 0, '#E0E0E0', true) + topCar(286, 85, -90, '#E05B5B') + label(160, 20, 'Aucun panneau')),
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
  // Marquages de bordure : une image distincte pour chaque type de ligne.
  const curbScene = marking => sc(road('M0 40 H320 V150 H0 Z') +
    `<rect y="150" width="320" height="50" fill="#c6cbd2"/>` +
    dash(0, 85, 320, 85, W, 3, '24 18') + marking + topCar(210, 118, 90, '#5b8def'));
  L.sc_jaune_continue = curbScene(line(0, 147, 320, 147, Y, 5));
  L.sc_jaune_discontinue = curbScene(dash(0, 147, 320, 147, Y, 5, '22 14'));
  // Coupe de profil : l'avant est à gauche, le siège du petit enfant regarde l'arrière.
  L.sc_siege_dos_route = S('0 0 320 200', `<rect width="320" height="200" fill="#e6edf7"/>
    <path d="M14 155 V108 L51 94 L86 46 H231 L289 99 L307 114 V160 H14" fill="#f8fafc" stroke="#64748b" stroke-width="3"/>
    <path d="M69 94 L96 55 H139 V94 Z M153 55 H220 L266 94 H153 Z" fill="#c7e9f4"/>
    <path d="M28 161 H299" stroke="#64748b" stroke-width="5"/>
    <circle cx="63" cy="169" r="18" fill="#334155"/><circle cx="263" cy="169" r="18" fill="#334155"/>
    <path d="M101 143 H147 L151 92" fill="none" stroke="#94a3b8" stroke-width="13" stroke-linecap="round"/>
    <circle cx="118" cy="88" r="11" fill="#cbd5e1"/>
    <path d="M126 104 L131 130 H109 L100 146 M124 112 L95 119" fill="none" stroke="#94a3b8" stroke-width="9" stroke-linecap="round"/>
    <ellipse cx="82" cy="118" rx="5" ry="13" fill="none" stroke="#475569" stroke-width="4"/>
    <path d="M210 149 H282 V106" fill="none" stroke="#94a3b8" stroke-width="12" stroke-linecap="round"/>
    <path d="M205 86 Q217 86 220 109 L232 135 Q249 145 267 137 L274 148 H216 L200 93 Z" fill="#5b8def" stroke="#2558a8" stroke-width="3"/>
    <circle cx="233" cy="104" r="10" fill="#f5b873"/>
    <path d="M241 102 L246 105 L241 108" fill="#f5b873"/>
    <path d="M231 117 L241 134 L259 134 M238 121 L250 124" fill="none" stroke="#f59e0b" stroke-width="8" stroke-linecap="round"/>
    <path d="M225 116 L240 134" stroke="#f8fafc" stroke-width="4"/>
    <path d="M68 26 H27 L36 19 M27 26 L36 33" fill="none" stroke="#475569" stroke-width="3"/>
    <text x="80" y="31" font-family="Arial,sans-serif" font-size="13" fill="#334155">Avant du véhicule</text>`);
  const verticalRoad = road('M80 0 H240 V200 H80 Z') + dash(160, 0, 160, 200);
  L.sc_depassement_face = sc(verticalRoad + topCar(120, 147, 0, '#5b8def', true) + topCar(200, 105, 0, '#f59e0b') + topCar(120, 35, 180, '#e2e8f0'));
  L.sc_chemin_terre = sc(road('M120 0 H200 V200 H120 Z') + dash(160, 0, 160, 200) +
    `<path d="M200 84 H320 V124 H200Z" fill="#b58a54"/><path d="M210 96 H320 M210 113 H320" stroke="#8a623b" stroke-width="3" stroke-dasharray="8 5"/>
    <rect x="247" y="91" width="28" height="25" rx="3" fill="#3b8347"/><rect x="235" y="98" width="15" height="13" fill="#3b8347"/>
    <rect x="257" y="86" width="17" height="7" fill="#263334"/><rect x="257" y="115" width="17" height="7" fill="#263334"/>` + topCar(180, 164, 0, '#5b8def', true));
  L.sc_sas_velo = sc(road('M105 0 H215 V200 H105 Z') + road('M0 22 H320 V80 H0 Z') +
    dash(160, 138, 160, 200) + `<rect x="163" y="88" width="48" height="42" fill="#27865a"/>` +
    line(162, 85, 214, 85, W, 4) + line(162, 134, 214, 134, W, 4) + bike(187, 108, .43, W) +
    topCar(187, 170, 0, '#5b8def', true) + `<rect x="232" y="76" width="18" height="50" rx="5" fill="#242932"/><circle cx="241" cy="86" r="6" fill="#f04444"/><circle cx="241" cy="101" r="6" fill="#374151"/><circle cx="241" cy="116" r="6" fill="#374151"/>`);
  L.sc_rabattement = sc(verticalRoad + topCar(120, 181, 0, '#5b8def', true) +
    `<path d="M119 150 V129 Q119 109 141 92 L190 49 M169 54 L190 49 L188 71" fill="none" stroke="${W}" stroke-width="7" stroke-linecap="square" stroke-linejoin="miter"/>`);
  L.sc_feux_eteints = sc(cross + topCar(160, 166, 0, '#5b8def', true) +
    `<rect x="246" y="17" width="35" height="98" rx="8" fill="#1f2937"/><circle cx="263" cy="35" r="11" fill="#374151"/><circle cx="263" cy="66" r="11" fill="#374151"/><circle cx="263" cy="97" r="11" fill="#374151"/><path d="M263 115 V153" stroke="#334155" stroke-width="7"/>`);
  L.sc_agent_arret = S('0 0 320 200', `<rect width="320" height="200" fill="#dce8f4"/><rect y="142" width="320" height="58" fill="#64748b"/>
    <circle cx="153" cy="54" r="16" fill="#e6b38d"/><path d="M136 42 H171 L164 31 H141 Z" fill="#244d82"/>
    <path d="M135 78 H172 L179 132 H130Z" fill="#244d82"/><path d="M138 134 L133 182 M169 134 L175 182" stroke="#17355c" stroke-width="14"/>
    <path d="M139 87 L111 111 M165 87 L191 61 V25" fill="none" stroke="#244d82" stroke-width="13" stroke-linecap="round"/>
    <path d="M191 29 V13 M185 24 V12 M197 25 V15" stroke="#f8fafc" stroke-width="5" stroke-linecap="round"/>
    <rect x="258" y="32" width="27" height="82" rx="6" fill="#1f2937"/><circle cx="271" cy="47" r="9" fill="#374151"/><circle cx="271" cy="72" r="9" fill="#374151"/><circle cx="271" cy="98" r="9" fill="#27b86f"/><path d="M271 114 V169" stroke="#475569" stroke-width="6"/>`);
  Object.assign(L, window.ROAD_SIGN_SVGS || {});
  window.SIGNS = L;
})();
