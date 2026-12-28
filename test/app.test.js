// Spielt die App im echten Browser durch: Lektion, Prüfung, Gespräch und alle Ansichten.
const test = require('node:test');
const assert = require('node:assert');
const { openApp } = require('./browser.js');

// Löst die gerade gezeigte Aufgabe so, wie ein Mensch es täte: lesen oder hören, dann tippen.
// Läuft im Browser und kennt nur den Kurs und das, was auf dem Bildschirm steht.
function answer({ wrong }) {
  const q = s => document.querySelector('#lesson ' + s);
  const all = s => [...document.querySelectorAll('#lesson ' + s)];
  const byText = (list, t) => list.find(b => !b.disabled && b.textContent === t);
  const units = window.spanish ? COURSE_ES : COURSE;
  const lessons = units.flatMap(u => u.lessons);
  const words = lessons.flatMap(l => l.w);
  const lines = units.flatMap(u => u.d.lines.map(l => [l[1], l[2]]));
  const sentences = [...lessons.flatMap(l => l.s), ...lines];
  const heard = q('#spk')?.dataset.say;
  const german = q('.ask')?.textContent;
  const find = list => list.find(x => (heard ? x[0] === heard : x[1] === german));

  if (q('#fin')) return 'ende';
  if (q('.fb')) return (q('#next').click(), 'weiter');
  if (q('.intro') || q('.dlg')) return (q('#next').click(), 'weiter');
  if (q('.match')) {
    const left = all('[data-ml]').find(b => !b.disabled);
    if (!left) return 'warten';
    left.click();
    byText(
      all('[data-mr]'),
      words.find(w => w[0] === left.querySelector('b,span')?.textContent || w[0] === left.textContent)[1]
    ).click();
    return 'paar';
  }
  if (q('#answer')) {
    q('#answer').value = wrong ? 'xyz' : words.find(w => w[1] === german)[0];
    q('#answer').dispatchEvent(new Event('input', { bubbles: true }));
    return (q('#next').click(), 'schreiben');
  }
  if (q('.tiles')) {
    const s = find(sentences);
    const tokens = (heard ? s[1] : s[0]).replace(/[.,!?¿¡]/g, '').split(' ');
    for (const w of wrong ? tokens.slice(1) : tokens) byText(all('[data-tile]'), w).click();
    return (q('#next').click(), 'bausteine');
  }
  let right;
  if (q('.ask u')) {
    const hint = q('.hint').textContent;
    const shown = q('.ask').textContent.replace('\u00a0', '___');
    right = lessons.flatMap(l => l.g).find(g => g[0] === shown && g[3] === hint)[1];
  } else if (q('#again')) right = units.flatMap(u => u.d.q).find(x => x[0] === q('h2').textContent)[1];
  else right = find(words)[heard ? 1 : 0];
  const options = all('[data-opt-i]');
  (wrong ? options.find(b => b.textContent !== right) : byText(options, right)).click();
  return 'auswahl';
}

async function playRound(page, { mistakes = 0 } = {}) {
  const kinds = new Set();
  for (let i = 0; i < 200; i++) {
    const wrong = mistakes > 0;
    const did = await page.evaluate(answer, { wrong });
    if (did === 'ende') return kinds;
    if (['schreiben', 'bausteine', 'auswahl'].includes(did)) {
      kinds.add(did);
      assert.equal(
        await page.locator('#lesson footer.' + (wrong ? 'bad' : 'good')).count(),
        1,
        'Bewertung stimmt nicht: ' + (await page.locator('#lesson').innerText())
      );
      if (wrong) mistakes--;
    }
    if (did === 'warten') await page.waitForTimeout(100);
  }
  throw new Error('Die Runde endet nicht: ' + (await page.locator('#lesson').innerText()));
}

