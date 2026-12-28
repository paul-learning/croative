// Bildschirm und Bedienung. Die Regeln stehen in logic.js, die Aufgaben in exercises.js,
// das Speichern in store.js, die Bilder in art.js.
{
  const $ = s => document.querySelector(s),
    app = $('#app'),
    lesson = $('#lesson');
  const esc = s =>
    String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const { plusDays } = Logic;
  const { ic, dog, art } = Art;
  // Die Kurse. go: Begrüßung auf der Startseite vor der ersten Lektion, text: Beschreibung in der Auswahl
  const COURSES = {
    hr: {
      name: 'Kroatisch',
      units: COURSE,
      hello: 'Bok! Ich bin Pjega.',
      go: 'Von Zagreb bis Dubrovnik, damit du am Familientisch mitkommst.',
      text: 'Von null an, mit Schwerpunkt auf Familie und Alltag',
      keys: 'čćšžđ',
      praise: ['Bravo!', 'Super!', 'Odlično!', 'Tako je!', 'Svaka čast!']
    },
    es: {
      name: 'Spanisch',
      units: COURSE_ES,
      hello: '¡Hola! Ich bin Pjega.',
      go: 'Von Barcelona bis Sevilla, mit den ersten Sätzen für Alltag und Urlaub.',
      text: 'Für Anfänger, mit Sätzen für Alltag und Urlaub',
      keys: 'áéíóúñ',
      praise: ['¡Bravo!', '¡Muy bien!', '¡Genial!', '¡Eso es!', '¡Perfecto!']
    }
  };
  for (const [id, c] of Object.entries(COURSES)) Object.assign(c, createExercises(c.units, id));
  const { norm, pick } = COURSES.hr;
  // Der offene Kurs. useCourse stellt ihn beim Zeichnen nach dem Lernstand ein, nie mitten in einer Runde.
  let lang = 'hr',
    course = COURSES.hr;
  function useCourse() {
    lang = Logic.course(S);
    course = COURSES[lang];
    document.title = course.name + ' lernen';
  }

  // ---------- Zustand ----------
  // S: Lernstand (store.js), sess: laufende Runde, tab: Ansicht, sub: Untermenü der Einstellungen, open: Etappe mit offenen Tipps
  let S = Store.load(),
    sess = null,
    tab = 'lernen',
    sub = '',
    open = null,
    armed = false, // „Von vorn beginnen“ wurde einmal angetippt
    waiting = false; // Der Stand vom Server fehlt noch, bis dahin bleibt der Bildschirm leer
  // Die Regeln aus logic.js für den Lernstand von jetzt
  const today = () => Logic.dayOf(new Date());
  const xp = () => Logic.totalXp(S);
  const streak = () => Logic.streak(S, today());
  const hearts = () => Logic.hearts(S, Date.now());
  const due = () => course.dueWords(S, today());
  const useFreezes = () => Logic.useFreezes(S, today()) && Store.save(S);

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
      if (id === sayId && e?.name !== 'AbortError') $('#noaudio').hidden = !sess && !kids.busy();
    }
  }
  // Text in der Sprache des Kurses
  const tell = (t, slow, wait) => say(Logic.keyOf(lang, t), slow, wait);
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

  // ---------- Ansichten ----------
  const ownName = () => (Store.user ? Store.user[0].toUpperCase() + Store.user.slice(1) : 'Ich');
  // Der Erwachsene lernt selbst ohne Lesen, mit denselben Spielen wie die Kinder
  const alone = () => !!S.opts.ohne && !kidsOnly();
  // Der Erwachsene lernt selbst nichts, das Konto ist nur für die Kinder da
  const kidsOnly = () => !!S.opts.nurKinder;
  const kids = createKids({
    esc,
    ic,
    dog,
    say,
    hush,
    beep,
    state: () => S,
    save: () => Store.saveKids(S),
    render: () => render(),
    go(t) {
      history.replaceState(null, '', '#' + t);
      go(t);
    },
    ownName,
    courses: () => Logic.courses(S),
    alone
  });
  const report = createKidsReport(KIDS, { esc, limit: Store.ROUNDS, details: Store.DETAILS, render: () => render() });
  const own = createOwnReport(COURSES, { esc, time: report.time });
  const setup = createSetup({
    esc,
    dog,
    courses: COURSES,
    name: ownName,
    render: () => render(),
    done({ courses, ohne, nurKinder, kids: children }) {
      // Übersprungen: Es bleibt bei Kroatisch, und die Startseite erinnert daran
      S.opts.setup = courses.length || nurKinder || children.length ? 'fertig' : 'spaeter';
      if (courses.length) Object.assign(S.opts, { courses, ohne });
      S.opts.nurKinder = nurKinder;
      Store.save(S);
      for (const k of children) kids.add(k.name, k.liest, k.fach);
      if (location.hash.slice(1) === 'lernen') go('lernen');
      else location.hash = 'lernen';
    }
  });
  // Eigene Runden ohne Lesen, für die Auswertung mit den gewählten Sprachen
  const mine = () => ({ ...kids.self(false), name: '', fach: { w: Logic.courses(S) } });
  const top = () =>
    `<header>${kids.picker()}${alone() || kidsOnly() ? '' : stats()}<button id="go-mehr" data-tab="mehr" aria-label="Einstellungen">${ic.gear}</button></header>`;
  const stats = () =>
    `<b class="stat" title="Tage in Folge">${ic.flame}${streak()}</b>${S.opts.hearts ? `<b class="stat" title="Herzen">${ic.heart}${hearts()}</b>` : ''}<b class="stat" title="Münzen">${ic.coin}${S.coins}</b>`;
  const nav = () =>
    `<nav>${[
      ['lernen', kidsOnly() ? ic.face : ic.map, kidsOnly() ? 'Kinder' : alone() ? 'Spielen' : 'Reise'],
      ['ueben', ic.loop, 'Üben'],
      ['erfolge', ic.cup, 'Erfolge']
    ]
      .filter(([k]) => k !== 'ueben' || !(alone() || kidsOnly()))
      .map(
        ([k, i, t]) =>
          `<button id="nav-${k}" data-tab="${k}" ${tab === k ? 'aria-current="page"' : ''}>${i}${t}${k === 'ueben' && due().length ? `<em>${due().length}</em>` : ''}</button>`
      )
      .join('')}</nav>`;
  const bar = (a, b, c = '') => `<span class="bar ${c}"><i style="width:${Math.min(100, (a / b) * 100)}%"></i></span>`;
  const V = {
    lernen() {
      const n = Logic.nextNode(course.units, S),
        d = S.days[today()] || {},
        g = S.opts.goal,
        x = d.xp || 0;
      const hello =
        x >= g
          ? 'Tagesziel geschafft. Bravo!'
          : streak() && !Logic.practised(S, today())
            ? `Halte deine ${streak()}-Tage-Serie am Leben.`
            : xp()
              ? 'Schön, dass du da bist!'
              : course.hello;
      return `<section class="hero"><div class="in"><div class="say"><h1>${hello}</h1><p>${xp() ? `Heute ${x} von ${g} XP` : course.go}</p>${bar(x, g)}
    ${n ? `<button class="cta" id="weiter" data-start="${n.k}" data-u="${n.u.id}" data-l="${n.o?.id || ''}"><small>${xp() ? 'Weiter mit' : 'Los geht’s mit'}</small>${n.k === 'p' ? 'Prüfung ' + n.u.city : esc(n.o.title)}</button>` : `<button class="cta" id="weiter" data-start="r">Wörter wiederholen</button>`}</div>${dog(x >= g ? 'yay' : 'ok')}</div><svg class="wave" viewBox="0 0 400 20" preserveAspectRatio="none" aria-hidden="true"><path d="M0 12q25-12 50 0t50 0 50 0 50 0 50 0 50 0 50 0 50 0v9H0z"/></svg></section>
    ${course.units.map((u, i) => this.unit(u, i, n)).join('')}<p class="end">Weitere Etappen folgen.</p>`;
    },
    unit(u, i, n) {
      const free = Logic.unlocked(course.units, S, i),
        nodes = [
          ...u.lessons.map(l => ['l', l, ic.star]),
          ['d', u.d, ic.ear],
          [
            'p',
            {
              id: u.id + 'p',
              title: free && !Logic.allDone(S, u) && !Logic.unitDone(S, u) ? 'Prüfung, auch als Abkürzung' : 'Prüfung'
            },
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
            (k !== 'l' || j === 0 || S.done[u.lessons[j - 1].id] || s || Logic.unitDone(S, u)) &&
            (k !== 'd' || S.done[u.lessons[3].id] || s || Logic.unitDone(S, u)),
          cur = n && n.u === u && n.k === k && (n.o?.id || u.id + 'p') === o.id;
        return `<div class="node ${X[j] > 50 ? 'r' : ''} ${cur ? 'cur' : ''} ${s ? 'done' : ''}" style="left:${X[j]}%;top:${P[j][1]}px"><button id="n-${o.id}" data-start="${k}" data-u="${u.id}" data-l="${o.id}" ${ok ? '' : 'disabled'} aria-label="${esc(o.title)}${ok ? '' : ', noch gesperrt'}">${ok ? icon : ic.lock}</button><span>${esc(o.title)}${k === 'l' && s ? `<small>${[1, 2, 3].map(q => `<i class="${q <= s ? 'on' : ''}">${ic.star}</i>`).join('')}</small>` : ''}</span></div>`;
      })
      .join('')}</div></div></section>`;
    },
    ueben() {
      const q = due(),
        all = course.known(S),
        dl = course.units.filter(u => S.done[u.d.id]);
      return `<section class="page"><div class="in"><h1>Üben</h1>${
        all.length
          ? `<div class="big"><div><strong>${q.length}</strong><p>${q.length === 1 ? 'Wort ist' : 'Wörter sind'} heute dran. Wiederholen kostet keine Herzen und bringt eins zurück.</p></div><button class="cta" id="r-start" data-start="r">${q.length ? 'Jetzt wiederholen' : 'Trotzdem üben'}</button></div>
    <button class="row" id="r-ohr" data-start="o">${ic.ear}<span><b>Nur mit dem Ohr</b>Hören und verstehen, ohne Text zum Mitlesen</span></button>`
          : '<p class="empty">Nach deiner ersten Lektion findest du hier deine Wörter. Sie kommen genau dann wieder dran, wenn du sie fast vergessen hast.</p>'
      }
    ${dl.length ? `<h2>Gespräche noch einmal hören</h2>${dl.map(u => `<button class="row" id="rd-${u.id}" data-start="d" data-u="${u.id}">${ic.talk}<span><b>${esc(u.d.title)}</b>${u.city}</span></button>`).join('')}` : ''}
    ${
      all.length
        ? `<h2>Dein Wortschatz: ${all.length} von ${Object.keys(course.WORDS).length}</h2><ul class="words">${all
            .sort((a, b) => a.localeCompare(b, lang))
            .map(
              h =>
                `<li><button data-say="${esc(h)}" aria-label="${esc(h)} anhören">${ic.ear}</button><span><b lang="${lang}">${esc(h)}</b>${esc(course.WORDS[h].de)}</span><i class="box" title="Stufe ${course.entry(S, h)[0]} von 5">${[1, 2, 3, 4, 5].map(k => `<u class="${k <= course.entry(S, h)[0] ? 'on' : ''}"></u>`).join('')}</i></li>`
            )
            .join('')}</ul>`
        : ''
    }</div></section>`;
    },
    erfolge() {
      if (kidsOnly())
        return `<section class="page"><div class="in"><h1>Erfolge der Kinder</h1>${report.view(children())}</div></section>`;
      if (alone())
        return `<section class="page"><div class="in" id="report"><h1>Deine Erfolge</h1>${report.body(mine(), true)}</div></section>`;
      const l = Logic.level(S, lang),
        d = S.days[today()] || {},
        wk = [6, 5, 4, 3, 2, 1, 0].map(n => plusDays(today(), -n)),
        mx = Math.max(S.opts.goal, ...wk.map(k => S.days[k]?.xp || 0));
      return `<section class="page"><div class="in"><div class="lvl">${dog('yay')}<div><h1>${l.now[0]}</h1><p>${l.now[1]}, ${l.x} XP insgesamt. ${l.next ? `Noch ${l.next[2] - l.x} XP bis ${l.next[0]} (${l.next[1]}).` : 'Höchster Rang erreicht.'}</p>${bar(l.x - l.now[2], l.next ? l.next[2] - l.now[2] : 1)}</div></div>
    <h2>Heute</h2>${Logic.quests(today())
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
    <h2>Abzeichen</h2><div class="badges">${Logic.badges(lang, course.units)
      .map(([id, n, t, f]) => {
        const [a, b] = f(S, null, today()),
          on = S.badges[id];
        return `<div class="${on ? 'on' : ''}">${ic.star}<b lang="${lang}">${n}</b><p>${t}</p>${on ? '' : `<small>${Math.min(a, b)}/${b}</small>`}</div>`;
      })
      .join('')}</div></div></section>`;
    },
    mehr() {
      const page = sub && MENU.find(m => m.id === sub && visible(m));
      const row = m =>
        `<button class="row" id="m-${m.id}" data-tab="mehr/${m.id}">${m.icon}<span><b>${m.title}</b>${m.text}</span></button>`;
      const own = MENU.filter(m => m.admin && visible(m));
      return `<section class="page"><div class="in">${
        page
          ? `<button class="plain" id="m-back" data-tab="mehr"><span aria-hidden="true">‹</span> Einstellungen</button><h1>${page.title}</h1>${page.view()}`
          : `<h1>Einstellungen</h1>${MENU.filter(m => !m.admin && visible(m))
              .map(row)
              .join(
                ''
              )}${own.length ? `<h2>Verwaltung</h2><p class="note">Diesen Bereich siehst nur du als Admin.</p>${own.map(row).join('')}` : ''}`
      }</div></section>`;
    }
  };
  // Untermenüs der Einstellungen, erreichbar als #mehr/ID. admin: nur für das erste Konto. server: nicht im Claude-Artefakt.
  // Leere Kästen mit id füllen updates.js, reminder.js und accounts.js. Die Rechte prüft der Server.
  const MENU = [
    {
      id: 'inhalte',
      title: 'Lerninhalte',
      text: 'Sprachen, Lernweise, Fächer und Spielplatz der Kinder',
      icon: ic.talk,
      view: () =>
        `<h2>Für dich</h2><p>Du kannst mehrere Sprachen ankreuzen. Zwischen den Reisen wechselst du oben auf der Startseite. Dein Lernstand bleibt erhalten, auch wenn du eine Sprache abwählst.</p>${picks(kidsOnly() ? [] : Logic.courses(S))}${kidsOnly() ? '' : `<h3>So lernst du</h3>${setup.modes(alone(), 'data-mode')}`}<h2>Für Kinder</h2>${kids.subjects() || '<p>Kinder haben eigene Spiele und eigene Fächer: Kroatisch, Spanisch und Englisch auch ganz ohne Lesen, dazu Sachkunde.</p>'}<button class="plain" data-tab="mehr/kinder">Kinder anlegen und verwalten</button><h2>Gut zu wissen</h2><div class="notice">${setup.NOTICE}</div>`
    },
    {
      id: 'lernen',
      title: 'Lernen',
      text: 'Tagesziel, Herzen und Töne',
      icon: ic.star,
      view: () => `<h2>Tagesziel</h2><div class="seg">${[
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
    <h2>Über die Stimmen</h2><p>Alle Aufnahmen sind mit Supertonic 3 (Supertone Inc.) künstlich erzeugt und können kleine Betonungsfehler haben. Im Zweifel hat die Familie recht.</p>`
    },
    {
      id: 'kinder',
      title: 'Kinder',
      text: 'Anlegen, Spielplatz und eigene Wörter',
      icon: ic.face,
      view: () => kids.settings()
    },
    {
      id: 'handy',
      title: 'Erinnerung und App',
      text: 'Tägliche Nachricht, Symbol auf dem Handy',
      icon: ic.bell,
      server: true,
      view: () => '<div id="rem"></div><div id="inst"></div>'
    },
    {
      id: 'konto',
      title: 'Konto und Lernstand',
      text: 'Anmeldung, mitnehmen, von vorn beginnen',
      icon: ic.user,
      view: () =>
        `<p>${Store.status === 'konto' ? (Store.user ? `Angemeldet als ${esc(Store.user)}. Dein Lernstand wird auf dem Server gespeichert und ist auf allen Geräten gleich.` : 'Wird in deinem Claude-Konto gespeichert und ist auf allen Geräten gleich.') : 'Dein Lernstand liegt gerade nur in diesem Browser. Sobald die Verbindung zu deinem Konto steht, wird er dort gesichert.'}</p>${Store.user ? '<button class="plain" id="logout" data-logout>Abmelden</button>' : ''}<div id="pw"></div><h2>Lernstand</h2><details><summary>Lernstand auf eine andere Installation mitnehmen</summary><p>Dort kopieren, hier einfügen. Vorhandener Fortschritt bleibt erhalten.</p><textarea id="code" rows="3" aria-label="Lernstand als Text"></textarea><button class="plain" id="exp" data-exp>Meinen Stand kopieren</button> <button class="plain" id="imp" data-imp>Eingefügten Stand übernehmen</button><p id="io" role="status"></p></details><button class="plain" id="reset" data-reset>${armed ? 'Wirklich alles löschen? Noch einmal tippen' : 'Von vorn beginnen'}</button>`
    },
    {
      id: 'uebersicht',
      title: 'Lernübersicht',
      text: 'Deine Erfolge und die deiner Kinder',
      icon: ic.cup,
      view: () =>
        report.view(
          children(),
          !kidsOnly() && {
            id: 'ich',
            name: 'Du',
            view: () =>
              `${alone() ? '' : own.view(S, today())}${alone() || mine().log ? `<h2>Spiele ohne Lesen</h2>${report.body(mine(), true)}` : ''}`
          }
        )
    },
    {
      id: 'gaeste',
      title: 'Gastzugänge',
      text: 'Anlegen, neues Passwort, entfernen',
      icon: ic.group,
      admin: true,
      view: () => '<div id="gast"></div>'
    },
    {
      id: 'version',
      title: 'Version',
      text: 'Nach Updates suchen und einspielen',
      icon: ic.loop,
      admin: true,
      view: () => '<div id="upd"></div>'
    }
  ];
  const children = () => S.kids?.filter(k => !k.id.startsWith('ich-'));
  const visible = m => (!m.admin || Store.admin) && !(m.server && window.claude);
  // Sprachen zum Ankreuzen. Eine bleibt immer an, außer es lernen nur die Kinder.
  const picks = on =>
    `<div class="picks">${Object.entries(COURSES)
      .map(([id, c]) =>
        setup.card(
          `id="c-${id}" data-pick="${id}" ${on.length === 1 && on[0] === id ? 'disabled' : ''}`,
          on.includes(id),
          c.name,
          c.text
        )
      )
      .join('')}${setup.none('data-pick="keine"', kidsOnly())}</div>`;
  // Neue Gäste richten sich zuerst ein. Wer schon gelernt oder Kinder angelegt hat, wird nicht gefragt.
  const untouched = () => !S.opts.courses && !kidsOnly() && !xp() && !children()?.length;
  const asks = () => setup.isOpen() || (Store.user && !Store.admin && !S.opts.setup && untouched());
  const later = () =>
    S.opts.setup === 'spaeter' && untouched()
      ? '<div class="modus"><span>Du hast die Einrichtung übersprungen.</span><button class="plain" id="setup-start" data-setup>Jetzt einrichten</button></div>'
      : '';
  // Mit mehreren Sprachen wechselt man oben auf jeder Seite. Auf der Reise lässt sich dort auch eine dazuwählen.
  const switcher = () => {
    const mine = Logic.courses(S);
    const more = tab === 'lernen' && mine.length < Logic.COURSES.length && !later();
    if ((mine.length < 2 && !more) || tab === 'mehr' || alone() || kidsOnly()) return '';
    return `<div class="langs"><div role="group" aria-label="Sprache">${mine.map(id => `<button id="to-${id}" data-course="${id}" aria-pressed="${id === lang}">${COURSES[id].name}</button>`).join('')}</div>${more ? '<button id="to-more" data-tab="mehr/inhalte" aria-label="Sprache hinzufügen">+ Sprache</button>' : ''}</div>`;
  };
  function pickContent(id, on) {
    // Wer nach „nur Kinder“ eine Sprache antippt, beginnt genau mit dieser
    const now = kidsOnly() ? [] : Logic.courses(S);
    S.opts.nurKinder = id === 'keine' && on;
    if (id !== 'keine') S.opts.courses = Logic.COURSES.filter(x => (x === id ? on : now.includes(x)));
    Store.save(S);
    render();
    $('#c-' + id)?.focus();
  }
  function render() {
    if (waiting) return;
    useCourse();
    if (asks()) return void (app.innerHTML = setup.view());
    if (kids.kid()) return void (app.innerHTML = kids.home());
    if ((alone() || kidsOnly()) && tab === 'ueben') tab = 'lernen';
    const page =
      alone() && tab === 'lernen'
        ? kids.board(
            '<div class="modus"><span><b>Ohne Lesen</b>Nur Bilder und Ton</span><button class="plain" id="mode-off" data-mode-off>Mit Lesen lernen</button></div>'
          )
        : `<main>${switcher()}${tab === 'lernen' ? later() : ''}${kidsOnly() && tab === 'lernen' ? `<section class="page"><div class="in">${kids.hub()}</div></section>` : V[tab]()}</main>`;
    app.innerHTML = top() + page + nav();
    window.Updates?.draw();
    window.Install?.();
    window.Reminder?.draw();
    window.Accounts?.draw();
  }
  function go(t, keep) {
    const [main, page] = t.split('/');
    tab = V[main] && main !== 'unit' ? main : 'lernen';
    sub = page;
    armed = false;
    kids.disarm();
    render();
    if (!keep) scrollTo(0, 0);
  }

  // ---------- Ablauf ----------
  // Lernzeit für die Lernübersicht, in Sekunden unter days[Tag].sec. Lange Pausen ohne Eingabe zählen höchstens eine Minute.
  function tick() {
    if (!sess?.at) return;
    const now = Date.now();
    sess.ms += Math.max(0, Math.min(now - sess.at, 60e3));
    sess.at = now;
  }
  function bookTime(over = true) {
    tick();
    const sec = Math.round((sess?.ms || 0) / 1000);
    if (sec) {
      const d = (S.days[sess.day] ||= { xp: 0 }); // Tag des Beginns, wie bei den Runden der Kinder
      d.sec = (d.sec || 0) + sec;
      sess.ms = 0;
      Store.saveKids(S); // ohne neue Zeit: Bloßes Weglegen macht die Münzen dieses Geräts nicht neuer
    }
    if (sess && over) sess.at = null; // die Schlussseite zählt nicht mehr
  }
  for (const type of ['pointerdown', 'keydown']) document.addEventListener(type, tick);
  document.addEventListener('visibilitychange', () => {
    if (!sess?.at) return;
    if (document.hidden) bookTime(false);
    else sess.at = Date.now();
  });
  function start(kind, uid, lid) {
    const u = course.units.find(x => x.id === uid),
      l = u?.lessons.find(x => x.id === lid);
    if (S.opts.hearts && kind === 'l' && hearts() < 1) {
      sess = { end: 'empty' };
      return draw();
    }
    const steps = course.build(kind, u, l, S, today());
    if (!steps.length) return;
    sess = {
      kind,
      lang,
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
      show: false,
      day: today(),
      at: Date.now(), // letzte Eingabe
      ms: 0 // Lernzeit, die noch nicht gutgeschrieben ist
    };
    (u ? [u.id] : [...new Set(steps.flatMap(s => AUDIO[Logic.keyOf(lang, s.hr)]?.[0] || []))]).forEach(p =>
      pack(p).catch(() => {})
    );
    draw();
    auto();
  }
  const cur = () => sess?.steps?.[sess.i]; // ohne Herzen gibt es eine Schlussseite, aber keine Aufgaben
  function auto() {
    const s = cur();
    if (!s || sess.end) return;
    if (['hd', 'lh'].includes(s.m)) tell(s.hr);
  }
  function check(val) {
    const s = cur();
    if (sess.res) return;
    if (s.t === 'type') sess.txt = val;
    else if (s.t !== 'bank') sess.ans = [val];
    const { ok } = (sess.res = course.judge(s, s.t === 'bank' ? sess.ans : val));
    if (ok) {
      sess.good++;
      sess.combo++;
      sess.max = Math.max(sess.max, sess.combo);
      if ((s.m === 'lh' && !sess.show) || s.t === 'q') sess.ear++;
    } else {
      sess.bad++;
      sess.combo = 0;
      if (s.t !== 'q') sess.steps.push(course.repeat(s));
      if (sess.kind === 'l' && S.opts.hearts) Logic.loseHeart(S, Date.now());
    }
    if (s.key) {
      Logic.grade(S, Logic.keyOf(lang, s.key), ok, !sess.seen[s.key], today());
      sess.seen[s.key] = 1;
    }
    Store.save(S);
    beep(ok);
    draw();
    if (s.t !== 'q' && !(ok && s.m === 'lh')) tell(s.hr);
    $('#next')?.focus({ preventScroll: true });
  }
  function advance() {
    hush();
    const s = cur();
    if (s.t === 'intro')
      s.w.forEach(h => {
        S.srs[Logic.keyOf(lang, h)] ||= [0, today(), 0];
      });
    if (sess.kind === 'l' && S.opts.hearts && hearts() < 1 && sess.i < sess.steps.length - 1) {
      bookTime();
      sess.end = 'empty';
      return draw();
    }
    if (sess.kind === 'p' && sess.bad > 3) {
      bookTime();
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
    bookTime();
    sess.sum = Logic.reward(course.units, S, sess, today(), Date.now());
    sess.end = 'win';
    Store.save(S);
    beep(true);
    draw();
  }
  function quit() {
    hush();
    bookTime();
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
      `<h2>Neue Wörter</h2><p>Tippe sie an und sprich sie laut nach.</p><ul class="intro">${s.w.map((h, i) => `<li><button id="w${i}" data-say="${esc(h)}">${ic.ear}<b lang="${lang}">${esc(h)}</b><span>${esc(course.WORDS[h].de)}</span></button></li>`).join('')}</ul>`,
    choice: (s, r) =>
      `<h2>${s.m === 'dh' ? `Wie heißt das auf ${course.name}?` : s.m === 'lh' ? 'Was hörst du?' : 'Was bedeutet das?'}</h2>${s.m === 'dh' ? `<p class="ask">${esc(s.de)}</p>` : s.m === 'lh' ? hearBox(s, r) : `<p class="ask" lang="${lang}">${spk(s.hr)}${esc(s.hr)}</p>`}${opts(s, r)}`,
    gap: (s, r) =>
      `<h2>Was fehlt?</h2><p class="ask" lang="${lang}">${esc(s.s).replace('___', `<u>${r ? esc(s.a) : '&nbsp;'}</u>`)}</p><p class="hint">${esc(s.de)}</p>${opts(s, r)}`,
    q: (s, r) =>
      `<h2>${esc(s.q)}</h2><button class="plain" id="again" data-replay>${ic.ear} Gespräch noch einmal hören</button>${opts(s, r)}`,
    bank: (
      s,
      r
    ) => `<h2>${s.m === 'dh' ? `Sag es auf ${course.name}` : s.m === 'lh' ? 'Was wurde gesagt?' : 'Was heißt das auf Deutsch?'}</h2>${s.m === 'dh' ? `<p class="ask">${esc(s.de)}</p>` : s.m === 'lh' ? hearBox(s, r) : `<p class="ask" lang="${lang}">${spk(s.hr)}${esc(s.hr)}</p>`}
    <div class="line" aria-label="Deine Antwort">${sess.ans.map((i, k) => `<button id="a${k}" data-back="${k}" ${r ? 'disabled' : ''}>${esc(s.tiles[i])}</button>`).join('')}</div><div class="tiles">${s.tiles.map((t, i) => `<button id="t${i}" data-tile="${i}" ${r || sess.ans.includes(i) ? 'disabled' : ''} class="${sess.ans.includes(i) ? 'used' : ''}">${esc(t)}</button>`).join('')}</div>`,
    type: (s, r) =>
      `<h2>Schreib es auf ${course.name}</h2><p class="ask">${esc(s.de)}</p><input id="answer" lang="${lang}" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="Deine Antwort" value="${esc(sess.txt || '')}" ${r ? 'disabled' : ''}><div class="keys">${[...course.keys].map(c => `<button id="k-${c.charCodeAt(0)}" data-key="${c}" ${r ? 'disabled' : ''}>${c}</button>`).join('')}</div>`,
    match: s =>
      `<h2>Finde die Paare</h2><div class="match"><div>${s.p.map((p, i) => `<button id="ml${i}" data-ml="${i}" lang="${lang}" ${s.got.includes(i) ? 'disabled' : ''} class="${sess.sel?.[0] === 'l' && sess.sel[1] === i ? 'sel' : ''}">${esc(p[0])}</button>`).join('')}</div><div>${s.R.map(i => `<button id="mr${i}" data-mr="${i}" ${s.got.includes(i) ? 'disabled' : ''} class="${sess.sel?.[0] === 'r' && sess.sel[1] === i ? 'sel' : ''}">${esc(s.p[i][1])}</button>`).join('')}</div></div>`,
    dialog: s => {
      const d = course.units.find(u => u.id === s.u).d,
        who = [...new Set(d.lines.map(l => l[0]))];
      return `<h2>${esc(d.title)}</h2><p>Hör erst einmal nur zu. Du musst nicht jedes Wort verstehen, der Kern reicht.</p><div class="ctl"><button class="play" id="play" data-play>${ic.ear} ${s.seen ? 'Noch einmal' : 'Gespräch abspielen'}</button><button class="plain" id="text" data-text>${sess.show ? 'Text verbergen' : 'Text zeigen'}</button></div><ol class="dlg">${d.lines.map((l, i) => `<li class="${who.indexOf(l[0]) % 2 ? 'r' : ''}" id="dl${i}"><button data-say="${esc(l[1])}" aria-label="${esc(l[0])} anhören"><b>${esc(l[0])}</b>${sess.show ? `<span lang="${lang}">${esc(l[1])}</span><small>${esc(l[2])}</small>` : '<i class="snd"></i>'}</button></li>`).join('')}</ol>`;
    }
  };
  const hearBox = (s, r) =>
    `<div class="hear">${spk(s.hr, 1)}${r || sess.show ? `<p lang="${lang}">${esc(s.hr)}</p>` : '<button class="plain" id="show" data-text>Text zeigen</button>'}</div>`;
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
  <footer class="${r ? (r.ok ? 'good' : 'bad') : ''}" aria-live="polite"><div class="in">${r ? `<div class="fb">${r.ok ? ic.ok : ic.x}<p><b>${r.ok ? r.hint || pick(course.praise, 1)[0] : 'Nicht ganz.'}</b>${s.t === 'q' ? (r.ok ? '' : esc(s.opts[s.a])) : `<span lang="${lang}">${esc(s.hr)}</span> ${esc(s.de)}`}</p></div>` : ''}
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
          : `<main class="fin"><div class="in">${dog('sad')}<h1>Keine Herzen mehr</h1><p>Alle 20 Minuten kommt eins zurück. Schneller geht es mit einer Wiederholung.</p>${course.known(S).length ? '<button class="cta" id="fin-r" data-start="r">Wiederholen und ein Herz holen</button>' : ''}${S.coins >= 30 ? `<button class="cta alt" id="fin-b" data-buy="h">Auffüllen für 30 Münzen</button>` : ''}<button class="plain" id="fin" data-quit>Später weiter</button></div></main>`;
  }
  async function play() {
    const s = cur(),
      d = course.units.find(u => u.id === s.u).d;
    let id;
    for (const [i, l] of d.lines.entries()) {
      document.querySelectorAll('.dlg .on').forEach(x => x.classList.remove('on'));
      $('#dl' + i)?.classList.add('on');
      $('#dl' + i)?.scrollIntoView({ block: 'nearest' });
      const p = tell(l[1], false, true);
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
    if (side === 'l') tell(s.p[i][0]);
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
    } else if (d.course) {
      S.opts.course = d.course;
      Store.save(S);
      open = null;
      render();
      $('#to-' + d.course)?.focus();
    } else if ('setup' in d) setup.start();
    else if ('modeOff' in d) {
      S.opts.ohne = false;
      Store.save(S);
      go('lernen');
    } else if (d.start) start(d.start, d.u, d.l);
    else if (d.tips) {
      open = open === d.tips ? null : d.tips;
      render();
    } else if ('say' in d) tell(d.say, 'slow' in d);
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
        const { courses, course, ohne, nurKinder, setup } = S.opts;
        S = { ...Store.blank(), kids: S.kids }; // die Kinder behalten ihre Spiele
        Object.assign(
          S.opts,
          JSON.parse(JSON.stringify({ courses, course, ohne, nurKinder, setup: setup || 'fertig' }))
        ); // und du deine Auswahl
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
        // Eigene Runden ohne Lesen tragen die Nummer des Neuanfangs (siehe self in kids.js)
        const own = 'ich-' + (x.epoch || 0);
        x.kids = x.kids?.filter(k => !k?.id?.startsWith?.('ich-') || k.id === own);
        for (const k of x.kids || []) if (k?.id === own) k.id = 'ich-' + (S.epoch || 0);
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
      if (s.m === 'dh') tell(norm(s.tiles[+d.tile]));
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
    if (e.target.dataset?.mode) {
      S.opts.ohne = e.target.dataset.mode === 'ohne';
      Store.save(S);
      render();
      return void $('#' + e.target.id)?.focus();
    }
    if (e.target.dataset?.pick) return pickContent(e.target.dataset.pick, e.target.checked);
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
    kids.quit();
    go(location.hash.slice(1));
  });
  setInterval(() => {
    if (!sess && !kids.kid() && S.hearts.n < 5) {
      const a = S.hearts.n;
      if (hearts() !== a) render();
    }
  }, 30e3);
  // Nicht, solange etwas Eingetipptes noch nicht gespeichert ist, und je Version nur einmal, damit nie eine Schleife entsteht
  function canReload() {
    const fields = [...app.querySelectorAll('input:not([hidden],[type=checkbox]),textarea')];
    if (fields.some(f => f.value !== f.defaultValue)) return false;
    try {
      if (sessionStorage.getItem('hr-neu-geladen') === Store.outdated) return false;
      sessionStorage.setItem('hr-neu-geladen', Store.outdated);
      return true;
    } catch {
      return false;
    }
  }
  function boot(d) {
    if (d?.sess) sess = d.sess;
    useFreezes();
    // Auf einem neuen Gerät kurz auf den Server warten, sonst blitzt ein leerer Lernstand auf
    waiting = Store.fresh && !window.claude;
    const show = () => {
      if (!waiting) return;
      waiting = false;
      render();
    };
    setTimeout(show, 3000);
    go(location.hash.slice(1), true);
    if (sess) draw();
    if (!window.claude) {
      for (const f of ['updates.js', 'reminder.js', 'accounts.js']) {
        const u = document.createElement('script');
        u.src = f;
        document.head.append(u);
      }
    }
    Store.connect(
      () => S,
      m => {
        S = m;
        waiting = false;
        Store.keep(S);
        useFreezes();
        const typing = document.activeElement?.matches(
          '#code,.setup input,#upd-pw,#pw *,#gast *,#rem-time,#kid-name,#who,[data-kid-own]'
        );
        if (sess || kids.busy() || typing) return;
        // Nach einem Update neu laden, sonst läuft auf einem zweiten Gerät tagelang die alte Version weiter
        if (Store.outdated && !asks() && canReload()) return location.reload();
        render();
      }
    ).then(show);
  }
  window.claude?.hot?.snapshot?.(() => ({ sess }));
  window.claude?.hot?.ready ? window.claude.hot.ready(boot) : boot(window.claude?.hot?.data);
}
