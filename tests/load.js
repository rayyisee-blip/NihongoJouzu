// Loads the app's plain-script globals into a node:vm context so tests can
// call them the way the browser does (no build step, no modules).
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const FILES = ['lessons-data.js', 'reference-data.js', 'n4-lessons-data.js', 'storage.js', 'verbs-data.js', 'conjugation.js', 'answer-check.js', 'session.js', 'conj-reference.js', 'history.js', 'cards.js', 'travel-data.js', 'travel.js', 'kanji-data.js', 'kanji.js', 'vocab-data.js', 'vocab.js', 'listening-data.js', 'listening.js', 'jlpt-data.js', 'jlpt.js', 'reading-quiz-data.js', 'reading-quiz.js', 'exam.js', 'questions.js'];

function loadApp() {
  const ctx = { window: {}, console, setTimeout, Math, Date };
  ctx.globalThis = ctx;
  vm.createContext(ctx);
  for (const f of FILES) {
    const p = path.join(__dirname, '..', 'js', f);
    if (!fs.existsSync(p)) continue;
    vm.runInContext(fs.readFileSync(p, 'utf8'), ctx, { filename: p });
  }
  vm.runInContext('PROGRESS = defaultProgress()', ctx);
  return { run: expr => vm.runInContext(expr, ctx) };
}

module.exports = { loadApp };
