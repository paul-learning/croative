const js = require('@eslint/js');
const globals = require('globals');

// Die Dateien in public/ sind klassische Skripte. Jede legt genau einen Namen für die anderen an.
const PAGE = {
  COURSE: 'readonly',
  COURSE_ES: 'readonly',
  AUDIO: 'readonly',
  Store: 'readonly',
  Logic: 'readonly',
  Art: 'readonly',
  createExercises: 'readonly',
  KIDS: 'readonly',
  KidsArt: 'readonly',
  createKidsGames: 'readonly',
  createKidsReport: 'readonly',
  createOwnReport: 'readonly',
  createSetup: 'readonly',
  createKids: 'readonly'
};
const DEFINES = '^(' + Object.keys(PAGE).join('|') + ')$';

module.exports = [
  js.configs.recommended,
  {
    languageOptions: { sourceType: 'commonjs', globals: globals.node },
    rules: {
      'preserve-caught-error': 'off',
      'no-empty': ['error', { allowEmptyCatch: true }],
      eqeqeq: ['error', 'always', { null: 'ignore' }]
    }
  },
  {
    files: ['public/**/*.js'],
    languageOptions: { sourceType: 'script', globals: { ...globals.browser, ...PAGE, claude: 'readonly' } },
    rules: {
      'no-unused-vars': ['error', { varsIgnorePattern: DEFINES }],
      'no-redeclare': ['error', { builtinGlobals: false }]
    }
  },
  { files: ['public/logic.js'], languageOptions: { globals: { module: 'readonly' } } },
  { files: ['public/sw.js'], languageOptions: { globals: globals.serviceworker } },
  {
    files: ['test/app.test.js', 'test/kids-app.test.js', 'test/accounts-app.test.js', 'test/kids-report.test.js'],
    languageOptions: { globals: { ...globals.browser, COURSE: 'readonly', COURSE_ES: 'readonly', KIDS: 'readonly' } }
  }
];
