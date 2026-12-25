// Gibt alle gesprochenen Texte des Kurses aus. Mit --pruefen: Kursdaten und Ton auf Lücken prüfen.
const fs = require('fs'),
  path = require('path'),
  P = path.join(__dirname, '..', 'public');
const COURSE = eval(fs.readFileSync(P + '/course.js', 'utf8') + ';COURSE'),
  AUDIO = eval(fs.readFileSync(P + '/audio.js', 'utf8') + ';AUDIO');
const out = new Map(),
  add = (u, t, k) => out.has(t) || out.set(t, { u, t, k }),
  err = [],
  ids = new Set(),
  words = new Set();
for (const u of COURSE) {
  for (const l of u.lessons) {
    if (ids.has(l.id)) err.push('doppelte id ' + l.id);
    ids.add(l.id);
    if (l.w.length < 6 || l.s.length < 5 || l.g.length < 3) err.push('zu wenig Inhalt in ' + l.id);
    for (const [h] of l.w) {
      if (words.has(h)) err.push('doppeltes Wort ' + h);
      words.add(h);
      add(u.id, h, 'w');
    }
    for (const s of l.s) add(u.id, s[0], 's');
    for (const g of l.g) {
      if (!g[0].includes('___')) err.push('Lücke fehlt: ' + g[0]);
      add(u.id, g[0].replace('___', g[1]), 's');
    }
  }
  for (const x of u.d.lines) add(u.id, x[1], x[0]);
}
if (process.argv[2] === '--pruefen') {
  for (const t of out.keys()) {
    const a = AUDIO[t];
    if (!a) err.push('kein Ton: ' + t);
    else {
      const f = `${P}/audio/${a[0]}.mp3`;
      if (!fs.existsSync(f) || fs.statSync(f).size < a[1] + a[2]) err.push('Ton abgeschnitten: ' + t);
    }
  }
  console.log(err.length ? err.join('\n') : `Alles da: ${words.size} Wörter, ${out.size} Aufnahmen`);
  process.exit(err.length ? 1 : 0);
} else console.log(JSON.stringify([...out.values()].filter(x => !AUDIO[x.t])));
