// Passwort ändern und Gastzugänge im echten Browser, dazu der Wechsel des Kontos im selben Browser
const test = require('node:test');
const assert = require('node:assert');
const { openApp } = require('./browser.js');

async function signIn(page, name, password) {
  await page.fill('#n', name);
  await page.fill('#p', password);
  await page.click('button');
  // Gäste wählen beim ersten Anmelden ihre Inhalte
  await page.waitForSelector('#go-mehr, #choose');
  if (await page.locator('#choose').count()) await choose(page, 'hr');
}
async function choose(page, ...ids) {
  for (const id of ids) await page.check('#c-' + id);
  await page.click('#choose');
  await page.waitForSelector('#go-mehr');
}
const message = (page, id, text) => page.locator(id).filter({ hasText: text }).waitFor();

// Öffnet ein Untermenü der Einstellungen
async function menu(page, id) {
  await page.click('#go-mehr');
  await page.click('#m-' + id);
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
  assert.equal(
    await page.locator('#m-gaeste, #m-version, #m-uebersicht').count(),
    0,
    'Gäste sehen die Verwaltung nicht'
  );
  await page.evaluate(() => (location.hash = 'mehr/gaeste'));
  await page.waitForTimeout(200);
  assert.equal(await page.locator('#gast').count(), 0, 'auch nicht über die Adresse');
  await page.evaluate(() => (location.hash = 'mehr/uebersicht'));
  await page.waitForTimeout(200);
  assert.ok(!(await page.locator('#app').innerText()).includes('Noch kein Kind angelegt'));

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

test('neuer Gast wählt beim ersten Anmelden seine Inhalte und ändert sie später', async t => {
  const { page, errors } = await openApp(t);
  assert.equal(await page.locator('.langs').count(), 0, 'ohne Auswahl bleibt alles wie bisher');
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
  assert.ok(await page.locator('#choose').isDisabled(), 'erst etwas auswählen');
  await choose(page, 'es');
  await page.getByText('¡Hola! Ich bin Pjega.').waitFor();
  assert.match(await page.locator('#weiter').innerText(), /¡Hola!/);
  assert.equal(await page.title(), 'Spanisch lernen');
  const state = async () => (await page.evaluate(async () => (await fetch('/api/progress')).json())).state;
  await page.waitForLoadState('networkidle');
  assert.deepEqual((await state()).opts.courses, ['es']);

  await page.reload();
  await page.getByText('¡Hola! Ich bin Pjega.').waitFor(); // wird nicht noch einmal gefragt
  await menu(page, 'inhalte');
  assert.ok(await page.locator('#c-es').isDisabled(), 'eine Sprache bleibt immer an');
  await page.check('#c-hr');
  await page.click('#nav-lernen');
  await page.click('#to-hr');
  await page.getByText('Bok! Ich bin Pjega.').waitFor();
  await page.click('#to-es');
  await page.locator('#n-es1l1').waitFor();
  // Von vorn beginnen löscht den Lernstand, nicht die Auswahl
  await menu(page, 'konto');
  await page.click('#reset');
  await page.click('#reset');
  await page.locator('#to-es').waitFor();
  assert.deepEqual(errors, []);
});

test('Gast mit Kindern landet nach der Auswahl beim Anlegen der Kinder', async t => {
  const { page } = await openApp(t);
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
  await page.waitForSelector('#choose');
  await choose(page, 'hr', 'es', 'kids');
  await page.waitForSelector('#kid-name');
});
