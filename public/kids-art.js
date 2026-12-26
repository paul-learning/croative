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
    kutija: `<path d="M30 258l-14-14 24-4zM92 258l14-14-24-4z" fill="#b98a55"/><path d="M28 256h66v50H28z" fill="#d9a86c"/><path d="M55 256h12v18H55z" fill="#f0d9b5"/>`
  };
  const BOX = {
    prozor: '136 20 104 98',
    ormar: '8 50 100 194',
    stol: '104 166 124 112',
    krevet: '218 132 140 138',
    kutija: '10 232 102 82'
  };
  const thing = name => `<svg viewBox="${BOX[name]}" aria-hidden="true">${PARTS[name]}</svg>`;
  const room = () =>
    `<svg viewBox="0 0 360 320" aria-hidden="true"><path d="M0 0h360v214H0z" fill="#ffe9a8"/><path d="M0 214h360v106H0z" fill="#e8c593"/><path d="M0 210h360v7H0z" fill="#fff"/><ellipse cx="170" cy="284" rx="78" ry="17" fill="#8fd0dc"/>${['prozor', 'ormar', 'stol', 'krevet', 'kutija'].map(x => PARTS[x]).join('')}</svg>`;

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
  return { thing, room, monster, paint, PAINT, bone, paw, basket };
})();
