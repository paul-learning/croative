// Merkt sich neue ids und Wörter des Kurses in test/kurs-ids.json. Entfernt nie etwas:
// Am Lernstand hängen die ids der Lektionen und die kroatischen Wörter selbst.
const fs = require('node:fs');
const path = require('node:path');
const kurs = require('./kurs.js');

const FILE = path.join(__dirname, '..', 'test', 'kurs-ids.json');

function current() {
  const { COURSE, COURSE_ES, KIDS } = kurs(
    [
      'course.js',
      'course-es.js',
      'kids-course.js',
      'kids-english.js',
      'kids-science.js',
      'kids-spanish.js',
      'kids-extra.js'
    ],
    ['COURSE', 'COURSE_ES', 'KIDS']
  );
  const words = units => units.flatMap(u => u.lessons.flatMap(l => l.w.map(w => w[0])));
  return {
    ids: [
      ...[...COURSE, ...COURSE_ES].flatMap(u => [u.id, ...u.lessons.map(l => l.id), u.d.id]),
      ...KIDS.sets.map(s => s.id)
    ],
    words: [...words(COURSE), ...words(COURSE_ES).map(w => 'es:' + w)]
  };
}
const known = () => (fs.existsSync(FILE) ? JSON.parse(fs.readFileSync(FILE, 'utf8')) : { ids: [], words: [] });

if (require.main === module) {
  const [old, now] = [known(), current()];
  const all = k => [...new Set([...old[k], ...now[k]])];
  fs.writeFileSync(FILE, JSON.stringify({ ids: all('ids'), words: all('words') }, null, 1) + '\n');
}
module.exports = { current, known };
