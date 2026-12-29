// Spielt im echten Browser alle Spiele der Kinder durch und prüft, dass der eigene Lernstand unberührt bleibt.
const test = require('node:test');
const assert = require('node:assert');
const { openApp } = require('./browser.js');
const kurs = require('../tools/kurs.js');

const { KIDS, createKidsReport } = kurs(
  ['kids-course.js', 'kids-english.js', 'kids-science.js', 'kids-spanish.js', 'kids-extra.js', 'kids-report.js'],
  ['KIDS', 'createKidsReport']
);

// Läuft vor der App: Ton ist sofort zu Ende und Pausen sind kurz, sonst dauert ein Durchgang Minuten.
// played zählt die Aufnahmen.
function hurry() {
  const wait = window.setTimeout;
  window.setTimeout = (f, ms, ...x) => wait(f, ms / 20, ...x);
  window.played = 0;
  HTMLMediaElement.prototype.play = function () {
    window.played++;
    wait(() => this.onended?.(), 10);
    return Promise.resolve();
  };
}

// Ein Schritt so, wie ein Kind tippt. Kennt die Wörter aus KIDS und das, was auf dem Bildschirm steht.
function step({ wrong }) {
  // Schreiben: das Wort über das deutsche Wort oder die Ziffer finden, ab und zu falsch
  const lang = document.querySelector('.k-lang [aria-pressed]')?.dataset.x;
  const mine = w => (w.match(/^(en|es|de):/)?.[1] || 'hr') === (lang === 'sk' ? 'de' : lang || 'hr');
  const input = document.querySelector('#k-word');
  if (input) {
    const de = document.querySelector('#kids .k-ask, #kids .k-word').innerText;
    const word = Object.keys(KIDS.words).find(w => mine(w) && KIDS.words[w][0] === de);
    input.value = wrong ? 'xx' : word.replace(/^(en|es|de):/, '');
    input.form.requestSubmit();
    return 'write';
  }
  const all = s => [...document.querySelectorAll('#kids ' + s)].filter(b => !b.disabled);
  if (all('.k-end').length) return 'ende';
  const kind = document.querySelector('#kids .in').classList[1].slice(2);
  const tap = b => (b?.click(), kind);
  if (all('.k-next').length) return tap(all('.k-next')[0]);
  if (kind !== 'memo') window.memo = null;
  else {
    // Aufgedeckte Karten merken, dann bekannte Paare zuerst
    const cards = [...document.querySelectorAll('#kids .k-card')];
    const mem = (window.memo ??= new Map());
    const word = c =>
      Object.entries(KIDS.words).find(
        ([w, [de]]) => mine(w) && (w.replace(/^(en|es|de):/, '').trim() === c.innerText.trim() || de === c.ariaLabel)
      )?.[0];
    cards.forEach((c, i) => c.classList.contains('up') && mem.set(i, word(c)));
    const up = cards.findIndex(c => c.matches('.up:not(.done)'));
    if (cards.filter(c => c.matches('.up:not(.done)')).length > 1) return 'warten';
    const closed = cards.map((c, i) => i).filter(i => cards[i].classList.contains('back'));
    const known = closed.find(i =>
      up < 0 ? closed.some(j => j !== i && mem.has(i) && mem.get(j) === mem.get(i)) : mem.get(i) === mem.get(up)
    );
    return tap(cards[known ?? closed.find(i => !mem.has(i)) ?? closed[0]]);
  }
  if (kind === 'cards') return tap(all('.k-card:not(.seen)')[0]);
  const right = all('.a[data-kid=tap]');
  if (right.length) return tap(wrong ? all('[data-kid=tap]:not(.a)')[0] : right[0]);
  const any = all('[data-kid=tap]');
  return tap(any[Math.floor(Math.random() * any.length)]);
}
async function play(page, id) {
  await page.click(`[data-kid=play][data-x=${id}]`);
  const kinds = new Set();
  for (let i = 0; i < 1500; i++) {
    const did = await page.evaluate(step, { wrong: i % 5 === 0 });
    if (did === 'ende') return kinds;
    kinds.add(did);
    await page.waitForTimeout(15);
  }
  throw new Error(`${id} endet nicht: ` + (await page.locator('#kids').innerHTML()));
}
async function addKid(page, name, reads) {
  await page.selectOption('#who', '+');
  await page.fill('#kid-name', name);
  if (reads) await page.check('#kid-reads');
  await page.click('#kid-form button');
  await page.locator('#who option', { hasText: name }).waitFor({ state: 'attached' });
}

// Schaltet in den Einstellungen den Spielplatz für alle Fächer aller Kinder frei
async function unlockAll(page) {
  const locked = page.locator('[data-kid-spiel]:not(:checked)');
  while (await locked.count()) await locked.first().click();
}
const READ = [10, 11, 17, 12, 13, 14, 15, 16],
  PICTURES = [10, 17, 14, 15, 18, 16];
const upTo = (id, n) => Array.from({ length: n }, (_, i) => id + (i + 1));
const withNr = (id, list) => list.map(n => id + n);

