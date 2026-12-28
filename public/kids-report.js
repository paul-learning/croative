// Lernübersicht in den Einstellungen: was die Kinder spielen, wie lange, was klappt und was noch Übung braucht.
// Wertet kid.log aus, die Form steht in store.js. Gefüllt wird es in kids.js. Die Kinder sehen davon nichts.
// Den Lernstand des Erwachsenen selbst zeigt own-report.js.
const createKidsReport = (KIDS, { esc, limit = 500, details = 80, render } = {}) => {
  // Was eine Aufgabe übt. Karten ansehen, Paare finden, Häuser merken und Knochen zählen sind nicht dabei:
  // Dort kann man nichts falsch machen oder es geht ums Gedächtnis.
  const SKILLS = [
    ['Hören und verstehen', ['ear', 'paint', 'bingo', 'shadow']],
    ['Organe und Gelenke erkennen', ['name', 'body']],
    ['Wissen', ['job', 'task', 'quiz', 'fact', 'gaps', 'order', 'detective']],
    ['Lesen und verstehen', ['read', 'riddle', 'odd', 'basket', 'monster', 'cat', 'truth', 'look', 'sort']],
    ['Von Deutsch nach §', ['trans']],
    ['Von § nach Deutsch', ['back']],
    ['Wörter schreiben', ['spell', 'write', 'cross', 'secret']],
    ['Sätze bauen', ['sentence']]
  ];
  const LANGS = KIDS.subjects;
  const skillOf = k => SKILLS.findIndex(([, kinds]) => kinds.includes(k));
  const skillName = (i, lang) => SKILLS[i][0].replace('§', LANGS[lang]);
  const plain = t => t.replace(/^(en|es|de):/, '').trim();

  const setOf = id =>
    id === 'own' ? { id, title: 'Eigene Wörter', lang: 'en', liest: true } : KIDS.sets.find(s => s.id === id);
  const langOf = set => set?.lang || 'hr';
  // Deutsche Bedeutung. Eigene Wörter gehen vor, dort kann eine andere stehen als im eingebauten Set.
  function german(kid, w) {
    const own = w.startsWith('en:') && kid.en?.w?.find(x => x[0] === plain(w));
    if (own) return own[1];
    if (Object.hasOwn(KIDS.words, w)) return KIDS.words[w][0];
    const text = [...KIDS.places, ...KIDS.sets.flatMap(s => s.sentences || [])].find(x => x[0] === w);
    if (text) return text[1];
    // Sachkunde: zur Quizfrage die Antwort, zum Satz, ob er stimmt
    const find = list => KIDS.sets.flatMap(s => s[list] || []).find(x => x[0] === w);
    const fact = find('facts'),
      steps = find('order');
    if (steps) return steps[1].join(', ');
    // Lücke: der ganze Satz dazu
    const gap = KIDS.sets.flatMap(s => s.gaps || []).find(x => x.includes(`[${w}]`));
    if (gap)
      return gap
        .match(/[^.]+\./g)
        .find(x => x.includes(`[${w}]`))
        .replace(/[[\]]/g, '')
        .trim();
    // Sortieren: die richtige Kiste
    const box = KIDS.sets
      .flatMap(s => s.sort || [])
      .flatMap(x => x[1])
      .find(x => x[2].includes(w));
    if (box) return box[0];
    return find('quiz')?.[1] || (fact ? (fact[1] ? 'stimmt' : 'stimmt nicht') : '');
  }

  // Auswertung für ein Kind und eine Sprache, ohne Bildschirm
  function summary(kid, lang, now) {
    const log = (kid.log || []).filter(x => setOf(x.s) && langOf(setOf(x.s)) === lang);
    const week = log.filter(x => x.t > now - 7 * 864e5);
    const start = new Date(now).setHours(0, 0, 0, 0); // heute seit Mitternacht
    const today = log.filter(x => x.t >= start);
    const seconds = rounds => rounds.reduce((a, x) => a + x.d, 0);
    const rate = results => ({ n: results.length, ok: results.filter(r => !r[2]).length });
    const results = log.flatMap(x => x.r).filter(r => skillOf(r[0]) >= 0);

    // „wie oft“ steht für alle Zeit in kid.done, auch von vor der Übersicht. Alles andere kommt aus den Runden.
    const mine = KIDS.sets.filter(s => langOf(s) === lang);
    const games = [...mine, ...(lang === 'en' ? [setOf('own')] : [])].map(set => {
      const rounds = log.filter(x => x.s === set.id),
        full = rounds.filter(x => x.e);
      return {
        id: set.id,
        title: set.title,
        liest: set.liest,
        locked: !!set.extra && !KIDS.playground(kid).includes(lang),
        times: Math.max(kid.done?.[set.id] || 0, full.length),
        stopped: rounds.length - full.length,
        seconds: seconds(rounds),
        ...rate(rounds.flatMap(x => x.r).filter(r => skillOf(r[0]) >= 0))
      };
    });
    const skills = SKILLS.map((_, i) => ({
      name: skillName(i, lang),
      ...rate(results.filter(r => skillOf(r[0]) === i))
    })).filter(s => s.n);

    // Je Wort und Fähigkeit: zweimal nacheinander ohne Fehler sitzt, sonst ist es nach einem Fehler zum Üben.
    // wrong und n zeigen, wie oft bei den letzten fünf Malen ein Fehler dabei war.
    const words = new Map();
    for (const [k, w, bad] of results) {
      if (!w) continue;
      const by = words.get(w) || words.set(w, new Map()).get(w);
      by.set(skillOf(k), [...(by.get(skillOf(k)) || []), bad > 0]);
    }
    const practise = [],
      solid = [];
    for (const [w, by] of words) {
      const weak = [...by]
        .filter(([, all]) => all.slice(-2).some(Boolean))
        .map(([i, all]) => [skillName(i, lang), all.slice(-5)])
        .map(([name, last]) => ({ name, wrong: last.filter(Boolean).length, n: last.length }));
      const word = { w: plain(w), de: german(kid, w) };
      if (weak.length) practise.push({ ...word, skills: weak, wrong: weak.reduce((a, x) => a + x.wrong, 0) });
      else if ([...by.values()].some(all => all.length > 1)) solid.push(word);
    }
    practise.sort((a, b) => b.wrong - a.wrong);
    return {
      rounds: log.length,
      seconds: seconds(log),
      today: { rounds: today.length, seconds: seconds(today) },
      week: { rounds: week.length, seconds: seconds(week) },
      since: kid.log?.[0]?.t,
      // Zu Ende gespielt, aber ohne Aufzeichnung: vor der Übersicht oder auf einem Gerät mit älterer App-Version
      // Sind die ältesten Runden schon weggefallen, lässt sich das nicht mehr sagen.
      untracked: kid.log?.length >= limit ? 0 : games.reduce((a, x) => a + x.times, 0) - log.filter(x => x.e).length,
      cut: kid.log?.length > details,
      played: games.filter(x => x.times || x.stopped),
      fresh: games.filter(x => !x.times && !x.stopped && x.liest === !!kid.liest && x.id !== 'own' && !x.locked),
      skills,
      practise,
      solid,
      recent: log
        .slice(-10)
        .reverse()
        .map(x => ({ ...x, title: setOf(x.s).title, ...rate(x.r.filter(r => skillOf(r[0]) >= 0)) }))
    };
  }

  // ---------- Anzeige ----------
  let kidId = null,
    lang = null; // null: die Sprache, in der das Kind zuletzt gespielt hat
  const time = s => {
    const m = Math.round(s / 60);
    if (!s) return '0 Min.';
    if (!m) return 'unter 1 Min.';
    return m < 60 ? `${m} Min.` : `${Math.floor(m / 60)} Std. ${m % 60} Min.`;
  };
  const day = (t, now) => {
    const d = new Date(t),
      ago = Math.round((new Date(now).setHours(12, 0, 0, 0) - new Date(t).setHours(12, 0, 0, 0)) / 864e5);
    const clock = d.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' });
    if (ago === 0 || ago === 1) return `${ago ? 'Gestern' : 'Heute'}, ${clock}`;
    return `${d.toLocaleDateString('de-DE', { weekday: 'short', day: 'numeric', month: 'numeric' })}, ${clock}`;
  };
  const rounds = n => (n === 1 ? '1 Runde' : `${n} Runden`);
  const first = x => (x.n ? `${x.ok} von ${x.n} auf Anhieb richtig` : '');
  const join = (...x) => x.filter(Boolean).join(' · ');
  const line = (title, text) => `<li><b>${esc(title)}</b><small>${esc(text)}</small></li>`;
  const more = (items, n, word) =>
    items.length > n
      ? `<ul>${items.slice(0, n).join('')}</ul><details><summary>${items.length - n} weitere ${word}</summary><ul>${items.slice(n).join('')}</ul></details>`
      : `<ul>${items.join('')}</ul>`;
  const choice = (attr, all, on) =>
    `<div class="r-pick">${all.map(([id, name]) => `<button data-${attr}="${esc(id)}" aria-pressed="${id === on}">${esc(name)}</button>`).join('')}</div>`;

  const latest = kid => {
    const last = kid.log?.findLast(x => setOf(x.s));
    if (last) return langOf(setOf(last.s));
    const done = Object.keys(kid.done || {});
    const langs = new Set(done.map(id => langOf(setOf(id))));
    return langs.size === 1 ? [...langs][0] : 'hr';
  };
  const RESTART =
    'Schließ dort die App einmal ganz, auch in der Liste der zuletzt benutzten Apps, und öffne sie neu. Dann zählt ab der nächsten Runde jedes Wort.';
  // „Noch üben“ steht immer da. Ist nichts zu üben, sagt der Text, warum.
  function toPractise(r, word) {
    if (!r.rounds)
      return `<p>Zu diesen Spielen gibt es noch keine Ergebnisse. Sie wurden vor dem Update gespielt oder auf einem Gerät, auf dem noch die alte Version der App offen war. ${RESTART}</p>`;
    const missing =
      r.untracked > 0
        ? `<p class="note">${r.untracked === 1 ? 'Ein Spiel wurde' : `${r.untracked} Spiele wurden`} ohne Ergebnisse gespielt, also vor dem Update oder mit einer alten Version der App.</p>`
        : '';
    if (!r.skills.length)
      return r.cut
        ? `<p>Keine aktuellen Ergebnisse. Behalten werden nur die der letzten ${details} Runden.</p>`
        : `<p>Noch keine Ergebnisse. In den bisherigen Runden kam keine Aufgabe zu Ende, bei der man etwas falsch machen kann.</p>${missing}`;
    if (!r.practise.length)
      return `<p>Gerade kein Wort. Alle bisher geübten klappten zuletzt ohne Fehler.</p>${missing}`;
    const often = r.practise.filter(x => x.wrong > 1),
      once = r.practise.filter(x => x.wrong < 2);
    return `<p class="note">Ein Wort verschwindet hier, sobald es zweimal nacheinander ohne Fehler klappt. Gezählt werden die letzten fünf Male.</p>${
      often.length ? `<h3>Öfter falsch</h3>${more(often.map(word), 10, 'öfter falsch')}` : ''
    }${once.length ? `<h3>Einmal falsch</h3>${more(once.map(word), 5, 'einmal falsch')}` : ''}${missing}`;
  }

  // Auswertung einer Person ohne Kopf. self: der Erwachsene selbst, der ohne Lesen spielt
  function body(kid, self) {
    const now = Date.now();
    // Die Fächer, die das Kind sieht, und was es früher schon gespielt hat
    const langs = Object.keys(LANGS).filter(
      x => KIDS.chosen(kid).includes(x) || summary(kid, x, now).played.length > 0
    );
    const shown = [lang, latest(kid)].find(x => langs.includes(x)) || langs[0];
    const r = summary(kid, shown, now);
    const all = langs.reduce((a, x) => a + summary(kid, x, now).today.seconds, 0);
    const other = langs
      .filter(x => x !== shown)
      .map(x => [x, summary(kid, x, now).practise.length])
      .filter(([, n]) => n);
    const code = `lang="${shown === 'sk' ? 'de' : shown}"`;
    const head =
      langs.length > 1
        ? choice(
            'rlang',
            langs.map(x => [x, LANGS[x]]),
            shown
          )
        : '';
    if (!r.played.length)
      return `${head}<p class="empty">Hier ${self ? 'hast du' : `hat ${esc(kid.name)}`} noch nichts gespielt.</p>`;
    const word = x =>
      `<li><b ${code}>${esc(x.w)}</b>${x.de ? ` ${esc(x.de)}` : ''}${x.skills ? `<small>${esc(x.skills.map(s => `${s.name}: ${s.wrong} von ${s.n} Mal falsch`).join(', '))}</small>` : ''}</li>`;
    return `${head}
    ${
      r.rounds
        ? `<dl class="r-sum"><div><dt>Heute</dt><dd>${time(r.today.seconds)}</dd><dd>${rounds(r.today.rounds)}${all > r.today.seconds ? `, in allen Fächern ${time(all)}` : ''}</dd></div><div><dt>Letzte 7 Tage</dt><dd>${time(r.week.seconds)}</dd><dd>${rounds(r.week.rounds)}</dd></div><div><dt>Insgesamt</dt><dd>${time(r.seconds)}</dd><dd>${rounds(r.rounds)}</dd></div></dl>`
        : ''
    }<p class="note">${
      r.since
        ? `Zeiten und Ergebnisse gibt es seit ${new Date(r.since).toLocaleDateString('de-DE')}.`
        : 'Zeiten und Ergebnisse erscheinen ab der nächsten Runde.'
    }${kid.log?.length > details ? ` Bei den Ergebnissen zählen die letzten ${details} Runden.` : ''}${self ? '' : ' Spielst du selbst im Profil deines Kindes, zählt das mit.'}</p>
    <h2>Noch üben</h2>${toPractise(r, word)}${other.map(([x, n]) => `<p class="note">${x === 'sk' ? 'In' : 'Auf'} ${LANGS[x]} gibt es ${n === 1 ? (x === 'sk' ? 'eine Aufgabe' : 'ein Wort') : `${n} ${x === 'sk' ? 'Aufgaben' : 'Wörter'}`} zum Üben, oben umschalten.</p>`).join('')}
    ${r.solid.length ? `<h2>Sitzt schon</h2><p class="note">Zuletzt zweimal nacheinander ohne Fehler.</p>${more(r.solid.map(word), 10, 'sitzen')}` : ''}
    ${
      r.skills.length
        ? `<h2>Was klappt wie gut?</h2><p class="note">Auf Anhieb richtig, also ohne Fehlversuch.</p>${r.skills
            .map(
              s =>
                `<div class="quest"><span>${esc(s.name)}<b>${s.ok} von ${s.n}</b></span><span class="bar"><i style="width:${(s.ok / s.n) * 100}%"></i></span></div>`
            )
            .join('')}`
        : ''
    }
    <h2>Gespielt</h2><ul>${r.played
      .map(x =>
        line(
          x.title,
          join(
            x.times && `${x.times}-mal zu Ende gespielt`,
            x.stopped && `${x.stopped}-mal abgebrochen`,
            x.seconds && time(x.seconds),
            first(x)
          )
        )
      )
      .join(
        ''
      )}</ul>${r.fresh.length ? `<p class="note">Noch nicht gespielt: ${esc(r.fresh.map(x => x.title).join(', '))}</p>` : ''}
    ${r.recent.length ? `<h2>Letzte Runden</h2><ul>${r.recent.map(x => line(x.title, join(day(x.t, now), time(x.d), first(x), !x.e && 'abgebrochen'))).join('')}</ul>` : ''}`;
  }
  // me: { id, name, view } der Erwachsene selbst. Kinder stehen vorn, denn wegen ihnen schaut man meistens hier hinein.
  // Fehlt me, lernt er selbst nicht.
  function view(all, me) {
    const people = [...(all || []).filter(k => !k.weg), ...(me ? [me] : [])],
      one = people.find(k => k.id === kidId) || people[0];
    if (!one) return '<div id="report"><p class="empty">Noch kein Kind angelegt.</p></div>';
    const names = people.map(k => [k.id, k.name]);
    return `<div id="report">${people.length > 1 ? choice('rkid', names, one.id) : ''}${one === me ? me.view() : body(one)}</div>`;
  }
  if (typeof document !== 'undefined')
    document.addEventListener('click', e => {
      const d = e.target.closest('[data-rkid],[data-rlang]')?.dataset;
      if (!d) return;
      if (d.rkid) [kidId, lang] = [d.rkid, null];
      else lang = d.rlang;
      render();
    });
  return { summary, view, body, time, SKILLS };
};