test('erste Lektion fehlerfrei: Punkte, Serie und Speichern auf dem Server', async t => {
  const { page, errors, saved } = await openApp(t);
  await page.click('#weiter');
  const kinds = await playRound(page);
  assert.ok(kinds.has('bausteine') && kinds.has('auswahl'));
  assert.match(await page.locator('#lesson').innerText(), /Fehlerfrei!/);
  await page.click('#fin');
  const s = await saved(x => x.done.u1l1);
  assert.equal(s.done.u1l1, 1);
  assert.equal(Object.values(s.days)[0].xp, 20);
  assert.ok(Object.keys(s.srs).length >= 8);
  await page.reload();
  await page.waitForSelector('#weiter');
  assert.match(await page.locator('#weiter').innerText(), /Wer bist du/);
  assert.deepEqual(errors, []);
});

test('Spanisch dazuwählen: Lektion, Prüfung, Gespräch und Wiederholung, Kroatisch bleibt unberührt', async t => {
  const { page, errors, saved } = await openApp(t);
  await page.click('#to-more');
  await page.check('#c-es');
  await page.click('#nav-lernen');
  await page.locator('#to-es').waitFor();
  assert.deepEqual(await page.locator('.langs button').allInnerTexts(), ['Kroatisch', 'Spanisch']);
  await page.click('#to-es');
  await page.evaluate(() => (window.spanish = true));
  await page.click('#weiter');
  await playRound(page, { mistakes: 1 });
  await page.click('#fin');
  let s = await saved(x => x.done.es1l1);
  assert.ok(Object.keys(s.srs).length >= 8 && Object.keys(s.srs).every(w => w.startsWith('es:')));
  await page.click('#n-es1p');
  await playRound(page);
  await page.click('#fin');
  await page.click('#n-es1d');
  await playRound(page);
  await page.click('#fin');
  await page.click('#nav-ueben');
  await page.click('#r-start');
  await playRound(page);
  await page.click('#fin');
  s = await saved(x => Object.values(x.days)[0]?.r);
  assert.ok(s.done.es1p && s.done.es1d && !Object.keys(s.done).some(x => x.startsWith('u')));
  await page.click('#to-hr');
  await page.getByText('Nach deiner ersten Lektion').waitFor();
  await page.click('#nav-erfolge');
  await page.getByRole('heading', { level: 1, name: 'Turist', exact: true }).waitFor();
  assert.deepEqual(errors, []);
});

test('Lernzeit: zählt pro Tag, auch beim Abbrechen, lange Pausen nur eine Minute', async t => {
  const { page, saved } = await openApp(t);
  const wait = s =>
    page.evaluate(s => {
      const now = Date.now;
      Date.now = () => now() + s * 1000;
    }, s);
  const sec = s => Object.values(s.days)[0]?.sec || 0;
  await page.click('#weiter');
  await wait(40);
  await page.click('#quit');
  const first = sec(await saved(s => sec(s) >= 40));
  assert.ok(first < 60, String(first));
  await page.click('#weiter');
  await wait(50 * 60);
  await page.click('#quit');
  const both = sec(await saved(s => sec(s) > first));
  assert.ok(both - first >= 60 && both - first < 80, String(both));
  await page.click('#go-mehr');
  await page.click('#m-uebersicht');
  assert.match(await page.locator('.r-sum div').first().innerText(), /Heute\s+2 Min\.\s+0 XP/);
});

test('Lernzeit speichern macht den Stand dieses Geräts nicht neuer', async t => {
  const { page, saved, otherDevice } = await openApp(t);
  const s = await saved(() => true);
  await page.click('#weiter');
  await otherDevice({ ...s, updated: Date.now(), coins: 100 });
  await page.evaluate(() => {
    const now = Date.now;
    Date.now = () => now() + 40e3;
  });
  await page.click('#quit');
  assert.equal((await saved(x => Object.values(x.days)[0]?.sec)).coins, 100);
});

test('Fehler kosten Herzen und die Aufgabe kommt noch einmal', async t => {
  const { page, errors, saved } = await openApp(t);
  await page.click('#weiter');
  await playRound(page, { mistakes: 2 });
  assert.match(await page.locator('#lesson').innerText(), /Geschafft!/);
  await page.click('#fin');
  assert.equal((await saved(x => x.done.u1l1)).hearts.n, 3);
  assert.deepEqual(errors, []);
});

