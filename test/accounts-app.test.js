// Passwort ändern und Gastzugänge im echten Browser, dazu der Wechsel des Kontos im selben Browser
const test = require('node:test');
const assert = require('node:assert');
const { openApp } = require('./browser.js');
const { until } = require('./hilfe.js');

async function signIn(page, name, password) {
  await page.fill('#n', name);
  await page.fill('#p', password);
  await page.click('button');
  // Gäste richten sich beim ersten Anmelden ein
  await page.waitForSelector('#go-mehr, #setup-skip');
  if (await page.locator('#setup-skip').count()) {
    await page.click('#setup-skip');
    await page.click('#setup-skip');
    await page.click('#setup-done');
    await page.waitForSelector('#go-mehr');
  }
}
const message = (page, id, text) => page.locator(id).filter({ hasText: text }).waitFor();

// Öffnet ein Untermenü der Einstellungen
async function menu(page, id) {
  await page.click('#go-mehr');
  await page.click('#m-' + id);
  await page.locator('#m-back').waitFor(); // die Seite erscheint erst kurz nach dem Klick
}

test('Passwort ändern, Gast anlegen, als Gast anmelden, Gast entfernen', async t => {
  const { page, errors, pw } = await openApp(t);
  await menu(page, 'konto');
  await page.fill('#pw-old', pw);
  await page.fill('#pw-new', 'neues-passwort');
  await page.fill('#pw-again', 'vertippt-passwort');
  await page.click('#pw-go');
  await message(page, '#pw-msg', 'verschieden');
  await page.fill('#pw-again', 'neues-passwort');
  await page.click('#pw-go');
  await message(page, '#pw-msg', 'Gespeichert');

  await menu(page, 'gaeste');
  await page.fill('#guest-name', 'Luka');
  await page.evaluate(() => window.dispatchEvent(new Event('hashchange'))); // zeichnet die Seite neu
  assert.equal(await page.inputValue('#guest-name'), 'Luka', 'Getipptes bleibt');
  await page.fill('#guest-pw', 'gast-passwort');
  await page.click('#guest-go');
  await message(page, '#guest-msg', 'Angelegt');
  assert.equal(await page.locator('#guests b').innerText(), 'luka');
  await page.getByRole('button', { name: 'Neues Passwort', exact: true }).click();
  await page.fill('#guests input', 'zweites-passwort');
  await page.click('#guests form button');
  await message(page, '#guest-msg', 'Neues Passwort für');

  await menu(page, 'konto');
  await page.click('#logout');
  await signIn(page, 'luka', 'zweites-passwort');
  await menu(page, 'konto');
  await page.getByText('Angemeldet als luka').waitFor();
  await page.waitForLoadState('networkidle');
  assert.equal(await page.locator('#pw').innerHTML(), '', 'Gäste ändern kein Passwort');
  await page.click('#m-back');
  await page.locator('#m-konto').waitFor();
  assert.equal(await page.locator('#m-gaeste, #m-version').count(), 0, 'Gäste sehen die Verwaltung nicht');
  await page.evaluate(() => (location.hash = 'mehr/gaeste'));
  await page.waitForTimeout(200);
  assert.equal(await page.locator('#gast').count(), 0, 'auch nicht über die Adresse');

  await menu(page, 'konto');
  await page.click('#logout');
  await signIn(page, 'ana', 'neues-passwort');
  await menu(page, 'gaeste');
  const remove = page.locator('#guests li button').nth(1);
  await remove.click();
  await remove.click();
  await message(page, '#guest-msg', 'entfernt');
  assert.equal(await page.locator('#guests li').count(), 0);
  assert.deepEqual(errors, []);
});