for (const [name, reads, ids, lang] of [
  ['Lea', true, [...upTo('g', 5), ...withNr('g', READ)]],
  ['Tin', false, [...upTo('k', 5), ...withNr('k', PICTURES)]],
  ['Lea', true, [...upTo('eg', 6), ...withNr('eg', READ)], 'Spanisch'],
  ['Tin', false, [...upTo('ek', 5), ...withNr('ek', PICTURES)], 'Spanisch'],
  ['Lea', true, [...upTo('e', 9), 'e20', ...withNr('e', READ)], 'Englisch'],
  ['Tin', false, [...upTo('ak', 6), ...withNr('ak', PICTURES)], 'Englisch'],
  ['Lea', true, [...upTo('sk', 9), 'sk16', ...withNr('sk', [10, 11, 12, 13, 14, 15])], 'Sachkunde']
])
  test(`alle Spiele ${reads ? 'mit' : 'ohne'} Lesen ${lang ? `(${lang}) ` : ''}lassen sich zu Ende spielen`, async t => {
    const { page, errors, saved } = await openApp(t, { init: hurry });
    await addKid(page, name, reads);
    await unlockAll(page);
    const before = await saved(s => s.kids[0]?.spiel?.w.length === (reads ? 4 : 3));
    await page.selectOption('#who', { label: name });
    if (lang) await page.getByRole('button', { name: lang, exact: true }).click();
    assert.deepEqual(await page.locator('[data-kid=play]').evaluateAll(b => b.map(x => x.dataset.x)), ids);
    for (const id of ids) {
      assert.ok(
        (await play(page, id)).size >=
          (KIDS.sets.find(s => s.id === id).extra ? 1 : ['e6', 'sk6'].includes(id) ? 2 : 3),
        id
      );
      await page.click('.k-end [data-kid=quit]');
      await page.locator(`[data-x=${id}] .k-paw`).waitFor();
    }
    assert.ok(!(await page.content()).includes('auf Anhieb'), 'Das Kind sieht keine Auswertung');
    const after = await saved(s => Object.keys(s.kids[0].done).length === ids.length);
    const { log } = after.kids[0];
    assert.deepEqual(
      log.map(x => [x.s, x.e]),
      ids.map(id => [id, 1])
    );
    const { SKILLS } = createKidsReport(KIDS);
    // „Was fehlt?“ ohne Lesen ist ein reines Merkspiel
    for (const x of log) assert.ok(x.r.length || (!reads && x.s.endsWith('15')), x.s + ' ohne Ergebnis');
    for (const [k, w] of log.flatMap(x => x.r)) {
      assert.ok(
        SKILLS.some(([, kinds]) => kinds.includes(k)),
        k
      );
      assert.ok(w || ['monster', 'basket', 'ear'].includes(k), k);
    }
    assert.ok(log.some(x => x.r.some(r => r[2])) && log.some(x => x.r.some(r => !r[2])));
    for (const k of ['days', 'done', 'srs', 'badges', 'coins', 'hearts', 'freezes', 'frozen'])
      assert.deepEqual(after[k], before[k], 'Eigener Lernstand verändert: ' + k);
    assert.deepEqual(errors, []);
  });

test('wer noch nicht liest, sieht im Spiel keinen Text und hört die Anleitung', async t => {
  const { page } = await openApp(t, { init: hurry });
  await addKid(page, 'Tin', false);
  await unlockAll(page);
  await page.selectOption('#who', { label: 'Tin' });
  assert.equal(
    (await page.locator('.k-home .in > :not(.k-hello)').allInnerTexts()).join('').replace(/[^\p{L}]/gu, ''),
    ''
  );
  assert.equal((await page.locator('.k-lang').innerText()).replace(/[^\p{L}]/gu, ''), '', 'Fahnen statt Wörter');
  // Auch auf schmalen Handys stehen alle Fahnen in einer Zeile
  await page.setViewportSize({ width: 320, height: 640 });
  const tops = await page.locator('.k-flag').evaluateAll(b => b.map(x => x.offsetTop));
  assert.deepEqual([tops.length, new Set(tops).size], [3, 1]);
  await page.setViewportSize({ width: 390, height: 800 });
  for (const id of [
    ...upTo('k', 5),
    ...withNr('k', PICTURES),
    'ek1',
    'ek5',
    'ek14',
    ...upTo('ak', 6),
    'ak14',
    'ak16'
  ]) {
    if (id === 'ek1') await page.click('[data-kid=lang][data-x=es]');
    if (id === 'ak1') await page.click('[data-kid=lang][data-x=en]');
    const before = await page.evaluate(() => window.played);
    await page.click(`[data-kid=play][data-x=${id}]`);
    await page.waitForFunction(n => window.played > n, before); // die Anleitung kommt von selbst
    for (let i = 0; i < 1500; i++) {
      assert.equal((await page.locator('#kids').innerText()).replace(/[^\p{L}]/gu, ''), '', id);
      if ((await page.evaluate(step, { wrong: false })) === 'ende') break;
      await page.waitForTimeout(15);
    }
    await page.click('.k-end [data-kid=quit]');
  }
});

