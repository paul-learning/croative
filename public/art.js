// Alle Bilder als SVG-Text: Symbole, Pjega der Dalmatiner und die Städte der beiden Kurse.
const Art = (() => {
  const I = (p, c = '') => `<svg class="i ${c}" viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
  const ic = {
    flame: I(
      '<path d="M12 2c1 4 6 6 6 12a6 6 0 0 1-12 0c0-3 2-4 2.500-7 1.500 1 2 2 2.200 3C12 8 12.500 5 12 2z"/>',
      'fl'
    ),
    heart: I(
      '<path d="M12 21C4 15 2 11.500 2 8a5 5 0 0 1 10-1 5 5 0 0 1 10 1c0 3.500-2 7-10 13z"/><path d="M7 9q5 7 10 0" fill="none" stroke="#fff" stroke-width="1.600" stroke-dasharray="1 2.200" stroke-linecap="round"/>',
      'he'
    ),
    coin: I(
      '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="7" fill="none" stroke="#9a6b00" stroke-width="1.500"/><path d="M10 8v8M10 12.500l4.500-4.500M10.500 12l4 4" fill="none" stroke="#9a6b00" stroke-width="1.800"/>',
      'co'
    ),
    star: I('<path d="M12 2l3 6.500 7 .8-5.200 4.800 1.400 7L12 17.600 5.800 21.100l1.400-7L2 9.300l7-.8z"/>'),
    lock: I('<path d="M6 10V8a6 6 0 0 1 12 0v2h1v11H5V10zm3 0h6V8a3 3 0 0 0-6 0z"/>'),
    ear: I(
      '<path d="M4 9v6h4l5 5V4L8 9z"/><path d="M16 8q3 4 0 8M18.500 5q5.500 7 0 14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>'
    ),
    talk: I('<path d="M3 4h13v9H9l-4 4v-4H3z"/><path d="M18 8h3v9h-2v4l-4-4h-4v-2h7z"/>'),
    flag: I('<path d="M5 2h2v20H5zM8 3h12l-3 4.500L20 12H8z"/>'),
    map: I(
      '<path d="M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2zM9 5v12M15 7v12" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>'
    ),
    loop: I(
      '<path d="M20 12a8 8 0 1 1-2.500-5.800M18 2v5h-5" fill="none" stroke="currentColor" stroke-width="2.400" stroke-linecap="round" stroke-linejoin="round"/>'
    ),
    cup: I(
      '<path d="M7 3h10v2h4c0 5-2 7-5 7.500A5 5 0 0 1 13 15v3h4v3H7v-3h4v-3a5 5 0 0 1-3-2.500C5 12 3 10 3 5h4z"/>'
    ),
    gear: I(
      '<path d="M4 7h9M17 7h3M4 17h3M11 17h9" stroke="currentColor" stroke-width="2.400" stroke-linecap="round"/><circle cx="15" cy="7" r="2.500" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="9" cy="17" r="2.500" fill="none" stroke="currentColor" stroke-width="2"/>'
    ),
    face: I(
      '<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2.200"/><circle cx="9" cy="10" r="1.400"/><circle cx="15" cy="10" r="1.400"/><path d="M8 14.500q4 3.500 8 0" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>'
    ),
    bell: I(
      '<path d="M12 2a2 2 0 0 0-2 2 6 6 0 0 0-4 6v5l-2 3h16l-2-3v-5a6 6 0 0 0-4-6 2 2 0 0 0-2-2zM9 19a3 3 0 0 0 6 0z"/>'
    ),
    user: I('<circle cx="12" cy="7.500" r="4.500"/><path d="M3 21c0-5 4-7.500 9-7.500s9 2.500 9 7.500z"/>'),
    group: I(
      '<circle cx="8.500" cy="8" r="4"/><path d="M1 20c0-4.500 3-6.500 7.500-6.500S16 15.500 16 20z"/><path d="M15 4.300a4 4 0 0 1 0 7.400M17.500 14c3.500.6 5.500 2.600 5.500 6h-4.500" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>'
    ),
    x: I('<path d="M5 5l14 14M19 5L5 19" stroke="currentColor" stroke-width="2.800" stroke-linecap="round"/>'),
    ok: I(
      '<path d="M4 13l5 5L20 6" fill="none" stroke="currentColor" stroke-width="3.200" stroke-linecap="round" stroke-linejoin="round"/>'
    )
  };
  const dog = (m = 'ok') => `<svg class="dog" viewBox="0 0 120 120" role="img" aria-label="Pjega, der Dalmatiner">
<path d="M30 120c0-26 12-38 30-38s30 12 30 38z" fill="#fff"/><path d="M74 88q14 10 16 32H72z" fill="#d9e3e8"/><ellipse cx="50" cy="110" rx="6" ry="5" fill="#23272b"/><ellipse cx="80" cy="106" rx="4" ry="6" fill="#23272b"/>
<path d="M34 84q26 16 52 0l3 10q-29 16-58 0z" fill="#d7263d"/><path d="M56 97l-8 17 12-4 7 8 1-20z" fill="#b01c30"/>
<path d="M60 14c22 0 31 14 31 34 0 22-12 40-31 40S29 70 29 48c0-20 9-34 31-34z" fill="#fff"/><path d="M78 20c10 6 13 16 13 28 0 20-10 36-26 39 12-12 18-40 13-67z" fill="#d9e3e8"/>
<path d="M36 22C20 18 10 34 14 54c2 10 12 12 17 4 4-8 2-20 9-30z" fill="#23272b"/><path d="M84 22c16-4 26 12 22 32-2 10-12 12-17 4-4-8-2-20-9-30z" fill="#23272b"/>
<circle cx="52" cy="24" r="4" fill="#23272b"/><ellipse cx="74" cy="40" rx="10" ry="11" fill="#23272b"/><circle cx="40" cy="64" r="2.500" fill="#23272b"/><circle cx="80" cy="66" r="3" fill="#23272b"/>
${m === 'sad' ? '<path d="M41 42q5-4 10 0M69 42q5-4 10 0" stroke="#23272b" stroke-width="3" fill="none"/><path d="M69 42q5-4 10 0" stroke="#fff" stroke-width="3" fill="none"/>' : ''}
${m === 'yay' ? '<path d="M41 46q5-8 10 0" stroke="#23272b" stroke-width="3.500" fill="none" stroke-linecap="round"/><path d="M69 46q5-8 10 0" stroke="#fff" stroke-width="3.500" fill="none" stroke-linecap="round"/>' : '<circle cx="46" cy="46" r="4.500" fill="#23272b"/><circle cx="74" cy="46" r="4.500" fill="#fff"/><circle cx="74.500" cy="46.500" r="2.600" fill="#23272b"/><circle cx="47.500" cy="44.500" r="1.400" fill="#fff"/>'}
<ellipse cx="60" cy="60" rx="8" ry="5.500" fill="#23272b"/>${m === 'sad' ? '<path d="M50 77q10-9 20 0" stroke="#23272b" stroke-width="3" fill="none" stroke-linecap="round"/>' : `<path d="M47 68q13 ${m === 'yay' ? 18 : 11} 26 0" stroke="#23272b" stroke-width="3" fill="${m === 'yay' ? '#d7263d' : 'none'}" stroke-linecap="round" stroke-linejoin="round"/>`}</svg>`;
  const L = '#fdf8ec',
    D = '#d8cdb4',
    R = '#d9603b',
    RD = '#b5482a',
    W = '#3b5668';
  const win = (x, y, w = 5, h = 9) =>
    `<path d="M${x} ${y + h}v-${h - w / 2}a${w / 2} ${w / 2} 0 0 1 ${w} 0v${h - w / 2}z" fill="${W}"/>`;
  const ART = {
    Zagreb: `<path d="M70 110V52h22v58zM118 110V52h22v58z" fill="${L}"/><path d="M84 52h8v58h-8zM132 52h8v58h-8z" fill="${D}"/><path d="M68 52l13-44 13 44zM116 52l13-44 13 44z" fill="#7d9c96"/><path d="M81 8l13 44H84zM129 8l13 44h-10z" fill="#5f7f7a"/><path d="M92 110V66l13-14 13 14v44z" fill="${L}"/><circle cx="105" cy="74" r="7" fill="${W}"/><path d="M98 110V96a7 7 0 0 1 14 0v14z" fill="${RD}"/>${win(77, 64)}${win(125, 64)}${win(77, 84)}${win(125, 84)}`,
    Rijeka: `<path d="M52 110V64h34v46zM92 110V56h30v54z" fill="${L}"/><path d="M76 64h10v46H76zM113 56h9v54h-9z" fill="${D}"/><path d="M48 64l21-14 21 14zM88 56l19-13 19 13z" fill="${R}"/>${win(58, 72)}${win(67, 72)}${win(58, 90)}${win(98, 66)}${win(106, 66)}${win(98, 86)}<path d="M142 110l6-78h6l6 78M145 70h12M144 90h14M151 34L104 22M151 34l24 6v12M151 34V18l-47 4M118 24v28" stroke="#d7263d" stroke-width="3.500" fill="none"/><path d="M111 52h14v10h-14z" fill="#f3b61f"/>`,
    Pula: `<path d="M30 110V46q75-22 150 0v64z" fill="${L}"/><path d="M130 37q28 2 50 9v64h-50z" fill="${D}"/>${[38, 56, 74, 92, 110, 128, 146, 164].map((x, i) => `<path d="M${x} 78V${66 - (i > 1 && i < 6 ? 4 : 0)}a5.500 5.500 0 0 1 11 0V78zM${x} 106V94a5.500 5.500 0 0 1 11 0v12z" fill="${W}"/>`).join('')}<path d="M30 84h150" stroke="#bfb291" stroke-width="3"/>`,
    Zadar: `<path d="M58 110V58h56v52z" fill="${L}"/><path d="M96 58h18v52H96z" fill="${D}"/><path d="M66 58V38h40v20z" fill="${L}"/><path d="M94 38h12v20H94z" fill="${D}"/><path d="M62 38l24-14 24 14zM54 60l12-8h40l12 8z" fill="${R}"/>${win(70, 72, 6, 14)}${win(83, 72, 6, 14)}${win(74, 42)}${win(86, 42)}<path d="M130 110V34h20v76z" fill="${L}"/><path d="M143 34h7v76h-7z" fill="${D}"/><path d="M127 34l13-24 13 24z" fill="${R}"/>${win(136, 42)}${win(136, 60)}${win(136, 78)}`,
    Šibenik: `<path d="M50 110V70h110v40z" fill="${L}"/><path d="M130 70h30v40h-30z" fill="${D}"/><path d="M50 70a55 34 0 0 1 72 0z" fill="${D}"/><path d="M118 70V48h30v22z" fill="${L}"/><path d="M116 48a17 24 0 0 1 34 0z" fill="#eadfc6"/><path d="M133 24a17 24 0 0 1 17 24h-9q0-14-8-24z" fill="#c9bd9f"/><path d="M133 12v12" stroke="${W}" stroke-width="2.500"/><circle cx="84" cy="82" r="8" fill="${W}"/><path d="M76 110V99a8 8 0 0 1 16 0v11z" fill="${RD}"/>${win(123, 54)}${win(131, 54)}${win(139, 54)}${win(112, 84)}${win(140, 84)}`,
    Split: `<path d="M94 110V30h28v80z" fill="${L}"/><path d="M112 30h10v80h-10z" fill="${D}"/><path d="M92 32l16-24 16 24z" fill="${R}"/>${[38, 56, 74].map(y => win(99, y, 6, 12) + win(110, y, 6, 12)).join('')}<path d="M90 52h36M90 70h36M90 90h36" stroke="#bfb291" stroke-width="3"/><path d="M40 110V76h48v34zM128 110V80h40v30z" fill="${L}"/><path d="M36 76l28-14 28 14zM124 80l24-12 24 12z" fill="${R}"/>${win(48, 88)}${win(62, 88)}${win(138, 90)}${win(152, 90)}<path d="M180 110q-4-26 0-44" stroke="#8a6a3f" stroke-width="4" fill="none"/><path d="M180 66q-16-6-20 8M180 66q16-8 20 6M180 66q-8-16-20-10M180 66q8-16 18-10" stroke="#3f8f5b" stroke-width="4" fill="none" stroke-linecap="round"/>`,
    Dubrovnik: `<path d="M26 110V76h160v34z" fill="${L}"/><path d="M26 76v-6h8v6h8v-6h8v6h8v-6h8v6h60v-6h8v6h8v-6h8v6h8v-6h8v6h8v-6h8v6z" fill="${L}"/><path d="M74 110V44h44v66z" fill="${L}"/><path d="M102 44h16v66h-16z" fill="${D}"/><path d="M68 46V32h8v6h8v-6h8v6h8v-6h8v6h8v-6h8v14z" fill="#eadfc6"/><path d="M86 32V18h20v14z" fill="${L}"/><path d="M96 18V4l16 5-16 5" fill="#d7263d" stroke="#d7263d" stroke-width="2"/>${win(84, 58)}${win(96, 58)}${win(44, 88)}${win(140, 88)}${win(160, 88)}<path d="M140 76V60h24v16z" fill="${L}"/><path d="M137 60l15-9 15 9z" fill="${R}"/>`,
    // Sagrada Família
    Barcelona: `<path d="M56 110V82h98v28z" fill="${L}"/><path d="M118 82h36v28h-36z" fill="${D}"/>${[
      [62, 34],
      [82, 16],
      [112, 16],
      [132, 34]
    ]
      .map(
        ([x, y], i) =>
          `<path d="M${x} 110V${y + 34}q1-24 8-34 7 10 8 34v${76 - y}z" fill="${i > 1 ? '#eadfc6' : L}"/><path d="M${x + 5} ${y + 34}h2v26h-2zM${x + 10} ${y + 34}h2v26h-2z" fill="${W}"/><circle cx="${x + 8}" cy="${y}" r="3.500" fill="#ffd21f"/>`
      )
      .join(
        ''
      )}<path d="M94 110V92q11-20 22 0v18z" fill="${RD}"/><path d="M105 4v24M99 10h12" stroke="#d7263d" stroke-width="3"/>`,
    // Stadt der Künste und der Wissenschaften
    Valencia: `<path d="M22 110q48-74 128-46 28 12 38 46z" fill="${L}"/><path d="M104 58q26 0 46 6 28 12 38 46h-34q-6-34-50-52z" fill="${D}"/><path d="M50 110q42-48 104 0z" fill="${W}"/><path d="M66 110q8-18 14-23M88 110V83M110 110V84M132 110q-4-14-8-20" stroke="${L}" stroke-width="3" fill="none"/><path d="M14 62q58-50 132-26-60-6-132 26z" fill="#fff"/><path d="M80 36q34-6 66 0-40-3-66 0z" fill="#8fd0dc"/>`,
    // Puerta de Alcalá
    Madrid: `<path d="M30 110V60h150v50z" fill="${L}"/><path d="M142 60h38v50h-38z" fill="${D}"/><path d="M76 60V40h58v20z" fill="${L}"/><path d="M118 40h16v20h-16z" fill="${D}"/><path d="M72 40h66l-33-18z" fill="#eadfc6"/><path d="M26 56h158v7H26z" fill="#bfb291"/>${[56, 86, 116, 146].map((x, i) => `<path d="M${x - 2} 110V${i % 3 ? 86 : 90}a10 10 0 0 1 20 0v${i % 3 ? 24 : 20}z" transform="translate(-6)" fill="${W}"/>`).join('')}<path d="M36 78h8v32h-8zM166 78h8v32h-8z" fill="${W}"/><path d="M105 22V8l12 4-12 4" fill="#d7263d" stroke="#d7263d" stroke-width="2"/>`,
    // Alcázar auf dem Hügel
    Toledo: `<path d="M14 112q20-30 60-32h70q40 4 54 32z" fill="#b9a06a"/><path d="M58 84V48h92v36z" fill="${L}"/><path d="M118 48h32v36h-32z" fill="${D}"/>${[52, 138].map(x => `<path d="M${x} 84V34h18v50z" fill="${x > 100 ? D : L}"/><path d="M${x - 2} 34l11-24 11 24z" fill="#5b6b78"/>`).join('')}${[78, 92, 106, 120].map(x => win(x, 54, 6, 10) + win(x, 70, 6, 10)).join('')}${win(58, 44)}${win(144, 44)}<path d="M34 112V98h16v14zM156 112V96h18v16z" fill="${L}"/><path d="M31 98l11-8 11 8zM153 96l12-8 12 8z" fill="${R}"/>`,
    // Löwenhof der Alhambra
    Granada: `<path d="M24 110V58h162v52z" fill="#e8b98f"/><path d="M136 58h50v52h-50z" fill="#d19a6d"/><path d="M20 58l12-14h146l12 14z" fill="${R}"/><path d="M84 44V22h42v22z" fill="#e8b98f"/><path d="M110 22h16v22h-16z" fill="#d19a6d"/><path d="M80 22l25-14 25 14z" fill="${R}"/>${win(94, 26, 7, 12)}${win(108, 26, 7, 12)}${[34, 58, 82, 106, 130, 154].map(x => `<path d="M${x} 110V82q-3-10 9-16 12 6 9 16v28z" fill="${W}"/><path d="M${x - 4} 80h3v30h-3zM${x + 19} 80h3v30h-3z" fill="${L}"/>`).join('')}<path d="M92 112h26l-5-8H97z" fill="#8fd0dc"/>`,
    // Giralda
    Sevilla: `<path d="M118 110V74h64v36z" fill="${L}"/><path d="M154 74h28v36h-28z" fill="${D}"/><path d="M114 74l36-16 36 16z" fill="${R}"/>${win(128, 84)}${win(142, 84)}${win(162, 84)}<path d="M66 110V44h36v66z" fill="#eadfc6"/><path d="M90 44h12v66H90z" fill="${D}"/><path d="M62 40h44v6H62z" fill="#bfb291"/><path d="M71 40V26h26v14zM77 26V16h14v10z" fill="${L}"/><path d="M77 16q7-10 14 0z" fill="${R}"/><path d="M84 9V2l7 3" fill="none" stroke="#9a6b00" stroke-width="2.500"/>${win(76, 30, 5, 9)}${win(87, 30, 5, 9)}${[54, 72, 90].map(y => win(75, y, 6, 12) + win(87, y, 6, 12)).join('')}<path d="M36 110V70" stroke="#8a5a33" stroke-width="5"/><path d="M36 72q-20-8-24 8 12-8 24-8 12 0 22 10-2-20-22-10-6-18-20-10 12 0 20 10 6-12 20-8-14 0-20 8z" fill="#3aa648"/>`
  };
  const art = c =>
    `<svg class="art" viewBox="0 0 210 130" aria-hidden="true"><path d="M8 122q6-14 40-14h116q34 0 40 14z" fill="#8fae6b"/><path d="M0 126q8-10 30-9h150q22-1 30 9z" fill="${D}"/>${ART[c]}</svg>`;
  return { ic, dog, art };
})();
