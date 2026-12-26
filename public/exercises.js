// Übungen: baut aus dem Kurs die Aufgaben einer Runde und bewertet Antworten.
// Wie logic.js ohne Bildschirm und Netz. createExercises(COURSE) liefert die Funktionen für diesen Kurs.
//
// Eine Aufgabe hat immer t (Art) und meist hr und de. Die Arten:
//   intro  neue Wörter ansehen         w: Wörter
//   choice eins von vier               opts, a: Index der Lösung, key: Wort für den Wiederholungsplan
//   bank   Satz aus Bausteinen legen   tiles, ok: alle richtigen Sätze
//   gap    Lücke füllen                s: Satz mit ___, opts, a: Lösung
//   type   Wort schreiben              ok, key
//   match  Paare finden                p: Paare, R: Reihenfolge rechts, got: gefundene
//   dialog Gespräch hören, q Frage dazu
// m ist die Richtung: hd Kroatisch lesen, lh Kroatisch hören, dh ins Kroatische.
const createExercises = COURSE => {
  const shuffle = a => {
    a = [...a];
    for (let i = a.length - 1; i > 0; i--) {
      const j = (Math.random() * (i + 1)) | 0;
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  const pick = (a, n) => shuffle(a).slice(0, n);

  // ---------- Kurs-Index ----------
  const LESSONS = COURSE.flatMap(u => u.lessons.map(l => ({ ...l, u })));
  const WORDS = {};
  for (const l of LESSONS) for (const [h, d] of l.w) WORDS[h] = { hr: h, de: d, l };

  const dueWords = (S, today) => Object.keys(S.srs).filter(h => WORDS[h] && Logic.isDue(S.srs[h], today));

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
  // kind: 'l' Lektion, 'd' Gespräch, 'p' Prüfung, 'r' Wiederholung, 'o' nur mit dem Ohr
  function build(kind, u, l, S, today) {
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
      q = dueWords(S, today),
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

  // Bewertet eine Antwort: Index bei choice und q, Text bei gap und type, Liste der Bausteine bei bank.
  function judge(s, answer) {
    if (s.t === 'bank') {
      const said = norm(answer.map(i => s.tiles[i]).join(' '));
      return { ok: s.ok.some(o => norm(o) === said), hint: '' };
    }
    if (s.t === 'type') {
      if (s.ok.some(o => norm(o) === norm(answer))) return { ok: true, hint: '' };
      const almost = s.ok.some(o => flat(o) === flat(answer));
      return { ok: almost, hint: almost ? 'Richtig. Achte noch auf die Häkchen:' : '' };
    }
    return { ok: answer === s.a, hint: '' };
  }
  // Dieselbe Aufgabe für später noch einmal, mit neu gemischten Bausteinen
  function repeat(s) {
    const c = { ...structuredClone(s), again: true };
    if (c.tiles) c.tiles = shuffle(c.tiles);
    return c;
  }

  return { WORDS, norm, pick, dueWords, build, judge, repeat };
};