for (const known of [true, false])
  test(`Gast übernimmt keinen Stand, der noch im Browser liegt (Besitzer ${known ? 'bekannt' : 'unbekannt'})`, async t => {
    const { page, saved } = await openApp(t);
    await menu(page, 'kinder');
    await page.fill('#kid-name', 'Mia');
    await page.click('#kid-form button');
    await saved(s => s.kids.length);
    await menu(page, 'gaeste');
    await page.fill('#guest-name', 'luka');
    await page.fill('#guest-pw', 'gast-passwort');
    await page.click('#guest-go');
    await message(page, '#guest-msg', 'Angelegt');
    // Sitzung endet ohne Abmelden, zum Beispiel nach einem neuen Passwort: Der Stand bleibt im Browser liegen.
    await page.context().clearCookies();
    if (!known) await page.evaluate(() => localStorage.removeItem('hr-konto'));
    await page.reload();
    await signIn(page, 'luka', 'gast-passwort');
    await page.waitForFunction(() => localStorage.getItem('hr-konto') === 'luka');
    await page.waitForLoadState('networkidle');
    await page.waitForSelector('#go-mehr');
    const guest = await page.evaluate(async () => (await fetch('/api/progress')).json());
    assert.equal(guest.user, 'luka');
    assert.ok(!JSON.stringify(guest.state).includes('Mia'), 'nicht auf dem Server');
    assert.ok(!(await page.content()).includes('Mia'), 'nicht auf dem Bildschirm');
    assert.equal((await saved(s => s.kids.length)).kids[0].name, 'Mia', 'der eigene Stand ist unberührt');
  });

test('zweiter offener Tab gibt seinen Stand nicht an den Gast weiter', async t => {
  const { page, saved } = await openApp(t);
  await menu(page, 'kinder');
  await page.fill('#kid-name', 'Mia');
  await page.click('#kid-form button');
  await saved(s => s.kids.length);
  await menu(page, 'gaeste');
  await page.fill('#guest-name', 'luka');
  await page.fill('#guest-pw', 'gast-passwort');
  await page.click('#guest-go');
  await message(page, '#guest-msg', 'Angelegt');
  await menu(page, 'konto');
  const other = await page.context().newPage();
  await other.goto(page.url());
  await other.getByText('Angemeldet als ana').waitFor();
  await menu(other, 'lernen');
  await page.click('#logout');
  await signIn(page, 'luka', 'gast-passwort');
  await menu(page, 'konto');
  await page.getByText('Angemeldet als luka').waitFor();
  await other.click('#goal-60'); // speichert, obwohl inzwischen der Gast angemeldet ist
  await menu(other, 'konto');
  await other.getByText('Angemeldet als luka').waitFor();
  const guest = await other.evaluate(async () => ({
    server: await (await fetch('/api/progress')).json(),
    local: localStorage.getItem('hr-progress-v1')
  }));
  assert.ok(!JSON.stringify(guest).includes('Mia'));
  assert.equal(guest.server.state?.opts.goal ?? 30, 30);
  assert.equal((await saved(s => s.kids.length)).kids[0].name, 'Mia');
});

test('auch ein Tab, der den Server nie erreicht hat, gibt nichts an den Gast weiter', async t => {
  const { page } = await openApp(t);
  await menu(page, 'gaeste');
  await page.fill('#guest-name', 'luka');
  await page.fill('#guest-pw', 'gast-passwort');
  await page.click('#guest-go');
  await message(page, '#guest-msg', 'Angelegt');
  const other = await page.context().newPage();
  await other.route('**/api/progress', r => r.abort());
  await other.goto(page.url());
  await menu(other, 'kinder');
  await other.fill('#kid-name', 'Mia');
  await other.click('#kid-form button');
  await menu(page, 'konto');
  await page.click('#logout');
  await signIn(page, 'luka', 'gast-passwort');
  await menu(page, 'konto');
  await page.getByText('Angemeldet als luka').waitFor();
  await other.unroute('**/api/progress');
  await other.evaluate(() => window.dispatchEvent(new Event('online')));
  await other.waitForLoadState('networkidle');
  await menu(other, 'konto');
  await other.getByText('Angemeldet als luka').waitFor();
  const guest = await other.evaluate(async () => (await fetch('/api/progress')).text());
  assert.ok(!guest.includes('Mia'));
});

test('Gastzugänge: nach einem Netzfehler geht es mit einem Tipp weiter', async t => {
  const { page } = await openApp(t);
  await page.route('**/api/guests', r => r.abort());
  await menu(page, 'gaeste');
  const again = page.getByRole('button', { name: 'Noch einmal versuchen' });
  await again.waitFor();
  await page.unroute('**/api/guests');
  await again.click();
  await page.waitForSelector('#guest-name');
});

