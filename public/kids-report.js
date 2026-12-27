// Lernübersicht der Kinder in der Verwaltung: was sie spielen, wie lange, was klappt und was noch Übung braucht.
// Wertet kid.log aus, die Form steht in store.js. Gefüllt wird es in kids.js. Die Kinder sehen davon nichts.
const createKidsReport = (KIDS, { esc, details, render } = {}) => {
  // Was eine Aufgabe übt. Karten ansehen, Paare finden, Häuser merken und Knochen zählen sind nicht dabei:
  // Dort kann man nichts falsch machen oder es geht ums Gedächtnis.
  const SKILLS = [
    ['Hören und verstehen', ['ear', 'paint']],
    ['Lesen und verstehen', ['read', 'riddle', 'odd', 'basket', 'monster', 'cat', 'truth', 'look']],
    ['Von Deutsch nach §', ['trans']],
    ['Von § nach Deutsch', ['back']],
    ['Wörter schreiben', ['spell', 'write']],
    ['Sätze bauen', ['sentence']]
  ];
  const LANGS = { hr: 'Kroatisch', en: 'Englisch' };
  const skillOf = k => SKILLS.findIndex(([, kinds]) => kinds.includes(k));
  const skillName = (i, lang) => SKILLS[i][0].replace('§', LANGS[lang]);
  const plain = t => t.replace(/^en:/, '').trim();

  const setOf = id =>
    id === 'own' ? { id, title: 'Eigene Wörter', lang: 'en', liest: true } : KIDS.sets.find(s => s.id === id);
  const langOf = set => (set?.lang === 'en' ? 'en' : 'hr');
  // Deutsche Bedeutung. Eigene Wörter gehen vor, dort kann eine andere stehen als im eingebauten Set.
  function german(kid, w) {
    const own = w.startsWith('en:') && kid.en?.w?.find(x => x[0] === plain(w));
    if (own) return own[1];
    if (Object.hasOwn(KIDS.words, w)) return KIDS.words[w][0];
    const text = [...KIDS.places, ...KIDS.sets.flatMap(s => s.sentences || [])].find(x => x[0] === w);
    return text?.[1] || '';
  }

  // Auswertung für ein Kind und eine Sprache, ohne Bildschirm
  function summary(kid, lang, now) {
    const log = (kid.log || []).filter(x => setOf(x.s) && langOf(setOf(x.s)) === lang);
    const week = log.filter(x => x.t > now - 7 * 864e5);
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

    // Je Wort und Fähigkeit zählen die letzten beiden Male: zweimal ohne Fehler sitzt, ein Fehler heißt üben.
    const words = new Map();
    for (const [k, w, bad] of results) {
      if (!w) continue;
      const by = words.get(w) || words.set(w, new Map()).get(w);
      by.set(skillOf(k), [...(by.get(skillOf(k)) || []), bad]);
    }
    const practise = [],
      solid = [];
    for (const [w, by] of words) {
      const last = [...by].map(([skill, bads]) => [skill, bads.slice(-2)]);
      const weak = last.filter(([, two]) => two.some(Boolean));
      const word = { w: plain(w), de: german(kid, w) };
      if (weak.length)
        practise.push({
          ...word,
          skills: weak.map(([i]) => skillName(i, lang)),
          bad: weak.flatMap(([, two]) => two).reduce((a, b) => a + b, 0)
        });
      else if (last.some(([, two]) => two.length > 1)) solid.push(word);
    }
    practise.sort((a, b) => b.bad - a.bad);
    return {
      rounds: log.length,
      seconds: seconds(log),
      week: { rounds: week.length, seconds: seconds(week) },
      since: kid.log?.[0]?.t,
      played: games.filter(x => x.times || x.stopped),
      fresh: games.filter(x => !x.times && !x.stopped && x.liest === !!kid.liest && x.id !== 'own'),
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
    lang = 'hr';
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

  function view(all) {
    const kids = (all || []).filter(k => !k.weg),
      now = Date.now();
    if (!kids.length) return '<p>Noch kein Kind angelegt. Das geht in den Einstellungen unter „Kinder“.</p>';
    const kid = kids.find(k => k.id === kidId) || kids[0];
    // Englisch gibt es nur für Kinder, die lesen, oder wenn schon etwas davon gespielt wurde
    const both = kid.liest || summary(kid, 'en', now).played.length > 0;
    const shown = both ? lang : 'hr';
    const r = summary(kid, shown, now);
    const code = `lang="${shown}"`;
    const head = `<div id="report">${
      kids.length > 1
        ? choice(
            'rkid',
            kids.map(k => [k.id, k.name]),
            kid.id
          )
        : `<h2>${esc(kid.name)}</h2>`
    }${both ? choice('rlang', Object.entries(LANGS), shown) : ''}`;
    if (!r.played.length) return `${head}<p class="empty">Hier hat ${esc(kid.name)} noch nichts gespielt.</p></div>`;
    const word = x =>
      `<li><b ${code}>${esc(x.w)}</b>${x.de ? ` ${esc(x.de)}` : ''}${x.skills ? `<small>${esc(x.skills.join(', '))}</small>` : ''}</li>`;
    return `${head}
    ${
      r.rounds
        ? `<dl class="r-sum"><div><dt>Letzte 7 Tage</dt><dd>${time(r.week.seconds)}</dd><dd>${rounds(r.week.rounds)}</dd></div><div><dt>Insgesamt</dt><dd>${time(r.seconds)}</dd><dd>${rounds(r.rounds)}</dd></div></dl>`
        : ''
    }<p class="note">${
      r.since
        ? `Zeiten und Ergebnisse gibt es seit ${new Date(r.since).toLocaleDateString('de-DE')}.`
        : 'Zeiten und Ergebnisse erscheinen ab der nächsten Runde.'
    }${kid.log?.length > details ? ` Bei den Ergebnissen zählen die letzten ${details} Runden.` : ''} Spielst du selbst im Profil deines Kindes, zählt das mit.</p>
    ${
      r.skills.length
        ? `<h2>Was klappt wie gut?</h2><p class="note">Auf Anhieb richtig, also ohne Fehlversuch.</p>${r.skills
            .map(
              s =>
                `<div class="quest"><span>${esc(s.name)}<b>${s.ok} von ${s.n}</b></span><span class="bar"><i style="width:${(s.ok / s.n) * 100}%"></i></span></div>`
            )
            .join('')}
    <h2>Noch üben</h2>${r.practise.length ? `<p class="note">Bei den letzten zwei Malen war ein Fehler dabei.</p>${more(r.practise.map(word), 10, 'zum Üben')}` : '<p>Gerade kein Wort. Alle bisher geübten klappten zuletzt ohne Fehler.</p>'}
    <h2>Sitzt schon</h2>${r.solid.length ? `<p class="note">Zuletzt zweimal nacheinander ohne Fehler.</p>${more(r.solid.map(word), 10, 'sitzen')}` : '<p>Noch nichts. Dafür muss ein Wort zweimal nacheinander ohne Fehler klappen.</p>'}`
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
    ${r.recent.length ? `<h2>Letzte Runden</h2><ul>${r.recent.map(x => line(x.title, join(day(x.t, now), time(x.d), first(x), !x.e && 'abgebrochen'))).join('')}</ul>` : ''}</div>`;
  }
  if (typeof document !== 'undefined')
    document.addEventListener('click', e => {
      const d = e.target.closest('[data-rkid],[data-rlang]')?.dataset;
      if (!d) return;
      if (d.rkid) kidId = d.rkid;
      else lang = d.rlang;
      render();
    });
  return { summary, view, SKILLS };
};
