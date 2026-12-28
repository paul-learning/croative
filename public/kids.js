// Bereich für die Kinder: Auswahl oben, Startseite, Spiele und die Verwaltung in den Einstellungen.
// Bewusst ohne Punkte, Serie, Herzen und Münzen. Falsch tippen kostet nichts, nach zwei Versuchen gibt es einen Tipp.
// Die Kinder stehen im Lernstand unter S.kids (siehe store.js). Alles andere in S bleibt unberührt.
// app: { esc, ic, dog, say, hush, beep, state, save, render, go, ownName, courses, alone } aus app.js
const createKids = app => {
  const { esc, ic, dog } = app;
  const { build, plain, chars, code, english, shuffle, written, hint, wrongArticle } = createKidsGames(KIDS);
  const $ = s => document.querySelector(s);
  const LONGEST = 8000; // so lange darf eine Aufnahme samt Laden dauern
  const KEY = 'hr-kind'; // nur für diese Sitzung: Ein neuer Start beginnt immer beim eigenen Konto
  const stage = document.body.appendChild(Object.assign(document.createElement('div'), { id: 'kids', hidden: true }));

  // Lernt der Erwachsene selbst ohne Lesen (opts.ohne), spielt er dieselben Spiele. Seine Runden stehen auch in S.kids,
  // unter „ich-“ und der Nummer des Neuanfangs, damit „Von vorn beginnen“ sie mit leert. Er ist aber nie ein Kind.
  const isSelf = k => k.id.startsWith('ich-');
  const list = () => (app.state().kids || []).filter(k => !k.weg && !isSelf(k));
  // make: beim Nachsehen für die Lernübersicht soll kein leerer Eintrag entstehen
  function self(make = true) {
    const S = app.state(),
      id = 'ich-' + (S.epoch || 0);
    let k = (S.kids ||= []).find(x => x.id === id);
    if (!k) {
      k = { id, name: '', liest: false, t: Date.now(), done: {} };
      if (make) S.kids.push(k);
    }
    return k;
  }
  const chosen = k => (isSelf(k) ? app.courses() : KIDS.chosen(k));
  // Der Spielplatz (extra) gehört dazu, wenn er für das Fach freigeschaltet ist. Erwachsene haben keinen.
  function visible(kid) {
    const open = isSelf(kid) ? [] : KIDS.playground(kid);
    return KIDS.sets.filter(s => s.liest === !!kid.liest && (!s.extra || open.includes(s.lang || 'hr')));
  }
  // Welche Fächer es gibt, steht je Kind in den Einstellungen (KIDS.chosen). Welches offen ist, merkt sich das Gerät.
  const LANG = 'hr-kind-sprache-';
  function lang(kid) {
    const all = chosen(kid);
    try {
      const x = localStorage.getItem(LANG + kid.id);
      return all.includes(x) ? x : all[0];
    } catch {
      return all[0];
    }
  }
  // Eigene englische Wörter aus den Einstellungen als weiteres Set. Jede Runde nimmt acht davon.
  const OWN_MIN = 4;
  const ownWords = kid => kid?.en?.w || [];
  // Schlüssel in KIDS.words ist „en:dog “ mit Leerzeichen am Ende: So bleiben die eingebauten Wörter, wie sie sind,
  // auch wenn dort eine andere Übersetzung steht. plain entfernt es für Anzeige und Aufnahme.
  function ownSet(kid) {
    // Je deutscher Bedeutung nur ein Wort, sonst gäbe es zwei richtige Antworten. Beim Schreiben gelten alle.
    const german = new Map();
    for (const [w, de] of shuffle(ownWords(kid))) {
      const same = german.get(de.toLowerCase());
      if (same) {
        KIDS.words[same][2].push(w);
        continue;
      }
      const known = KIDS.words['en:' + w];
      const pic = known?.[0].toLowerCase() === de.toLowerCase() ? known[1] : null;
      KIDS.words[`en:${w} `] = [de, pic, []];
      german.set(de.toLowerCase(), `en:${w} `);
    }
    if (german.size < OWN_MIN) return null;
    return {
      id: 'own',
      liest: true,
      lang: 'en',
      title: 'Eigene Wörter',
      hr: 'My words',
      icon: ['📝', '💬'],
      w: [...german.values()].slice(0, 8),
      spiele: [['cards'], ['memo'], ['trans', 2], ['back', 3], ['spell', 2], ['write', 4]]
    };
  }
  let active = null, // id des Kindes, null ist das eigene Konto
    // laufende Runde: { set, steps, i, s: Aufgabe samt Spielstand, und für die Lernübersicht
    //   t: Beginn, ms: Spielzeit, last: letzte Eingabe, res: Ergebnisse, over: zu Ende gespielt }
    g = null,
    talk = 0,
    free = () => {},
    armed = null, // Kind, dessen „Entfernen“ einmal angetippt wurde
    note = '';
  try {
    active = sessionStorage.getItem(KEY);
  } catch {}
  const kidById = id => list().find(k => k.id === id) || null;
  const child = () => kidById(active);
  const kid = () => child() || (app.alone() ? self() : null);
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
    window.speechSynthesis?.cancel();
    for (const t of texts.filter(Boolean)) {
      // Wird eine Aufnahme von der nächsten verdrängt, meldet der Spieler nie ihr Ende. free beendet dann das Warten.
      // Nach LONGEST geht es auch weiter, wenn das Netz hängt.
      let timer;
      await Promise.race([
        AUDIO[clip(t)] ? app.say(clip(t), false, true) : device(t),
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
  const clip = t => (english(t) ? 'en:' + plain(t) : t);
  // Eigene Wörter und deutsche Texte ohne Aufnahme spricht die Stimme des Geräts.
  function device(t) {
    app.hush();
    if (code(t) === 'hr' || !window.speechSynthesis) return;
    return new Promise(ok => {
      const u = new SpeechSynthesisUtterance(plain(t));
      u.lang = english(t) ? 'en-GB' : 'de-DE';
      u.rate = 0.85;
      u.onend = u.onerror = ok;
      speechSynthesis.speak(u);
    });
  }
  const silence = () => {
    talk++;
    free();
    window.speechSynthesis?.cancel();
    app.hush();
  };
  // Nur ausführen, wenn noch dieselbe Aufgabe läuft
  const later = (s, ms, f) => setTimeout(() => g?.s === s && f(), ms);

  // ---------- Bilder ----------
  function img(w) {
    const [de, p] = KIDS.words[w];
    if (!p) return `<span class="k-word">${esc(de)}</span>`;
    if (Array.isArray(p)) return KidsArt.wear(...p);
    if (typeof p === 'number' && code(w) !== 'hr' && reads()) return `<span class="k-dig">${p}</span>`;
    if (typeof p === 'number') return `<span class="k-n n${p}">${'<i>🍎</i>'.repeat(p)}</span>`;
    if (p[0] === '#') return `<span class="k-blob" style="--c:${p}"></span>`;
    if (p[0] === '@') return KidsArt.thing(p.slice(1));
    return `<span class="k-e">${p}</span>`;
  }
  const hr = t => `<b lang="${code(t)}">${esc(plain(t))}</b>`;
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
  const home = () => `<header>${picker()}</header>${board()}`;
  // extra: Hinweis über den Spielen, für Erwachsene ohne Lesen
  function board(extra = '') {
    const k = kid(),
      now = lang(k),
      own = now === 'en' && ownSet(k);
    const all = [...visible(k).filter(s => (s.lang || 'hr') === now), ...(own ? [own] : [])];
    // Wer noch nicht liest, tippt auf Fahnen statt auf Wörter
    const subjects = chosen(k);
    const tab = x =>
      k.liest ? btn('lang', x, KIDS.subjects[x]) : btn('lang', x, KidsArt.flag(x), 'k-flag', KIDS.subjects[x]);
    const tabs =
      subjects.length > 1
        ? `<div class="k-lang" role="group" aria-label="Fach">${subjects.map(tab).join('')}</div>`.replace(
            `data-x="${now}"`,
            '$& aria-pressed="true"'
          )
        : '';
    const isle = s =>
      btn(
        'play',
        s.id,
        `<span class="k-icon">${s.icon.map(e => `<i>${e[0] === '@' ? KidsArt.thing(e.slice(1)) : e}</i>`).join('')}</span>${s.liest ? `<b>${esc(s.title)}</b><small lang="${now === 'sk' ? 'de' : now}">${esc(s.hr)}</small>` : ''}${k.done?.[s.id] ? `<span class="k-paw">${KidsArt.paw}</span>` : ''}`,
        '',
        s.liest ? '' : s.title
      );
    const isles = list => `<div class="k-isles">${list.map(isle).join('')}</div>`;
    // Spielplatz: dieselben Inhalte in anderer Form. Er steht oben, sobald alles andere gespielt ist.
    const base = all.filter(s => !s.extra),
      extras = all.filter(s => s.extra);
    // Wer noch nicht liest, sieht Bilder als Überschrift
    const area = (name, pic) =>
      `<h2 class="k-area">${k.liest ? name : `<span role="img" aria-label="${name}">${pic}</span>`}</h2>`;
    const parts = [isles(base), extras.length ? area('Spielplatz', '🎠') + isles(extras) : ''];
    if (extras.length && base.every(s => k.done?.[s.id])) parts.reverse().splice(1, 0, area('Lernspiele', '🎓'));
    return `<main class="k-home"><div class="in">${extra}<div class="k-hello"><button data-kid="hello" data-x="" aria-label="Pjega sagt Hallo">${dog('yay')}</button><h1>${{ hr: 'Bok', es: '¡Hola', en: 'Hello', sk: 'Hallo' }[now]}, ${esc(k.name || app.ownName())}!</h1></div>${tabs}${parts.join('')}</div></main>`;
  }

  // Startseite eines Kontos, in dem nur Kinder lernen: Wer ist dran?
  function hub() {
    const all = list();
    return `<div class="k-hello">${dog('yay')}<h1>${all.length ? 'Wer lernt heute?' : 'Wer lernt hier?'}</h1></div>${all
      .map(k => btn('open', k.id, `<b>${esc(k.name)}</b><b aria-hidden="true">›</b>`, 'k-open'))
      .join('')}${
      all.length ? '' : '<p>Noch ist kein Kind angelegt.</p>'
    }<div class="setup-more"><button class="plain" id="hub-kinder" data-tab="mehr/kinder">${all.length ? 'Kinder verwalten' : 'Kind anlegen'}</button><button class="plain" id="hub-inhalte" data-tab="mehr/inhalte">Selbst mitlernen</button></div>`;
  }

  // ---------- Verwaltung in den Einstellungen ----------
  function settings() {
    // Beim Neuzeichnen behalten, was schon eingetippt ist
    const typed = $('#kid-name')?.value || '',
      checked = $('#kid-reads')?.checked;
    return `<p>Eigene Spiele ohne Punkte und Serie. Oben links wechselst du zwischen dir und den Kindern.</p>${list()
      .map(k => {
        const own = visible(k).filter(s => KIDS.chosen(k).includes(s.lang || 'hr')),
          n = own.filter(s => k.done?.[s.id]).length;
        return `<div class="k-row"><b>${esc(k.name)}</b><small>${n} von ${own.length} Spielen ausprobiert</small><label class="sw">Kann schon lesen<input type="checkbox" data-kid-reads="${esc(k.id)}" ${k.liest ? 'checked' : ''}></label>${subjectBoxes(k)}${k.liest ? ownForm(k) : ''}${btn('remove', k.id, armed === k.id ? 'Wirklich entfernen? Noch einmal tippen' : 'Entfernen', 'plain')}</div>`;
      })
      .join(
        ''
      )}<form id="kid-form"><label for="kid-name">Name des Kindes, ein Spitzname reicht</label><input id="kid-name" maxlength="20" autocomplete="off" value="${esc(typed)}"><label class="sw">Kann schon lesen<input type="checkbox" id="kid-reads" ${checked ? 'checked' : ''}></label><button class="plain">Kind hinzufügen</button><p id="kid-note" role="status">${esc(note)}</p></form>`;
  }
  // Fächer dieses Kindes zum Ankreuzen. Eins bleibt immer an.
  function subjectBoxes(k) {
    const on = KIDS.chosen(k);
    const all = Object.entries(KIDS.subjects).filter(([x]) => k.liest || KIDS.noText.includes(x));
    return `<fieldset class="k-pick k-fach"><legend>Fächer</legend>${all
      .map(
        ([x, name]) =>
          `<label><input type="checkbox" data-kid-fach="${x}" data-of="${esc(k.id)}" ${on.includes(x) ? 'checked' : ''} ${on.length === 1 && on[0] === x ? 'disabled' : ''}>${name}</label>`
      )
      .join('')}</fieldset>${playgroundBoxes(k)}`;
  }
  // Spielplatz je gewähltem Fach freischalten
  function playgroundBoxes(k) {
    const open = KIDS.playground(k);
    return `<fieldset class="k-pick k-unlock"><legend>Spielplatz freischalten</legend><p class="note">Zusätzliche Spiele mit denselben Wörtern und Themen. Ohne Häkchen sieht das Kind sie nicht.</p>${KIDS.chosen(
      k
    )
      .map(
        x =>
          `<label><input type="checkbox" data-kid-spiel="${x}" data-of="${esc(k.id)}" ${open.includes(x) ? 'checked' : ''}>${KIDS.subjects[x]}</label>`
      )
      .join('')}</fieldset>`;
  }
  function unlock(el) {
    const k = kidById(el.dataset.of),
      x = el.dataset.kidSpiel;
    // Fächer, die gerade abgewählt sind, behalten ihre Einstellung
    const before = (k.spiel?.w || KIDS.playground({ ...k, fach: null })).filter(y => y !== x);
    change(k.id, { spiel: { t: Date.now(), w: el.checked ? [...before, x] : before } });
    app.render();
    document.querySelector(`[data-kid-spiel="${x}"][data-of="${CSS.escape(k.id)}"]`)?.focus();
  }
  // Für die Seite „Lerninhalte“ in den Einstellungen
  const subjects = () =>
    list()
      .map(k => `<div class="k-row"><b>${esc(k.name)}</b>${subjectBoxes(k)}</div>`)
      .join('');
  function pickSubject(el) {
    const k = kidById(el.dataset.of),
      x = el.dataset.kidFach;
    // Was gerade nicht zu sehen ist, weil das Kind noch nicht liest, bleibt gewählt
    const hidden = (k.fach?.w || Object.keys(KIDS.subjects)).filter(y => !k.liest && !KIDS.noText.includes(y));
    const before = [...KIDS.chosen(k), ...hidden];
    change(k.id, {
      fach: { t: Date.now(), w: el.checked ? [...new Set([...before, x])] : before.filter(y => y !== x) }
    });
    app.render();
    document.querySelector(`[data-kid-fach="${x}"][data-of="${CSS.escape(k.id)}"]`)?.focus();
  }
  // Eigene Wörter: eine Zeile je Wort, „dog = Hund“
  function ownForm(k) {
    const el = $(`[data-kid-own="${CSS.escape(k.id)}"]`);
    const saved = ownWords(k)
      .map(x => x.join(' = '))
      .join('\n');
    let typed = null;
    if (el && el.value !== el.defaultValue) {
      // Kamen beim Tippen Wörter von einem anderen Gerät an, dazuschreiben. Sonst löschte das Speichern sie.
      const before = el.defaultValue.split('\n');
      const fresh = saved.split('\n').filter(x => x && !before.includes(x) && !el.value.split('\n').includes(x));
      typed = [el.value.trimEnd(), ...fresh].join('\n');
      if (!fresh.length) typed = el.value;
    }
    // Der gespeicherte Text ist der Ausgangswert, Getipptes kommt nach dem Zeichnen wieder hinein
    if (typed !== null) queueMicrotask(() => ($(`[data-kid-own="${CSS.escape(k.id)}"]`).value = typed));
    return `<form class="k-own"><label for="own-${esc(k.id)}">Eigene Englisch-Wörter</label><p class="note">Ein Wort pro Zeile, zum Beispiel: window = Fenster. Ab ${OWN_MIN} Wörtern erscheint im Englisch-Bereich das Spiel „Eigene Wörter“.</p><textarea id="own-${esc(k.id)}" data-kid-own="${esc(k.id)}" rows="5" autocapitalize="none" spellcheck="false">\n${esc(saved)}</textarea><button class="plain">Wörter speichern</button><p role="status">${ownNote.id === k.id ? esc(ownNote.text) : ''}</p></form>`;
  }
  let ownNote = {};
  function saveOwn(el) {
    const id = el.dataset.kidOwn,
      list = new Map(),
      bad = [];
    for (const line of el.value.split('\n').map(x => x.trim().replace(/\s+/g, ' '))) {
      if (!line) continue;
      const [w, de, more] = line.split(/ ?= ?/);
      if (!w || !de || more !== undefined || line.length > 80 || !/[\p{L}\p{N}]/u.test(w)) bad.push(line);
      else list.set(w.toLowerCase(), [w, de]);
    }
    if (bad.length) {
      ownNote = {
        id,
        text: `Noch nicht gespeichert. Bitte kurz und als „Englisch = Deutsch“ schreiben: ${bad.join(', ')}`
      };
      app.render();
      ownNote = {};
      return;
    }
    change(id, { en: { t: Date.now(), w: [...list.values()] } });
    el.value = el.defaultValue; // sonst gälte das Getippte noch als ungespeichert
    const few = list.size >= OWN_MIN && !ownSet(kidById(id));
    ownNote = {
      id,
      text: `${list.size === 1 ? '1 Wort' : list.size + ' Wörter'} gespeichert.${few ? ` Für das Spiel braucht es ${OWN_MIN} mit verschiedener Bedeutung.` : ''}`
    };
    app.render();
    ownNote = {};
  }
  const change = (id, x) => {
    const k = list().find(y => y.id === id);
    if (!k) return;
    Object.assign(k, x, { t: Date.now() });
    app.save();
  };
  // fach: gewählte Fächer aus der Einrichtung, sonst alle
  let latest = 0;
  function add(name, liest, fach) {
    const now = (latest = Math.max(Date.now(), latest + 1)); // mehrere auf einmal bleiben in ihrer Reihenfolge
    // Mit der Zeit vorne bleiben die Kinder auf jedem Gerät in der Reihenfolge, in der sie angelegt wurden.
    const id = now.toString(36) + Math.random().toString(36).slice(2, 6);
    (app.state().kids ||= []).push({
      id,
      name,
      liest,
      t: now,
      done: {},
      spiel: { t: now, w: [] }, // der Spielplatz ist erst einmal gesperrt
      ...(fach ? { fach: { t: now, w: fach } } : {})
    });
    app.save();
  }

  // ---------- Spiele ----------
  // init: Spielstand ergänzen. view: Inhalt. ask: was gesprochen wird. tap: Antwort.
  // own: Die Aufgabe hat einen eigenen Weiter-Knopf und geht nicht von selbst weiter.
  // item: Wort oder Satz, um den es geht, '' ohne bestimmtes Wort. Fehlt es, zählt die Aufgabe nicht für die Übersicht.
  const opt = (s, x, body, label) =>
    btn('tap', x, body, `k-card ${s.out?.includes(x) ? 'out' : ''} ${s.hit === x ? 'hit' : ''}`, label, !!s.hit);
  const next = (show = true) =>
    show ? `<button class="cta k-next" data-kid="next" aria-label="Weiter">${reads() ? 'Weiter' : ARROW}</button>` : '';
  const ARROW =
    '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15M13 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="3.500" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  // misses steuert die Hilfe und beginnt bei manchen Spielen nach jedem Treffer neu, bad zählt für die Lernübersicht.
  function oops(s) {
    s.misses = (s.misses || 0) + 1;
    s.bad = (s.bad || 0) + 1;
  }
  // Merkt sich für die Lernübersicht, ob w auf Anhieb richtig war. Das Kind bekommt davon nichts zu sehen.
  function grade(s, w, bad = s.bad || 0) {
    const heard = s.listen || (s.t === 'basket' && !s.read);
    g.res.push([heard ? 'ear' : s.skill || s.k, english(w) ? 'en:' + plain(w) : w, bad]);
    s.bad = 0;
  }
  function miss(x) {
    const s = g.s;
    s.out = [...(s.out || []), x];
    oops(s);
    draw();
  }
  function hit(x, text, wait = 700) {
    const s = g.s;
    s.hit = x;
    const item = GAMES[s.t].item?.(s);
    if (item !== undefined) grade(s, item);
    app.beep(true);
    draw();
    // Erst den Klang, dann das Wort, dann weiter. Ohne Ton geht es nach der Pause trotzdem weiter.
    later(s, 350, async () => {
      await speak(text); // auch wenn das Kind inzwischen auf den Lautsprecher tippt, geht es danach weiter
      if (!GAMES[s.t].own?.(s)) later(s, wait, forward);
    });
  }
  // Antwortkarte bei pick
  function face(s, w) {
    if (s.show === 'pic') return img(w);
    const pic = (s.show === 'both' || (s.hit && !s.pic)) && KIDS.words[w][1] ? img(w) : '';
    return pic + (s.show === 'de' ? `<b>${esc(KIDS.words[w][0])}</b>` : hr(w));
  }
  // Selbst schreiben, für write und cross: erst Buchstaben als Hilfe, dann das ganze Wort zum Abschreiben
  function spelling(s, word) {
    const help =
      s.misses > 1
        ? `<p class="k-text">${ear('Vorlesen')}${hr(word)}</p><p class="k-de">Schreib es ab.</p>`
        : s.misses && s.article
          ? '<p class="k-de">Das Wort stimmt. Heißt es der, die oder das?</p>'
          : s.misses
            ? `<p class="k-hint" lang="${code(word)}" aria-label="Hilfe">${s.hint.map(c => `<span>${esc(c)}</span>`).join('')}</p>`
            : '';
    return `${help}<form class="k-write"><input id="k-word" lang="${code(word)}" aria-label="${{ en: 'Englisches Wort', es: 'Spanisches Wort', hr: 'Kroatisches Wort' }[code(word)] || 'Wort'}" maxlength="80" autocomplete="off" autocorrect="off" autocapitalize="none" spellcheck="false" enterkeyhint="done" value="${esc(s.typed || '')}"><button class="cta">Fertig</button></form>`;
  }
  function misspelt(s, word, typed) {
    oops(s);
    s.hint = hint(word, typed);
    s.article = wrongArticle(word, typed);
    // Beim ersten Mal verbessern, danach steht das Wort da und wird frisch abgeschrieben
    s.typed = s.misses > 1 ? '' : typed;
    if (s.misses === 2) speak(word);
  }
  // Nach einem Bildwechsel kurz nichts annehmen, sonst beantwortet ein Doppeltipp schon die nächste Frage
  function calm(s) {
    s.calm = true;
    later(s, 400, () => (s.calm = false));
  }
  const same = (a, b) => a[0] === b[0] && a[1] === b[1];
  // Klasse a trägt immer die Lösung. Sichtbar wird sie erst mit tipp.
  const tipp = s => (s.misses > 1 && !s.hit ? 'tipp' : '');
  const GAMES = {
    cards: {
      init: s => ({ seen: [], w: s.w }),
      view: s =>
        `<div class="k-grid ${reads() && s.w.length > 6 ? 'three' : ''}">${s.w.map(w => btn('tap', w, img(w) + (reads() ? hr(w) + (KIDS.words[w][1] ? `<small>${esc(KIDS.words[w][0])}</small>` : '') : ''), `k-card ${s.seen.includes(w) ? 'seen' : ''}`, KIDS.words[w][0])).join('')}</div>${next(s.seen.length === s.w.length)}`,
      tap(s, w) {
        if (!s.seen.includes(w)) s.seen.push(w);
        draw();
        speak(w);
      }
    },
    pick: {
      item: s => s.a,
      ask: s => s.say,
      own: s => !!s.text && !!s.de,
      view: s => `${s.pic ? `<div class="k-pic">${img(s.pic)}</div>${KIDS.words[s.pic][1] && (!s.bare || s.hit) ? `<p class="k-ask">${esc(KIDS.words[s.pic][0])}</p>` : ''}` : ''}${s.text ? `<p class="k-text">${s.say ? ear('Vorlesen') : ''}${hr(s.text)}</p>` : s.say ? ear() : ''}${s.hit && s.de ? `<p class="k-de">${esc(s.de)}</p>` : ''}
        <div class="k-grid ${s.shadow ? 'three shadow' : ''} ${s.show !== 'pic' ? 'texts' : ''} ${s.misses > 1 && !s.hit ? 'tipp' : ''}">${s.opts.map(w => opt(s, w, face(s, w), s.show === 'pic' ? KIDS.words[w][0] : '').replace('k-card', w === s.a ? 'k-card a' : 'k-card')).join('')}</div>${next(!!s.hit && GAMES.pick.own(s))}`,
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
          oops(s);
          draw();
          return (wobble(w), speak(w, s.order[s.n]));
        }
        s.colors[s.n++] = KIDS.words[w][1];
        grade(s, w);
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
          oops(s);
          draw();
          wobble(w);
          return speak(w, ...GAMES.basket.ask(s));
        }
        s.misses = 0;
        // Welches Wort beim Fehlgriff gemeint war, steht nur fest, wenn bloß noch eins fehlt
        if (s.bad && s.want.length - s.in.length > 1) grade(s, '');
        grade(s, w);
        s.in.push(w);
        if (s.in.length === s.want.length) return hit(w, w);
        app.beep(true);
        draw();
        speak(w);
      }
    },
    build: {
      item: s => s.say,
      init: () => ({ used: [] }),
      own: () => true,
      ask: s => (s.gap ? '' : s.say),
      view: s => {
        const done = s.used.length === s.parts.length;
        return `<div class="k-pic">${img(s.pic)}</div><p class="k-de">${KIDS.words[s.pic][1] || s.gap ? esc(s.de) : ''} ${s.gap ? '' : ear()}</p><div class="k-slots ${s.gap ? 'long' : ''} ${done ? 'ok' : ''}" lang="${code(s.say)}">${s.parts.map((p, i) => `<span>${i < s.used.length ? esc(p) : ''}</span>`).join('')}</div>${done ? next() : `<div class="k-tiles ${s.misses > 1 ? 'tipp' : ''}" lang="${code(s.say)}">${s.tiles.map((t, i) => btn('tap', i, esc(t), t === s.parts[s.used.length] ? 'a' : '', '', s.used.includes(i))).join('')}</div>`}`;
      },
      tap(s, x) {
        if (s.tiles[+x] !== s.parts[s.used.length]) {
          oops(s);
          draw();
          return wobble(x);
        }
        s.used.push(+x);
        s.misses = 0;
        if (s.used.length === s.parts.length) hit('fertig', s.say);
        else draw();
      }
    },
    write: {
      item: s => (s.again ? undefined : s.word), // gerade erst abgeschrieben, das zählt nicht noch einmal
      own: () => true,
      view: s => {
        const [de, pic] = KIDS.words[s.word];
        return `<div class="k-pic">${img(s.word)}</div>${pic ? `<p class="k-ask">${esc(de)}</p>` : ''}${
          s.hit ? `<p class="k-text">${ear('Vorlesen')}${hr(s.word)}</p>${next()}` : spelling(s, s.word)
        }`;
      },
      ask: s => (s.hit || s.misses > 1 ? s.word : ''),
      type(s, typed) {
        if (s.hit || !typed.trim()) return;
        if (written(s.word, typed)) return hit('fertig', s.word);
        misspelt(s, s.word, typed);
        // Am Ende der Runde kommt es noch einmal
        if (s.misses === 2 && !s.again) g.steps.push({ t: 'write', word: s.word, k: 'write', again: true });
        draw();
        $('#k-word').focus();
      }
    },
    look: {
      ask: s => (s.listen || s.hit ? s.say : ''),
      view: s =>
        `${s.listen ? ear() : ''}${s.listen && !s.hit ? '' : `<p class="k-text">${hr(s.say)}</p>`}<div class="k-grid ${s.misses > 1 && !s.hit ? 'tipp' : ''}">${s.opts.map(([c, w], i) => opt(s, String(i), coloured(c, w), `${KIDS.words[w][0]}, ${KIDS.words[c][0]}`).replace('k-card', i === s.a ? 'k-card a' : 'k-card')).join('')}</div>`,
      tap(s, x) {
        if (+x !== s.a) return miss(x);
        // Farbe und Kleid einzeln: Ein Fehlversuch zählt nur für das, was daran falsch war
        for (const part of [0, 1])
          grade(s, s.opts[s.a][part], (s.out || []).filter(o => s.opts[o][part] !== s.opts[s.a][part]).length);
        hit(x, s.say);
      }
    },
    wardrobe: {
      own: () => true,
      ask: s => KIDS.english.phrase(s.m.c, s.m.w),
      view: s =>
        `<div class="k-studio">${coloured(s.m.c, s.m.w)}<p class="k-text">${hr(KIDS.english.phrase(s.m.c, s.m.w))}</p></div>${[
          ['c', s.colours],
          ['w', Object.keys(KIDS.english.wear)]
        ]
          .map(
            ([k, all]) =>
              `<div class="k-chips three">${all.map(x => btn('tap', k + x, hr(x), s.m[k] === x ? 'on' : '')).join('')}</div>`
          )
          .join('')}${next()}`,
      tap(s, x) {
        s.m = { ...s.m, [x[0]]: x.slice(1) };
        draw();
        speak(GAMES.wardrobe.ask(s));
      }
    },
    monster: {
      item: () => '',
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
      item: s => KIDS.places[s.place][0],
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
      item: s => KIDS.places[s.says][0],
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
    },
    quiz: {
      item: s => s.q,
      own: s => !!s.why,
      ask: s => 'de:' + s.q,
      view: s =>
        `${
          s.word
            ? `<div class="k-slots" aria-label="Lösungswort">${[...s.word].map((c, i) => `<span class="${s.hit && i === s.at ? 'neu' : ''}">${i < s.at + !!s.hit ? c : ''}</span>`).join('')}</div>`
            : ''
        }<p class="k-text">${ear('Vorlesen')}${hr('de:' + s.q)}</p><div class="k-grid lang ${s.misses > 1 && !s.hit ? 'tipp' : ''}">${s.opts.map(x => opt(s, x, `<b>${esc(x)}</b>`).replace('k-card', x === s.a ? 'k-card a' : 'k-card')).join('')}</div>${s.hit && s.why ? `<p class="k-why">${esc(s.why)}</p>${next()}` : ''}`,
      tap: (s, x) => (x === s.a ? hit(x) : miss(x))
    },
    gaps: {
      init: () => ({ n: 0 }),
      own: () => true,
      ask: s => (s.hit ? 'de:' + s.parts.join('') : ''),
      view: s =>
        `<p class="k-gaps">${s.parts
          .map((p, i) => {
            if (i % 2 === 0) return esc(p);
            const at = (i - 1) / 2;
            return `<u class="${at === s.n ? 'now' : ''}">${at < s.n ? esc(p) : '&nbsp;'}</u>`;
          })
          .join(
            ''
          )}</p>${s.hit ? `${ear('Vorlesen')}${next()}` : `<div class="k-tiles ${s.misses > 1 ? 'tipp' : ''}">${s.tiles.map((x, i) => btn('tap', i, esc(x), x === s.parts[s.n * 2 + 1] ? 'a' : '', '', s.parts.indexOf(x) < s.n * 2)).join('')}</div>`}`,
      tap(s, x) {
        const word = s.parts[s.n * 2 + 1];
        if (s.tiles[+x] !== word) {
          oops(s);
          draw();
          return wobble(x);
        }
        grade(s, word);
        s.misses = 0;
        s.n++;
        if (s.n === s.tiles.length) hit('fertig', GAMES.gaps.ask({ ...s, hit: true }));
        else draw();
      }
    },
    order: {
      item: s => s.q,
      init: () => ({ n: 0 }),
      own: () => true,
      ask: s => 'de:' + s.q,
      view: s =>
        `<p class="k-text">${ear('Vorlesen')}${hr('de:' + s.q)}</p><ol class="k-steps">${s.parts.map((p, i) => `<li class="${i < s.n ? 'ok' : ''}">${i < s.n ? esc(p) : '&nbsp;'}</li>`).join('')}</ol>${s.hit ? next() : `<div class="k-tiles ${s.misses > 1 ? 'tipp' : ''}">${s.tiles.map((x, i) => btn('tap', i, esc(x), x === s.parts[s.n] ? 'a' : '', '', s.parts.indexOf(x) < s.n)).join('')}</div>`}`,
      tap(s, x) {
        if (s.tiles[+x] !== s.parts[s.n]) {
          oops(s);
          draw();
          return wobble(x);
        }
        s.misses = 0;
        s.n++;
        if (s.n === s.parts.length) hit('fertig');
        else draw();
      }
    },
    body: {
      init: () => ({ n: 0 }),
      own: () => true,
      ask: s => s.order[Math.min(s.n, s.order.length - 1)],
      view: s => {
        const w = s.order[s.n];
        return `<div class="k-organ">${w ? `${img(w)}${ear()}${hr(w)}` : '<b>Alles sitzt!</b>'}</div><div class="k-room k-body ${s.misses > 1 ? 'tipp' : ''}">${KidsArt.body(s.order.slice(0, s.n))}${Object.entries(
          KidsArt.BODY
        )
          .map(([o, [cx, cy, , x = cx, y = cy]], i) =>
            s.order.indexOf(o) < s.n
              ? ''
              : btn('tap', o, '?', o === w ? 'a' : '', `Platz ${i + 1}`).replace(
                  '<button',
                  `<button style="left:${x / 3}%;top:${y / 4}%"`
                )
          )
          .join('')}</div>${next(!w)}`;
      },
      tap(s, w) {
        if (w !== s.order[s.n]) {
          oops(s);
          draw();
          return wobble(w);
        }
        grade(s, w);
        s.misses = 0;
        s.n++;
        app.beep(true);
        draw();
        if (s.n < s.order.length) later(s, 450, () => speak(GAMES.body.ask(s)));
      }
    },
    pump: {
      init: () => ({ n: 0 }),
      own: () => true,
      view: s =>
        `<button data-kid="tap" data-x="" class="k-heart ${s.n % 2 ? 'zu' : ''}" aria-label="Herz schlagen lassen" ${s.n >= s.beats ? 'disabled' : ''}>${KidsArt.thing('herz')}</button><p class="k-ask" role="status">${
          s.n >= s.beats
            ? 'Das war dein Herzschlag!'
            : !s.n
              ? 'Tippe auf das Herz.'
              : s.n % 2
                ? 'Muskeln zusammenziehen: Blut fließt hinaus.'
                : 'Muskeln entspannen: Blut fließt hinein.'
        }</p><div class="k-flow" aria-hidden="true">${Array.from({ length: s.beats }, (_, i) => `<i class="${i < s.n ? 'on' : ''}"></i>`).join('')}</div>${next(s.n >= s.beats)}`,
      tap(s) {
        s.n++;
        app.beep(true);
        draw();
      }
    },
    // ---------- Spielplatz ----------
    bingo: {
      init: () => ({ n: 0, got: [] }),
      own: () => true,
      ask: s => (s.hit ? '' : s.order[s.n]),
      view: s => {
        const row = bingoRow(s);
        return `${s.hit ? `<p class="k-bingo">${reads() ? 'Bingo!' : '🎉'}</p>` : ear()}<div class="k-grid three bingo ${tipp(s)}">${s.w
          .map((w, i) =>
            btn(
              'tap',
              w,
              img(w) + (s.got.includes(w) ? `<span class="k-stamp">${KidsArt.paw}</span>` : ''),
              `k-card ${w === s.order[s.n] ? 'a' : ''} ${s.got.includes(w) ? 'got' : ''} ${row?.includes(i) ? 'hit' : ''}`,
              KIDS.words[w][0],
              !!s.hit || s.got.includes(w)
            )
          )
          .join('')}</div>${next(!!s.hit)}`;
      },
      tap(s, w) {
        if (w !== s.order[s.n]) {
          oops(s);
          draw();
          wobble(w);
          return speak(s.order[s.n]);
        }
        grade(s, w);
        s.misses = 0;
        s.got.push(w);
        if (bingoRow(s)) return hit('bingo', w);
        s.n++;
        app.beep(true);
        draw();
        later(s, 600, () => speak(GAMES.bingo.ask(s)));
      }
    },
    search: {
      init: () => ({ got: [], from: null }),
      own: () => true,
      view: s => {
        const open = s.words.filter(x => !s.got.includes(x.w)),
          found = s.words.filter(x => s.got.includes(x.w)).flatMap(x => x.cells);
        const goal = searchGoal(s, open);
        return `<ul class="k-find ${g.set.lang === 'sk' ? 'one' : ''}">${s.words
          .map(({ w }) => {
            const [de, pic] = KIDS.words[w],
              ok = s.got.includes(w);
            return `<li class="${ok ? 'ok' : ''}">${pic ? img(w) : ''}<span>${ok ? hr(w) : esc(de)}</span></li>`;
          })
          .join('')}</ul><div class="k-letters k-drag ${tipp(s)}">${s.grid
          .map((row, r) =>
            row
              .map((c, i) =>
                btn(
                  'tap',
                  r + ',' + i,
                  c.toUpperCase(),
                  `${goal && same(goal, [r, i]) ? 'a' : ''} ${found.some(p => same(p, [r, i])) ? 'ok' : ''} ${s.from && same(s.from, [r, i]) ? 'on' : ''}`,
                  '',
                  !!s.hit
                )
              )
              .join('')
          )
          .join('')}</div>${next(!!s.hit)}`;
      },
      tap(s, x) {
        const p = x.split(',').map(Number);
        if (!s.from || same(s.from, p)) {
          s.from = s.from ? null : p;
          return draw();
        }
        const open = s.words.filter(y => !s.got.includes(y.w));
        const word = open.find(({ cells }) =>
          [
            [s.from, p],
            [p, s.from]
          ].some(([a, b]) => same(cells[0], a) && same(cells.at(-1), b))
        );
        s.from = null;
        if (!word) {
          oops(s);
          draw();
          return wobble(x);
        }
        // Danebentippen ist kein Fehler im Wort. Erst mit gezeigter Lösung zählt es als „noch üben“.
        grade(s, word.w, s.misses > 1 && word === open[0] ? 1 : 0);
        s.misses = 0;
        s.got.push(word.w);
        if (s.got.length === s.words.length) return hit('fertig', word.w);
        app.beep(true);
        draw();
        speak(word.w);
      }
    },
    match: {
      init: () => ({ got: [], from: null, fail: {}, heard: [] }),
      // Ohne Lesen zählt ein Lautsprecher erst als Antwort, wenn das Kind ihn schon einmal gehört hat
      silent: (s, x) => !reads() && x[0] === 'l' && !s.heard.includes(x),
      own: () => true,
      view: s => {
        const goal = s.from
          ? (s.from[0] === 'l' ? 'r' : 'l') + s.from.slice(1)
          : 'l' + s.left.find(w => !s.got.includes(w));
        const side = (x, list) =>
          list
            .map((w, i) =>
              btn(
                'tap',
                x + w,
                !reads() ? (x === 'l' ? ic.ear : img(w)) : x === 'l' ? hr(w) : esc(KIDS.words[w][0]),
                `${x + w === goal ? 'a' : ''} ${x + w === s.from ? 'on' : ''} ${s.got.includes(w) ? 'ok' : ''}`,
                reads() ? '' : x === 'l' ? `Lautsprecher ${i + 1}` : KIDS.words[w][0],
                s.got.includes(w)
              ).replace('<button', `<button style="grid-area:${i + 1}/${x === 'l' ? 1 : 3}"`)
            )
            .join('');
        const n = s.left.length;
        return `<div class="k-match k-drag ${reads() ? '' : 'pics'} ${tipp(s)}">${side('l', s.left)}<svg viewBox="0 0 100 ${n * 100}" preserveAspectRatio="none" aria-hidden="true" style="grid-area:1/2/${n + 1}">${s.got
          .map(
            w =>
              `<path d="M0 ${s.left.indexOf(w) * 100 + 50}L100 ${s.right.indexOf(w) * 100 + 50}" vector-effect="non-scaling-stroke"/>`
          )
          .join('')}</svg>${side('r', s.right)}</div>${next(!!s.hit)}`;
      },
      tap(s, x) {
        if (s.from === x) {
          s.from = null;
          return draw();
        }
        if (GAMES.match.silent(s, x)) s.from = null;
        // Zweimal dieselbe Seite: umentschieden
        if (!s.from || s.from[0] === x[0]) {
          s.from = x;
          draw();
          if (x[0] === 'l') {
            s.heard.push(x);
            speak(x.slice(1));
          }
          return;
        }
        const [w, w2] = [s.from, x].sort().map(y => y.slice(1)); // l vor r
        s.from = null;
        if (w !== w2) {
          oops(s);
          s.fail[w] = (s.fail[w] || 0) + 1;
          draw();
          return wobble(x);
        }
        grade(s, w, s.fail[w] || 0);
        s.misses = 0;
        s.got.push(w);
        if (s.got.length === s.left.length) return hit('fertig', w);
        app.beep(true);
        draw();
        speak(w);
      }
    },
    cross: {
      init: () => ({ n: 0, got: [], kept: [] }),
      own: () => true,
      ask: s => (s.misses > 1 ? s.words[s.n].w : ''),
      view: s => {
        const { w, cells } = s.words[s.n],
          [de, pic] = KIDS.words[w];
        const at = new Map();
        s.words.forEach((x, i) =>
          x.cells.forEach((p, j) => {
            const c = at.get(p.join()) || { nr: [] };
            if (!j) c.nr.push(i + 1);
            if (s.got.includes(i)) c.text = chars(x.w)[j].toUpperCase();
            at.set(p.join(), c);
          })
        );
        const cell = (r, c) => {
          const x = at.get([r, c].join());
          if (!x) return '<i></i>';
          return `<span class="${!s.hit && cells.some(p => same(p, [r, c])) ? 'now' : ''}">${x.nr.length ? `<small>${x.nr.join('/')}</small>` : ''}${esc(x.text || '')}</span>`;
        };
        return `${
          s.hit
            ? ''
            : `<div class="k-chips k-nums">${s.words.map((_, i) => btn('tap', i, i + 1, i === s.n ? 'on' : '', `Wort ${i + 1}`, s.got.includes(i))).join('')}</div><div class="k-clue">${pic ? img(w) : ''}<p class="k-ask">${esc(de)}</p></div>${spelling(s, w)}`
        }<div class="k-cross" style="--n:${s.cols}">${Array.from({ length: s.rows * s.cols }, (_, i) => cell((i / s.cols) | 0, i % s.cols)).join('')}</div>${next(!!s.hit)}`;
      },
      go(s, n) {
        // Jedes Wort behält seine Fehler und seine Hilfe, auch wenn zwischendurch ein anderes dran ist
        const { misses, bad, typed, hint, article } = s;
        s.kept[s.n] = { misses, bad, typed, hint, article };
        Object.assign(s, { n, misses: 0, bad: 0, typed: '' }, s.kept[n]);
        draw();
        $('#k-word')?.focus({ preventScroll: true });
      },
      tap(s, x) {
        if (+x !== s.n) GAMES.cross.go(s, +x);
      },
      type(s, typed) {
        if (s.hit || !typed.trim()) return;
        const { w } = s.words[s.n];
        if (!written(w, typed)) {
          misspelt(s, w, typed);
          draw();
          return $('#k-word').focus();
        }
        grade(s, w);
        s.got.push(s.n);
        if (s.got.length === s.words.length) return hit('fertig', w);
        app.beep(true);
        GAMES.cross.go(
          s,
          s.words.findIndex((_, i) => !s.got.includes(i))
        );
        speak(w);
      }
    },
    secret: {
      init: () => ({ tried: [], sleep: SLEEP, wrong: 0 }),
      own: () => true,
      ask: s => (s.hit ? s.word : ''),
      view: s => {
        const [de, pic] = KIDS.words[s.word],
          cs = s.keys;
        return `<div class="k-dragon" role="status" aria-label="${s.woke ? 'Der Drache ist aufgewacht und verrät einen Buchstaben' : `Der Drache schläft, noch ${s.sleep} Fehler`}"><i>🐲</i>${s.woke && !s.hit ? '<b>Uaah! Na gut, ich verrate dir einen Buchstaben.</b>' : `<span>${'<i>💤</i>'.repeat(s.sleep)}</span>`}</div>${pic ? `<div class="k-pic">${img(s.word)}</div>` : ''}<p class="k-ask">${esc(de)}</p><div class="k-slots ${s.hit ? 'ok' : ''}" lang="${code(s.word)}">${chars(
          s.word
        )
          .map((c, i) => `<span>${s.tried.includes(cs[i]) ? esc(c.toUpperCase()) : ''}</span>`)
          .join('')}</div>${
          s.hit
            ? `<p class="k-text">${ear('Vorlesen')}${hr(s.word)}</p>${next()}`
            : `<div class="k-abc">${s.abc.map(c => btn('tap', c, c.toUpperCase(), cs.includes(c) ? 'a' : s.tried.includes(c) ? 'out' : '', '', s.tried.includes(c))).join('')}</div>`
        }`;
      },
      tap(s, c) {
        const cs = s.keys;
        s.woke = false;
        s.tried.push(c);
        if (!cs.includes(c)) {
          s.wrong++;
          // Geht dem Drachen der Schlaf aus, hilft er und schläft wieder ein. Verlieren kann man nicht.
          if (!--s.sleep) {
            s.woke = true;
            s.sleep = SLEEP;
            s.tried.push(cs.find(x => !s.tried.includes(x)));
          }
        } else app.beep(true);
        if (cs.some(x => !s.tried.includes(x))) return draw();
        grade(s, s.word, Math.max(0, s.wrong - 1)); // einmal danebenraten darf man
        hit('fertig', s.word);
      }
    },
    sort: {
      init: () => ({ n: 0 }),
      own: () => true,
      ask: s => (g.set.lang === 'sk' || s.hit ? '' : s.items[s.n][0]),
      view: s => {
        const [x, box] = s.items[s.n] || [],
          known = KIDS.words[x];
        const pic = p => (p[0] === '@' ? KidsArt.thing(p.slice(1)) : `<i>${p}</i>`);
        return `${s.q ? `<p class="k-text"><b>${esc(s.q)}</b></p>` : ''}<div class="k-item">${
          s.hit
            ? `<b>${reads() ? 'Alles aufgeräumt!' : '🎉'}</b>`
            : !reads()
              ? ear() + (s.misses ? img(x) : '')
              : `${known ? ear('Vorlesen') + hr(x) : `<b>${esc(x)}</b>`}${known && s.misses ? `<small>${esc(known[0])}</small>` : ''}`
        }</div><div class="k-boxes ${reads() ? '' : 'pics'} ${tipp(s)}">${s.boxes
          .map(([name, p], i) => {
            const inside = s.items.slice(0, s.n).filter(y => y[1] === i);
            if (!reads())
              return btn(
                'tap',
                i,
                `${pic(p)}<span>${inside.map(y => img(y[0])).join('')}</span>`,
                i === box ? 'a' : '',
                name,
                !!s.hit
              );
            return btn(
              'tap',
              i,
              `${pic(p)}<b>${esc(name)}</b><small>${inside.map(y => esc(plain(y[0]))).join(', ')}</small>`,
              i === box ? 'a' : '',
              '',
              !!s.hit
            );
          })
          .join('')}</div>${next(!!s.hit)}`;
      },
      tap(s, i) {
        const [x, box] = s.items[s.n];
        if (+i !== box) {
          oops(s);
          draw();
          return wobble(i);
        }
        grade(s, x);
        s.misses = 0;
        s.n++;
        if (s.n === s.items.length) return hit('fertig');
        calm(s);
        app.beep(true);
        draw();
        speak(GAMES.sort.ask(s));
      }
    },
    missing: {
      item: s => (reads() ? s.a : undefined), // mit Bildern ist es nur ein Merkspiel
      ask: s => (reads() || s.seen ? '' : s.w), // ohne Lesen alle Bilder einmal nennen
      own: s => !s.seen,
      view: s => {
        if (!s.seen)
          return `${reads() ? '<p class="k-ask">Merk dir alle Bilder!</p>' : ear()}<div class="k-grid ${reads() ? 'three' : ''}">${s.w.map(w => `<div class="k-card">${img(w)}</div>`).join('')}</div><button class="cta k-next" data-kid="tap" data-x="los" aria-label="Gemerkt">${reads() ? 'Gemerkt!' : ARROW}</button>`;
        return `<div class="k-grid ${reads() ? 'three' : ''}">${s.left.map(w => `<div class="k-card">${img(w)}</div>`).join('')}<div class="k-card ${s.hit ? 'hit' : 'hole'}">${s.hit ? img(s.a) : '<b>?</b>'}</div></div><div class="k-grid ${reads() ? 'texts' : 'three'} k-under ${tipp(s)}">${s.opts.map(w => opt(s, w, reads() ? hr(w) : img(w), reads() ? '' : KIDS.words[w][0]).replace('k-card', w === s.a ? 'k-card a' : 'k-card')).join('')}</div>`;
      },
      tap(s, w) {
        if (!s.seen) {
          s.seen = true;
          silence();
          calm(s);
          return draw();
        }
        if (w === s.a) hit(w, w);
        else miss(w);
      }
    },
    trail: {
      init: () => ({ at: 0, n: -1, stars: [], roll: true }),
      own: () => true,
      ask: s => (s.roll ? '' : s.asks[s.n].say),
      view: s => {
        const q = s.asks[s.n];
        const path = Array.from({ length: s.fields }, (_, i) => {
          const x = i === s.at ? dog() : i === s.fields - 1 ? '💎' : s.stars.includes(i) ? '⭐' : (reads() && i) || '';
          // Jede zweite Reihe läuft zurück, wie ein Weg
          const row = (i / 7) | 0,
            col = row % 2 ? 7 - (i % 7) : (i % 7) + 1;
          return `<span class="${i === s.at ? 'on' : ''}" style="grid-area:${row + 1}/${col}">${x}</span>`;
        }).join('');
        const dice = `<button class="k-dice a" data-kid="tap" data-x="wurf" aria-label="Würfeln"><i>🎲</i>${reads() ? 'Würfeln' : ''}</button>`;
        const pips = `<span class="k-pips" role="img" aria-label="Du hast eine ${s.die} gewürfelt.">${'<i></i>'.repeat(s.die)}</span>`;
        if (!reads())
          return `<div class="k-trail">${path}</div>${s.hit ? `<p class="k-bingo">💎</p>${next()}` : `${s.die && !s.roll ? pips : ''}${q && !s.roll ? ear() : ''}${q ? `<div class="k-grid three ${s.roll ? '' : tipp(s)}">${q.opts.map(x => btn('tap', x, img(x), `k-card ${!s.roll && x === q.a ? 'a' : ''} ${s.out?.includes(x) ? 'out' : ''} ${s.roll && x === q.a ? 'hit' : ''}`, KIDS.words[x][0], s.roll)).join('')}</div>` : ''}${s.roll ? dice : ''}`}`;
        const answers = q
          ? `<p class="k-de">${esc(g.set.help?.[q.k] || KIDS.help[q.k][1])}</p>${q.pic ? `<div class="k-pic">${img(q.pic)}</div>` : ''}${q.q || q.say ? `<p class="k-text">${q.say ? ear('Vorlesen') : ''}<b>${esc(q.q)}</b></p>` : ''}<div class="k-grid lang ${s.roll ? '' : tipp(s)}">${q.opts
              .map(x =>
                btn(
                  'tap',
                  x,
                  `<b>${esc(x)}</b>`,
                  `k-card ${!s.roll && x === q.a ? 'a' : ''} ${s.out?.includes(x) ? 'out' : ''} ${s.roll && x === q.a ? 'hit' : ''}`,
                  '',
                  s.roll
                )
              )
              .join('')}</div>${s.roll && q.why ? `<p class="k-why">${esc(q.why)}</p>` : ''}`
          : '';
        return `<div class="k-trail">${path}</div>${s.die ? `<p class="k-ask" role="status">${s.hit ? 'Schatz gefunden! 💎' : `Du hast eine ${s.die} gewürfelt.`}</p>` : ''}${s.hit ? next() : `${answers}${s.roll ? dice : ''}`}`;
      },
      tap(s, x) {
        if (s.roll) {
          s.die = 1 + ((Math.random() * 3) | 0);
          s.at = Math.min(s.at + s.die, s.fields - 1);
          if (s.at === s.fields - 1) return hit('schatz');
          calm(s);
          Object.assign(s, { n: s.n + 1, roll: false, out: [], misses: 0 });
          app.beep(true);
          draw();
          return speak(GAMES.trail.ask(s));
        }
        const q = s.asks[s.n];
        if (x !== q.a) {
          miss(x);
          return reads() ? undefined : speak(x, q.say); // sagen, was es war, dann noch einmal fragen
        }
        if (!s.bad) s.stars.push(s.at);
        g.res.push([q.k, q.item, s.bad || 0]);
        s.bad = 0;
        s.roll = true;
        calm(s);
        app.beep(true);
        draw();
        speak(q.after);
      }
    },
    detective: {
      init: () => ({ got: [], now: null }),
      own: () => true,
      ask: s => (s.hit ? 'de:' + s.parts.map((p, i) => (i % 2 ? p[0] : p)).join('') : ''),
      view: s => {
        const left = s.tiles.length - s.got.length;
        const word = (t, i, c = '') => btn('tap', i, esc(t), c, '', !!s.hit || s.now !== null);
        const text = s.parts
          .map((p, i) => {
            if (i % 2) return s.got.includes(i) ? `<u>${esc(p[0])}</u>` : word(p[1], i, s.now === i ? 'on' : 'a');
            // Jedes Wort lässt sich antippen, Satzzeichen nicht
            return p
              .split(/([\p{L}\d]+)/u)
              .map((t, j) => (j % 2 ? word(t, `${i}.${j}`) : esc(t)))
              .join('');
          })
          .join('');
        return `<p class="k-ask" role="status">${s.hit ? 'Fall gelöst!' : s.now !== null ? 'Welches Wort ist richtig?' : left === 1 ? 'Noch 1 falsches Wort' : `Noch ${left} falsche Wörter`}</p><p class="k-gaps k-case ${s.now === null ? tipp(s) : ''}">${text}</p>${
          s.hit
            ? `${ear('Vorlesen')}${next()}`
            : s.now !== null
              ? `<div class="k-tiles ${tipp(s)}">${s.tiles
                  .filter(x => !s.got.some(i => s.parts[i][0] === x))
                  .map(x => btn('tap', x, esc(x), x === s.parts[s.now][0] ? 'a' : ''))
                  .join('')}</div>`
              : ''
        }`;
      },
      tap(s, x) {
        const right = s.now === null ? Array.isArray(s.parts[x]) : x === s.parts[s.now][0];
        if (!right) {
          oops(s);
          draw();
          return wobble(x);
        }
        s.misses = 0;
        if (s.now === null) {
          s.now = +x;
          calm(s);
          return draw();
        }
        grade(s, x);
        s.got.push(s.now);
        s.now = null;
        if (s.got.length === s.tiles.length) return hit('fertig', GAMES.detective.ask({ ...s, hit: true }));
        app.beep(true);
        draw();
      }
    }
  };
  const SLEEP = 4; // so viele falsche Buchstaben, bis der Drache aufwacht
  // Reihe aus drei gestempelten Feldern: waagerecht, senkrecht oder schräg
  const ROWS = ['012', '345', '678', '036', '147', '258', '048', '246'].map(x => [...x].map(Number));
  const bingoRow = s => ROWS.find(row => row.every(i => s.got.includes(s.w[i])));
  // Suchsel: welches Feld als Nächstes richtig ist, für den Tipp
  function searchGoal(s, open) {
    if (!open.length) return null;
    if (!s.from) return open[0].cells[0];
    for (const { cells } of open) {
      if (same(cells[0], s.from)) return cells.at(-1);
      if (same(cells.at(-1), s.from)) return cells[0];
    }
    return s.from; // kein Anfang: noch einmal tippen hebt die Auswahl auf
  }
  const coloured = (c, w) => KidsArt.wear(plain(w), KIDS.words[c][1]);
  const monster = m =>
    KidsArt.monster(Object.fromEntries(Object.entries(m).map(([k, i]) => [k, KIDS.monster[k][i][2]])));

  // ---------- Ablauf ----------
  // Spielzeit: Pausen zwischen zwei Eingaben zählen höchstens eine Minute, sonst zählte ein liegengelassenes Handy mit.
  const PAUSE = 60e3;
  function tick() {
    if (!g) return;
    const now = Date.now();
    g.ms += Math.max(0, Math.min(now - g.last, PAUSE));
    g.last = now;
  }
  // Trägt die Runde für die Lernübersicht ein (Form in store.js) oder ergänzt sie. Kurz hineinschauen zählt nicht.
  function record(end) {
    if (!g || g.over) return false;
    tick();
    const k = kid();
    if (!k || (!end && !g.res.length && g.ms < 10e3)) return false;
    const round = { t: g.t, s: g.set.id, d: Math.round(g.ms / 1000), e: end ? 1 : 0, r: [...g.res] };
    k.log = [...(k.log || []).filter(x => x.t !== g.t), round];
    g.over = end;
    return true;
  }
  // Wörter und Fragen, bei denen zuletzt ein Fehler dabei war
  function weak(k) {
    const last = new Map((k?.log || []).flatMap(x => x.r).map(([, w, bad]) => [w, bad]));
    return [...last].filter(([w, bad]) => w && bad).map(([w]) => w);
  }
  const keep = () => record(false) && app.save();
  function start(id) {
    const set = id === 'own' ? ownSet(kid()) : KIDS.sets.find(s => s.id === id);
    if (!set) return;
    const now = Date.now();
    g = { set, steps: build(set, weak(kid())), i: -1, s: null, t: now, last: now, ms: 0, res: [] };
    forward();
  }
  function forward() {
    silence();
    tick();
    g.i++;
    if (g.i >= g.steps.length) return finish();
    const s = g.steps[g.i];
    g.s = { ...s, ...GAMES[s.t].init?.(s) };
    draw();
    stage.querySelector('main').scrollTop = 0;
    $('#k-word')?.focus({ preventScroll: true });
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
      record(true);
      app.save();
    }
    const s = (g.s = { t: 'end' });
    draw();
    app.beep(true);
    const { praise } = { en: KIDS.english, es: KIDS.spanish, sk: KIDS.science }[g.set.lang] || KIDS;
    later(s, 400, () => speak(praise[(Math.random() * praise.length) | 0]));
  }
  function quit() {
    if (!g) return;
    keep();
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
      stage.innerHTML = `<main class="k-end"><div class="conf" aria-hidden="true">${Array.from({ length: 24 }, (_, i) => `<i style="left:${i * 4.2}%;--d:${((i * 7) % 10) / 10}s;--c:${['#ffd21f', '#d7263d', '#fff', '#8fd0dc'][i % 4]}"></i>`).join('')}</div><div class="in">${dog('yay')}${reads() ? `<h1>${{ en: 'Well done!', es: '¡Muy bien!', sk: 'Super gemacht!' }[g.set.lang] || 'Bravo!'}</h1><p>Das hast du gut gemacht.</p>` : ''}<div class="k-two"><button class="cta alt" data-kid="play" data-x="${g.set.id}" aria-label="Noch einmal spielen">${ic.loop}${reads() ? 'Noch einmal' : ''}</button><button class="cta" data-kid="quit" aria-label="Zur Auswahl">${reads() ? 'Fertig' : ic.ok}</button></div></div></main>`;
      return;
    }
    const top = stage.querySelector('main')?.scrollTop || 0;
    stage.innerHTML = `<header>${btn('quit', '', ic.x, 'k-quit', 'Spiel beenden')}<span class="bar"><i style="width:${(g.i / g.steps.length) * 100}%"></i></span>${reads() ? '' : btn('help', '', dog(), 'k-help', 'Anleitung noch einmal hören')}</header><main><div class="in g-${s.t}">${reads() ? `<h2>${esc(g.set.help?.[s.k] || KIDS.help[s.k][1])}</h2>` : ''}${GAMES[s.t].view(s)}</div></main>`;
    stage.querySelector('main').scrollTop = top;
  }
  function wobble(x) {
    const b = [...stage.querySelectorAll('[data-kid=tap]')].find(e => e.dataset.x === String(x));
    b?.classList.add('no');
  }

  // ---------- Eingaben ----------
  const greet = () =>
    speak({ hr: 'bok', es: KIDS.spanish.hello, en: KIDS.english.hello, sk: KIDS.science.hello }[lang(kid())]);
  const DO = {
    hello: () => greet(),
    lang(x) {
      try {
        localStorage.setItem(LANG + kid().id, x);
      } catch {}
      app.render();
      if (!kid().liest) greet(); // die Begrüßung sagt, welche Sprache das ist
    },
    open(x) {
      choose(x);
      app.go('lernen');
    },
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
      if (!g.s.hit && !g.s.calm) GAMES[g.s.t].tap?.(g.s, x);
    },
    remove(x) {
      if (armed !== x) armed = x;
      else {
        armed = null;
        change(x, { weg: true, name: '', done: {}, log: [] });
      }
      app.render();
    }
  };
  // Mit Stift, Finger oder Maus von einem Feld zum anderen ziehen gilt wie beide antippen.
  let drag = null; // { b: Feld, an dem der Strich beginnt, id: Stift oder Finger, x, y: Anfang, line: der Strich }
  const endDrag = () => {
    drag?.line?.remove();
    drag = null;
  };
  const fieldAt = e => document.elementFromPoint(e.clientX, e.clientY)?.closest('.k-drag [data-kid=tap]:enabled');
  document.addEventListener('pointerdown', e => {
    if (drag || !e.isPrimary || !g || g.s.hit) return;
    const b = e.target.closest('.k-drag [data-kid=tap]:enabled');
    if (b) drag = { b, id: e.pointerId, x: e.clientX, y: e.clientY };
  });
  document.addEventListener('pointermove', e => {
    if (e.pointerId !== drag?.id) return;
    if (!drag.line) {
      // Noch im selben Feld oder nur ein wenig verrutscht: Das ist kein Strich
      if (fieldAt(e) === drag.b || Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 16) return;
      drag.line = stage.appendChild(document.createElementNS('http://www.w3.org/2000/svg', 'svg'));
      drag.line.setAttribute('class', 'k-line');
    }
    const r = drag.b.getBoundingClientRect();
    drag.line.innerHTML = `<path d="M${r.x + r.width / 2} ${r.y + r.height / 2}L${e.clientX} ${e.clientY}"/>`;
  });
  document.addEventListener('pointerup', e => {
    if (e.pointerId !== drag?.id) return;
    const from = drag.b,
      to = drag.line && fieldAt(e);
    endDrag();
    if (!to || to === from || !from.isConnected || !g || g.s.hit) return;
    g.s.from = null; // was vorher angetippt war, gilt nicht mehr
    const silent = [from, to].find(b => GAMES[g.s.t].silent?.(g.s, b.dataset.x));
    if (silent) return DO.tap(silent.dataset.x);
    DO.tap(from.dataset.x);
    DO.tap(to.dataset.x);
  });
  document.addEventListener('pointercancel', endDrag);
  for (const type of ['pointerdown', 'keydown']) document.addEventListener(type, tick);
  // Handy weggelegt oder App geschlossen: Die Runde bis hierher sichern. Kommt das Kind zurück, geht sie weiter.
  document.addEventListener('visibilitychange', () => {
    if (!g) return;
    if (document.hidden) keep();
    else g.last = Date.now();
  });
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-kid]');
    if (b && !b.disabled) DO[b.dataset.kid](b.dataset.x);
  });
  document.addEventListener('change', e => {
    const el = e.target;
    if (el.id === 'who') {
      const manage = el.value === '+';
      choose(manage ? null : el.value);
      app.go(manage ? 'mehr/kinder' : 'lernen');
    } else if (el.dataset.kidFach) pickSubject(el);
    else if (el.dataset.kidSpiel) unlock(el);
    else if (el.dataset.kidReads) {
      const k = kidById(el.dataset.kidReads);
      // Ohne Angabe zum Spielplatz hinge sonst am Lesen, was offen ist. Es bleibt so, wie es gerade ist.
      const spiel = k.spiel || { t: Date.now(), w: KIDS.playground({ ...k, fach: null }) };
      change(k.id, { liest: el.checked, spiel });
      app.render();
    }
  });
  document.addEventListener('submit', e => {
    if (e.target.matches('.k-write')) {
      e.preventDefault();
      return GAMES[g.s.t].type(g.s, $('#k-word').value);
    }
    if (e.target.matches('.k-own')) {
      e.preventDefault();
      return saveOwn(e.target.querySelector('textarea'));
    }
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

  return {
    kid: child,
    self,
    add,
    busy: () => !!g,
    picker,
    home,
    board,
    hub,
    settings,
    subjects,
    quit,
    disarm: () => (armed = null)
  };
};
