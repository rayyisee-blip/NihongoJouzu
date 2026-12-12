const test = require('node:test');
const assert = require('node:assert/strict');
const { loadApp } = require('./load.js');
const app = loadApp();
const J = expr => JSON.parse(app.run(`JSON.stringify(${expr})`));

test('vocabulary covers the exam word counts', () => {
  const n5 = J(`vocabWordsFor(5).length`), n4 = J(`vocabWordsFor(4).length`);
  assert.ok(n5 >= 650, 'N5 words: ' + n5);
  assert.ok(n4 >= 450, 'N4 words: ' + n4);
});

test('every word is well formed', () => {
  const words = J(`VOCAB_WORDS`);
  assert.equal(new Set(words.map(w => w.jp)).size, words.length);
  for (const w of words) {
    assert.ok(w.jp && w.en, JSON.stringify(w));
    assert.ok(!/[=|]/.test(w.jp + w.en), JSON.stringify(w));
  }
  // the JLPT lists only ever bracket a kana reading
  for (const w of J(`JLPT_VOCAB`)) assert.ok(!/（[^）]*[^）ぁ-ゖァ-ヺー・][^）]*）/.test(w.jp), 'odd bracket: ' + w.jp);
  const cats = J(`VOCAB_CATEGORIES.map(c=>c.key)`);
  for (const w of J(`JLPT_VOCAB`)) assert.ok(cats.includes(w.cat), w.cat);
});

test('vocab questions have four distinct options containing the answer', () => {
  const ids = J(`VOCAB_WORDS.flatMap(w=>['vjp-'+w.jp,'ven-'+w.jp])`);
  for (const id of ids) {
    const q = J(`qByQidPure(${JSON.stringify(id)})`);
    assert.equal(q.choices.length, 4, id);
    assert.equal(new Set(q.choices).size, 4, id + ' ' + q.choices.join(' / '));
    assert.ok(q.a >= 0, id);
  }
});

test('new rounds pick unseen words; known after box 3', () => {
  const ids = J(`vocabRoundIds('new', 5, 'food')`);
  assert.equal(ids.length, 10);
  assert.ok(ids.every(id => id.startsWith('vjp-')));
  const w = ids[0].slice(4);
  app.run(`PROGRESS.seen['vjp-${w}'] = {count:3, correct:3, box:3}`);
  assert.equal(J(`vocabIsKnown(VOCAB_INDEX.get(${JSON.stringify(w)}))`), true);
  assert.ok(!J(`vocabRoundIds('new', 5, 'food')`).includes('vjp-' + w));
});