test('auf den Lautsprecher tippen, während das Lob läuft, hält das Spiel nicht an', async t => {
  const { page, errors } = await openApp(t, { init: hurry });
  await addKid(page, 'Tin', false);
  await page.selectOption('#who', { label: 'Tin' });
  await page.click('[data-kid=play][data-x=k1]');
  while ((await page.evaluate(step, { wrong: false })) === 'cards') await page.waitForTimeout(15);
  await page.locator('.k-card.a').waitFor();
  const width = () => page.locator('#kids .bar i').getAttribute('style');
  const old = await width();
  await page.evaluate(() => {
    document.querySelector('.k-card.a')?.click();
    const timer = setInterval(() => document.querySelector('.k-ear')?.click(), 1);
    setTimeout(() => clearInterval(timer), 6000);
  });
  await page.waitForFunction(o => document.querySelector('#kids .bar i').getAttribute('style') !== o, old);
  // Mitten in einer Aufgabe schließen darf später nichts mehr auslösen
  await page.click('.k-quit');
  await page.waitForTimeout(300);
  assert.ok(await page.locator('#kids').isHidden());
  assert.deepEqual(errors, []);
});

test('hängt der Ton, laufen die Spiele trotzdem weiter', async t => {
  const { page, errors } = await openApp(t, { init: hurry });
  await addKid(page, 'Tin', false);
  await page.selectOption('#who', { label: 'Tin' });
  await page.route('**/audio/*.mp3', () => {}); // antwortet nie
  assert.ok((await play(page, 'k5')).has('doors'));
  await page.unrouteAll({ behavior: 'ignoreErrors' });
  assert.deepEqual(errors, []);
});

test('Spielen auf einem alten Gerät setzt eigene Münzen und Einstellungen nicht zurück', async t => {
  const { page, saved, otherDevice } = await openApp(t, { init: hurry });
  await addKid(page, 'Tin', false);
  const s = await saved(x => x.kids.length === 1);
  await page.selectOption('#who', { label: 'Tin' });
  await otherDevice({ ...s, updated: Date.now(), coins: 500, freezes: 2, opts: { ...s.opts, goal: 60 } });
  await play(page, 'k1');
  const after = await saved(x => x.kids[0].done.k1);
  assert.deepEqual([after.coins, after.freezes, after.opts.goal], [500, 2, 60]);
});

test('wechseln, neu laden, zurück zum eigenen Konto, entfernen', async t => {
  const { page, errors, saved } = await openApp(t);
  await addKid(page, '<b>Lea', true);
  await page.selectOption('#who', { label: '<b>Lea' });
  await page.getByRole('heading', { name: 'Bok, <b>Lea!' }).waitFor();
  assert.equal(await page.locator('#app .stat').count(), 0, 'keine Serie, Herzen oder Münzen');
  await page.reload();
  await page.locator('.k-isles').waitFor();
  // Mitten im Spiel abbrechen zählt nicht
  await page.click('[data-x=g1]');
  await page.click('.k-quit');
  assert.equal(await page.locator('.k-paw').count(), 0);
  await page.selectOption('#who', { label: 'Ana' });
  await page.locator('#weiter').waitFor();
  await page.click('#go-mehr');
  await page.click('#m-kinder');
  await page.locator('[data-kid-reads]').uncheck();
  await saved(s => s.kids[0].liest === false);
  // „Von vorn beginnen“ betrifft nur den eigenen Lernstand
  await page.click('#m-back');
  await page.click('#m-konto');
  await page.click('#reset');
  await page.click('#reset');
  await saved(s => s.epoch === 1 && s.kids[0].name === '<b>Lea');
  await page.click('#go-mehr');
  await page.click('#m-kinder');
  await page.click('[data-kid=remove]');
  await page.click('[data-kid=remove]');
  const s = await saved(x => x.kids[0].weg);
  assert.equal(s.kids[0].name, '');
  assert.equal(await page.locator('#who option').count(), 2);
  assert.deepEqual(errors, []);
});

