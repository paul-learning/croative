// Einrichtung für neue Erwachsene in drei Schritten: eigene Inhalte, Kinder, Hinweis zu den Inhalten.
// Alles lässt sich überspringen und später in den Einstellungen nachholen. Gespeichert wird erst am Ende.
// app: { esc, dog, courses: { id: { name, text } }, name, render, done(Auswahl) } aus app.js
const createSetup = ({ esc, dog, courses, name, render, done }) => {
  const MAX = 6;
  const fresh = () => ({ step: 1, courses: [], ohne: false, nurKinder: false, kids: [], skipped: {} });
  let x = fresh(),
    open = false; // von Hand geöffnet, nachdem jemand übersprungen hat

  // Große Ankreuzkarte. attrs: Attribute des Feldes, zum Beispiel data-set="course"
  const card = (attrs, on, title, text, type = 'checkbox') =>
    `<label><input type="${type}" ${attrs} ${on ? 'checked' : ''}><span><b>${title}</b>${text}</span></label>`;
  // Lernweise der Erwachsenen, auch auf der Seite „Lerninhalte“
  const modes = (ohne, attr) =>
    `<div class="picks">${card(`name="mode" id="mode-mit" ${attr}="mit"`, !ohne, 'Mit Lesen und Schreiben', 'Der ganze Kurs mit Lektionen, Punkten und Wiederholungen', 'radio')}${card(`name="mode" id="mode-ohne" ${attr}="ohne"`, ohne, 'Ohne Lesen', 'Nur Bilder und Ton: kurze Spiele mit ersten Wörtern, ohne Punkte', 'radio')}</div>`;
  const NOTICE = `<p><b>Die Inhalte sind mit KI erstellt.</b> Das gilt für Texte, Übungen, Erklärungen und Stimmen. Niemand hat sie fachlich oder pädagogisch geprüft, es können also Fehler darin sein.</p><p><b>Die App unterstützt nur.</b> Sie ersetzt keinen Unterricht, kein Buch und kein Gespräch und sollte nicht die einzige Art zu lernen sein.</p><p><b>Begleite Kinder beim Üben,</b> auch wenn sie schon allein zurechtkommen.</p>`;

  // Der Erwachsene lernt selbst nichts, das Konto ist nur für die Kinder da. Auch auf der Seite „Lerninhalte“.
  const none = (attrs, on) =>
    card(
      `id="c-keine" ${attrs}`,
      on,
      'Nichts, nur Kinder lernen',
      'Dieses Konto ist nur für die Kinder da, ohne eigene Reise'
    );

  // Zählt nur, wenn der erste Schritt nicht übersprungen wurde
  const only = () => x.nurKinder && !x.skipped[1];

  function child(k, i) {
    const fits = Object.entries(KIDS.subjects).filter(([s]) => k.liest || KIDS.noText.includes(s));
    const mine = KIDS.chosen({ liest: k.liest, fach: { w: k.fach } });
    const radio = (liest, title) =>
      `<label><input type="radio" name="reads-${i}" id="reads-${i}-${liest ? 'ja' : 'nein'}" data-set="reads" data-i="${i}" value="${liest ? 1 : ''}" ${k.liest === liest ? 'checked' : ''}>${title}</label>`;
    return `<div class="k-row" role="group" aria-label="Kind ${i + 1}"><label class="k-name">Name oder Spitzname<input id="setup-name-${i}" data-set="name" data-i="${i}" maxlength="20" autocomplete="off" placeholder="Kind ${i + 1}" value="${esc(k.name)}"></label><fieldset class="k-pick"><legend>Spiele</legend>${radio(false, 'Ohne Lesen')}${radio(true, 'Mit Lesen')}</fieldset><fieldset class="k-pick"><legend>Fächer</legend>${fits
      .map(
        ([s, title]) =>
          `<label><input type="checkbox" id="fach-${i}-${s}" data-set="fach" data-i="${i}" value="${s}" ${mine.includes(s) ? 'checked' : ''} ${mine.length === 1 && mine[0] === s ? 'disabled' : ''}>${title}</label>`
      )
      .join('')}</fieldset></div>`;
  }
  const STEPS = {
    1: () => `<div class="k-hi">${dog('yay')}<h1 tabindex="-1">Hallo, ${esc(name())}!</h1></div>
      <h2>Was möchtest du lernen?</h2><p>Mehrere sind möglich. Du wechselst dann oben zwischen den Reisen.</p><div class="picks">${Object.entries(
        courses
      )
        .map(([id, c]) => card(`id="c-${id}" data-set="course" value="${id}"`, x.courses.includes(id), c.name, c.text))
        .join('')}${none('data-set="keine"', x.nurKinder)}</div>
      ${x.nurKinder ? '' : `<h2>Wie möchtest du lernen?</h2>${modes(x.ohne, 'data-set="mode" value')}`}
      <button class="cta" id="setup-next" data-set="next" ${x.courses.length || x.nurKinder ? '' : 'disabled'}>Weiter</button>`,
    2: () => `<h1 tabindex="-1">${only() ? 'Welche Kinder lernen?' : 'Lernen Kinder mit?'}</h1><p>Jedes Kind bekommt eigene Spiele ohne Punkte. Wie viele sind es?</p><p class="note">Ein Spitzname reicht. Den Namen sieht in der App nur, wer sich in diesem Konto anmeldet, und außerdem, wer Zugriff auf den Server hat.</p>
      <div class="k-count" role="group" aria-label="Anzahl der Kinder">${Array.from({ length: MAX + 1 }, (_, n) => `<button id="kids-${n}" data-set="count" data-n="${n}" aria-pressed="${x.kids.length === n}" ${only() && !n ? 'disabled' : ''}>${n || 'Keins'}</button>`).join('')}</div>
      ${x.kids.map(child).join('')}
      <button class="cta" id="setup-next" data-set="next">Weiter</button>`,
    3: () => `<h1 tabindex="-1">Gut zu wissen</h1><div class="notice">${NOTICE}</div><p>Sprachen, Lernweise und Kinder kannst du jederzeit in den Einstellungen unter „Lerninhalte“ ändern.</p>
      <button class="cta" id="setup-done" data-set="done">Verstanden, los geht’s</button>`
  };
  const view = () =>
    `<main class="page setup"><div class="in"><p class="note">Schritt ${x.step} von 3</p>${STEPS[x.step]()}<div class="setup-more">${x.step > 1 ? '<button class="plain" id="setup-back" data-set="back">Zurück</button>' : ''}${x.step < 3 ? '<button class="plain" id="setup-skip" data-set="skip">Überspringen, später einrichten</button>' : ''}</div><button class="setup-out" id="logout" data-logout>Abmelden</button></div></main>`;

  function go(step) {
    x.step = step;
    render();
    document.querySelector('.setup h1').focus(); // damit eine Vorlesehilfe den neuen Schritt ansagt
    scrollTo(0, 0);
  }
  // So viele Kinder zeigen. Wer die Zahl kurz verkleinert, soll schon Eingetipptes nicht verlieren.
  function setCount(n) {
    const all = [...x.kids, ...(x.rest || [])];
    while (all.length < n) all.push({ name: '', liest: false, fach: Object.keys(KIDS.subjects) });
    x.kids = all.slice(0, n);
    x.rest = all.slice(n);
  }
  // Ein Konto nur für Kinder beginnt mit einem Kind. Überlegt man es sich anders, verschwindet es wieder, solange es keinen Namen hat.
  function firstChild() {
    if (x.step !== 1) return;
    if (only() && !x.kids.length) {
      setCount(1);
      x.auto = true;
    } else if (!only() && x.auto && x.kids.length === 1 && !x.kids[0].name.trim()) {
      setCount(0);
      x.auto = false;
    }
  }
  const DO = {
    next() {
      x.skipped[x.step] = false;
      firstChild();
      go(x.step + 1);
    },
    back: () => go(x.step - 1),
    skip() {
      x.skipped[x.step] = true; // Eingetipptes bleibt stehen, falls man zurückgeht
      firstChild();
      go(x.step + 1);
    },
    count(b) {
      const n = +b.dataset.n;
      setCount(n);
      render();
      document.getElementById('kids-' + n).focus();
    },
    done() {
      const result = {
        courses: x.skipped[1] ? [] : x.courses,
        ohne: x.ohne,
        nurKinder: only(),
        kids: (x.skipped[2] ? [] : x.kids).map((k, i) => ({ ...k, name: k.name.trim() || `Kind ${i + 1}` }))
      };
      x = fresh();
      open = false;
      done(result);
    }
  };
  document.addEventListener('click', e => {
    const b = e.target.closest('button[data-set]');
    if (b && !b.disabled) DO[b.dataset.set](b);
  });
  document.addEventListener('input', e => {
    if (e.target.dataset?.set === 'name') x.kids[+e.target.dataset.i].name = e.target.value;
  });
  document.addEventListener('change', e => {
    const el = e.target,
      kind = el.dataset?.set,
      k = x.kids[+el.dataset?.i];
    const toggle = list => (el.checked ? [...list, el.value] : list.filter(y => y !== el.value));
    if (kind === 'course') {
      x.courses = toggle(x.courses);
      x.nurKinder = false;
    } else if (kind === 'keine') {
      x.nurKinder = el.checked;
      if (el.checked) x.courses = [];
    } else if (kind === 'mode') x.ohne = el.value === 'ohne';
    else if (kind === 'reads') k.liest = !!el.value;
    else if (kind === 'fach') {
      // Was ohne Lesen nicht zu sehen ist, bleibt gemerkt
      const hidden = k.fach.filter(y => !k.liest && !KIDS.noText.includes(y));
      k.fach = [...toggle(KIDS.chosen({ liest: k.liest, fach: { w: k.fach } })), ...hidden];
    } else return;
    render();
    document.getElementById(el.id)?.focus();
  });
  return {
    view,
    modes,
    none,
    card,
    NOTICE,
    isOpen: () => open,
    start() {
      x = fresh();
      open = true;
      render();
      scrollTo(0, 0);
    }
  };
};
