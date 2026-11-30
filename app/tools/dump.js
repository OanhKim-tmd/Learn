// Loads every js/lessons/*.js file and dumps them to JSON (used by check.py).
// Usage: node tools/dump.js [lessonFile.js ...]   -> prints JSON array on stdout
const fs = require('fs'), path = require('path');
global.window = { LESSONS: [] };
const dir = path.join(__dirname, '..', 'subjects', process.env.SUBJECT || 'nlp', 'lessons');
const files = process.argv.length > 2 ? process.argv.slice(2) : fs.readdirSync(dir).filter(f => f.endsWith('.js')).map(f => path.join(dir, f));
for (const f of files) {
  try { eval(fs.readFileSync(f, 'utf8')); }
  catch (e) { console.error('SYNTAX/RUNTIME ERROR in ' + f + ': ' + e.message); process.exit(2); }
}
console.log(JSON.stringify(window.LESSONS));