test('Sachkunde: Lösungswort wächst, Organ springt nur an seinen Platz, Eltern sehen Fragen zum Üben', async t => {
  const { page, errors, saved } = await openApp(t, { init: hurry });
  await addKid(page, 'Lea', true);
  await page.selectOption('#who', { label: 'Lea' });
  await page.getByRole('button', { name: 'Sachkunde' }).click();
  await page.getByRole('heading', { name: 'Hallo, Lea!' }).waitFor();
  await page.click('[data-kid=play][data-x=sk6]');
  const letters = async () => (await page.locator('.k-slots').innerText()).replace(/\s/g, '');
  assert.equal(await letters(), '');
  await page.locator('.k-card:not(.a)').first().click();
  assert.equal(await letters(), '');
  await page.click('.k-card.a');
  assert.equal(await letters(), 'S');
  await page.click('.k-quit');
  await page.click('[data-kid=play][data-x=sk1]');
  while (!(await page.locator('.g-body').count())) {
    await page.evaluate(step, { wrong: false });
    await page.waitForTimeout(15);
  }
  const spots = page.locator('.k-body button');
  assert.equal(await spots.count(), 8);
  await page.locator('.k-body button:not(.a)').first().click();
  assert.equal(await spots.count(), 8);
  // Auch auf kleinen und niedrigen Bildschirmen verdeckt kein Platz einen anderen
  for (const [width, height] of [
    [320, 568],
    [800, 360],
    [390, 800]
  ]) {
    await page.setViewportSize({ width, height });
    const gap = await spots.evaluateAll(all => {
      const at = all.map(b => b.getBoundingClientRect());
      return Math.min(...at.flatMap((p, i) => at.slice(i + 1).map(q => Math.hypot(p.x - q.x, p.y - q.y) - p.width)));
    });
    assert.ok(gap >= 0, `${width}×${height}: ${gap}`);
  }
  for (let n = 8; n; n--) {
    assert.equal(await spots.count(), n);
    await page.click('.k-body button.a');
  }
  await page.click('.k-quit');
  await saved(s => s.kids[0].log?.length === 2);
  await page.selectOption('#who', { label: 'Ana' });
  await page.click('#go-mehr');
  await page.click('#m-uebersicht');
  const report = await page.locator('#report').innerText();
  for (const x of ['Baderegeln', 'Organe und Gelenke erkennen', '1 von 1 Mal falsch'])
    assert.ok(report.includes(x), x + ' fehlt in: ' + report);
  assert.deepEqual(errors, []);
});

test('eigene Englisch-Wörter eintragen, spielen und mit der Stimme des Geräts hören', async t => {
  const { page, errors, saved, otherDevice } = await openApp(t, { init: hurry });
  await addKid(page, 'Lea', true);
  const box = page.locator('[data-kid-own]');
  const save = () => page.getByRole('button', { name: 'Wörter speichern' }).click();
  await box.fill('window = Fenster\nTür');
  await save();
  await page.getByText('Noch nicht gespeichert').waitFor();
  assert.equal(await box.inputValue(), 'window = Fenster\nTür', 'Getipptes bleibt stehen');
  await box.fill('window = Fenster\ndoor=<b>Tür\n\nchair = Stuhl\ntable = Tisch\nDoor = Tür');
  await save();
  await page.getByText('4 Wörter gespeichert.').waitFor();
  assert.equal(await box.inputValue(), 'window = Fenster\nDoor = Tür\nchair = Stuhl\ntable = Tisch');
  await saved(s => s.kids[0].en?.w.length === 4);
  await page.selectOption('#who', { label: 'Lea' });
  assert.equal(await page.locator('[data-x=own]').count(), 0, 'nur bei Englisch');
  await page.getByRole('button', { name: 'Englisch' }).click();
  await page.reload();
  await page.evaluate(() => {
    window.heard = [];
    speechSynthesis.speak = u => {
      window.heard.push(u.lang + ' ' + u.text);
      setTimeout(() => u.onend(), 5);
    };
  });
  await page.click('[data-kid=play][data-x=own]'); // Die Wahl der Sprache bleibt nach dem Neuladen
  await page.locator('.k-card', { hasText: 'window' }).click();
  await page.waitForFunction(() => window.heard.includes('en-GB window'));
  await page.click('.k-quit');
  assert.ok((await play(page, 'own')).has('write'));
  await page.click('.k-end [data-kid=quit]');

  // Andere Übersetzung als im eingebauten Set, und Wörter von einem zweiten Gerät während des Tippens
  await page.selectOption('#who', '+');
  await box.fill('orange = Apfelsine\nbike = Fahrrad\nbicycle = Fahrrad\nred = rot');
  await save();
  await page.getByText('braucht es 4 mit verschiedener Bedeutung').waitFor();
  const s = await saved(x => x.kids[0].en.w[0][0] === 'orange');
  await box.fill((await box.inputValue()) + '\nsun = Sonne');
  s.kids[0].en = { t: Date.now(), w: [...s.kids[0].en.w, ['moon', 'Mond']] };
  await otherDevice(s);
  await page.evaluate(() => {
    document.activeElement.blur();
    dispatchEvent(new Event('online'));
  });
  await page.waitForFunction(() => document.querySelector('[data-kid-own]').value.includes('moon = Mond'));
  await save();
  await saved(x => ['sun', 'moon'].every(w => x.kids[0].en.w.some(y => y[0] === w)));
  await page.selectOption('#who', { label: 'Lea' });
  await page.click('[data-kid=play][data-x=own]');
  const orange = page.locator('.k-card', { hasText: 'orange' });
  assert.match(await orange.innerText(), /Apfelsine/);
  assert.deepEqual(errors, []);
});

