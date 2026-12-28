// Spielregeln: Tage, Serie, Herzen, Ränge, Aufgaben, Abzeichen, Wiederholungsplan und Belohnung.
// Reine Rechenlogik ohne Bildschirm und Netz. Läuft im Browser, auf dem Server (Erinnerung) und in den Tests.
// S ist immer der Lernstand aus store.js, Tage sind Texte wie '2026-12-25'.
const Logic = (() => {
  // ---------- Tage ----------
  const pad = n => String(n).padStart(2, '0');
  const dayOf = date => date.getFullYear() + '-' + pad(date.getMonth() + 1) + '-' + pad(date.getDate());
  const plusDays = (day, n) => {
    const [y, m, d] = day.split('-').map(Number);
    return dayOf(new Date(y, m - 1, d + n));
  };

  // ---------- Kurse ----------
  // S.opts.courses: gewählte Kurse, S.opts.course: der gerade offene. Beides fehlt in Ständen von vor der Auswahl.
  const COURSES = ['hr', 'es'];
  function courses(S) {
    const mine = Array.isArray(S.opts?.courses) ? COURSES.filter(x => S.opts.courses.includes(x)) : [];
    return mine.length ? mine : ['hr'];
  }
  const course = S => (courses(S).includes(S.opts?.course) ? S.opts.course : courses(S)[0]);
  // Schlüssel eines Textes im Lernstand und bei den Aufnahmen: Kroatisch wie es ist, Spanisch mit „es:“ davor
  const keyOf = (lang, text) => (lang === 'hr' ? text : lang + ':' + text);
  const langOf = key => (key.startsWith('es:') ? 'es' : 'hr');

  // ---------- Punkte und Serie ----------
  const practised = (S, day) => (S.days?.[day]?.xp || 0) > 0;
  const sum = (S, field) => Object.values(S.days).reduce((a, d) => a + (d[field] || 0), 0);
  const totalXp = S => sum(S, 'xp');
  // Tage in Folge. Heute zählt mit, bricht die Serie aber nicht. Geschützte Tage halten sie, zählen aber nicht.
  function streak(S, today) {
    let day = practised(S, today) ? today : plusDays(today, -1);
    let n = 0;
    while (practised(S, day) || S.frozen?.[day]) {
      if (practised(S, day)) n++;
      day = plusDays(day, -1);
    }
    return n;
  }
  // Füllt verpasste Tage mit Serien-Schutz, aber nur, wenn er für die ganze Lücke reicht.
  function useFreezes(S, today) {
    const missed = [];
    let day = plusDays(today, -1);
    while (!practised(S, day) && !S.frozen[day] && missed.length <= S.freezes) {
      missed.push(day);
      day = plusDays(day, -1);
    }
    const reaches = practised(S, day) || S.frozen[day];
    if (!missed.length || missed.length > S.freezes || !reaches) return false;
    for (const m of missed) S.frozen[m] = 1;
    S.freezes -= missed.length;
    return true;
  }

  // ---------- Herzen ----------
  const MAX_HEARTS = 5;
  const REFILL = 20 * 60e3; // so lange dauert ein neues Herz
  function hearts(S, now) {
    if (S.hearts.n >= MAX_HEARTS) return MAX_HEARTS;
    const add = Math.floor((now - S.hearts.t) / REFILL);
    if (add > 0) {
      S.hearts.n = Math.min(MAX_HEARTS, S.hearts.n + add);
      S.hearts.t += add * REFILL;
    }
    return S.hearts.n;
  }
  function loseHeart(S, now) {
    if (hearts(S, now) >= MAX_HEARTS) S.hearts.t = now;
    S.hearts.n = Math.max(0, S.hearts.n - 1);
  }

  // ---------- Ränge ----------
  const LEVELS = {
    hr: [
      ['Turist', 'Tourist', 0],
      ['Gost', 'Gast', 100],
      ['Susjed', 'Nachbar', 300],
      ['Prijatelj', 'Freund', 700],
      ['Domaći', 'Einheimisch', 1400],
      ['Kapetan', 'Kapitän', 2500]
    ],
    // Bezeichnungen, die für Frauen und Männer gleich sind
    es: [
      ['Turista', 'Tourist', 0],
      ['Visitante', 'zu Besuch', 100],
      ['Residente', 'hier zu Hause', 300],
      ['Colega', 'gut befreundet', 700],
      ['De aquí', 'von hier', 1400],
      ['Leyenda', 'Legende', 2500]
    ]
  };
  function level(S, lang = 'hr') {
    const x = totalXp(S),
      all = LEVELS[lang];
    const i = all.findLastIndex(l => x >= l[2]);
    return { i, x, now: all[i], next: all[i + 1] };
  }

  // ---------- Weg durch den Kurs ----------
  // S.done: Lektion 'u1l1' → Sterne 1 bis 3, Gespräch 'u1d' und Prüfung 'u1p' → 1
  const unitDone = (S, u) => (S.done[u.id + 'p'] || 0) > 0;
  const allDone = (S, u) => u.lessons.every(l => S.done[l.id]) && S.done[u.d.id];
  const unlocked = (course, S, i) => i === 0 || unitDone(S, course[i - 1]);
  // Nächster Schritt: k ist 'l' (Lektion), 'd' (Gespräch) oder 'p' (Prüfung). Am Ende null.
  function nextNode(course, S) {
    for (const [i, u] of course.entries()) {
      const lesson = u.lessons.find(l => !S.done[l.id]);
      if (unitDone(S, u) && !lesson) continue;
      if (!unlocked(course, S, i)) break;
      if (lesson) return { u, k: 'l', o: lesson };
      if (!S.done[u.d.id]) return { u, k: 'd', o: u.d };
      return { u, k: 'p', o: null };
    }
    return null;
  }

  // ---------- Wiederholungsplan ----------
  // S.srs: Wort → [Stufe 0 bis 5, Tag der nächsten Wiederholung, Anzahl Antworten]
  const INTERVAL = [0, 1, 2, 4, 8, 16]; // Tage bis zur nächsten Wiederholung je Stufe
  const isDue = (entry, today) => Array.isArray(entry) && entry[1] <= today;
  // first: erste Antwort zu diesem Wort in der Runde. Nur sie kann die Stufe heben.
  function grade(S, word, ok, first, today) {
    const [box, , n] = S.srs[word] || [0, today, 0];
    if (!ok) S.srs[word] = [Math.max(0, box - 1), today, n + 1];
    else if (first) {
      const up = Math.min(INTERVAL.length - 1, box + 1);
      S.srs[word] = [up, plusDays(today, INTERVAL[up]), n + 1];
    }
  }

  // ---------- Tagesaufgaben und Abzeichen: f liefert [erreicht, nötig] ----------
  const QUESTS = [
    { id: 'xp', t: 'Sammle 40 XP', f: d => [d.xp, 40] },
    { id: 'l2', t: 'Schließe 2 Lektionen ab', f: d => [d.l, 2] },
    { id: 'p', t: 'Eine Runde ohne Fehler', f: d => [d.p, 1] },
    { id: 'r', t: 'Wiederhole einmal deine Wörter', f: d => [d.r, 1] },
    { id: 'c', t: '8 Antworten in Folge richtig', f: d => [d.c, 8] },
    { id: 'h', t: '12-mal nur mit dem Ohr gelöst', f: d => [d.h, 12] }
  ];
  // Drei verschiedene Aufgaben, am selben Tag immer dieselben
  function quests(today) {
    const n = Math.floor(new Date(today + 'T12:00').getTime() / 864e5);
    const rest = QUESTS.slice();
    return [0, 1, 2].map(i => rest.splice((n * 7 + i * 3) % rest.length, 1)[0]);
  }
  // [id, Name, Bedeutung, f, Name im Spanischkurs]. Die Abzeichen für Wörter, Gespräche und das Ziel gibt es je Kurs, mit eigener id.
  const BADGES = [
    ['first', 'Prvi korak', 'Erste Lektion geschafft', S => [Object.keys(S.done).length, 1], 'Primer paso'],
    ['s3', 'Tri dana', '3 Tage in Folge', (S, course, today) => [streak(S, today), 3], 'Tres días'],
    ['s7', 'Cijeli tjedan', '7 Tage in Folge', (S, course, today) => [streak(S, today), 7], 'Una semana'],
    ['s30', 'Cijeli mjesec', '30 Tage in Folge', (S, course, today) => [streak(S, today), 30], 'Un mes'],
    // je Kurs, siehe badges
    [
      'w50',
      'Pedeset riječi',
      '50 Wörter kennengelernt',
      (S, course, today, words) => [words, 50],
      'Cincuenta palabras'
    ],
    ['w150', 'Velika torba', '150 Wörter kennengelernt', (S, course, today, words) => [words, 150], 'Bolsa llena'],
    ['perf', 'Bez greške', '5 Runden ohne Fehler', S => [sum(S, 'p'), 5], 'Sin errores'],
    ['ear', 'Dobro uho', '100-mal mit dem Ohr gelöst', S => [sum(S, 'h'), 100], 'Buen oído']
  ];
  function badges(lang, course) {
    const id = x => (lang === 'hr' ? x : x + '-' + lang),
      n = course.length;
    return [
      ...BADGES.map(([key, name, text, f, es]) => [
        /^w\d/.test(key) ? id(key) : key,
        lang === 'es' ? es : name,
        text,
        (S, c, today) => f(S, c, today, Object.keys(S.srs).filter(w => langOf(w) === lang).length)
      ]),
      [id('dlg'), 'Mithörer', `Alle ${n} Gespräche verstanden`, S => [course.filter(u => S.done[u.d.id]).length, n]],
      [id('sea'), course.at(-1).city + '!', 'Am Ziel der Reise', S => [course.filter(u => unitDone(S, u)).length, n]]
    ];
  }

  // ---------- Belohnung am Ende einer Runde ----------
  // round: { kind, u, l, good, bad, max, ear, lang: Sprache des Kurses }. Ändert den Lernstand und liefert, was die Schlussseite zeigt.
  // kind: 'l' Lektion, 'd' Gespräch, 'p' Prüfung, 'r' Wiederholung, 'o' nur mit dem Ohr
  function reward(course, S, round, today, now) {
    const { kind, bad, good, max, ear, lang = 'hr' } = round;
    const perfect = !bad;
    const review = kind === 'r' || kind === 'o';
    const streakBefore = streak(S, today);
    const levelBefore = level(S, lang).i;
    const day = (S.days[today] ||= { xp: 0 });
    const xpBefore = day.xp || 0;
    const xp = (kind === 'p' ? 25 : 10) + (perfect ? 5 : 0) + (max >= 8 ? 5 : 0);
    let coins = 5 + (perfect ? 5 : 0);
    const news = [];

    day.xp = xpBefore + xp;
    if (kind === 'l') day.l = (day.l || 0) + 1;
    if (review) day.r = (day.r || 0) + 1;
    if (perfect) day.p = (day.p || 0) + 1;
    day.c = Math.max(day.c || 0, max);
    day.h = (day.h || 0) + ear;

    if (kind === 'l') S.done[round.l] = Math.min(3, (S.done[round.l] || 0) + 1);
    if (kind === 'd') S.done[round.u + 'd'] = 1;
    if (kind === 'p') {
      const unit = course.find(u => u.id === round.u);
      if (!unitDone(S, unit)) {
        coins += 30;
        news.push(`${unit.city} geschafft, die nächste Etappe ist offen`);
      }
      // Die Prüfung ist auch eine Abkürzung: Ihre Lektionen und Wörter gelten danach als bekannt.
      S.done[unit.id + 'p'] = 1;
      for (const l of unit.lessons) {
        S.done[l.id] ||= 1;
        for (const [word] of l.w) S.srs[keyOf(lang, word)] ||= [1, plusDays(today, 1), 1];
      }
    }
    if (review && S.opts.hearts && hearts(S, now) < MAX_HEARTS) {
      S.hearts.n++;
      news.push('Ein Herz zurückbekommen');
    }
    if (xpBefore < S.opts.goal && day.xp >= S.opts.goal) {
      coins += 10;
      news.push('Tagesziel erreicht');
    }
    day.q ||= {};
    for (const q of quests(today)) {
      const [have, need] = q.f(day);
      if (have >= need && !day.q[q.id]) {
        day.q[q.id] = 1;
        coins += 10;
        news.push('Aufgabe erledigt: ' + q.t);
      }
    }
    for (const [id, name, , f] of badges(lang, course)) {
      const [have, need] = f(S, course, today);
      if (have >= need && !S.badges[id]) {
        S.badges[id] = today;
        news.push('Neues Abzeichen: ' + name);
      }
    }
    const l = level(S, lang);
    if (l.i > levelBefore) news.push('Neuer Rang: ' + l.now[0]);
    S.coins += coins;
    const st = streak(S, today);
    return {
      x: xp,
      c: coins,
      news,
      st,
      up: st > streakBefore,
      pc: Math.round((good / Math.max(1, good + bad)) * 100)
    };
  }

  return {
    dayOf,
    plusDays,
    COURSES,
    courses,
    course,
    keyOf,
    langOf,
    practised,
    totalXp,
    streak,
    useFreezes,
    MAX_HEARTS,
    hearts,
    loseHeart,
    level,
    unitDone,
    allDone,
    unlocked,
    nextNode,
    isDue,
    grade,
    quests,
    badges,
    reward
  };
})();
if (typeof module !== 'undefined') module.exports = Logic;
