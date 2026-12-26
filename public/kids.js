// Bereich für die Kinder: Auswahl oben, Startseite, Spiele und die Verwaltung in den Einstellungen.
// Bewusst ohne Punkte, Serie, Herzen und Münzen. Falsch tippen kostet nichts, nach zwei Versuchen gibt es einen Tipp.
// Die Kinder stehen im Lernstand unter S.kids (siehe store.js). Alles andere in S bleibt unberührt.
// app: { esc, ic, dog, say, hush, beep, state, save, render, go, ownName } aus app.js
const createKids = app => {
  const { esc, ic, dog } = app;
  const { build } = createKidsGames(KIDS);
  const $ = s => document.querySelector(s);
  const LONGEST = 8000; // so lange darf eine Aufnahme samt Laden dauern
  const KEY = 'hr-kind'; // nur für diese Sitzung: Ein neuer Start beginnt immer beim eigenen Konto
  const stage = document.body.appendChild(Object.assign(document.createElement('div'), { id: 'kids', hidden: true }));

  const list = () => (app.state().kids || []).filter(k => !k.weg);
  const sets = kid => KIDS.sets.filter(s => s.liest === !!kid.liest);
  let active = null, // id des Kindes, null ist das eigene Konto
    g = null, // laufende Runde: { set, steps, i, s: Aufgabe samt Spielstand }
    talk = 0,
    free = () => {},
    armed = null, // Kind, dessen „Entfernen“ einmal angetippt wurde
    note = '';
  try {
    active = sessionStorage.getItem(KEY);
  } catch {}
  const kid = () => list().find(k => k.id === active) || null;
  function choose(id) {
    quit();
    active = id || null;
    try {
      if (active) sessionStorage.setItem(KEY, active);
      else sessionStorage.removeItem(KEY);
    } catch {}
  }

  // ---------- Ton ----------
  // Spricht mehrere Texte nacheinander. Der nächste Aufruf bricht den vorigen ab. true, wenn alles gesagt wurde.
  async function speak(...texts) {
    const id = ++talk;
    free();
    for (const t of texts.filter(Boolean)) {
      // Wird eine Aufnahme von der nächsten verdrängt, meldet der Spieler nie ihr Ende. free beendet dann das Warten.
      // Nach LONGEST geht es auch weiter, wenn das Netz hängt.
      let timer;
      await Promise.race([
        app.say(t, false, true),
        new Promise(ok => {
          free = ok;
          timer = setTimeout(ok, LONGEST);
        })
      ]);
      clearTimeout(timer);
      if (id !== talk) return false;
    }
    return true;
  }
  const silence = () => {
    talk++;
    free();
    app.hush();
  };
  // Nur ausführen, wenn noch dieselbe Aufgabe läuft
  const later = (s, ms, f) => setTimeout(() => g?.s === s && f(), ms);

  // ---------- Bilder ----------
  function img(w) {
    const p = KIDS.words[w][1];
    if (typeof p === 'number') return `<span class="k-n n${p}">${'<i>🍎</i>'.repeat(p)}</span>`;
    if (p[0] === '#') return `<span class="k-blob" style="--c:${p}"></span>`;
    if (p[0] === '@') return KidsArt.thing(p.slice(1));
    return `<span class="k-e">${p}</span>`;
  }
  const hr = t => `<b lang="hr">${esc(t)}</b>`;
  // Taste mit Aktion a und Wert x. label ist nur für Vorlesehilfen und steht nicht auf dem Bildschirm.
  const btn = (a, x, body, c = '', label = '', off = false) =>
    `<button data-kid="${a}" data-x="${esc(x)}" class="${c}" ${label ? `aria-label="${esc(label)}"` : ''} ${off ? 'disabled' : ''}>${body}</button>`;
  const ear = (label = 'Noch einmal hören') => btn('again', '', ic.ear, 'k-ear', label);
  const reads = () => g.set.liest;

  // ---------- Startseite ----------
  function picker() {
    const all = list();
    return `<label class="who"><span class="sr">Wer übt?</span><select id="who"><option value="">${esc(app.ownName())}</option>${all.map(k => `<option value="${esc(k.id)}" ${k.id === active ? 'selected' : ''}>${esc(k.name)}</option>`).join('')}<option value="+">${all.length ? 'Kinder verwalten' : 'Kind hinzufügen'}</option></select></label>`;
  }
  function home() {
    const k = kid();
    return `<header>${picker()}</header><main class="k-home"><div class="in"><div class="k-hello"><button data-kid="hello" data-x="" aria-label="Pjega sagt Hallo">${dog('yay')}</button><h1>Bok, ${esc(k.name)}!</h1></div><div class="k-isles">${sets(
      k
    )
      .map(s =>
        btn(
          'play',
          s.id,
          `<span class="k-icon">${s.icon.map(e => `<i>${e}</i>`).join('')}</span>${s.liest ? `<b>${esc(s.title)}</b><small lang="hr">${esc(s.hr)}</small>` : ''}${k.done?.[s.id] ? `<span class="k-paw">${KidsArt.paw}</span>` : ''}`,
          '',
          s.liest ? '' : s.title
        )
      )
      .join('')}</div></div></main>`;
  }

  // ---------- Verwaltung in den Einstellungen ----------
  function settings() {
    // Beim Neuzeichnen behalten, was schon eingetippt ist
    const typed = $('#kid-name')?.value || '',
      checked = $('#kid-reads')?.checked;
    return `<h2 id="kinder">Kinder</h2><p>Eigene Spiele ohne Punkte, Serie und Erinnerung. Oben links wechselst du zwischen dir und den Kindern.</p>${list()
      .map(k => {
        const own = sets(k),
          n = own.filter(s => k.done?.[s.id]).length;
        return `<div class="k-row"><b>${esc(k.name)}</b><small>${n} von ${own.length} Spielen ausprobiert</small><label class="sw">Kann schon lesen<input type="checkbox" data-kid-reads="${esc(k.id)}" ${k.liest ? 'checked' : ''}></label>${btn('remove', k.id, armed === k.id ? 'Wirklich entfernen? Noch einmal tippen' : 'Entfernen', 'plain')}</div>`;
      })
      .join(
        ''
      )}<form id="kid-form"><label for="kid-name">Name des Kindes</label><input id="kid-name" maxlength="20" autocomplete="off" value="${esc(typed)}"><label class="sw">Kann schon lesen<input type="checkbox" id="kid-reads" ${checked ? 'checked' : ''}></label><button class="plain">Kind hinzufügen</button><p id="kid-note" role="status">${esc(note)}</p></form>`;
  }
  const change = (id, x) => {
    const k = list().find(y => y.id === id);
    if (!k) return;
    Object.assign(k, x, { t: Date.now() });
    app.save();
  };
  function add(name, liest) {
    const now = Date.now();
    // Mit der Zeit vorne bleiben die Kinder auf jedem Gerät in der Reihenfolge, in der sie angelegt wurden.
    const id = now.toString(36) + Math.random().toString(36).slice(2, 6);
    (app.state().kids ||= []).push({ id, name, liest, t: now, done: {} });
    app.save();
  }

  // ---------- Spiele ----------
  // init: Spielstand ergänzen. view: Inhalt. ask: was gesprochen wird. tap: Antwort.
  // own: Die Aufgabe hat einen eigenen Weiter-Knopf und geht nicht von selbst weiter.
  const opt = (s, x, body, label) =>
    btn('tap', x, body, `k-card ${s.out?.includes(x) ? 'out' : ''} ${s.hit === x ? 'hit' : ''}`, label, !!s.hit);
  const next = (show = true) =>
    show ? `<button class="cta k-next" data-kid="next" aria-label="Weiter">${reads() ? 'Weiter' : ARROW}</button>` : '';
  const ARROW =
    '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15M13 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="3.500" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  function miss(x) {
    const s = g.s;
    s.out = [...(s.out || []), x];
    s.misses = (s.misses || 0) + 1;
    draw();
  }
  function hit(x, text, wait = 700) {
    const s = g.s;
    s.hit = x;
    app.beep(true);
    draw();
    // Erst den Klang, dann das Wort, dann weiter. Ohne Ton geht es nach der Pause trotzdem weiter.
    later(s, 350, async () => {
      await speak(text); // auch wenn das Kind inzwischen auf den Lautsprecher tippt, geht es danach weiter
      if (!GAMES[s.t].own?.(s)) later(s, wait, forward);
    });
  }
  const GAMES = {
    cards: {
      init: s => ({ seen: [], w: s.w }),
      view: s =>
        `<div class="k-grid ${reads() && s.w.length > 6 ? 'three' : ''}">${s.w.map(w => btn('tap', w, img(w) + (reads() ? hr(w) + `<small>${esc(KIDS.words[w][0])}</small>` : ''), `k-card ${s.seen.includes(w) ? 'seen' : ''}`, KIDS.words[w][0])).join('')}</div>${next(s.seen.length === s.w.length)}`,
      tap(s, w) {
        if (!s.seen.includes(w)) s.seen.push(w);
        draw();
        speak(w);
      }
    },
    pick: {
      ask: s => s.say,
      own: s => !!s.text && !!s.de,
      view: s => `${s.text ? `<p class="k-text">${s.say ? ear('Vorlesen') : ''}${hr(s.text)}</p>` : s.say ? ear() : ''}${s.hit && s.de ? `<p class="k-de">${esc(s.de)}</p>` : ''}
        <div class="k-grid ${s.show === 'word' ? 'texts' : ''} ${s.misses > 1 && !s.hit ? 'tipp' : ''}">${s.opts.map(w => opt(s, w, s.show === 'word' ? (s.hit ? img(w) : '') + hr(w) : img(w), s.show === 'word' ? '' : KIDS.words[w][0]).replace('k-card', w === s.a ? 'k-card a' : 'k-card')).join('')}</div>${next(!!s.hit && GAMES.pick.own(s))}`,
      tap(s, w) {
        if (w === s.a) return hit(w, w);
        miss(w);
        if (!reads()) speak(w, s.say); // sagen, was es war, dann noch einmal fragen
      }
    },
    doors: {
      init: () => ({ open: 'all', n: 0, found: [] }),
      async start(s) {
        // Erst alle zeigen und nennen, dann schließen
        for (const w of s.w) {
          s.now = w;
          draw();
          const said = speak(w),
            id = talk;
          // Auch ohne Ton lange genug offen lassen, um es sich zu merken
          await Promise.all([said, new Promise(ok => setTimeout(ok, 1100))]);
          if (id !== talk || g?.s !== s) return;
        }
        s.now = null;
        s.open = null;
        draw();
        speak(GAMES.doors.ask(s));
      },
      ask: s => (s.open === 'all' ? '' : s.frage ? KIDS.question(s.ask[s.n]) : s.ask[s.n]),
      view: s =>
        `${s.open === 'all' ? '<div class="k-gap"></div>' : ear()}<div class="k-grid two">${s.w.map((w, i) => btn('tap', w, `<span class="k-in">${s.open === 'all' || s.open === w || s.found.includes(w) ? img(w) : ''}</span>`, `k-house ${s.now === w ? 'on' : ''} ${s.open === 'all' || s.open === w || s.found.includes(w) ? 'open' : ''}`, `Haus ${i + 1}`, s.open === 'all' || s.found.includes(w))).join('')}</div>`,
      async tap(s, w) {
        if (s.open) return; // gerade steht noch eine Tür offen
        s.open = w;
        draw();
        if (w === s.ask[s.n]) {
          s.found.push(w);
          app.beep(true);
          await speak(w);
          later(s, 500, () => {
            s.open = null;
            s.n++;
            if (s.n >= s.ask.length) return forward();
            draw();
            speak(GAMES.doors.ask(s));
          });
        } else {
          await speak(w);
          later(s, 400, () => {
            s.open = null;
            draw();
            speak(GAMES.doors.ask(s));
          });
        }
      }
    },
    memo: {
      init: () => ({ up: [], got: [] }),
      view: s =>
        `<div class="k-grid memo ${s.cards.length > 8 ? 'three' : 'two'}">${s.cards.map(([w, side], i) => (s.got.includes(w) || s.up.includes(i) ? btn('tap', i, side === 'pic' ? img(w) : hr(w), `k-card up ${s.got.includes(w) ? 'done' : ''}`, side === 'pic' ? KIDS.words[w][0] : '', true) : btn('tap', i, KidsArt.paw, 'k-card back', `Karte ${i + 1}`))).join('')}</div>`,
      tap(s, x) {
        if (s.up.length > 1) return;
        s.up.push(+x);
        const [a, b] = s.up.map(i => s.cards[i][0]);
        if (a === b) s.got.push(a);
        draw();
        speak(s.cards[+x][0]);
        if (!b) return;
        if (a === b) app.beep(true);
        const all = s.got.length * 2 === s.cards.length;
        later(s, a === b ? 500 : 1300, () => {
          s.up = [];
          draw();
          if (all) later(s, 900, forward);
        });
      }
    },
    count: {
      init: () => ({ fed: 0 }),
      ask: s => s.word,
      view: s =>
        `${ear()}<div class="k-feed">${dog(s.fed >= s.n ? 'yay' : 'ok')}<div class="k-bowl">${`<i>${KidsArt.bone}</i>`.repeat(s.fed)}</div></div><div class="k-bones">${Array.from({ length: s.all - s.fed }, () => btn('tap', '', KidsArt.bone, '', 'Knochen geben', s.fed >= s.n)).join('')}</div>`,
      tap(s) {
        s.fed++;
        if (s.fed >= s.n) hit('satt', s.w[s.fed - 1], 900);
        else {
          draw();
          speak(s.w[s.fed - 1]);
        }
      }
    },
    paint: {
      init: () => ({ n: 0, colors: [] }),
      ask: s => s.order[s.n],
      view: s =>
        `${s.n < s.order.length ? ear() : '<div class="k-gap"></div>'}${KidsArt.paint(s.pic, s.colors, s.n)}<div class="k-pots ${s.misses > 1 ? 'tipp' : ''}">${[
          ...s.order
        ]
          .sort()
          .map(w => btn('tap', w, img(w), w === s.order[s.n] ? 'a' : '', KIDS.words[w][0], s.n >= s.order.length))
          .join('')}</div>`,
      tap(s, w) {
        if (w !== s.order[s.n]) {
          s.misses = (s.misses || 0) + 1;
          draw();
          return (wobble(w), speak(w, s.order[s.n]));
        }
        s.colors[s.n++] = KIDS.words[w][1];
        s.misses = 0;
        app.beep(true);
        draw();
        if (s.n < s.order.length) later(s, 450, () => speak(GAMES.paint.ask(s)));
        else later(s, 1800, forward);
      }
    },
    basket: {
      init: () => ({ in: [] }),
      ask: s => (s.read ? '' : s.want.filter(w => !s.in.includes(w))),
      own: s => s.read,
      view: s =>
        `${s.read ? `<ul class="k-list">${s.want.map(w => `<li class="${s.in.includes(w) ? 'ok' : ''}">${hr(w)}</li>`).join('')}</ul>` : ear()}<div class="k-grid three ${s.misses > 1 ? 'tipp' : ''}">${s.items.map(w => (s.in.includes(w) ? '<span class="k-card gone"></span>' : btn('tap', w, img(w), s.want.includes(w) ? 'k-card a' : 'k-card', KIDS.words[w][0]))).join('')}</div><div class="k-basket"><div>${s.in.map(img).join('')}</div>${KidsArt.basket}</div>${next(s.read && s.in.length === s.want.length)}`,
      tap(s, w) {
        if (s.in.length === s.want.length) return;
        if (!s.want.includes(w)) {
          s.misses = (s.misses || 0) + 1;
          draw();
          wobble(w);
          return speak(w, ...GAMES.basket.ask(s));
        }
        s.misses = 0;
        s.in.push(w);
        if (s.in.length === s.want.length) return hit(w, w);
        app.beep(true);
        draw();
        speak(w);
      }
    },
    build: {
      init: () => ({ used: [] }),
      own: () => true,
      ask: s => (s.gap ? '' : s.say),
      view: s => {
        const done = s.used.length === s.parts.length;
        return `<div class="k-pic">${img(s.pic)}</div><p class="k-de">${esc(s.de)} ${s.gap ? '' : ear()}</p><div class="k-slots ${s.gap ? 'long' : ''} ${done ? 'ok' : ''}" lang="hr">${s.parts.map((p, i) => `<span>${i < s.used.length ? esc(p) : ''}</span>`).join('')}</div>${done ? next() : `<div class="k-tiles ${s.misses > 1 ? 'tipp' : ''}" lang="hr">${s.tiles.map((t, i) => btn('tap', i, esc(t), t === s.parts[s.used.length] ? 'a' : '', '', s.used.includes(i))).join('')}</div>`}`;
      },
      tap(s, x) {
        if (s.tiles[+x] !== s.parts[s.used.length]) {
          s.misses = (s.misses || 0) + 1;
          draw();
          return wobble(x);
        }
        s.used.push(+x);
        s.misses = 0;
        if (s.used.length === s.parts.length) hit('fertig', s.say);
        else draw();
      }
    },
    monster: {
      own: () => true,
      view: s => {
        const m = s.opts[s.a];
        return `<ul class="k-clues">${Object.entries(m)
          .map(
            ([k, i]) =>
              `<li>${btn('say', KIDS.monster[k][i][0], ic.ear, '', 'Vorlesen')}<span>${hr(KIDS.monster[k][i][0])}${s.hit ? `<small>${esc(KIDS.monster[k][i][1])}</small>` : ''}</span></li>`
          )
          .join(
            ''
          )}</ul><div class="k-grid three ${s.misses > 1 && !s.hit ? 'tipp' : ''}">${s.opts.map((o, i) => opt(s, String(i), monster(o), `Monster ${i + 1}`).replace('k-card', i === s.a ? 'k-card a' : 'k-card')).join('')}</div>${next(!!s.hit)}`;
      },
      tap: (s, x) => (+x === s.a ? hit(x, 'Bravo!') : miss(x))
    },
    studio: {
      own: () => true,
      view: s =>
        `<div class="k-studio">${monster(s.m)}</div>${Object.entries(KIDS.monster)
          .map(
            ([k, all]) =>
              `<div class="k-chips ${all.length === 3 ? 'three' : ''}">${all.map((x, i) => btn('tap', k + i, hr(x[0]), s.m[k] === i ? 'on' : '')).join('')}</div>`
          )
          .join('')}${next()}`,
      tap(s, x) {
        s.m = { ...s.m, [x[0]]: +x.slice(1) };
        draw();
        speak(KIDS.monster[x[0]][+x.slice(1)][0]);
      }
    },
    tip: {
      own: () => true,
      view: () =>
        `<ul class="k-clues">${KIDS.tips.map(([t, de]) => `<li>${btn('say', t, ic.ear, '', 'Vorlesen')}<span>${hr(t)}<small>${esc(de)}</small></span></li>`).join('')}</ul>${next()}`
    },
    cat: {
      own: () => true,
      view: s => {
        const [text, de] = KIDS.places[s.place];
        return `<p class="k-text">${s.hit ? ear('Vorlesen') : ''}${hr(text)}</p>${s.hit ? `<p class="k-de">${esc(de)}</p>` : ''}<div class="k-room ${s.misses > 1 && !s.hit ? 'tipp' : ''}">${KidsArt.room()}${KIDS.places
          .map(([, name, x, y], i) =>
            s.hit
              ? i === s.place
                ? `<span class="cat" style="left:${x}%;top:${y}%">🐱</span>`
                : ''
              : btn(
                  'tap',
                  i,
                  '?',
                  `${i === s.place ? 'a' : ''} ${s.out?.includes(String(i)) ? 'out' : ''}`,
                  name.replace('Die Katze ist ', '')
                ).replace('<button', `<button style="left:${x}%;top:${y}%"`)
          )
          .join('')}</div>${next(!!s.hit)}`;
      },
      ask: s => (s.hit ? KIDS.places[s.place][0] : ''),
      tap: (s, x) => (+x === s.place ? hit('ja', KIDS.places[s.place][0]) : miss(x))
    },
    truth: {
      own: () => true,
      view: s => {
        const [, , x, y] = KIDS.places[s.place],
          [text, de] = KIDS.places[s.says];
        return `<p class="k-text">${hr(text)}</p><div class="k-room">${KidsArt.room()}<span class="cat" style="left:${x}%;top:${y}%">🐱</span></div>${
          s.hit
            ? `<p class="k-de">${s.place === s.says ? 'Stimmt!' : 'Stimmt nicht!'} ${s.place === s.says ? '' : 'Da steht: '}${esc(de)}</p>${next()}`
            : `<div class="k-yes">${opt(s, 'ja', `${ic.ok}Točno<small>stimmt</small>`)}${opt(s, 'nein', `${ic.x}Netočno<small>stimmt nicht</small>`)}</div>`
        }`;
      },
      // Nach der Antwort hört das Kind, wo die Katze wirklich ist.
      tap: (s, x) => ((x === 'ja') === (s.place === s.says) ? hit(x, KIDS.places[s.place][0]) : miss(x))
    }
  };
  const monster = m =>
    KidsArt.monster(Object.fromEntries(Object.entries(m).map(([k, i]) => [k, KIDS.monster[k][i][2]])));

  // ---------- Ablauf ----------
  function start(id) {
    const set = KIDS.sets.find(s => s.id === id);
    if (!set) return;
    g = { set, steps: build(set), i: -1, s: null };
    forward();
  }
  function forward() {
    silence();
    g.i++;
    if (g.i >= g.steps.length) return finish();
    const s = g.steps[g.i];
    g.s = { ...s, ...GAMES[s.t].init?.(s) };
    draw();
    stage.querySelector('main').scrollTop = 0;
    prompt(g.steps[g.i - 1]?.k !== s.k);
  }
  // Anleitung nur beim ersten Mal hintereinander, danach reicht die Frage
  async function prompt(help) {
    const s = g.s,
      game = GAMES[s.t];
    if (help && !reads() && !(await speak(KIDS.help[s.k][0]))) return;
    if (g?.s !== s) return;
    if (game.start && s.open === 'all') game.start(s);
    else speak(...[game.ask?.(s)].flat());
  }
  function finish() {
    const k = kid();
    if (k) {
      (k.done ||= {})[g.set.id] = (k.done[g.set.id] || 0) + 1;
      app.save();
    }
    const s = (g.s = { t: 'end' });
    draw();
    app.beep(true);
    later(s, 400, () => speak(KIDS.praise[(Math.random() * KIDS.praise.length) | 0]));
  }
  function quit() {
    if (!g) return;
    silence();
    $('#noaudio').hidden = true;
    g = null;
    draw();
  }
  function draw() {
    stage.hidden = !g;
    document.body.classList.toggle('busy', !!g);
    if (!g) return void (stage.innerHTML = '');
    const s = g.s;
    if (s.t === 'end') {
      stage.innerHTML = `<main class="k-end"><div class="conf" aria-hidden="true">${Array.from({ length: 24 }, (_, i) => `<i style="left:${i * 4.2}%;--d:${((i * 7) % 10) / 10}s;--c:${['#ffd21f', '#d7263d', '#fff', '#8fd0dc'][i % 4]}"></i>`).join('')}</div><div class="in">${dog('yay')}${reads() ? '<h1>Bravo!</h1><p>Das hast du gut gemacht.</p>' : ''}<div class="k-two"><button class="cta alt" data-kid="play" data-x="${g.set.id}" aria-label="Noch einmal spielen">${ic.loop}${reads() ? 'Noch einmal' : ''}</button><button class="cta" data-kid="quit" aria-label="Zur Auswahl">${reads() ? 'Fertig' : ic.ok}</button></div></div></main>`;
      return;
    }
    const top = stage.querySelector('main')?.scrollTop || 0;
    stage.innerHTML = `<header>${btn('quit', '', ic.x, 'k-quit', 'Spiel beenden')}<span class="bar"><i style="width:${(g.i / g.steps.length) * 100}%"></i></span>${reads() ? '' : btn('help', '', dog(), 'k-help', 'Anleitung noch einmal hören')}</header><main><div class="in g-${s.t}">${reads() ? `<h2>${esc(KIDS.help[s.k][1])}</h2>` : ''}${GAMES[s.t].view(s)}</div></main>`;
    stage.querySelector('main').scrollTop = top;
  }
  function wobble(x) {
    const b = [...stage.querySelectorAll('[data-kid=tap]')].find(e => e.dataset.x === String(x));
    b?.classList.add('no');
  }

  // ---------- Eingaben ----------
  const DO = {
    hello: () => speak('bok'),
    play: x => start(x),
    quit() {
      quit();
      app.render();
    },
    next: () => forward(),
    help: () => prompt(true),
    again: () => speak(...[GAMES[g.s.t].ask?.(g.s)].flat()),
    say: x => speak(x),
    tap(x) {
      if (!g.s.hit) GAMES[g.s.t].tap?.(g.s, x);
    },
    remove(x) {
      if (armed !== x) armed = x;
      else {
        armed = null;
        change(x, { weg: true, name: '', done: {} });
      }
      app.render();
    }
  };
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-kid]');
    if (b && !b.disabled) DO[b.dataset.kid](b.dataset.x);
  });
  document.addEventListener('change', e => {
    const el = e.target;
    if (el.id === 'who') {
      const manage = el.value === '+';
      choose(manage ? null : el.value);
      app.go(manage ? 'mehr' : 'lernen');
      if (manage) $('#kinder').scrollIntoView();
    } else if (el.dataset.kidReads) {
      change(el.dataset.kidReads, { liest: el.checked });
      app.render();
    }
  });
  document.addEventListener('submit', e => {
    if (e.target.id !== 'kid-form') return;
    e.preventDefault();
    const name = $('#kid-name').value.trim();
    if (name) {
      add(name, $('#kid-reads').checked);
      $('#kid-name').value = '';
      $('#kid-reads').checked = false;
    }
    note = name ? `${name} ist oben in der Auswahl.` : 'Bitte gib einen Namen ein.';
    app.render();
    note = '';
  });

  return { kid, busy: () => !!g, picker, home, settings, quit, disarm: () => (armed = null) };
};