test('Schreiben: erst Hilfe, dann vormachen, und am Ende kommt das Wort noch einmal', async t => {
  const { page } = await openApp(t, { init: hurry });
  await addKid(page, 'Lea', true);
  await page.selectOption('#who', { label: 'Lea' });
  await page.getByRole('button', { name: 'Englisch' }).click();
  await page.click('[data-kid=play][data-x=e1]');
  while (!(await page.locator('#k-word').count())) {
    await page.evaluate(step, { wrong: false });
    await page.waitForTimeout(15);
  }
  const german = await page.locator('.k-ask').innerText();
  const word = await page.evaluate(
    de => Object.keys(KIDS.words).find(w => w.startsWith('en:') && KIDS.words[w][0] === de),
    german
  );
  const type = async x => {
    await page.fill('#k-word', x);
    await page.keyboard.press('Enter');
  };
  await type(word[3] + 'qq');
  assert.equal((await page.locator('.k-hint').innerText()).replace(/\s/g, ''), word[3] + '_'.repeat(word.length - 4));
  await type('qq');
  await page.locator('.k-text', { hasText: word.slice(3) }).waitFor();
  await type(word.slice(3).toUpperCase());
  await page.click('.k-next');
  const asked = [];
  for (let i = 0; i < 300 && !(await page.locator('.k-end').count()); i++) {
    if (await page.locator('#k-word').count()) asked.push(await page.locator('.k-ask').innerText());
    await page.evaluate(step, { wrong: false });
    await page.waitForTimeout(15);
  }
  assert.equal(asked.at(-1), german);
});

test('Spielplatz: mit dem Stift ziehen, tippen geht auch, und er rückt nach oben, wenn alles gespielt ist', async t => {
  const { page, errors, saved, otherDevice } = await openApp(t, { init: hurry });
  await addKid(page, 'Lea', true);
  await unlockAll(page);
  const s = await saved(x => x.kids.length === 1);
  await saved(x => x.kids[0].spiel.w.length === 4);
  const base = KIDS.sets.filter(x => x.lang === 'en' && x.liest && !x.extra).map(x => x.id);
  await page.selectOption('#who', { label: 'Lea' });
  await page.getByRole('button', { name: 'Englisch' }).click();
  const first = () => page.locator('[data-kid=play]').first().getAttribute('data-x');
  assert.equal(await first(), 'e1');
  await page.click('[data-kid=play][data-x=e11]');
  const middle = async l => {
    const b = await l.boundingBox();
    return [b.x + b.width / 2, b.y + b.height / 2];
  };
  const found = () => page.locator('.k-find .ok').count();
  // Der erste Buchstabe ist das Feld a. Nach dem Antippen ist es der letzte.
  const start = page.locator('.k-letters .a');
  const from = await start.getAttribute('data-x');
  await start.click();
  const to = await page.locator('.k-letters .a').getAttribute('data-x');
  await page.click('.k-letters .on'); // Auswahl wieder aufheben
  assert.equal(await page.locator('.k-letters .on').count(), 0);
  await page.mouse.move(...(await middle(page.locator(`[data-x="${from}"]`))));
  await page.mouse.down();
  await page.mouse.move(...(await middle(page.locator(`[data-x="${to}"]`))), { steps: 5 });
  assert.equal(await page.locator('.k-line').count(), 1);
  await page.mouse.up();
  assert.equal(await page.locator('.k-line').count(), 0);
  assert.equal(await found(), 1);
  await page.click('.k-letters .a');
  await page.click('.k-letters .a');
  assert.equal(await found(), 2);
  await page.click('.k-quit');
  // Verbinden: erst falsch, dann richtig ziehen
  await page.click('[data-kid=play][data-x=e17]');
  const word = (await page.locator('.k-match .a').getAttribute('data-x')).slice(1);
  const pull = async x => {
    await page.mouse.move(...(await middle(page.locator(`[data-x="l${word}"]`))));
    await page.mouse.down();
    await page.mouse.move(...(await middle(page.locator(x))), { steps: 5 });
    await page.mouse.up();
  };
  await pull(`.k-match [data-x^="r"]:not([data-x="r${word}"])`.replace(/$/, ' >> nth=0'));
  assert.equal(await page.locator('.k-match .ok').count(), 0);
  await pull(`[data-x="r${word}"]`);
  assert.equal(await page.locator('.k-match .ok').count(), 2);
  await page.click('.k-quit');
  const after = await saved(x => x.kids[0].log?.length === 2);
  assert.deepEqual(after.kids[0].log[1].r, [['back', word, 1]]);
  after.kids[0].done = Object.fromEntries(base.map(id => [id, 1]));
  after.kids[0].t = Date.now();
  await otherDevice({ ...s, ...after, updated: Date.now() });
  await page.reload();
  await page.locator('.k-area').first().waitFor();
  await page.waitForFunction(() => document.querySelector('[data-kid=play]')?.dataset.x === 'e10');
  assert.deepEqual(await page.locator('.k-area').allInnerTexts(), ['Spielplatz', 'Lernspiele']);
  assert.deepEqual(errors, []);
});

