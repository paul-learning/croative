// Öffnet die App angemeldet im echten Browser, für app.test.js und kids-app.test.js.
// Braucht Chrome. Ein anderer Pfad geht über CHROME=/pfad/zu/chrome.
const assert = require('node:assert');
const { chromium } = require('playwright-core');
const { until, tempDir, startServer, createUser, client } = require('./hilfe.js');

async function openApp(t, { init } = {}) {
  const data = tempDir(t);
  const pw = createUser(data, 'ana');
  const { url } = await startServer(t, { data });
  const browser = await chromium.launch(
    process.env.CHROME ? { executablePath: process.env.CHROME } : { channel: 'chrome' }
  );
  t.after(() => browser.close());
  const page = await (await browser.newContext({ viewport: { width: 390, height: 800 } })).newPage();
  page.setDefaultTimeout(10e3);
  if (init) await page.addInitScript(init);
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.goto(url);
  await page.fill('#n', 'ana');
  await page.fill('#p', pw);
  await page.click('button');
  await page.waitForSelector('#weiter');
  const { call } = await client(url, 'ana', pw);
  // Gespeichert wird im Hintergrund, deshalb warten, bis der erwartete Stand auf dem Server liegt.
  const saved = check =>
    until(
      'gespeicherter Stand',
      async () => {
        const s = (await call('GET', '/api/progress')).body.state;
        return s && check(s) && s;
      },
      10e3
    );
  // Speichert wie ein zweites Gerät, das den Stand auf dem Server kennt.
  const otherDevice = async state => {
    const { version } = (await call('GET', '/api/progress')).body;
    assert.equal((await call('PUT', '/api/progress', { base: version, state })).status, 200);
  };
  await saved(() => true); // Die App hat ihren ersten Stand angelegt.
  return { page, errors, saved, otherDevice, pw };
}

module.exports = { openApp };
