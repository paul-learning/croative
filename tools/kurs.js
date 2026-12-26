// Lädt Dateien aus public/ in Node, so wie der Browser sie mit <script> lädt, und liefert die genannten Namen.
// kurs(['course.js'], ['COURSE']) → { COURSE }
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const PUBLIC = path.join(__dirname, '..', 'public');

module.exports = (files, names) => {
  const code = files.map(f => fs.readFileSync(path.join(PUBLIC, f), 'utf8')).join('\n');
  return vm.runInThisContext(`(() => {${code}\nreturn { ${names.join(', ')} };})()`, { filename: files.join('+') });
};
module.exports.PUBLIC = PUBLIC;