test('Spielplatz: Doppeltipp beantwortet nichts Neues, Kreuzworträtsel merkt sich Fehler beim Wechseln', async t => {
  const { page, errors, saved } = await openApp(t);
  await addKid(page, 'Lea', true);
  await unlockAll(page);
  await page.selectOption('#who', { label: 'Lea' });
  await page.getByRole('button', { name: 'Englisch' }).click();
  await page.click('[data-kid=play][data-x=e14]');
  // Zwei Tipps auf dieselbe Kiste, bis zweimal nacheinander verschiedene Kisten dran wären
  for (let i = 0; i < 4; i++) {
    await page.evaluate(() => {
      const box = document.querySelector('.k-boxes .a').dataset.x;
      for (let n = 0; n < 2; n++) document.querySelector(`.k-boxes [data-x="${box}"]`).click();
    });
    await page.waitForTimeout(450);
  }
  await page.click('.k-quit');
  const sorted = (await saved(s => s.kids[0].log?.length === 1)).kids[0].log[0].r;
  assert.deepEqual(
    sorted.map(r => r[2]),
    [0, 0, 0, 0]
  );
  await page.click('[data-kid=play][data-x=e12]');
  const type = async x => {
    await page.fill('#k-word', x);
    await page.keyboard.press('Enter');
  };
  await type('xx');
  await type('xx');
  const word = (await page.locator('.g-cross .k-text').innerText()).trim();
  await page.click('.k-nums [data-x="1"]');
  assert.equal(await page.locator('.g-cross .k-text').count(), 0);
  await page.click('.k-nums [data-x="0"]');
  assert.equal((await page.locator('.g-cross .k-text').innerText()).trim(), word);
  await type(word);
  await page.locator('.k-nums [data-x="0"]:disabled').waitFor();
  await page.click('.k-quit');
  const crossed = (await saved(s => s.kids[0].log?.length === 2)).kids[0].log[1].r;
  assert.deepEqual(crossed, [['cross', 'en:' + word, 2]]);
  assert.deepEqual(errors, []);
});

test('Verbinden ohne Lesen: Ein ungehörter Lautsprecher zählt nicht als Antwort', async t => {
  const { page, errors, saved } = await openApp(t, { init: hurry });
  await addKid(page, 'Tin', false);
  await unlockAll(page);
  await page.selectOption('#who', { label: 'Tin' });
  await page.click('[data-kid=play][data-x=k17]');
  const first = (await page.locator('.k-match .a').getAttribute('data-x')).slice(1);
  // Erst ein falsches Bild, dann der Lautsprecher: Er spricht nur und ist ausgewählt
  await page.locator(`.k-match [data-x^="r"]:not([data-x="r${first}"])`).first().click();
  const before = await page.evaluate(() => window.played);
  await page.click(`[data-x="l${first}"]`);
  await page.waitForFunction(n => window.played > n, before);
  assert.equal(await page.locator('.k-match .on').getAttribute('data-x'), 'l' + first);
  await page.click(`[data-x="r${first}"]`);
  await page.click('.k-quit');
  const s = await saved(x => x.kids[0].log?.length === 1);
  assert.deepEqual(s.kids[0].log[0].r, [['ear', first, 0]]);
  assert.deepEqual(errors, []);
});

test('Lernübersicht: Runden, Abbruch und Ergebnisse je Kind', async t => {
  const { page, errors, saved } = await openApp(t, { init: hurry });
  await addKid(page, '<b>Lea', true);
  await addKid(page, 'Tin', false);
  const open = async () => {
    await page.click('#go-mehr');
    await page.click('#m-uebersicht');
  };
  await open();
  await page.getByText('Hier hat <b>Lea noch nichts gespielt.').waitFor();
  await page.click('#m-back');
  await page.selectOption('#who', { label: 'Tin' });
  await play(page, 'k1');
  await page.click('.k-end [data-kid=quit]');
  // Nach einer Antwort abbrechen: Die Runde steht da, zählt aber nicht als gespielt
  await page.click('[data-kid=play][data-x=k2]');
  await page.waitForFunction(run => {
    if (document.querySelector('#kids .bar i').style.width > '20%') return true;
    new Function('return ' + run)()({ wrong: false });
    return false;
  }, step.toString());
  await page.click('.k-quit');
  const s = await saved(x => x.kids.some(k => k.log?.length === 2));
  const tin = s.kids.find(k => k.log);
  assert.deepEqual(
    tin.log.map(x => [x.s, x.e]),
    [
      ['k1', 1],
      ['k2', 0]
    ]
  );
  assert.deepEqual(tin.done, { k1: 1 });
  await page.selectOption('#who', { label: 'Ana' });
  await open();
  await page.getByRole('button', { name: 'Tin' }).click();
  const text = await page.locator('#report').innerText();
  for (const x of ['2 Runden', '1-mal zu Ende gespielt', '1-mal abgebrochen', 'Hören und verstehen', 'Heute, '])
    assert.ok(text.includes(x), x + ' fehlt in: ' + text);
  assert.deepEqual(
    await page.locator('[data-rlang]').allInnerTexts(),
    ['Kroatisch', 'Spanisch', 'Englisch'],
    'Sachkunde nur für Kinder, die lesen'
  );
  await page.getByRole('button', { name: '<b>Lea' }).click();
  await page.getByRole('button', { name: 'Englisch' }).click();
  await page.getByText('noch nichts gespielt').waitFor();
  assert.deepEqual(errors, []);
});