// Legt den Gast marta an und meldet ihn an, bis zum ersten Schritt der Einrichtung
async function newGuest(t) {
  const app = await openApp(t);
  const { page } = app;
  assert.deepEqual(await page.locator('.langs button').allInnerTexts(), ['Kroatisch', '+ Sprache']);
  await menu(page, 'kinder');
  await page.fill('#kid-name', 'Mia');
  await page.click('#kid-form button');
  await app.saved(s => s.kids.length);
  await menu(page, 'gaeste');
  await page.fill('#guest-name', 'marta');
  await page.fill('#guest-pw', 'gast-passwort');
  await page.click('#guest-go');
  await message(page, '#guest-msg', 'Angelegt');
  await menu(page, 'konto');
  await page.click('#logout');
  await page.fill('#n', 'marta');
  await page.fill('#p', 'gast-passwort');
  await page.click('button');
  await page.getByRole('heading', { name: 'Hallo, Marta!' }).waitFor();
  // Gespeichert wird im Hintergrund, deshalb warten, bis der erwartete Stand von marta auf dem Server liegt
  const state = check =>
    until(
      'gespeicherter Stand des Gasts',
      async () => {
        const s = (await page.evaluate(async () => (await fetch('/api/progress')).json())).state;
        return s && check(s) && s;
      },
      10e3
    );
  return { ...app, state };
}

test('Einrichtung: eigene Inhalte, Kinder mit Fächern, Hinweis, später ändern', async t => {
  const { page, errors, state } = await newGuest(t);
  assert.ok(await page.locator('#setup-next').isDisabled(), 'erst etwas auswählen oder überspringen');
  await page.check('#c-es');
  await page.click('#setup-next');
  await page.click('#kids-2');
  await page.fill('#setup-name-0', 'Lea');
  await page.check('#reads-0-ja');
  await page.uncheck('#fach-0-sk');
  await page.uncheck('#fach-1-hr');
  await page.uncheck('#fach-1-en');
  assert.ok(await page.locator('#fach-1-es').isDisabled(), 'ein Fach bleibt immer an');
  assert.equal(await page.locator('#fach-1-sk').count(), 0, 'Sachkunde nur für Kinder, die lesen');
  await page.click('#kids-0');
  await page.click('#kids-2');
  assert.equal(await page.inputValue('#setup-name-0'), 'Lea', 'Eingetipptes bleibt');
  await page.click('#setup-next');
  await page.getByText('Die Inhalte sind mit KI erstellt.').waitFor();
  await page.click('#setup-back');
  assert.equal(await page.inputValue('#setup-name-0'), 'Lea', 'auch beim Zurückgehen');
  await page.click('#setup-next');
  await page.click('#setup-done');
  await page.getByText('¡Hola! Ich bin Pjega.').waitFor();
  assert.equal(await page.title(), 'Spanisch lernen');
  assert.deepEqual(await page.locator('#who option').allInnerTexts(), ['Marta', 'Lea', 'Kind 2', 'Kinder verwalten']);
  const s = await state(x => x.kids.length === 2);
  assert.deepEqual([s.opts.courses, s.opts.setup, s.opts.ohne], [['es'], 'fertig', false]);
  assert.deepEqual(
    s.kids.map(k => [k.name, k.liest, k.fach.w]),
    [
      ['Lea', true, ['hr', 'es', 'en']],
      ['Kind 2', false, ['es', 'sk']]
    ],
    'Sachkunde wartet, bis das Kind liest'
  );

  await page.reload();
  await page.getByText('¡Hola! Ich bin Pjega.').waitFor(); // wird nicht noch einmal gefragt
  await menu(page, 'inhalte');
  await page.getByText('Die Inhalte sind mit KI erstellt.').waitFor();
  assert.ok(await page.locator('#c-es').isDisabled(), 'eine Sprache bleibt immer an');
  await page.check('#c-hr');
  await page.click('#nav-lernen');
  await page.click('#to-hr');
  await page.getByText('Bok! Ich bin Pjega.').waitFor();
  await page.click('#to-es');
  await page.locator('#n-es1l1').waitFor();

  await menu(page, 'uebersicht');
  assert.deepEqual(
    await page.locator('[data-rkid]').allInnerTexts(),
    ['Lea', 'Kind 2', 'Du'],
    'nur die eigenen Kinder'
  );
  await page.getByRole('button', { name: 'Du', exact: true }).click();
  const own = await page.locator('#report').innerText();
  for (const x of ['Letzte 7 Tage', 'Kroatisch', 'Spanisch', '0 von 24'])
    assert.ok(own.includes(x), x + ' fehlt in: ' + own);

  // Von vorn beginnen löscht den Lernstand, nicht die Auswahl
  await menu(page, 'konto');
  await page.click('#reset');
  await page.click('#reset');
  await page.locator('#to-es').waitFor();
  assert.deepEqual(errors, []);
});

