// Bilder für die Kinder: Möbel und Zimmer, Monster, Ausmalbilder. Emojis zeichnet das Gerät selbst.
const KidsArt = (() => {
  const wood = '#c98b4e',
    dark = '#9a6433',
    line = 'stroke="#23272b" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';
  // Möbel, jeweils an der Stelle, an der sie im Zimmer stehen (Zeichenfläche 360 × 320)
  const PARTS = {
    prozor: `<path d="M150 28h76v76h-76z" fill="#a9def0"/><path d="M150 84q20-22 40-6t36-8v34h-76z" fill="#7cc36a"/><circle cx="208" cy="46" r="9" fill="#ffd21f"/><path d="M150 28h76v76h-76zM188 28v76M150 66h76" fill="none" stroke="#fff" stroke-width="7"/><path d="M140 104h96v9h-96z" fill="#fff"/>`,
    ormar: `<path d="M20 64h76v172H20z" fill="${wood}"/><path d="M26 72h34v156H26z" fill="${dark}"/><path d="M60 72h30v156H60z" fill="#dba468"/><path d="M26 72l-12 10v156l12-10z" fill="#dba468"/><path d="M14 58h88v10H14z" fill="${dark}"/><circle cx="66" cy="152" r="3.500" fill="#23272b"/>`,
    stol: `<path d="M126 184h10v86h-10zM196 184h10v86h-10z" fill="${dark}"/><path d="M112 176h108v13H112z" fill="${wood}"/>`,
    krevet: `<path d="M226 172h10v90h-10z" fill="${dark}"/><path d="M340 140h11v122h-11z" fill="${dark}"/><path d="M232 194h112v26H232z" fill="${wood}"/><path d="M234 178h108v20H234z" fill="#fff"/><path d="M234 176h72v24h-72z" fill="#d7263d"/><path d="M308 166h32v18h-32z" fill="#a9def0"/>`,
    kutija: `<path d="M30 258l-14-14 24-4zM92 258l14-14-24-4z" fill="#b98a55"/><path d="M28 256h66v50H28z" fill="#d9a86c"/><path d="M55 256h12v18H55z" fill="#f0d9b5"/>`,
    poster: `<path d="M8 6h84v108H8z" fill="#2673d9" ${line}/><circle cx="50" cy="48" r="26" fill="#ffd21f"/><path d="M8 98l28-34 20 22 14-14 22 26v16H8z" fill="#3aa648"/><path d="M20 12h60" stroke="#fff" stroke-width="7"/><circle cx="14" cy="12" r="4" fill="#d7263d"/><circle cx="86" cy="12" r="4" fill="#d7263d"/>`,
    comic: `<path d="M8 6h90v108H8z" fill="#fff" ${line}/><path d="M15 13h34v42H15z" fill="#8fd0dc"/><path d="M57 13h34v42H57z" fill="#ff9ccb"/><path d="M15 63h76v44H15z" fill="#ffd21f"/><path d="M53 66l7 9 12-5-3 11 12 5-12 5 3 11-12-4-7 8-7-8-12 4 3-11-12-5 12-5-3-11 12 5z" fill="#e0303f"/><path d="M20 20h22v13H32l-5 7v-7h-7z" fill="#fff" stroke="#23272b" stroke-width="2"/><circle cx="74" cy="36" r="11" fill="#fff" stroke="#23272b" stroke-width="2"/><path d="M70 40q4 4 8 0M71 33v1M77 33v1" stroke="#23272b" stroke-width="2.500" stroke-linecap="round" fill="none"/>`
  };
  const BOX = {
    prozor: '136 20 104 98',
    ormar: '8 50 100 194',
    stol: '104 166 124 112',
    krevet: '218 132 140 138',
    kutija: '10 232 102 82',
    poster: '4 2 92 116',
    comic: '4 2 98 116'
  };
  // Organe und Gelenke für Sachkunde (Zeichenfläche 100 × 100). Bei den Gelenken bewegt sich der Teil mit .move (kids.css).
  const tube = (d, colour, width) =>
    `<path d="${d}" fill="none" stroke="#23272b" stroke-width="${width + 5}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${colour}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const small = tube('M34 38h30q8 0 8 7t-8 7H38q-8 0-8 7t8 7h26q8 0 8 7t-8 7H46', '#f4a3a0', 8);
  const large = tube('M22 78V32q0-10 10-10h38q10 0 10 10v42q0 10-10 10H56v8', '#c9705f', 11);
  const bones = '#fbf3dc';
  const BODIES = {
    herz: `<path d="M40 30V8h9v18M56 26V6h9v22" fill="#5b8fd6" ${line}/><path d="M50 32Q38 18 24 28 10 40 20 62q10 20 34 32 26-14 32-36 5-22-10-30-14-7-26 4z" fill="#e0303f" ${line}/><path d="M58 40q-8 16 4 40M58 56l12-8M59 66l-14-8" fill="none" stroke="#9d1628" stroke-width="3" stroke-linecap="round"/>`,
    lunge: `<path d="M46 6h8v28l12 10-5 6-11-9-11 9-5-6 12-10z" fill="#bfe3ee" ${line}/><path d="M36 26Q12 34 8 82q0 10 12 8 22-2 24-14V46q0-20-8-20zM64 26q24 8 28 56 0 10-12 8-22-2-24-14V46q0-20 8-20z" fill="#f08fa0" ${line}/><path d="M36 42q-8 12-16 34M31 54l-12 2M28 62l8 10M64 42q8 12 16 34M69 54l12 2M72 62l-8 10" fill="none" stroke="#b8475d" stroke-width="3" stroke-linecap="round"/>`,
    magen: `<path d="M44 6h12v20q4-8 16-6 20 6 18 34-4 32-36 34-18 0-26-10-6-4-8 4v10H8V78q2-20 20-18 12 4 18-6 2-8-2-22z" fill="#ef8f7a" ${line}/><path d="M50 58q18-10 36-2-6 28-32 28-14 0-20-9 14-5 16-17z" fill="#cfd65a"/><circle cx="60" cy="66" r="3" fill="#fff"/><circle cx="70" cy="72" r="4" fill="#fff"/>`,
    leber: `<path d="M8 62Q6 26 40 22q34-6 54 6 2 12-20 24-16 8-28 18-22 18-34 10-4-6-4-18z" fill="#a8452f" ${line}/><path d="M58 21q-8 16-6 42" fill="none" stroke="#6f2718" stroke-width="4" stroke-linecap="round"/><path d="M18 50q4-14 20-18" fill="none" stroke="#e08a72" stroke-width="5" stroke-linecap="round"/>`,
    nieren: `<path d="M38 48q-2 22 4 46M62 48q2 22-4 46" fill="none" stroke="#e8b93c" stroke-width="6" stroke-linecap="round"/><path d="M28 12Q6 14 8 44q2 28 20 28 14-2 12-16-8-8 0-20 2-22-12-24zM72 12q22 2 20 32-2 28-20 28-14-2-12-16 8-8 0-20-2-22 12-24z" fill="#b5483f" ${line}/><path d="M18 36q4-12 12-12M82 36q-4-12-12-12" fill="none" stroke="#e59a8c" stroke-width="5" stroke-linecap="round"/>`,
    darm: large + small,
    duenndarm: `<g transform="translate(-26 -34) scale(1.500)">${small}</g>`,
    dickdarm: large,
    gehirn: `<path d="M56 66l6 26h12l-4-28z" fill="#d98a9a" ${line}/><path d="M16 60Q4 50 12 38q0-14 14-16 8-14 24-10 16-6 24 8 16 4 14 20 8 14-6 22-4 10-18 6-10 8-22 2-20 6-26-10z" fill="#f4a9b8" ${line}/><path d="M26 24q2 10 12 10M50 13q-6 10 4 16t-2 16M74 21q-10 4-6 14t16 6M14 42q12-4 18 6t14 4M38 70q0-10 10-12M80 60q-10 2-16-6" fill="none" stroke="#b8566c" stroke-width="3.500" stroke-linecap="round"/>`,
    blase: `<path d="M24 6q0 18 12 24M76 6q0 18-12 24" fill="none" stroke="#e8b93c" stroke-width="6" stroke-linecap="round"/><path d="M50 22q34 0 34 28 0 22-26 30v14H42V80Q16 72 16 50q0-28 34-28z" fill="#f2a58e" ${line}/><path d="M25 46q12 6 25 0t25 0q2 20-25 27-27-7-25-27z" fill="#ffd21f"/>`,
    kugelgelenk: `<path d="M40 4h20v22q22 4 24 30H66q-4-14-16-14T34 56H16q2-26 24-30z" fill="${bones}" ${line}/><g class="move kreis"><path d="M43 70h14v24H43z" fill="${bones}" ${line}/><circle cx="50" cy="60" r="15" fill="#8fd0dc" ${line}/></g>`,
    scharniergelenk: `<path d="M22 6h20v36h-20z" fill="${bones}" ${line}/><circle cx="32" cy="50" r="17" fill="${bones}" ${line}/><g class="move klapp"><path d="M32 41h58v18H32z" fill="#8fd0dc" ${line}/><circle cx="32" cy="50" r="9" fill="#8fd0dc" ${line}/></g>`,
    sattelgelenk: `<path d="M38 72h24v24H38z" fill="${bones}" ${line}/><path d="M12 50q4 0 10 8 28 16 56 0 6-8 10-8 6 26-24 28H36Q6 76 12 50z" fill="${bones}" ${line}/><g class="move kipp"><path d="M40 4h20v24q16 4 20 18-4 14-30 14T20 46q4-14 20-18z" fill="#8fd0dc" ${line}/></g>`
  };
  // Umriss für das Körper-Spiel (Zeichenfläche 300 × 400) und wo jedes Organ sitzt, hintere zuerst:
  // [x, y der Mitte, Größe, x, y des Knopfs, wenn er woanders liegt]
  const OUTLINE = `<path d="M128 104v20q-4 12-34 16-34 6-40 40L36 300h30l14-80 4 60-8 118h148l-8-118 4-60 14 80h30l-18-120q-6-34-40-40-30-4-34-16v-20z" fill="#fbdcc4" ${line}/><path d="M150 6q46 0 46 52 0 50-46 58-46-8-46-58 0-52 46-52z" fill="#fbdcc4" ${line}/><path d="M134 94q16 10 32 0M132 80v1M168 80v1" fill="none" ${line}/>`;
  const BODY = {
    'de:die Nieren': [150, 276, 96, 108, 290],
    'de:das Gehirn': [150, 42, 66],
    'de:die Lunge': [150, 172, 108, 124, 158],
    'de:das Herz': [160, 188, 46, 176, 182],
    'de:die Leber': [122, 236, 62, 118, 236],
    'de:der Magen': [180, 242, 54, 182, 238],
    'de:der Darm': [150, 314, 70, 164, 306],
    'de:die Blase': [150, 368, 40]
  };
  // placed: Organe, die schon sitzen
  const body = placed =>
    `<svg viewBox="0 0 300 400" aria-hidden="true">${OUTLINE}${Object.entries(BODY)
      .filter(([w]) => placed.includes(w))
      .map(
        ([w, [x, y, size]]) =>
          `<svg x="${x - size / 2}" y="${y - size / 2}" width="${size}" height="${size}" viewBox="0 0 100 100">${BODIES[KIDS.words[w][1].slice(1)]}</svg>`
      )
      .join('')}</svg>`;
  Object.assign(PARTS, BODIES);
  for (const x of Object.keys(BODIES)) BOX[x] = '0 0 100 100';
  PARTS.koerper = OUTLINE;
  BOX.koerper = '0 0 300 400';
  const thing = name => `<svg viewBox="${BOX[name]}" aria-hidden="true">${PARTS[name]}</svg>`;
  const room = () =>
    `<svg viewBox="0 0 360 320" aria-hidden="true"><path d="M0 0h360v214H0z" fill="#ffe9a8"/><path d="M0 214h360v106H0z" fill="#e8c593"/><path d="M0 210h360v7H0z" fill="#fff"/><ellipse cx="170" cy="284" rx="78" ry="17" fill="#8fd0dc"/>${['prozor', 'ormar', 'stol', 'krevet', 'kutija'].map(x => PARTS[x]).join('')}</svg>`;

  // Kleidung in jeder Farbe (Zeichenfläche 100 × 100). $ steht für die Farbe.
  const seam = 'fill="none" stroke="#23272b" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"';
  const WEAR = {
    skirt: `<path d="M32 18h36l22 58q-40 16-80 0z" fill="$"/><path d="M32 18h36l3 9H29z" fill="$"/><path d="M40 30l-9 50M50 30v53M60 30l9 50" ${seam}/>`,
    trousers: `<path d="M30 8h40l8 84H57L50 40l-7 52H22z" fill="$"/><path d="M29 18h42M50 18v22M27 54h12v14H25M73 54H61v14h14" ${seam}/>`,
    jeans: `<path d="M31 8h38l7 84H57L50 40l-7 52H24z" fill="$"/><path d="M30 17h40M50 17v23M31 19q2 11 12 10M69 19q-2 11-12 10" ${seam}/><path d="M24 84h20l-1 8H24zM56 84h20v8H57z" fill="#cfe0f2"/>`,
    jacket: `<path d="M34 16l-20 12-6 50h14l4-30v42h48V48l4 30h14l-6-50-20-12z" fill="$"/><path d="M34 16q16 14 32 0l4 8q-20 16-40 0z" fill="$"/><path d="M50 30v60M26 82h48M34 60l8 10M66 60l-8 10" ${seam}/>`,
    raincoat: `<path d="M36 20L18 34 8 70l13 5 7-20-6 39h56l-6-39 7 20 13-5-10-36-18-14z" fill="$"/><path d="M32 28Q32 4 50 4t18 24q-18 12-36 0z" fill="$"/><path d="M40 26q0-13 10-13t10 13q-10 6-20 0z" fill="#23272b"/><path d="M50 32v62M30 70h13v13H29zM57 70h13l1 13H57z" ${seam}/><circle cx="55" cy="44" r="2.500"/><circle cx="55" cy="58" r="2.500"/>`,
    pullover: `<path d="M36 14l-20 10L6 80h15l6-30v40h46V50l6 30h15L84 24 64 14q-14 10-28 0z" fill="$"/><path d="M29 46l7 8 7-8 7 8 7-8 7 8 7-8M29 58l7 8 7-8 7 8 7-8 7 8 7-8" fill="none" stroke="#fff" stroke-width="4"/><path d="M27 80h46M34 80v10M42 80v10M50 80v10M58 80v10M66 80v10M8 71h15M77 71h15" ${seam}/>`,
    dress: `<path d="M36 10l-16 8-4 18 13 4 5-6-2 16-20 38q38 14 76 0L68 50l-2-16 5 6 13-4-4-18-16-8q-14 14-28 0z" fill="$"/><path d="M32 50h36M42 54l-8 36M58 54l8 36" ${seam}/><path d="M50 50l-11-6v12zM50 50l11-6v12z" fill="#fff"/>`,
    'T-shirt': `<path d="M35 16L8 32l9 19 11-5v42h44V46l11 5 9-19-27-16q-15 12-30 0z" fill="$"/><path d="M50 40l4 9 10 1-7 7 2 10-9-5-9 5 2-10-7-7 10-1z" fill="#fff"/>`,
    'long-sleeved T-shirt': `<path d="M35 14l-19 10L6 82h14l8-36v44h44V46l8 36h14L84 24 65 14q-15 12-30 0z" fill="#fff"/><path d="M28 18l-12 6L6 82h14l8-36zM72 18l12 6 10 58H80l-8-36z" fill="$"/>`,
    pyjama: `<path d="M10 42h34l2 52H31l-4-32-4 32H8z" fill="$"/><path d="M17 44l-2 48M37 44l2 48" stroke="#fff" stroke-width="4"/><path d="M50 8L32 20l8 15 8-4v36h34V31l8 4 6-15L78 8q-14 10-28 0z" fill="$"/><path d="M56 16v49M74 16v49" stroke="#fff" stroke-width="4"/><path d="M65 14v53" ${seam}/><circle cx="69" cy="28" r="2"/><circle cx="69" cy="42" r="2"/><circle cx="69" cy="56" r="2"/>`,
    tights: `<path d="M32 6h36l3 34-4 42 9 6q2 6-6 6H56l-1-12-5-40-5 40-1 12H30q-8 0-6-6l9-6-4-42z" fill="$"/><path d="M32 13h36M50 13v29" ${seam}/>`,
    boots: `<path d="M12 14h28v50q4 8 12 12v14H12z" fill="$"/><path d="M54 14h28v50q4 8 12 12v14H54z" fill="$"/><path d="M12 24h28M54 24h28" ${seam}/><path d="M10 84h43v8H10zM55 84h41v8H55z" fill="#23272b"/>`
  };
  const wear = (name, colour) =>
    `<svg class="wear" viewBox="0 0 100 100" aria-hidden="true"><g ${line}>${WEAR[name].replaceAll('"$"', `"${colour}"`)}</g></svg>`;

  // c Farbe, e Augen, a Arme, l Beine
  function monster({ c, e, a, l }) {
    const limbs = [];
    // Arme abwechselnd links und rechts, das zweite Paar tiefer
    for (let i = 0; i < a; i++) {
      const s = i % 2 ? 1 : -1,
        y = 78 + (i >> 1) * 34,
        x = 80 + s * 44;
      limbs.push(
        `<path d="M${x} ${y}q${s * 18} ${i > 1 ? 12 : -4} ${s * 24} ${i > 1 ? 14 : -26}" fill="none" stroke="${c}" stroke-width="13" stroke-linecap="round"/><circle cx="${x + s * 24}" cy="${y + (i > 1 ? 16 : -28)}" r="9" fill="${c}"/>`
      );
    }
    for (let i = 0; i < l; i++) {
      const x = 80 + (i - (l - 1) / 2) * 24;
      limbs.push(
        `<path d="M${x} 134v28" stroke="${c}" stroke-width="13"/><ellipse cx="${x}" cy="166" rx="11" ry="7" fill="#23272b"/>`
      );
    }
    const eyes = Array.from({ length: e }, (_, i) => {
      const x = 80 + (i - (e - 1) / 2) * 27,
        r = e === 1 ? 18 : 12;
      return `<circle cx="${x}" cy="68" r="${r}" fill="#fff" ${line}/><circle cx="${x + 2}" cy="70" r="${r / 2.4}" fill="#23272b"/>`;
    }).join('');
    return `<svg class="monster" viewBox="0 0 160 178" aria-hidden="true"><path d="M58 34l-10-24 24 16zM102 34l10-24-24 16z" fill="#ff8a1f"/>${limbs.join('')}<path d="M80 22c36 0 50 26 50 62s-14 60-50 60-50-24-50-60 14-62 50-62z" fill="${c}"/><ellipse cx="80" cy="116" rx="30" ry="22" fill="#ffffff40"/>${eyes}<path d="M56 98q24 26 48 0z" fill="#7a1230" ${line}/><path d="M66 101h9l-4 9zM86 101h9l-5 9z" fill="#fff"/></svg>`;
  }

  // Ausmalbilder: Flächen in fester Reihenfolge, eine je Farbe
  const PAINT = {
    haus: [
      '<path d="M70 120h140v110H70z"/>',
      '<path d="M52 124L140 50l88 74z"/>',
      '<path d="M122 170h38v60h-38z"/>',
      '<path d="M262 230v-52a34 34 0 1 1 18 0v52z"/>',
      '<circle cx="290" cy="50" r="26"/>',
      '<path d="M8 230a16 16 0 0 1 6-27 15 15 0 0 1 28 0 16 16 0 0 1 8 27z"/>'
    ],
    brod: [
      '<path d="M50 172h210l-34 46H86z"/>',
      '<path d="M146 34v126H66z"/>',
      '<path d="M162 56v104h64z"/>',
      '<circle cx="292" cy="46" r="26"/>',
      '<path d="M0 222q24-18 48 0t48 0 48 0 48 0 48 0 48 0 48 0v30H0z"/>',
      '<path d="M146 34h14V10l-36 11z"/>'
    ]
  };
  // colors: Farbe je Fläche oder null, now: Fläche, die gerade dran ist
  const paint = (name, colors, now) =>
    `<svg class="paint" viewBox="0 0 336 254" aria-hidden="true">${PAINT[name].map((p, i) => `<g class="${i === now ? 'now' : ''}" fill="${colors[i] || '#fff'}" ${line}>${p}</g>`).join('')}</svg>`;

  const bone =
    '<svg viewBox="0 0 64 36" aria-hidden="true"><path d="M16 12a8 8 0 1 0-10 8 8 8 0 1 0 12 6h28a8 8 0 1 0 12-8 8 8 0 1 0-12-6z" fill="#fff" stroke="#b9a77c" stroke-width="2.500" stroke-linejoin="round"/></svg>';
  const paw =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><ellipse cx="12" cy="16" rx="5.500" ry="4.500"/><circle cx="5" cy="11" r="2.300"/><circle cx="9.500" cy="6.500" r="2.500"/><circle cx="14.500" cy="6.500" r="2.500"/><circle cx="19" cy="11" r="2.300"/></svg>';
  const basket =
    '<svg viewBox="0 0 200 60" preserveAspectRatio="none" aria-hidden="true"><path d="M6 8h188l-18 50H24z" fill="#c98b4e"/><path d="M12 24h176M18 40h164M50 8l8 50M100 8v50M150 8l-8 50" stroke="#9a6433" stroke-width="4"/><path d="M2 4h196v9H2z" fill="#9a6433"/></svg>';
  // Fahnen von Kroatien, Spanien und Großbritannien, vereinfacht
  const FLAG = {
    hr: `<path d="M0 0h60v13.300H0z" fill="#e0303f"/><path d="M0 13.300h60v13.400H0z" fill="#fff"/><path d="M0 26.700h60V40H0z" fill="#1f4fa3"/><path d="M21 8h18v16q0 7-9 9-9-2-9-9z" fill="#fff" stroke="#e0303f"/>${[0, 1, 2, 3].map(y => [0, 1, 2, 3].map(x => ((x + y) % 2 ? '' : `<path d="M${22 + x * 4} ${9 + y * 5}h4v5h-4z" fill="#e0303f"/>`)).join('')).join('')}`,
    es: `<path d="M0 0h60v40H0z" fill="#c8202f"/><path d="M0 10h60v20H0z" fill="#ffc72c"/><path d="M14 15h9v8q0 3-4.500 4-4.500-1-4.500-4z" fill="#c8202f"/><path d="M14 14l1-3 3.500 1.500L22 11l1 3z" fill="#9a6b00"/>`,
    en: `<path d="M0 0h60v40H0z" fill="#1f3f8f"/><path d="M0 0l60 40M60 0L0 40" stroke="#fff" stroke-width="8"/><path d="M0 0l60 40M60 0L0 40" stroke="#c8202f" stroke-width="3"/><path d="M30 0v40M0 20h60" stroke="#fff" stroke-width="13"/><path d="M30 0v40M0 20h60" stroke="#c8202f" stroke-width="8"/>`
  };
  const flag = name => `<svg viewBox="0 0 60 40" aria-hidden="true">${FLAG[name]}</svg>`;
  return { thing, flag, body, BODY, wear, WEAR, room, monster, paint, PAINT, bone, paw, basket };
})();
