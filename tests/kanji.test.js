const test = require('node:test');
const assert = require('node:assert/strict');
const { loadApp } = require('./load.js');
const app = loadApp();
const J = expr => JSON.parse(app.run(`JSON.stringify(${expr})`));

test('kanji list has no duplicates and both levels', () => {
  const ks = J(`KANJI_LIST.map(r=>r[0])`);
  assert.equal(new Set(ks).size, ks.length);
  assert.ok(J(`KANJI_LIST.filter(r=>r[4]===5).length`) >= 100);
  assert.ok(J(`KANJI_LIST.filter(r=>r[4]===4).length`) >= 140);
});

test('word parts, kanji and reading', () => {
  assert.equal(J(`wordKanji('飲（の）みます')`), '飲みます');
  assert.equal(J(`wordReading('飲（の）みます')`), 'のみます');
  assert.equal(J(`wordReading('学生（がくせい）')`), 'がくせい');
  assert.equal(J(`isKanjiDrillable('〜さん')`), false);
  assert.equal(J(`isKanjiDrillable('何（なん・なに）')`), false);
  assert.equal(J(`isKanjiDrillable('これ')`), false);
  assert.equal(J(`isKanjiDrillable('先生（せんせい）')`), true);
});

test('reading slips are near misses and never the answer', () => {
  const s = J(`readingSlips('せんせい')`);
  assert.ok(s.includes('せんせ'));      // long vowel dropped
  assert.ok(s.includes('ぜんせい'));    // voicing
  assert.ok(!s.includes('せんせい'));
  assert.ok(J(`readingSlips('がっこう')`).includes('がこう'));  // small っ dropped
});

test('every kanji reading question has 4 distinct options and one answer', () => {
  const ids = J(`kanjiBank().map(w=>'kread-'+w.jp)`);
  assert.ok(ids.length > 100);
  for (const id of ids) {
    const q = J(`resolveKanjiQuestion(${JSON.stringify(id)})`);
    assert.equal(q.choices.length, 4, id);
    assert.equal(new Set(q.choices).size, 4, id);
    assert.ok(q.a >= 0);
    assert.ok(!/（/.test(q.choices.join('')), 'options never show furigana: ' + id);
    // the prompt must not give the reading away
    assert.ok(!q.prompt.includes(q.choices[q.a]) || q.choices[q.a].length < 2, id);
  }
});

test('kanji writing questions use look-alike kanji', () => {
  const q = J(`resolveKanjiQuestion('kwrite-学生（がくせい）')`);
  assert.equal(q.choices[q.a], '学生');
  assert.equal(q.choices.length, 4);
  assert.ok(q.prompt.includes('がくせい'));
  assert.ok(!q.prompt.includes('学生'));
});

test('lesson pools include kanji reading items in the daily mix', () => {
  const ids = J(`lessonQuestionIds(1)`);
  assert.ok(ids.some(id => id.startsWith('kread-')));
  assert.equal(J(`qByQidPure('kread-学生（がくせい）').kind`), 'kread');
});

test('known furigana keys come from kanji reading boxes', () => {
  app.run(`PROGRESS.seen['kread-学生（がくせい）'] = {count:3, correct:3, box:3}`);
  assert.ok(J(`[...knownFuriganaKeys()]`).includes('学生|がくせい'));
});

test('furigana html turns readings into ruby and leaves English brackets alone', () => {
  assert.equal(J(`furiganaHtml('飲（の）みます')`), '<ruby>飲<rt>の</rt></ruby>みます');
  assert.equal(J(`furiganaHtml('辞書形（dictionary form）')`), '辞書形（dictionary form）');
  assert.equal(J(`furiganaHtml('7時（じ）')`), '7<ruby>時<rt>じ</rt></ruby>');
});

test('JLPT-format items: authored items well formed, ordering puzzles valid, session has exam slots', () => {
  const { loadApp } = require('./load.js');
  const app = loadApp();
  const J = expr => JSON.parse(app.run(`JSON.stringify(${expr})`));
  const items = J(`JLPT_ITEMS`);
  assert.equal(new Set(items.map(i => i.id)).size, items.length);
  for (const it of items) {
    assert.equal(it.choices.length, 4, it.id);
    assert.equal(new Set(it.choices).size, 4, it.id);
    assert.ok(['ctx', 'para', 'gram', 'part'].includes(it.type), it.id);
    if (it.type === 'para') assert.match(it.q, /［[^］]+］/, it.id);
    else assert.match(it.q, /（　　）/, it.id);
    const q = J(`resolveJlptQuestion('jlpt-${it.id}')`);
    assert.equal(q.choices[q.a], it.choices[it.a], it.id);
  }
  const ids = J(`orderIdsUpTo(25)`);
  assert.ok(ids.length >= 40, `order puzzles: ${ids.length}`);
  for (const id of ids) {
    const z = J(`orderPuzzle('${id}')`);
    assert.equal(z.pieces.length, 4, id);
    assert.equal([...z.before, ...z.pieces, ...z.after].join(' '), z.model.split(/[\s　]+/).filter(Boolean).join(' '), id);
    assert.ok(J(`orderIsCorrect(orderPuzzle('${id}'), orderPuzzle('${id}').pieces)`), id);
  }
  const sess = J(`buildSessionIds(25)`);
  assert.equal(sess.length, 10);
  assert.ok(sess.filter(id => /^(jlpt|order|kwrite)-/.test(id)).length === 2);
  assert.equal(sess.filter(id => /^jlpt-pt/.test(id)).length, 1, 'one particle question a day');
  assert.equal(J(`buildSessionIds(1)`).filter(id => /^jlpt-pt/.test(id)).length, 1);
  assert.ok(J(`allQuestionsUpTo(50)`).every(id => !id.startsWith('gen-precog')), 'no grammar-point questions');
  assert.ok(J(`!!qByQidPure('gen-precog-3-0')`), 'old grammar-point ids still resolve for History');
});
