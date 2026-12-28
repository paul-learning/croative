// Gibt alle gesprochenen Texte des Kurses aus, für die noch eine Aufnahme fehlt (für ton.py).
// Mit --pruefen: Kursdaten und Ton auf Lücken prüfen. Das ruft auch der Update-Dienst vor jedem Update auf.
const fs = require('node:fs');
const path = require('node:path');
const kurs = require('./kurs.js');

const { COURSE, COURSE_ES, AUDIO, KIDS, Logic, createKidsGames } = kurs(
  [
    'course.js',
    'course-es.js',
    'audio.js',
    'logic.js',
    'kids-course.js',
    'kids-english.js',
    'kids-science.js',
    'kids-spanish.js',
    'kids-extra.js',
    'kids-games.js'
  ],
  ['COURSE', 'COURSE_ES', 'AUDIO', 'KIDS', 'Logic', 'createKidsGames']
);
// Text → { u: Tonpaket, t: Text, k: 'w' Wort, 's' Satz oder Name der Stimme, lang: 'de', 'en' oder 'es', fehlt bei Kroatisch }
const texts = new Map();
const errors = [];
const ids = new Set();
const words = new Set();

function id(x) {
  if (ids.has(x)) errors.push('doppelte id ' + x);
  ids.add(x);
}
function text(lang, u, t, k) {
  const key = Logic.keyOf(lang, t);
  if (!texts.has(key)) texts.set(key, { u: u.id, t: key, k, ...(lang === 'hr' ? {} : { lang }) });
}

for (const [lang, units] of [
  ['hr', COURSE],
  ['es', COURSE_ES]
])
  for (const u of units) {
    id(u.id);
    id(u.d.id);
    if (u.d.id !== u.id + 'd') errors.push(`Das Gespräch in ${u.id} muss ${u.id}d heißen`);
    for (const l of u.lessons) {
      id(l.id);
      if (l.w.length < 6 || l.s.length < 5 || l.g.length < 3) errors.push('zu wenig Inhalt in ' + l.id);
      for (const [word] of l.w) {
        const key = Logic.keyOf(lang, word);
        if (words.has(key)) errors.push('doppeltes Wort ' + key);
        words.add(key);
        text(lang, u, word, 'w');
      }
      for (const s of l.s) text(lang, u, s[0], 's');
      for (const [sentence, answer] of l.g) {
        if (!sentence.includes('___')) errors.push('Lücke fehlt: ' + sentence);
        text(lang, u, sentence.replace('___', answer), 's');
      }
    }
    for (const [voice, line] of u.d.lines) text(lang, u, line, voice);
  }

for (const s of KIDS.sets) {
  id(s.id);
  for (const w of s.w) if (!KIDS.words[w]) errors.push(`unbekanntes Wort in ${s.id}: ${w}`);
  const asked = s.spiele.find(([k]) => k === 'quiz')?.[1];
  if (s.loesung && (s.loesung.length !== asked || s.quiz.length !== asked))
    errors.push(`Lösungswort in ${s.id} braucht ${s.loesung.length} Fragen`);
}
for (const [t, lang, k] of createKidsGames(KIDS).spoken())
  if (!texts.has(t)) {
    const u = { en: 'englisch', es: 'spanisch' }[lang] || (t.startsWith('de:') ? 'sachkunde' : 'kinder');
    texts.set(t, { u, t, k, ...(lang === 'hr' ? {} : { lang }) });
  }

function checkAudio(t) {
  if (!AUDIO[t]) return void errors.push('kein Ton: ' + t);
  const [pack, start, length] = AUDIO[t];
  const file = path.join(kurs.PUBLIC, 'audio', pack + '.mp3');
  if (!fs.existsSync(file) || fs.statSync(file).size < start + length) errors.push('Ton abgeschnitten: ' + t);
}

if (process.argv[2] === '--pruefen') {
  for (const t of texts.keys()) checkAudio(t);
  console.log(errors.length ? errors.join('\n') : `Alles da: ${words.size} Wörter, ${texts.size} Aufnahmen`);
  process.exitCode = errors.length ? 1 : 0;
} else console.log(JSON.stringify([...texts.values()].filter(x => !AUDIO[x.t])));
