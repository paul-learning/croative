// Passwort ändern und Gastzugänge im echten Browser, dazu der Wechsel des Kontos im selben Browser
const test = require('node:test');
const assert = require('node:assert');
const { openApp } = require('./browser.js');

async function signIn(page, name, password) {
  await page.fill('#n', name);
  await page.fill('#p', password);
  await page.click('button');
  await page.waitForSelector('#go-mehr');
}
const message = (page, id, text) => page.locator(id).filter({ hasText: text }).waitFor();

test('Passwort ändern, Gast anlegen, als Gast anmelden, Gast entfernen', async t => {
  const { page, errors, pw } = await openApp(t);
  await page.click('#go-mehr');
  await page.fill('#pw-old', pw);
  await page.fill('#pw-new', 'neues-passwort');
  await page.fill('#pw-again', 'vertippt-passwort');
  await page.click('#pw-go');
  await message(page, '#pw-msg', 'verschieden');
  await page.fill('#pw-again', 'neues-passwort');
  await page.click('#pw-go');
  await message(page, '#pw-msg', 'Gespeichert');

  await page.fill('#guest-name', 'Luka');
  await page.click('#o-sound'); // zeichnet die Seite neu
  assert.equal(await page.inputValue('#guest-name'), 'Luka', 'Getipptes bleibt');
  await page.fill('#guest-pw', 'gast-passwort');
  await page.click('#guest-go');
  await message(page, '#guest-msg', 'Angelegt');
  assert.equal(await page.locator('#guests b').innerText(), 'luka');
  await page.getByRole('button', { name: 'Neues Passwort', exact: true }).click();
  await page.fill('#guests input', 'zweites-passwort');
  await page.click('#guests form button');
  await message(page, '#guest-msg', 'Neues Passwort für');

  await page.click('#logout');
  await signIn(page, 'luka', 'zweites-passwort');
  await page.click('#go-mehr');
  await page.getByText('Angemeldet als luka').waitFor();
  await page.waitForLoadState('networkidle');
  assert.equal(await page.locator('#acc').innerHTML(), '', 'Gäste sehen die Verwaltung nicht');

  await page.click('#logout');
  await signIn(page, 'ana', 'neues-passwort');
  await page.click('#go-mehr');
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
    await page.click('#go-mehr');
    await page.fill('#kid-name', 'Mia');
    await page.click('#kid-form button');
    await saved(s => s.kids.length);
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
  await page.click('#go-mehr');
  await page.fill('#kid-name', 'Mia');
  await page.click('#kid-form button');
  await saved(s => s.kids.length);
  await page.fill('#guest-name', 'luka');
  await page.fill('#guest-pw', 'gast-passwort');
  await page.click('#guest-go');
  await message(page, '#guest-msg', 'Angelegt');
  const other = await page.context().newPage();
  await other.goto(page.url());
  await other.getByText('Angemeldet als ana').waitFor();
  await page.click('#logout');
  await signIn(page, 'luka', 'gast-passwort');
  await page.getByText('Angemeldet als luka').waitFor();
  await other.click('#goal-60'); // speichert, obwohl inzwischen der Gast angemeldet ist
  await other.getByText('Angemeldet als luka').waitFor();
  const guest = await other.evaluate(async () => ({
    server: await (await fetch('/api/progress')).json(),
    local: localStorage.getItem('hr-progress-v1')
  }));
  assert.ok(!JSON.stringify(guest).includes('Mia'));
  assert.equal(guest.server.state?.opts.goal ?? 30, 30);
  assert.equal((await saved(s => s.kids.length)).kids[0].name, 'Mia');
});
