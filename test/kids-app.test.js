// Spielt im echten Browser alle Spiele der Kinder durch und prüft, dass der eigene Lernstand unberührt bleibt.
const test = require('node:test');
const assert = require('node:assert');
const { openApp } = require('./browser.js');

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
      Object.entries(KIDS.words).find(([hr, [de]]) => hr === c.innerText.trim() || de === c.ariaLabel)?.[0];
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

for (const [name, reads, ids] of [
  ['Lea', true, ['g1', 'g2', 'g3', 'g4', 'g5']],
  ['Tin', false, ['k1', 'k2', 'k3', 'k4', 'k5']]
])
  test(`alle Spiele ${reads ? 'mit' : 'ohne'} Lesen lassen sich zu Ende spielen`, async t => {
    const { page, errors, saved } = await openApp(t, { init: hurry });
    await addKid(page, name, reads);
    const before = await saved(s => s.kids.length === 1);
    await page.selectOption('#who', { label: name });
    assert.deepEqual(await page.locator('[data-kid=play]').evaluateAll(b => b.map(x => x.dataset.x)), ids);
    for (const id of ids) {
      assert.ok((await play(page, id)).size >= 3, id);
      await page.click('.k-end [data-kid=quit]');
      await page.locator(`[data-x=${id}] .k-paw`).waitFor();
    }
    const after = await saved(s => Object.keys(s.kids[0].done).length === 5);
    for (const k of ['days', 'done', 'srs', 'badges', 'coins', 'hearts', 'freezes', 'frozen'])
      assert.deepEqual(after[k], before[k], 'Eigener Lernstand verändert: ' + k);
    assert.deepEqual(errors, []);
  });

test('wer noch nicht liest, sieht im Spiel keinen Text und hört die Anleitung', async t => {
  const { page } = await openApp(t, { init: hurry });
  await addKid(page, 'Tin', false);
  await page.selectOption('#who', { label: 'Tin' });
  assert.equal((await page.locator('.k-isles').innerText()).replace(/[^\p{L}]/gu, ''), '');
  for (const id of ['k1', 'k2', 'k3', 'k4', 'k5']) {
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
  await page.locator('[data-kid-reads]').uncheck();
  await saved(s => s.kids[0].liest === false);
  // „Von vorn beginnen“ betrifft nur den eigenen Lernstand
  await page.click('#reset');
  await page.click('#reset');
  await saved(s => s.epoch === 1 && s.kids[0].name === '<b>Lea');
  await page.click('#go-mehr');
  await page.click('[data-kid=remove]');
  await page.click('[data-kid=remove]');
  const s = await saved(x => x.kids[0].weg);
  assert.equal(s.kids[0].name, '');
  assert.equal(await page.locator('#who option').count(), 2);
  assert.deepEqual(errors, []);
});