test('Einrichtung überspringen und später nachholen', async t => {
  const { page, errors, state } = await newGuest(t);
  await page.click('#setup-skip');
  // Ein Kind nur mit Sachkunde, das doch noch nicht liest: Fächer bleiben wählbar
  await page.click('#kids-1');
  await page.fill('#setup-name-0', 'Tin');
  await page.check('#reads-0-ja');
  for (const x of ['hr', 'es', 'en']) await page.uncheck('#fach-0-' + x);
  await page.check('#reads-0-nein');
  await page.uncheck('#fach-0-hr');
  await page.click('#setup-skip');
  await page.click('#setup-back');
  assert.equal(await page.inputValue('#setup-name-0'), 'Tin', 'Überspringen verwirft nichts, solange man zurück kann');
  await page.click('#setup-skip');
  await page.getByText('Die Inhalte sind mit KI erstellt.').waitFor();
  await page.click('#setup-done');
  await page.getByText('Bok! Ich bin Pjega.').waitFor();
  const skipped = await state(s => s.opts.setup === 'spaeter');
  assert.deepEqual(skipped.kids, []);
  await page.reload();
  await page.click('#setup-start');
  await page.check('#c-hr');
  await page.click('#setup-next');
  await page.click('#setup-next'); // keine Kinder
  await page.click('#setup-done');
  await page.waitForSelector('#go-mehr');
  assert.equal(await page.locator('#setup-start').count(), 0);
  await state(s => s.opts.setup === 'fertig');
  assert.deepEqual(errors, []);
});

test('Erwachsene lernen ohne Lesen: deutlich zu sehen, mit eigener Auswertung und Weg zurück', async t => {
  const { page, errors, state } = await newGuest(t);
  await page.check('#c-hr');
  await page.check('#c-es');
  await page.check('#mode-ohne');
  await page.click('#setup-next');
  await page.click('#setup-next');
  await page.click('#setup-done');
  await page.locator('.modus').getByText('Ohne Lesen').waitFor();
  assert.deepEqual(await page.locator('nav button').allInnerTexts(), ['Spielen', 'Erfolge']);
  assert.equal(await page.locator('.k-flag').count(), 2);
  await page.click('.k-flag[data-x=es]');
  // Karten der ersten Runde ansehen, dann abbrechen: Es gibt schon etwas auszuwerten
  await page.click('.k-isles button');
  for (const card of await page.locator('#kids .k-card').all()) await card.click();
  await page.click('.k-next');
  await page.evaluate(() => {
    const now = Date.now;
    Date.now = () => now() + 20e3; // lange genug gespielt
  });
  await page.click('.k-quit');
  const s = await state(x => x.kids[0]?.log?.length);
  assert.deepEqual(
    s.kids.map(k => [k.id, k.log.length]),
    [['ich-0', 1]]
  );
  assert.deepEqual(await page.locator('#who option').allInnerTexts(), ['Marta', 'Kind hinzufügen'], 'ist kein Kind');
  await page.click('#nav-erfolge');
  await page.getByRole('heading', { name: 'Deine Erfolge' }).waitFor();
  assert.match(await page.locator('#report').innerText(), /1-mal abgebrochen/);
  await menu(page, 'uebersicht');
  assert.equal(await page.locator('[data-rkid]').count(), 0);
  await page.getByRole('heading', { name: 'Spiele ohne Lesen' }).waitFor();
  await page.click('#nav-lernen');
  await page.click('#mode-off');
  await page.locator('#weiter').waitFor();
  assert.equal(await page.locator('nav button').count(), 3);
  await menu(page, 'inhalte');
  await page.check('#mode-ohne');
  await page.click('#nav-lernen');
  await page.locator('.modus').waitFor();
  assert.deepEqual(errors, []);
});