test('Handy weglegen sichert die laufende Runde, danach geht sie als dieselbe weiter', async t => {
  const { page, saved } = await openApp(t, { init: hurry });
  await addKid(page, 'Tin', false);
  await page.selectOption('#who', { label: 'Tin' });
  await page.click('[data-kid=play][data-x=k5]');
  await page.locator('#kids .k-card').first().waitFor();
  await page.evaluate(() => {
    const now = Date.now;
    Date.now = () => now() + 20e3; // zwanzig Sekunden später
    const hide = on => {
      Object.defineProperty(document, 'hidden', { configurable: true, value: on });
      document.dispatchEvent(new Event('visibilitychange'));
    };
    hide(true);
    Date.now = () => now() + 3600e3; // eine Stunde Pause zählt nicht
    hide(false);
  });
  const [half] = (await saved(s => s.kids[0].log?.length)).kids[0].log;
  assert.equal(half.e, 0);
  assert.ok(half.d >= 20 && half.d < 40, String(half.d));
  for (let i = 0; i < 1500 && (await page.evaluate(step, { wrong: false })) !== 'ende'; i++)
    await page.waitForTimeout(15);
  const { log } = (await saved(s => s.kids[0].log[0].e)).kids[0];
  assert.equal(log.length, 1);
  assert.ok(log[0].t === half.t && log[0].d < 300, JSON.stringify(log[0]));
});

test('Fehler landen beim richtigen Wort: Farbe und Kleid einzeln, im Korb nur, wenn es eindeutig ist', async t => {
  const { page, saved } = await openApp(t, { init: hurry });
  await addKid(page, 'Lea', true);
  await page.selectOption('#who', { label: 'Lea' });
  await page.getByRole('button', { name: 'Englisch' }).click();
  await page.click('[data-kid=play][data-x=e6]');
  // Erst das richtige Kleid in der falschen Farbe, dann richtig. Beschriftung: „Rock, rot“
  await page.locator('.k-card.a').waitFor();
  const [wear, colour] = (await page.locator('.k-card.a').getAttribute('aria-label')).split(', ');
  await page.locator(`.k-card:not(.a)[aria-label^="${wear}, "]`).click();
  await page.click('.k-card.a');
  await page.click('.k-quit');
  const look = (await saved(s => s.kids[0].log?.length === 1)).kids[0].log[0].r;
  assert.deepEqual(
    look.map(([, w, bad]) => [KIDS.words[w][0], bad]),
    [
      [colour, 1],
      [wear, 0]
    ]
  );

  await page.getByRole('button', { name: 'Kroatisch' }).click();
  await page.click('[data-kid=play][data-x=g5]');
  while (!(await page.locator('.g-basket').count())) {
    await page.evaluate(step, { wrong: false });
    await page.waitForTimeout(15);
  }
  const wrong = page.locator('button.k-card:not(.a)').first();
  await wrong.click();
  for (let i = 0; i < 3; i++) await page.locator('button.k-card.a').first().click();
  await wrong.click();
  await page.locator('button.k-card.a').click();
  await page.click('.k-quit');
  const { r } = (await saved(s => s.kids[0].log?.length === 2)).kids[0].log[1];
  assert.deepEqual(
    r.map(([k, w, bad]) => [k, !!w, bad]),
    [
      ['basket', false, 1],
      ['basket', true, 0],
      ['basket', true, 0],
      ['basket', true, 0],
      ['basket', true, 1]
    ]
  );
});

test('nach einem Update lädt eine offene App neu, aber nicht mitten im Spiel', async t => {
  const { page } = await openApp(t, { init: hurry });
  await addKid(page, 'Tin', false);
  await page.selectOption('#who', { label: 'Tin' });
  await page.click('[data-kid=play][data-x=k1]');
  await page.evaluate(() => (window.oldPage = true));
  await page.route('**/api/progress', async r => {
    if (r.request().method() !== 'GET') return r.continue();
    const res = await r.fetch();
    await r.fulfill({ response: res, json: { ...(await res.json()), app: 'neu' } });
  });
  const back = async () => {
    const seen = page.waitForResponse(r => r.url().endsWith('/api/progress') && r.request().method() === 'GET');
    await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
    await seen;
    await page.waitForTimeout(300);
  };
  const old = () => page.evaluate(() => window.oldPage);
  await back();
  assert.ok((await old()) && (await page.locator('#kids').isVisible()));
  await page.click('.k-quit');
  // Eingetipptes bleibt, auch wenn das Feld nicht mehr ausgewählt ist
  await page.selectOption('#who', '+');
  await page.fill('#kid-name', 'Mia');
  await page.evaluate(() => document.activeElement.blur());
  await back();
  assert.ok(await old());
  await page.click('#go-mehr');
  await page.evaluate(() => document.activeElement.blur());
  await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
  await page.waitForFunction(() => !window.oldPage && document.querySelector('#m-kinder'));
  await page.evaluate(() => (window.oldPage = true));
  await back();
  assert.ok(await old(), 'nur einmal');
});