test('ohne Herzen startet keine Lektion, aber die Knöpfe auf der Seite gehen', async t => {
  const { page, errors, saved, otherDevice } = await openApp(t);
  const now = Date.now();
  const state = { v: 1, updated: now + 60e3, coins: 40, hearts: { n: 0, t: now }, opts: { goal: 30, hearts: true } };
  await otherDevice(state);
  await page.reload();
  await page.click('#weiter');
  await page.getByText('Keine Herzen mehr').waitFor();
  await page.click('#fin');
  await page.locator('#lesson').waitFor({ state: 'hidden' });
  await page.click('#weiter');
  await page.click('#fin-b');
  await page.locator('#lesson').waitFor({ state: 'hidden' });
  assert.equal((await saved(x => x.coins === 10)).hearts.n, 5);
  assert.deepEqual(errors, []);
});

test('ohne Netz geübt, inzwischen am PC gelernt: Beides kommt auf dem Server an', async t => {
  const { page, saved, otherDevice } = await openApp(t);
  await page.context().setOffline(true);
  await page.click('#weiter');
  await playRound(page);
  await page.click('#fin');
  // Der PC speichert danach, sein Stand ist also der neuere.
  await otherDevice({ v: 1, updated: Date.now() + 60e3, done: { u1l2: 1 }, days: {}, srs: {} });
  await page.context().setOffline(false);
  const s = await saved(x => x.done.u1l1);
  assert.equal(s.done.u1l2, 1);
});

test('Prüfung als Abkürzung öffnet die nächste Etappe, danach laufen Gespräch und Wiederholung', async t => {
  const { page, errors, saved } = await openApp(t);
  const [first, second] = await page.evaluate(() =>
    COURSE.slice(0, 2).map(u => ({ id: u.id, lesson: u.lessons[0].id }))
  );
  assert.ok(await page.locator('#n-' + second.lesson).isDisabled());
  await page.click(`#n-${first.id}p`);
  await playRound(page);
  await page.click('#fin');
  assert.ok(await page.locator('#n-' + second.lesson).isEnabled());
  await page.click(`#n-${first.id}d`);
  await playRound(page);
  await page.click('#fin');
  await page.click('#nav-ueben');
  await page.click('#r-start');
  await playRound(page);
  await page.click('#fin');
  const s = await saved(x => Object.values(x.days)[0]?.r);
  assert.equal(s.done[first.id + 'p'], 1);
  assert.equal(s.done[first.id + 'd'], 1);
  assert.equal(Object.values(s.days)[0].r, 1);
  assert.deepEqual(errors, []);
});

test('alle Ansichten und Einstellungen öffnen sich ohne Fehler', async t => {
  const { page, errors, saved } = await openApp(t);
  for (const [button, title] of [
    ['#nav-ueben', 'Üben'],
    ['#nav-erfolge', 'Turist'],
    ['#go-mehr', 'Einstellungen']
  ]) {
    await page.click(button);
    await page.getByRole('heading', { level: 1, name: title }).waitFor();
  }
  for (const [id, text] of [
    ['inhalte', 'Für dich'],
    ['kinder', 'Name des Kindes'],
    ['handy', 'Tägliche Erinnerung'],
    ['konto', 'Passwort ändern'],
    ['gaeste', 'Name des Gastes'],
    ['version', 'Der Update-Dienst läuft nicht'],
    ['lernen', 'Tagesziel']
  ]) {
    await page.click('#m-' + id);
    await page.locator('main').getByText(text).first().waitFor();
    await page.click('#m-back');
  }
  await page.click('#m-lernen');
  await page.click('#goal-60');
  await saved(x => x.opts.goal === 60);
  await page.goBack(); // Zurück am Handy führt zur Übersicht
  await page.click('#m-konto');
  await page.click('#logout');
  await page.waitForSelector('#p');
  assert.deepEqual(errors, []);
});