test('Lernstand übernehmen bringt eigene Runden ohne Lesen mit', async t => {
  const { page, saved } = await openApp(t);
  const from = await saved(() => true);
  const own = n => ({ id: 'ich-' + n, name: '', liest: false, t: 1, done: { k1: n }, log: [] });
  await menu(page, 'konto');
  await page.click('details summary');
  await page.fill('#code', JSON.stringify({ ...from, epoch: 3, kids: [own(1), own(3)] }));
  await page.click('[data-imp]');
  const s = await saved(x => x.kids.length);
  assert.deepEqual(
    s.kids.map(k => [k.id, k.done]),
    [['ich-0', { k1: 3 }]]
  );
});

test('Konto nur für Kinder: keine eigene Reise, Kind auswählen, später selbst mitlernen', async t => {
  const { page, errors, state } = await newGuest(t);
  await page.check('#c-hr');
  await page.check('#c-keine');
  assert.equal(await page.locator('#c-hr').isChecked(), false);
  assert.equal(await page.locator('#mode-ohne').count(), 0);
  await page.click('#setup-next');
  assert.ok(await page.locator('#kids-0').isDisabled(), 'ein Kind gehört dazu');
  await page.fill('#setup-name-0', 'Tin');
  await page.click('#setup-next');
  await page.click('#setup-done');
  await page.getByRole('heading', { name: 'Wer lernt heute?' }).waitFor();
  assert.deepEqual(await page.locator('nav button').allInnerTexts(), ['Kinder', 'Erfolge']);
  assert.equal(await page.locator('header .stat, .langs').count(), 0);
  await state(s => s.opts.nurKinder && s.kids.length === 1);
  await page.click('#nav-erfolge');
  await page.getByText('Hier hat Tin noch nichts gespielt.').waitFor();
  await menu(page, 'uebersicht');
  assert.equal(await page.locator('[data-rkid]').count(), 0, 'kein „Du“');
  await page.click('#nav-lernen');
  await page.click('.k-open');
  await page.getByRole('heading', { name: 'Bok, Tin!' }).waitFor();
  await page.selectOption('#who', { label: 'Marta' });
  await page.click('#hub-inhalte');
  await page.check('#c-es');
  await page.click('#nav-lernen');
  await page.getByText('¡Hola! Ich bin Pjega.').waitFor();
  const { opts } = await state(s => !s.opts.nurKinder);
  assert.deepEqual([opts.nurKinder, opts.courses], [false, ['es']]);
  assert.deepEqual(errors, []);
});

test('„nur Kinder“ angekreuzt und doch übersprungen legt kein Kind an', async t => {
  const { page, state } = await newGuest(t);
  await page.check('#c-keine');
  await page.click('#setup-next');
  await page.getByText('Ein Spitzname reicht.').waitFor();
  await page.click('#setup-back');
  await page.click('#setup-skip');
  assert.equal(await page.locator('#setup-name-0').count(), 0);
  assert.ok(await page.locator('#kids-0').isEnabled());
  await page.click('#setup-next');
  await page.click('#setup-done');
  await page.locator('#setup-start').waitFor();
  const s = await state(x => x.opts.setup);
  assert.deepEqual([s.kids, s.opts.nurKinder, s.opts.setup], [[], false, 'spaeter']);
  // Danach in den Einstellungen gewählt: Der Hinweis auf die Einrichtung verschwindet
  await menu(page, 'inhalte');
  await page.check('#c-keine');
  await page.click('#nav-lernen');
  await page.locator('#hub-kinder').waitFor();
  assert.equal(await page.locator('#setup-start').count(), 0);
});