test('Fächer je Kind auswählen: Die Startseite zeigt nur die gewählten', async t => {
  const { page, errors, saved } = await openApp(t);
  await addKid(page, 'Lea', true);
  await addKid(page, 'Tin', false);
  await page.click('#go-mehr');
  await page.click('#m-inhalte');
  await page.locator('.k-fach').nth(1).waitFor();
  const [lea, tin] = [page.locator('.k-fach').nth(0), page.locator('.k-fach').nth(1)];
  assert.equal(await lea.locator('input').count(), 4);
  assert.equal(await tin.locator('input').count(), 3);
  await lea.getByLabel('Sachkunde').uncheck();
  await lea.getByLabel('Kroatisch').uncheck();
  await tin.getByLabel('Spanisch').uncheck();
  await tin.getByLabel('Englisch').uncheck();
  assert.ok(await tin.getByLabel('Kroatisch').isDisabled(), 'eins bleibt immer an');
  await saved(s => s.kids[1].fach?.w.join() === 'hr,sk' && s.kids[0].fach?.w.join() === 'es,en');
  await page.selectOption('#who', { label: 'Lea' });
  await page.getByRole('heading', { name: '¡Hola, Lea!' }).waitFor();
  assert.deepEqual(await page.locator('.k-lang button').allInnerTexts(), ['Spanisch', 'Englisch']);
  await page.selectOption('#who', { label: 'Tin' });
  await page.locator('[data-x=k1]').waitFor();
  assert.equal(await page.locator('.k-lang').count(), 0);
  assert.deepEqual(errors, []);
});

test('Spielplatz freischalten: neue Kinder haben ihn erst nach dem Häkchen, je Kind und Fach', async t => {
  const { page, errors, saved, otherDevice } = await openApp(t);
  await addKid(page, 'Lea', true);
  await addKid(page, 'Tin', false);
  const areas = () => page.locator('.k-area').count();
  const box = (name, fach) =>
    page
      .locator('.k-row', { has: page.locator('b', { hasText: new RegExp(`^${name}$`) }) })
      .locator(`[data-kid-spiel=${fach}]`);
  await page.selectOption('#who', { label: 'Lea' });
  for (const x of ['hr', 'es', 'en', 'sk']) {
    await page.click(`[data-kid=lang][data-x=${x}]`);
    assert.equal(await areas(), 0, x);
  }
  await page.selectOption('#who', '+');
  assert.equal(await page.locator('[data-kid-spiel]').count(), 7, 'Sachkunde nur mit Lesen');
  await box('Lea', 'hr').check();
  await box('Tin', 'en').check();
  await saved(x => x.kids[0].spiel.w.length + x.kids[1].spiel.w.length === 2);
  await page.selectOption('#who', { label: 'Lea' });
  await page.click('[data-kid=lang][data-x=hr]');
  assert.equal(await areas(), 1);
  await page.click('[data-kid=lang][data-x=es]');
  assert.equal(await areas(), 0);
  await page.selectOption('#who', { label: 'Tin' });
  assert.equal(await areas(), 0);
  await page.click('[data-kid=lang][data-x=en]');
  assert.equal(await areas(), 1);
  await page.selectOption('#who', '+');
  await box('Tin', 'en').uncheck();
  const s = await saved(x => x.kids.every(k => k.name !== 'Tin' || !k.spiel.w.length));
  // Kinder von vor der Freischaltung haben keine Angabe: Auch bei ihnen ist alles gesperrt
  const lea = s.kids.find(k => k.name === 'Lea');
  const old = { ...lea, id: 'alt', name: 'Ida' };
  delete old.spiel;
  await otherDevice({ ...s, updated: Date.now(), kids: [...s.kids, old] });
  await page.reload();
  await page.locator('#who option', { hasText: 'Ida' }).waitFor({ state: 'attached' });
  await page.selectOption('#who', '+');
  const ida = () => page.locator('[data-of=alt][data-kid-spiel]').evaluateAll(b => b.map(x => x.checked));
  assert.deepEqual(await ida(), [false, false, false, false]);
  // „Kann schon lesen“ schaltet nichts frei
  const second = page.locator('[data-kid-reads=alt]');
  await second.uncheck();
  const off = await saved(x => x.kids.find(k => k.id === 'alt')?.liest === false);
  assert.equal(off.kids.find(k => k.id === 'alt').spiel, undefined, 'speichert keine Freischaltung');
  assert.deepEqual(await ida(), [false, false, false]);
  await second.check();
  assert.deepEqual(await ida(), [false, false, false, false]);
  await box('Ida', 'sk').check();
  const now = await saved(x => x.kids.find(k => k.id === 'alt')?.spiel?.w.length === 1);
  assert.deepEqual(now.kids.find(k => k.id === 'alt').spiel.w, ['sk']);
  assert.deepEqual(errors, []);
});
