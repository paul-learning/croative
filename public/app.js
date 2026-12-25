{
  const $ = s => document.querySelector(s),
    app = $('#app'),
    lesson = $('#lesson');
  const esc = s =>
    String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const shuffle = a => {
    a = [...a];
    for (let i = a.length - 1; i > 0; i--) {
      const j = (Math.random() * (i + 1)) | 0;
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  const pick = (a, n) => shuffle(a).slice(0, n);
  const pad = n => String(n).padStart(2, '0');
  const key = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  const today = () => key(new Date());
  const plus = (k, n) => {
    const [y, m, d] = k.split('-').map(Number);
    return key(new Date(y, m - 1, d + n));
  };

  // ---------- Kurs-Index ----------
  const LESSONS = COURSE.flatMap(u => u.lessons.map(l => ({ ...l, u })));
  const WORDS = {};
  for (const l of LESSONS) for (const [h, d] of l.w) WORDS[h] = { hr: h, de: d, l };

  // ---------- Zustand ----------
  let S = Store.load(),
    sess = null,
    tab = 'lernen',
    open = null,
    armed = false;
  const day = () => (S.days[today()] ||= { xp: 0 });
  const xp = () => Object.values(S.days).reduce((a, d) => a + (d.xp || 0), 0);
  const active = k => (S.days[k]?.xp || 0) > 0;
  function streak() {
    let k = today(),
      n = 0;
    if (!active(k)) k = plus(k, -1);
    while (active(k) || S.frozen[k]) {
      if (active(k)) n++;
      k = plus(k, -1);
    }
    return n;
  }
  function useFreeze() {
    // verpasste Tage mit Streak-Schutz füllen
    let k = plus(today(), -1);
    const miss = [];
    while (!active(k) && !S.frozen[k] && miss.length <= S.freezes) {
      miss.push(k);
      k = plus(k, -1);
    }
    if (miss.length && miss.length <= S.freezes && (active(k) || S.frozen[k])) {
      miss.forEach(m => (S.frozen[m] = 1));
      S.freezes -= miss.length;
      Store.save(S);
    }
  }
  const REFILL = 20 * 60e3;
  function hearts() {
    if (S.hearts.n >= 5) return 5;
    const add = Math.floor((Date.now() - S.hearts.t) / REFILL);
    if (add > 0) {
      S.hearts.n = Math.min(5, S.hearts.n + add);
      S.hearts.t += add * REFILL;
    }
    return S.hearts.n;
  }
  const LEVELS = [
    ['Turist', 'Tourist', 0],
    ['Gost', 'Gast', 100],
    ['Susjed', 'Nachbar', 300],
    ['Prijatelj', 'Freund', 700],
    ['Domaći', 'Einheimisch', 1400],
    ['Kapetan', 'Kapitän', 2500]
  ];
  const level = () => {
    const x = xp();
    let i = LEVELS.findLastIndex(l => x >= l[2]);
    return { i, x, now: LEVELS[i], next: LEVELS[i + 1] };
  };
  const unitDone = u => (S.done[u.id + 'p'] || 0) > 0;
  const allDone = u => u.lessons.every(l => S.done[l.id]) && S.done[u.d.id];
  const unlocked = i => i === 0 || unitDone(COURSE[i - 1]);
  function nextNode() {
    for (const [i, u] of COURSE.entries()) {
      if (unitDone(u) && !u.lessons.some(l => !S.done[l.id])) continue;
      if (!unlocked(i)) break;
      const l = u.lessons.find(l => !S.done[l.id]);
      if (l) return { u, k: 'l', o: l };
      if (!S.done[u.d.id]) return { u, k: 'd', o: u.d };
      if (!unitDone(u)) return { u, k: 'p', o: null };
    }
    return null;
  }
  const due = () => Object.keys(S.srs).filter(h => WORDS[h] && S.srs[h][1] <= today());
  const QUESTS = [
    { id: 'xp', t: 'Sammle 40 XP', f: d => [d.xp, 40] },
    { id: 'l2', t: 'Schließe 2 Lektionen ab', f: d => [d.l, 2] },
    { id: 'p', t: 'Eine Runde ohne Fehler', f: d => [d.p, 1] },
    { id: 'r', t: 'Wiederhole einmal deine Wörter', f: d => [d.r, 1] },
    { id: 'c', t: '8 Antworten in Folge richtig', f: d => [d.c, 8] },
    { id: 'h', t: '12-mal nur mit dem Ohr gelöst', f: d => [d.h, 12] }
  ];
  function quests() {
    const n = Math.floor(new Date(today() + 'T12:00').getTime() / 864e5);
    const a = QUESTS.slice();
    return [0, 1, 2].map(i => a.splice((n * 7 + i * 3) % a.length, 1)[0]);
  }
  const BADGES = [
    ['first', 'Prvi korak', 'Erste Lektion geschafft', s => [Object.keys(s.done).length, 1]],
    ['s3', 'Tri dana', '3 Tage in Folge', () => [streak(), 3]],
    ['s7', 'Cijeli tjedan', '7 Tage in Folge', () => [streak(), 7]],
    ['s30', 'Cijeli mjesec', '30 Tage in Folge', () => [streak(), 30]],
    ['w50', 'Pedeset riječi', '50 Wörter kennengelernt', s => [Object.keys(s.srs).length, 50]],
    ['w150', 'Velika torba', '150 Wörter kennengelernt', s => [Object.keys(s.srs).length, 150]],
    ['perf', 'Bez greške', '5 Runden ohne Fehler', s => [sum(s, 'p'), 5]],
    ['ear', 'Dobro uho', '100-mal mit dem Ohr gelöst', s => [sum(s, 'h'), 100]],
    ['dlg', 'Mithörer', 'Alle 7 Gespräche verstanden', s => [COURSE.filter(u => s.done[u.d.id]).length, 7]],
    ['sea', 'Dubrovnik!', 'Am Ziel der Reise', s => [COURSE.filter(u => s.done[u.id + 'p']).length, 7]]
  ];
  const sum = (s, k) => Object.values(s.days).reduce((a, d) => a + (d[k] || 0), 0);

  // ---------- Ton ----------
  const player = new Audio(),
    packs = {};
  let url = null,
    sayId = 0;
  // Manche Speicher setzen vor MP3-Dateien einen ID3-Kopf; ohne ihn stimmen die Startbytes wieder.
  const strip = b => {
    const h = new Uint8Array(b, 0, 10);
    return h[0] === 73 && h[1] === 68 && h[2] === 51
      ? b.slice(10 + ((h[6] << 21) | (h[7] << 14) | (h[8] << 7) | h[9]))
      : b;
  };
  function pack(u) {
    return (packs[u] ||= fetch('audio/' + u + '.mp3')
      .then(r => {
        if (!r.ok) throw 0;
        return r.arrayBuffer();
      })
      .then(strip)
      .catch(e => {
        delete packs[u];
        throw e;
      }));
  }
  async function say(t, slow, wait) {
    const c = AUDIO[t];
    if (!c) return;
    const id = ++sayId;
    try {
      const b = await pack(c[0]);
      if (id !== sayId) return;
      if (url) URL.revokeObjectURL(url);
      url = URL.createObjectURL(new Blob([b.slice(c[1], c[1] + c[2])], { type: 'audio/mpeg' }));
      player.src = url;
      player.playbackRate = slow ? 0.7 : 1;
      player.preservesPitch = true;
      await player.play();
      $('#noaudio').hidden = true;
      if (wait)
        await new Promise(r => {
          player.onended = player.onpause = player.onerror = r;
        });
    } catch (e) {
      if (id === sayId && e?.name !== 'AbortError') $('#noaudio').hidden = !sess;
    }
  }
  const hush = () => {
    sayId++;
    player.pause();
  };
  let ac;
  function beep(ok) {
    if (!S.opts.sound) return;
    try {
      ac ||= new AudioContext();
      const t = ac.currentTime;
      (ok ? [660, 880] : [220, 175]).forEach((f, i) => {
        const o = ac.createOscillator(),
          g = ac.createGain();
        o.type = ok ? 'sine' : 'triangle';
        o.frequency.value = f;
        g.gain.setValueAtTime(0.12, t + i * 0.09);
        g.gain.exponentialRampToValueAtTime(0.001, t + i * 0.09 + 0.22);
        o.connect(g).connect(ac.destination);
        o.start(t + i * 0.09);
        o.stop(t + i * 0.09 + 0.25);
      });
    } catch {}
  }

  // ---------- Bilder ----------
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
    Dubrovnik: `<path d="M26 110V76h160v34z" fill="${L}"/><path d="M26 76v-6h8v6h8v-6h8v6h8v-6h8v6h60v-6h8v6h8v-6h8v6h8v-6h8v6h8v-6h8v6z" fill="${L}"/><path d="M74 110V44h44v66z" fill="${L}"/><path d="M102 44h16v66h-16z" fill="${D}"/><path d="M68 46V32h8v6h8v-6h8v6h8v-6h8v6h8v-6h8v14z" fill="#eadfc6"/><path d="M86 32V18h20v14z" fill="${L}"/><path d="M96 18V4l16 5-16 5" fill="#d7263d" stroke="#d7263d" stroke-width="2"/>${win(84, 58)}${win(96, 58)}${win(44, 88)}${win(140, 88)}${win(160, 88)}<path d="M140 76V60h24v16z" fill="${L}"/><path d="M137 60l15-9 15 9z" fill="${R}"/>`
  };
  const art = c =>
    `<svg class="art" viewBox="0 0 210 130" aria-hidden="true"><path d="M8 122q6-14 40-14h116q34 0 40 14z" fill="#8fae6b"/><path d="M0 126q8-10 30-9h150q22-1 30 9z" fill="${D}"/>${ART[c]}</svg>`;

  // ---------- Ansichten ----------
  const top = () =>
    `<header><b class="stat" title="Tage in Folge">${ic.flame}${streak()}</b>${S.opts.hearts ? `<b class="stat" title="Herzen">${ic.heart}${hearts()}</b>` : ''}<b class="stat" title="Münzen">${ic.coin}${S.coins}</b><button id="go-mehr" data-tab="mehr" aria-label="Einstellungen">${ic.gear}</button></header>`;
  const nav = () =>
    `<nav>${[
      ['lernen', ic.map, 'Reise'],
      ['ueben', ic.loop, 'Üben'],
      ['erfolge', ic.cup, 'Erfolge']
    ]
      .map(
        ([k, i, t]) =>
          `<button id="nav-${k}" data-tab="${k}" ${tab === k ? 'aria-current="page"' : ''}>${i}${t}${k === 'ueben' && due().length ? `<em>${due().length}</em>` : ''}</button>`
      )
      .join('')}</nav>`;
  const bar = (a, b, c = '') => `<span class="bar ${c}"><i style="width:${Math.min(100, (a / b) * 100)}%"></i></span>`;
  const V = {
    lernen() {
      const n = nextNode(),
        d = S.days[today()] || {},
        g = S.opts.goal,
        x = d.xp || 0;
      const hello =
        x >= g
          ? 'Tagesziel geschafft. Bravo!'
          : streak() && !active(today())
            ? `Halte deine ${streak()}-Tage-Serie am Leben.`
            : xp()
              ? 'Schön, dass du da bist!'
              : 'Bok! Ich bin Pjega.';
      return `<section class="hero"><div class="in"><div class="say"><h1>${hello}</h1><p>${xp() ? `Heute ${x} von ${g} XP` : 'Von Zagreb bis Dubrovnik, damit du am Familientisch mitkommst.'}</p>${bar(x, g)}
    ${n ? `<button class="cta" id="weiter" data-start="${n.k}" data-u="${n.u.id}" data-l="${n.o?.id || ''}"><small>${xp() ? 'Weiter mit' : 'Los geht’s mit'}</small>${n.k === 'p' ? 'Prüfung ' + n.u.city : esc(n.o.title)}</button>` : `<button class="cta" id="weiter" data-start="r">Wörter wiederholen</button>`}</div>${dog(x >= g ? 'yay' : 'ok')}</div><svg class="wave" viewBox="0 0 400 20" preserveAspectRatio="none" aria-hidden="true"><path d="M0 12q25-12 50 0t50 0 50 0 50 0 50 0 50 0 50 0 50 0v9H0z"/></svg></section>
    ${COURSE.map((u, i) => this.unit(u, i, n)).join('')}<p class="end">Weitere Etappen folgen.</p>`;
    },
    unit(u, i, n) {
      const free = unlocked(i),
        nodes = [
          ...u.lessons.map(l => ['l', l, ic.star]),
          ['d', u.d, ic.ear],
          [
            'p',
            { id: u.id + 'p', title: free && !allDone(u) && !unitDone(u) ? 'Prüfung, auch als Abkürzung' : 'Prüfung' },
            ic.flag
          ]
        ];
      const X = [32, 58, 70, 52, 30, 48],
        H = 104,
        P = X.map((x, k) => [x, k * H + 46]);
      const path = P.map(([x, y], k) => (k ? `C${P[k - 1][0]} ${y - 50} ${x} ${y - 54} ${x} ${y}` : `M${x} ${y}`)).join(
        ''
      );
      return `<section class="unit ${free ? '' : 'locked'}" style="--k:${i}"><div class="in"><div class="shore"><div class="sign"><h2>${u.city}</h2><p>${esc(u.title)}</p></div>${art(u.city)}</div>
    <button class="tips" id="tips-${u.id}" data-tips="${u.id}" aria-expanded="${open === u.id}">${open === u.id ? 'Tipps schließen' : 'Grammatik in Kürze'}</button>${open === u.id ? `<dl class="tipbox">${u.tips.map(t => `<dt>${esc(t[0])}</dt><dd>${esc(t[1])}</dd>`).join('')}</dl>` : ''}
    <div class="path" style="height:${6 * H}px"><svg viewBox="0 0 100 ${6 * H}" preserveAspectRatio="none" aria-hidden="true"><path d="${path}"/></svg>
    ${nodes
      .map(([k, o, icon], j) => {
        const s = S.done[o.id] || 0,
          ok =
            free &&
            (k !== 'l' || j === 0 || S.done[u.lessons[j - 1].id] || s || unitDone(u)) &&
            (k !== 'd' || S.done[u.lessons[3].id] || s || unitDone(u)),
          cur = n && n.u === u && n.k === k && (n.o?.id || u.id + 'p') === o.id;
        return `<div class="node ${X[j] > 50 ? 'r' : ''} ${cur ? 'cur' : ''} ${s ? 'done' : ''}" style="left:${X[j]}%;top:${P[j][1]}px"><button id="n-${o.id}" data-start="${k}" data-u="${u.id}" data-l="${o.id}" ${ok ? '' : 'disabled'} aria-label="${esc(o.title)}${ok ? '' : ', noch gesperrt'}">${ok ? icon : ic.lock}</button><span>${esc(o.title)}${k === 'l' && s ? `<small>${[1, 2, 3].map(q => `<i class="${q <= s ? 'on' : ''}">${ic.star}</i>`).join('')}</small>` : ''}</span></div>`;
      })
      .join('')}</div></div></section>`;
    },
    ueben() {
      const q = due(),
        all = Object.keys(S.srs).filter(h => WORDS[h]),
        dl = COURSE.filter(u => S.done[u.d.id]);
      return `<section class="page"><div class="in"><h1>Üben</h1>${
        all.length
          ? `<div class="big"><div><strong>${q.length}</strong><p>${q.length === 1 ? 'Wort ist' : 'Wörter sind'} heute dran. Wiederholen kostet keine Herzen und bringt eins zurück.</p></div><button class="cta" id="r-start" data-start="r">${q.length ? 'Jetzt wiederholen' : 'Trotzdem üben'}</button></div>
    <button class="row" id="r-ohr" data-start="o">${ic.ear}<span><b>Nur mit dem Ohr</b>Hören und verstehen, ohne Text zum Mitlesen</span></button>`
          : '<p class="empty">Nach deiner ersten Lektion findest du hier deine Wörter. Sie kommen genau dann wieder dran, wenn du sie fast vergessen hast.</p>'
      }
    ${dl.length ? `<h2>Gespräche noch einmal hören</h2>${dl.map(u => `<button class="row" id="rd-${u.id}" data-start="d" data-u="${u.id}">${ic.talk}<span><b>${esc(u.d.title)}</b>${u.city}</span></button>`).join('')}` : ''}
    ${
      all.length
        ? `<h2>Dein Wortschatz: ${all.length} von ${Object.keys(WORDS).length}</h2><ul class="words">${all
            .sort((a, b) => a.localeCompare(b, 'hr'))
            .map(
              h =>
                `<li><button data-say="${esc(h)}" aria-label="${esc(h)} anhören">${ic.ear}</button><span><b lang="hr">${esc(h)}</b>${esc(WORDS[h].de)}</span><i class="box" title="Stufe ${S.srs[h][0]} von 5">${[1, 2, 3, 4, 5].map(k => `<u class="${k <= S.srs[h][0] ? 'on' : ''}"></u>`).join('')}</i></li>`
            )
            .join('')}</ul>`
        : ''
    }</div></section>`;
    },
    erfolge() {
      const l = level(),
        d = S.days[today()] || {},
        wk = [6, 5, 4, 3, 2, 1, 0].map(n => plus(today(), -n)),
        mx = Math.max(S.opts.goal, ...wk.map(k => S.days[k]?.xp || 0));
      return `<section class="page"><div class="in"><div class="lvl">${dog('yay')}<div><h1>${l.now[0]}</h1><p>${l.now[1]}, ${l.x} XP insgesamt. ${l.next ? `Noch ${l.next[2] - l.x} XP bis ${l.next[0]} (${l.next[1]}).` : 'Höchster Rang erreicht.'}</p>${bar(l.x - l.now[2], l.next ? l.next[2] - l.now[2] : 1)}</div></div>
    <h2>Heute</h2>${quests()
      .map(q => {
        const [a, b] = q.f(d);
        return `<div class="quest ${(a || 0) >= b ? 'ok' : ''}"><span>${q.t}<b>${Math.min(a || 0, b)}/${b}</b></span>${bar(a || 0, b)}</div>`;
      })
      .join('')}<p class="note">Jede Aufgabe bringt 10 Münzen.</p>
    <h2>Diese Woche</h2><div class="week">${wk
      .map(k => {
        const x = S.days[k]?.xp || 0;
        return `<div><b>${x || ''}</b><i class="${x >= S.opts.goal ? 'full' : ''}" style="height:${(x / mx) * 90 + 4}px"></i>${S.frozen[k] ? 'Schutz' : ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'][new Date(k + 'T12:00').getDay()]}</div>`;
      })
      .join('')}</div>
    <h2>Laden</h2><div class="shop"><div><b>Serien-Schutz</b><p>Rettet deine Serie, wenn du einen Tag verpasst. Du hast ${S.freezes} von 2.</p><button id="buy-f" data-buy="f" ${S.coins < 50 || S.freezes > 1 ? 'disabled' : ''}>${ic.coin} 50</button></div>${S.opts.hearts ? `<div><b>Herzen auffüllen</b><p>Sofort wieder fünf Herzen. Du hast ${hearts()}.</p><button id="buy-h" data-buy="h" ${S.coins < 30 || hearts() > 4 ? 'disabled' : ''}>${ic.coin} 30</button></div>` : ''}</div>
    <h2>Abzeichen</h2><div class="badges">${BADGES.map(([id, n, t, f]) => {
      const [a, b] = f(S),
        on = S.badges[id];
      return `<div class="${on ? 'on' : ''}">${ic.star}<b lang="hr">${n}</b><p>${t}</p>${on ? '' : `<small>${Math.min(a, b)}/${b}</small>`}</div>`;
    }).join('')}</div></div></section>`;
    },
    mehr() {
      return `<section class="page"><div class="in"><h1>Einstellungen</h1><h2>Tagesziel</h2><div class="seg">${[
        [15, 'Entspannt'],
        [30, 'Normal'],
        [60, 'Ehrgeizig']
      ]
        .map(
          ([n, t]) =>
            `<button id="goal-${n}" data-goal="${n}" aria-pressed="${S.opts.goal === n}">${t}<small>${n} XP</small></button>`
        )
        .join('')}</div>
    <h2>Spiel</h2><label class="sw">Herzen: Fehler kosten ein Leben<input type="checkbox" id="o-hearts" data-opt="hearts" ${S.opts.hearts ? 'checked' : ''}></label><label class="sw">Töne bei richtig und falsch<input type="checkbox" id="o-sound" data-opt="sound" ${S.opts.sound ? 'checked' : ''}></label>
    <h2>Lernstand</h2><p>${Store.status === 'konto' ? (Store.user ? `Angemeldet als ${esc(Store.user)}. Wird auf deinem Server gespeichert und ist auf allen Geräten gleich.` : 'Wird in deinem Claude-Konto gespeichert und ist auf allen Geräten gleich.') : 'Liegt gerade nur in diesem Browser. Sobald die Verbindung zu deinem Konto steht, wird er dort gesichert.'}</p><details><summary>Lernstand auf eine andere Installation mitnehmen</summary><p>Dort kopieren, hier einfügen. Vorhandener Fortschritt bleibt erhalten.</p><textarea id="code" rows="3" aria-label="Lernstand als Text"></textarea><button class="plain" id="exp" data-exp>Meinen Stand kopieren</button> <button class="plain" id="imp" data-imp>Eingefügten Stand übernehmen</button><p id="io" role="status"></p></details>${Store.user ? '<button class="plain" id="logout" data-logout>Abmelden</button> ' : ''}<button class="plain" id="reset" data-reset>${armed ? 'Wirklich alles löschen? Noch einmal tippen' : 'Von vorn beginnen'}</button>
    <div id="rem"></div><div id="inst"></div><div id="upd"></div><h2>Über die Stimmen</h2><p>Alle Aufnahmen sind mit Supertonic 3 (Supertone Inc.) künstlich erzeugt und können kleine Betonungsfehler haben. Im Zweifel hat die Familie recht.</p></div></section>`;
    }
  };
  function render() {
    app.innerHTML = top() + `<main>${V[tab]()}</main>` + nav();
    window.Updates?.draw();
    window.Install?.();
    window.Reminder?.draw();
  }
  function go(t, keep) {
    tab = V[t] && t !== 'unit' ? t : 'lernen';
    armed = false;
    render();
    if (!keep) scrollTo(0, 0);
  }

  // ---------- Übungen bauen ----------
  const norm = s =>
    s
      .toLowerCase()
      .replace(/[.,!?;:„“"']/g, '')
      .replace(/\s+/g, ' ')
      .trim();
  const flat = s => norm(s).replace(/[čć]/g, 'c').replace(/š/g, 's').replace(/ž/g, 'z').replace(/đ/g, 'd');
  const PRON = new Set([
    'ja',
    'ti',
    'on',
    'ona',
    'mi',
    'vi',
    'ich',
    'du',
    'er',
    'sie',
    'wir',
    'es',
    'to',
    'ovo',
    'das',
    'jako',
    'vrlo',
    'sehr'
  ]);
  function choice(h, m) {
    // m: hd lesen, lh hören, dh ins Kroatische
    const w = WORDS[h],
      near = w.l.w.map(x => x[0]).filter(x => x !== h),
      far = Object.keys(WORDS).filter(
        x => x !== h && !near.includes(x) && COURSE.indexOf(WORDS[x].l.u) <= COURSE.indexOf(w.l.u)
      );
    const o = shuffle([h, ...pick(near, 3), ...pick(far, 1)].slice(0, 4));
    return {
      t: 'choice',
      m,
      hr: h,
      de: w.de,
      opts: o.map(x => (m === 'dh' ? x : WORDS[x].de)),
      a: o.indexOf(h),
      key: h
    };
  }
  const typed = h => ({ t: 'type', hr: h, de: WORDS[h].de, ok: [h], key: h });
  function bank(s, m, pool) {
    // m: hd, lh (hören → Deutsch), dh
    const i = m === 'dh' ? 0 : 1,
      x = s[2] || {},
      tok = s[i].replace(/[.,!?]/g, '').split(' '),
      have = new Set(tok.map(norm));
    const extra = [...new Set(pool.flatMap(p => p[i].replace(/[.,!?]/g, '').split(' ')))].filter(
      t => !have.has(norm(t)) && !PRON.has(norm(t))
    );
    return {
      t: 'bank',
      m,
      hr: s[0],
      de: s[1],
      tiles: shuffle([...tok, ...pick(extra, Math.min(3, Math.max(2, 7 - tok.length)))]),
      ok: [s[i], ...((i ? x.de : x.hr) || [])]
    };
  }
  const gap = g => ({
    t: 'gap',
    s: g[0],
    hr: g[0].replace('___', g[1]),
    a: g[1],
    opts: shuffle([g[1], ...g[2]]),
    de: g[3]
  });
  const match = hs => {
    const p = pick(hs, 5);
    return { t: 'match', p: p.map(h => [h, WORDS[h].de]), R: shuffle(p.map((_, i) => i)), got: [] };
  };
  function build(kind, u, l) {
    if (kind === 'l') {
      const w = l.w.map(x => x[0]),
        A = w.slice(0, 4),
        B = w.slice(4),
        s = shuffle(l.s),
        n = S.done[l.id] || 0;
      if (!n)
        return [
          { t: 'intro', w: A },
          ...pick(A, 2).map((h, i) => choice(h, i ? 'hd' : 'lh')),
          bank(s[0], 'hd', l.s),
          { t: 'intro', w: B },
          ...pick(B, 3).map((h, i) => choice(h, i % 2 ? 'hd' : 'lh')),
          match(w),
          bank(s[1], 'hd', l.s),
          gap(l.g[0]),
          bank(s[2], 'lh', l.s),
          bank(s[3], 'dh', l.s),
          gap(l.g[1]),
          bank(s[4], 'lh', l.s)
        ];
      return [
        ...pick(w, 3).map(h => choice(h, 'lh')),
        match(w),
        bank(s[0], 'lh', l.s),
        ...pick(w, 2).map(h => choice(h, 'dh')),
        gap(l.g[2]),
        bank(s[1], 'dh', l.s),
        ...pick(w, n > 1 ? 3 : 1).map(typed),
        bank(s[2], 'lh', l.s),
        gap(l.g[n % 2]),
        bank(s[3], 'dh', l.s),
        bank(s[4], n > 1 ? 'dh' : 'lh', l.s)
      ];
    }
    if (kind === 'd')
      return [
        { t: 'dialog', u: u.id, seen: false },
        ...u.d.q.map(q => {
          const o = shuffle([q[1], ...q[2]]);
          return { t: 'q', u: u.id, q: q[0], opts: o, a: o.indexOf(q[1]) };
        }),
        ...pick(
          u.d.lines.filter(x => x[1].split(' ').length > 1),
          2
        ).map(x =>
          bank(
            [x[1], x[2]],
            'lh',
            u.d.lines.map(y => [y[1], y[2]])
          )
        )
      ];
    if (kind === 'p') {
      const w = u.lessons.flatMap(l => l.w.map(x => x[0])),
        s = u.lessons.flatMap(l => l.s),
        g = u.lessons.flatMap(l => l.g);
      const ws = pick(w, 5),
        ss = pick(s, 5);
      return shuffle([
        choice(ws[0], 'lh'),
        choice(ws[1], 'lh'),
        choice(ws[2], 'dh'),
        choice(ws[3], 'hd'),
        typed(ws[4]),
        bank(ss[0], 'lh', s),
        bank(ss[1], 'lh', s),
        bank(ss[2], 'dh', s),
        bank(ss[3], 'hd', s),
        bank(ss[4], 'lh', s),
        ...pick(g, 2).map(gap)
      ]);
    }
    const known = Object.keys(S.srs).filter(h => WORDS[h]),
      q = due(),
      rest = known.filter(h => !q.includes(h)).sort((a, b) => S.srs[a][0] - S.srs[b][0]);
    const ws = shuffle([...shuffle(q), ...rest].slice(0, kind === 'o' ? 7 : 9)),
      sp = LESSONS.filter(l => S.done[l.id]).flatMap(l => l.s),
      ss = pick(sp, kind === 'o' ? 5 : 3);
    if (kind === 'o') return shuffle([...ws.map(h => choice(h, 'lh')), ...ss.map(s => bank(s, 'lh', sp))]);
    return [
      ...ws.map(h =>
        S.srs[h][0] < 2 ? choice(h, Math.random() < 0.6 ? 'lh' : 'hd') : S.srs[h][0] < 4 ? choice(h, 'dh') : typed(h)
      ),
      ...(known.length > 4 ? [match(known)] : []),
      ...ss.map((s, i) => bank(s, i % 2 ? 'dh' : 'lh', sp))
    ];
  }

  // ---------- Ablauf ----------
  function start(kind, uid, lid) {
    const u = COURSE.find(x => x.id === uid),
      l = u?.lessons.find(x => x.id === lid);
    if (S.opts.hearts && kind === 'l' && hearts() < 1) {
      sess = { end: 'empty' };
      return draw();
    }
    const steps = build(kind, u, l);
    if (!steps.length) return;
    sess = {
      kind,
      u: uid,
      l: lid,
      steps,
      n: steps.length,
      i: 0,
      good: 0,
      bad: 0,
      combo: 0,
      max: 0,
      ear: 0,
      res: null,
      ans: [],
      seen: {},
      show: false
    };
    (u ? [u.id] : [...new Set(steps.flatMap(s => AUDIO[s.hr]?.[0] || []))]).forEach(p => pack(p).catch(() => {}));
    draw();
    auto();
  }
  const cur = () => sess?.steps[sess.i];
  function auto() {
    const s = cur();
    if (!s || sess.end) return;
    if (['hd', 'lh'].includes(s.m)) say(s.hr);
  }
  function grade(h, ok) {
    const r = S.srs[h] || [0, today(), 0];
    const first = !(h in sess.seen);
    sess.seen[h] = 1;
    if (ok && first) {
      const b = Math.min(5, r[0] + 1);
      S.srs[h] = [b, plus(today(), [0, 1, 2, 4, 8, 16][b]), r[2] + 1];
    }
    if (!ok) S.srs[h] = [Math.max(0, r[0] - 1), today(), r[2] + 1];
  }
  function check(val) {
    const s = cur();
    if (sess.res) return;
    let ok,
      hint = '';
    if (s.t === 'choice' || s.t === 'q') ((ok = val === s.a), (sess.ans = [val]));
    if (s.t === 'gap') ((ok = val === s.a), (sess.ans = [val]));
    if (s.t === 'bank') {
      const a = norm(sess.ans.map(i => s.tiles[i]).join(' '));
      ok = s.ok.some(o => norm(o) === a);
    }
    if (s.t === 'type') {
      sess.txt = val;
      ok = s.ok.some(o => norm(o) === norm(val));
      if (!ok && s.ok.some(o => flat(o) === flat(val))) {
        ok = true;
        hint = 'Richtig. Achte noch auf die Häkchen:';
      }
    }
    sess.res = { ok, hint };
    if (ok) {
      sess.good++;
      sess.combo++;
      sess.max = Math.max(sess.max, sess.combo);
      if ((s.m === 'lh' && !sess.show) || s.t === 'q') sess.ear++;
    } else {
      sess.bad++;
      sess.combo = 0;
      if (s.t !== 'q') {
        const c = structuredClone(s);
        c.again = true;
        if (c.tiles) c.tiles = shuffle(c.tiles);
        sess.steps.push(c);
      }
      if (sess.kind === 'l' && S.opts.hearts) {
        hearts();
        if (S.hearts.n >= 5) S.hearts.t = Date.now();
        S.hearts.n = Math.max(0, S.hearts.n - 1);
      }
    }
    if (s.key) grade(s.key, ok);
    Store.save(S);
    beep(ok);
    draw();
    if (s.t !== 'q' && !(ok && s.m === 'lh')) say(s.hr);
    $('#next')?.focus({ preventScroll: true });
  }
  function advance() {
    hush();
    const s = cur();
    if (s.t === 'intro')
      s.w.forEach(h => {
        S.srs[h] ||= [0, today(), 0];
      });
    if (sess.kind === 'l' && S.opts.hearts && hearts() < 1 && sess.i < sess.steps.length - 1) {
      sess.end = 'empty';
      return draw();
    }
    if (sess.kind === 'p' && sess.bad > 3) {
      sess.end = 'fail';
      return draw();
    }
    sess.i++;
    sess.res = null;
    sess.ans = [];
    sess.txt = '';
    sess.show = false;
    sess.sel = null;
    if (sess.i >= sess.steps.length) return finish();
    draw();
    auto();
    lesson.querySelector('main').scrollTop = 0;
  }
  function finish() {
    const k = sess.kind,
      d = day(),
      before = streak(),
      was = d.xp || 0,
      lv = level().i,
      perfect = !sess.bad;
    const x = (k === 'p' ? 25 : 10) + (perfect ? 5 : 0) + (sess.max >= 8 ? 5 : 0);
    let c = 5 + (perfect ? 5 : 0);
    const news = [];
    d.xp = was + x;
    if (k === 'l') d.l = (d.l || 0) + 1;
    if (k === 'r' || k === 'o') d.r = (d.r || 0) + 1;
    if (perfect) d.p = (d.p || 0) + 1;
    d.c = Math.max(d.c || 0, sess.max);
    d.h = (d.h || 0) + sess.ear;
    if (k === 'l') S.done[sess.l] = Math.min(3, (S.done[sess.l] || 0) + 1);
    if (k === 'd') S.done[sess.u + 'd'] = 1;
    if (k === 'p') {
      if (!S.done[sess.u + 'p']) {
        c += 30;
        news.push(`${COURSE.find(u => u.id === sess.u).city} geschafft, die nächste Etappe ist offen`);
      }
      S.done[sess.u + 'p'] = 1;
      for (const l of COURSE.find(u => u.id === sess.u).lessons) {
        S.done[l.id] ||= 1;
        for (const [h] of l.w) S.srs[h] ||= [1, plus(today(), 1), 1];
      }
    }
    if ((k === 'r' || k === 'o') && S.opts.hearts && hearts() < 5) {
      S.hearts.n++;
      news.push('Ein Herz zurückbekommen');
    }
    if (was < S.opts.goal && d.xp >= S.opts.goal) {
      c += 10;
      news.push('Tagesziel erreicht');
    }
    d.q ||= {};
    for (const q of quests()) {
      const [a, b] = q.f(d);
      if (a >= b && !d.q[q.id]) {
        d.q[q.id] = 1;
        c += 10;
        news.push('Aufgabe erledigt: ' + q.t);
      }
    }
    for (const [id, n, , f] of BADGES) {
      const [a, b] = f(S);
      if (a >= b && !S.badges[id]) {
        S.badges[id] = today();
        news.push('Neues Abzeichen: ' + n);
      }
    }
    if (level().i > lv) news.push('Neuer Rang: ' + level().now[0]);
    S.coins += c;
    Store.save(S);
    sess.end = 'win';
    sess.sum = {
      x,
      c,
      news,
      st: streak(),
      up: streak() > before,
      pc: Math.round((sess.good / Math.max(1, sess.good + sess.bad)) * 100)
    };
    beep(true);
    draw();
  }
  function quit() {
    hush();
    sess = null;
    $('#noaudio').hidden = true;
    draw();
    render();
  }

  // ---------- Übung zeichnen ----------
  const spk = (h, big) =>
    `<span class="spk ${big ? 'huge' : ''}"><button id="spk" data-say="${esc(h)}" aria-label="Anhören">${ic.ear}</button><button id="slow" data-say="${esc(h)}" data-slow aria-label="Langsam anhören">langsam</button></span>`;
  const opts = (s, r) =>
    `<div class="opts">${s.opts
      .map((o, i) => {
        const v = s.t === 'gap' ? o : i,
          right = v === s.a;
        return `<button id="o${i}" data-opt-i="${i}" class="${r ? (right ? 'right' : sess.ans[0] === v ? 'wrong' : 'dim') : ''}" ${r ? 'disabled' : ''}>${esc(o)}</button>`;
      })
      .join('')}</div>`;
  const T = {
    intro: s =>
      `<h2>Neue Wörter</h2><p>Tippe sie an und sprich sie laut nach.</p><ul class="intro">${s.w.map((h, i) => `<li><button id="w${i}" data-say="${esc(h)}">${ic.ear}<b lang="hr">${esc(h)}</b><span>${esc(WORDS[h].de)}</span></button></li>`).join('')}</ul>`,
    choice: (s, r) =>
      `<h2>${s.m === 'dh' ? 'Wie heißt das auf Kroatisch?' : s.m === 'lh' ? 'Was hörst du?' : 'Was bedeutet das?'}</h2>${s.m === 'dh' ? `<p class="ask">${esc(s.de)}</p>` : s.m === 'lh' ? hearBox(s, r) : `<p class="ask" lang="hr">${spk(s.hr)}${esc(s.hr)}</p>`}${opts(s, r)}`,
    gap: (s, r) =>
      `<h2>Was fehlt?</h2><p class="ask" lang="hr">${esc(s.s).replace('___', `<u>${r ? esc(s.a) : '&nbsp;'}</u>`)}</p><p class="hint">${esc(s.de)}</p>${opts(s, r)}`,
    q: (s, r) =>
      `<h2>${esc(s.q)}</h2><button class="plain" id="again" data-replay>${ic.ear} Gespräch noch einmal hören</button>${opts(s, r)}`,
    bank: (
      s,
      r
    ) => `<h2>${s.m === 'dh' ? 'Sag es auf Kroatisch' : s.m === 'lh' ? 'Was wurde gesagt?' : 'Was heißt das auf Deutsch?'}</h2>${s.m === 'dh' ? `<p class="ask">${esc(s.de)}</p>` : s.m === 'lh' ? hearBox(s, r) : `<p class="ask" lang="hr">${spk(s.hr)}${esc(s.hr)}</p>`}
    <div class="line" aria-label="Deine Antwort">${sess.ans.map((i, k) => `<button id="a${k}" data-back="${k}" ${r ? 'disabled' : ''}>${esc(s.tiles[i])}</button>`).join('')}</div><div class="tiles">${s.tiles.map((t, i) => `<button id="t${i}" data-tile="${i}" ${r || sess.ans.includes(i) ? 'disabled' : ''} class="${sess.ans.includes(i) ? 'used' : ''}">${esc(t)}</button>`).join('')}</div>`,
    type: (s, r) =>
      `<h2>Schreib es auf Kroatisch</h2><p class="ask">${esc(s.de)}</p><input id="answer" lang="hr" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="Deine Antwort" value="${esc(sess.txt || '')}" ${r ? 'disabled' : ''}><div class="keys">${[...'čćšžđ'].map(c => `<button id="k-${c.charCodeAt(0)}" data-key="${c}" ${r ? 'disabled' : ''}>${c}</button>`).join('')}</div>`,
    match: s =>
      `<h2>Finde die Paare</h2><div class="match"><div>${s.p.map((p, i) => `<button id="ml${i}" data-ml="${i}" lang="hr" ${s.got.includes(i) ? 'disabled' : ''} class="${sess.sel?.[0] === 'l' && sess.sel[1] === i ? 'sel' : ''}">${esc(p[0])}</button>`).join('')}</div><div>${s.R.map(i => `<button id="mr${i}" data-mr="${i}" ${s.got.includes(i) ? 'disabled' : ''} class="${sess.sel?.[0] === 'r' && sess.sel[1] === i ? 'sel' : ''}">${esc(s.p[i][1])}</button>`).join('')}</div></div>`,
    dialog: s => {
      const d = COURSE.find(u => u.id === s.u).d,
        who = [...new Set(d.lines.map(l => l[0]))];
      return `<h2>${esc(d.title)}</h2><p>Hör erst einmal nur zu. Du musst nicht jedes Wort verstehen, der Kern reicht.</p><div class="ctl"><button class="play" id="play" data-play>${ic.ear} ${s.seen ? 'Noch einmal' : 'Gespräch abspielen'}</button><button class="plain" id="text" data-text>${sess.show ? 'Text verbergen' : 'Text zeigen'}</button></div><ol class="dlg">${d.lines.map((l, i) => `<li class="${who.indexOf(l[0]) % 2 ? 'r' : ''}" id="dl${i}"><button data-say="${esc(l[1])}" aria-label="${esc(l[0])} anhören"><b>${esc(l[0])}</b>${sess.show ? `<span lang="hr">${esc(l[1])}</span><small>${esc(l[2])}</small>` : '<i class="snd"></i>'}</button></li>`).join('')}</ol>`;
    }
  };
  const hearBox = (s, r) =>
    `<div class="hear">${spk(s.hr, 1)}${r || sess.show ? `<p lang="hr">${esc(s.hr)}</p>` : '<button class="plain" id="show" data-text>Text zeigen</button>'}</div>`;
  function draw() {
    lesson.hidden = !sess;
    document.body.classList.toggle('busy', !!sess);
    if (!sess) {
      lesson.innerHTML = '';
      return;
    }
    if (sess.end) return end();
    const s = cur(),
      r = sess.res,
      scroll = lesson.querySelector('main')?.scrollTop || 0;
    const can =
      s.t === 'intro' ||
      s.t === 'dialog' ||
      r ||
      (s.t === 'bank' && sess.ans.length) ||
      (s.t === 'type' && (sess.txt || '').trim());
    lesson.innerHTML = `<header><button id="quit" data-quit aria-label="Runde beenden">${ic.x}</button>${bar(sess.i, sess.steps.length)}${sess.kind === 'l' && S.opts.hearts ? `<b class="stat">${ic.heart}${hearts()}</b>` : sess.kind === 'p' ? `<b class="stat">${Math.max(0, 3 - sess.bad)} Fehler frei</b>` : ''}</header>
  <main><div class="in">${s.again ? '<p class="again">Noch einmal von vorhin</p>' : sess.combo >= 5 ? `<p class="again hot">${sess.combo} richtig in Folge</p>` : ''}${T[s.t](s, r)}</div></main>
  <footer class="${r ? (r.ok ? 'good' : 'bad') : ''}" aria-live="polite"><div class="in">${r ? `<div class="fb">${r.ok ? ic.ok : ic.x}<p><b>${r.ok ? r.hint || pick(['Bravo!', 'Super!', 'Odlično!', 'Tako je!', 'Svaka čast!'], 1)[0] : 'Nicht ganz.'}</b>${s.t === 'q' ? (r.ok ? '' : esc(s.opts[s.a])) : `<span lang="hr">${esc(s.hr)}</span> ${esc(s.de)}`}</p></div>` : ''}
  ${s.t === 'match' || ((s.t === 'choice' || s.t === 'gap' || s.t === 'q') && !r) ? '' : `<button class="cta" id="next" data-next ${can ? '' : 'disabled'}>${r || s.t === 'intro' ? 'Weiter' : s.t === 'dialog' ? 'Zu den Fragen' : 'Prüfen'}</button>`}</div></footer>`;
    lesson.querySelector('main').scrollTop = scroll;
    if (s.t === 'type' && !r) {
      const e = $('#answer');
      e.focus();
      e.setSelectionRange(e.value.length, e.value.length);
    }
  }
  function end() {
    const e = sess.end,
      q = sess.sum;
    lesson.innerHTML =
      e === 'win'
        ? `<main class="fin"><div class="in"><div class="conf" aria-hidden="true">${Array.from({ length: 24 }, (_, i) => `<i style="left:${i * 4.2}%;--d:${((i * 7) % 10) / 10}s;--c:${['#ffd21f', '#d7263d', '#fff', '#8fd0dc'][i % 4]}"></i>`).join('')}</div>${dog('yay')}<h1>${sess.bad ? 'Geschafft!' : 'Fehlerfrei!'}</h1>
  <div class="res"><div><strong>+${q.x}</strong>XP</div><div><strong>${q.pc}%</strong>richtig</div><div><strong>+${q.c}</strong>Münzen</div></div>${q.up ? `<p class="st">${ic.flame}${q.st === 1 ? 'Tag 1 deiner Serie. Bis morgen!' : `${q.st} Tage in Folge!`}</p>` : ''}${q.news.length ? `<ul>${q.news.map(n => `<li>${ic.star}${esc(n)}</li>`).join('')}</ul>` : ''}<button class="cta" id="fin" data-quit>Weiter</button></div></main>`
        : e === 'fail'
          ? `<main class="fin"><div class="in">${dog('sad')}<h1>Diesmal noch nicht</h1><p>Mehr als drei Fehler. Geh die Lektionen der Etappe noch einmal durch, dann klappt es.</p><button class="cta" id="fin" data-quit>Zurück zur Reise</button></div></main>`
          : `<main class="fin"><div class="in">${dog('sad')}<h1>Keine Herzen mehr</h1><p>Alle 20 Minuten kommt eins zurück. Schneller geht es mit einer Wiederholung.</p>${Object.keys(S.srs).length ? '<button class="cta" id="fin-r" data-start="r">Wiederholen und ein Herz holen</button>' : ''}${S.coins >= 30 ? `<button class="cta alt" id="fin-b" data-buy="h">Auffüllen für 30 Münzen</button>` : ''}<button class="plain" id="fin" data-quit>Später weiter</button></div></main>`;
  }
  async function play() {
    const s = cur(),
      d = COURSE.find(u => u.id === s.u).d;
    let id;
    for (const [i, l] of d.lines.entries()) {
      document.querySelectorAll('.dlg .on').forEach(x => x.classList.remove('on'));
      $('#dl' + i)?.classList.add('on');
      $('#dl' + i)?.scrollIntoView({ block: 'nearest' });
      const p = say(l[1], false, true);
      id = sayId;
      await p;
      if (id !== sayId || cur() !== s) break;
      await new Promise(r => setTimeout(r, 350));
      if (id !== sayId || cur() !== s) break;
    }
    document.querySelectorAll('.dlg .on').forEach(x => x.classList.remove('on'));
    if (s.t === 'dialog') s.seen = true;
  }
  function pair(side, i) {
    const s = cur();
    if (side === 'l') say(s.p[i][0]);
    const o = sess.sel;
    if (!o || o[0] === side) {
      sess.sel = [side, i];
      return draw();
    }
    sess.sel = null;
    if (o[1] === i) {
      s.got.push(i);
      beep(true);
      draw();
      if (s.got.length === s.p.length) {
        sess.good++;
        sess.combo++;
        setTimeout(() => sess && cur() === s && advance(), 600);
      }
    } else {
      beep(false);
      draw();
      for (const x of [`#m${side}${i}`, `#m${o[0]}${o[1]}`]) {
        const e = $(x);
        e?.classList.add('wrong');
        setTimeout(() => e?.classList.remove('wrong'), 500);
      }
    }
  }

  // ---------- Eingaben ----------
  document.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b || b.disabled) return;
    const d = b.dataset,
      s = cur();
    if (d.tab) {
      if (location.hash.slice(1) === d.tab) go(d.tab);
      else location.hash = d.tab;
    } else if (d.start) start(d.start, d.u, d.l);
    else if (d.tips) {
      open = open === d.tips ? null : d.tips;
      render();
    } else if ('say' in d) say(d.say, 'slow' in d);
    else if (d.goal) {
      S.opts.goal = +d.goal;
      Store.save(S);
      render();
    } else if (d.buy) {
      const f = d.buy === 'f',
        c = f ? 50 : 30;
      if (S.coins < c) return;
      S.coins -= c;
      if (f) S.freezes++;
      else S.hearts = { n: 5, t: 0 };
      Store.save(S);
      if (sess) quit();
      else render();
    } else if ('reset' in d) {
      if (!armed) {
        armed = true;
        render();
      } else {
        const ep = (S.epoch || 0) + 1;
        S = Store.blank();
        S.epoch = ep;
        Store.save(S);
        location.hash = 'lernen';
      }
    } else if ('exp' in d) {
      const t = $('#code');
      t.value = JSON.stringify(S);
      t.select();
      navigator.clipboard.writeText(t.value).then(
        () => {
          $('#io').textContent = 'Kopiert.';
        },
        () => {
          $('#io').textContent = 'Bitte den markierten Text von Hand kopieren.';
        }
      );
    } else if ('imp' in d) {
      try {
        const x = JSON.parse($('#code').value);
        if (x?.v !== 1 || typeof x.days !== 'object') throw 0;
        x.epoch = S.epoch;
        const c = Math.max(+S.coins || 0, +x.coins || 0);
        S = Store.merge(S, x);
        S.coins = c;
        Store.save(S);
        render();
      } catch {
        $('#io').textContent = 'Das ist kein vollständiger Lernstand.';
      }
    } else if ('logout' in d) Store.logout();
    else if ('quit' in d) quit();
    else if ('next' in d) {
      if (sess.res || s.t === 'intro' || s.t === 'dialog') advance();
      else check(s.t === 'type' ? $('#answer').value : null);
    } else if ('optI' in d) check(s.t === 'gap' ? s.opts[+d.optI] : +d.optI);
    else if (d.tile) {
      sess.ans.push(+d.tile);
      if (s.m === 'dh') say(norm(s.tiles[+d.tile]));
      draw();
    } else if (d.back) {
      sess.ans.splice(+d.back, 1);
      draw();
    } else if (d.key) {
      const i = $('#answer'),
        a = i.selectionStart;
      i.value = i.value.slice(0, a) + d.key + i.value.slice(i.selectionEnd);
      sess.txt = i.value;
      i.focus();
      i.setSelectionRange(a + 1, a + 1);
      $('#next').disabled = false;
    } else if (d.ml) pair('l', +d.ml);
    else if (d.mr) pair('r', +d.mr);
    else if ('text' in d) {
      sess.show = !sess.show;
      draw();
    } else if ('play' in d || 'replay' in d) play();
  });
  document.addEventListener('change', e => {
    const k = e.target.dataset?.opt;
    if (k) {
      S.opts[k] = e.target.checked;
      Store.save(S);
      render();
    }
  });
  document.addEventListener('input', e => {
    if (e.target.id === 'answer') {
      sess.txt = e.target.value;
      $('#next').disabled = !e.target.value.trim();
    }
  });
  document.addEventListener('keydown', e => {
    if (!sess || sess.end) return;
    const s = cur();
    if (e.key === 'Enter' && e.target.id === 'answer') {
      e.preventDefault();
      const n = $('#next');
      if (n && !n.disabled) n.click();
    } else if (/^[1-4]$/.test(e.key) && s.opts && !sess.res) $('#o' + (e.key - 1))?.click();
  });
  addEventListener('hashchange', () => {
    if (sess) quit();
    go(location.hash.slice(1));
  });
  setInterval(() => {
    if (!sess && S.hearts.n < 5) {
      const a = S.hearts.n;
      if (hearts() !== a) render();
    }
  }, 30e3);
  function boot(d) {
    if (d?.sess) sess = d.sess;
    useFreeze();
    go(location.hash.slice(1), true);
    if (sess) draw();
    if (!window.claude) {
      for (const f of ['updates.js', 'reminder.js']) {
        const u = document.createElement('script');
        u.src = f;
        document.head.append(u);
      }
    }
    Store.connect(
      () => S,
      m => {
        S = m;
        Store.keep(S);
        useFreeze();
        if (!sess && !document.activeElement?.matches('#code,#upd-pw,#rem-time')) render();
      }
    );
  }
  window.claude?.hot?.snapshot?.(() => ({ sess }));
  window.claude?.hot?.ready ? window.claude.hot.ready(boot) : boot(window.claude?.hot?.data);
}
