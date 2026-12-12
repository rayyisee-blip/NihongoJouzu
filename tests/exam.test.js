const test = require('node:test');
const assert = require('node:assert/strict');
const { loadApp } = require('./load.js');
const app = loadApp();
const J = expr => JSON.parse(app.run(`JSON.stringify(${expr})`));

test('exam dates are the first Sundays of July and December', () => {
  assert.deepEqual(J(`nextJlptDates('2026-12-12', 3)`), ['2027-07-04', '2027-12-05', '2028-07-02']);
  assert.deepEqual(J(`nextJlptDates('2026-12-06', 1)`), ['2026-12-06']);
  assert.equal(J(`daysBetween('2026-12-12', '2027-07-04')`), 204);
});

test('mock exams draw every section at both levels without repeats', () => {
  for (const level of [5, 4]) {
    const items = J(`buildMockExam(${level})`);
    const ids = items.map(i => i.qid);
    assert.equal(new Set(ids).size, ids.length);
    for (const s of ['vocab', 'grammar', 'listening']) assert.ok(items.some(i => i.section === s), `N${level} ${s}`);
    for (const id of ids) assert.ok(J(`!!qByQidPure(${JSON.stringify(id)})`), id);
  }
});

test('scoring uses the JLPT scale and sectional minimums', () => {
  const items = [{qid:'a',section:'vocab'},{qid:'b',section:'grammar'},{qid:'c',section:'listening'},{qid:'d',section:'listening'}];
  const all = J(`scoreMock(5, ${JSON.stringify(items)}, {a:{correct:true},b:{correct:true},c:{correct:true},d:{correct:true}})`);
  assert.equal(all.langRead, 120); assert.equal(all.listening, 60); assert.equal(all.total, 180); assert.ok(all.pass);
  // Strong reading but no listening fails on the section minimum even with a high total.
  const noListen = J(`scoreMock(5, ${JSON.stringify(items)}, {a:{correct:true},b:{correct:true}})`);
  assert.equal(noListen.total, 120);
  assert.equal(noListen.pass, false);
  assert.match(noListen.reasons.join(), /listening/);
  const n4 = J(`scoreMock(4, ${JSON.stringify(items)}, {a:{correct:true},c:{correct:true}})`);
  assert.equal(n4.total, 90); assert.ok(n4.pass);
});

test('reading questions are well formed and resolve', () => {
  const ids = J(`readingQuizIds()`);
  assert.ok(J(`readingQuizIds(5,'info').length`) >= 6);
  assert.ok(J(`readingQuizIds(4,'info').length`) >= 5);
  assert.equal(J(`Object.keys(PASSAGE_QUESTIONS).filter(id=>!READING.some(r=>r.id===id))`).length, 0);
  for (const id of ids) {
    const q = J(`resolveReadingQuestion(${JSON.stringify(id)})`);
    assert.ok(q, id);
    assert.equal(q.choices.length, 4, id);
    assert.equal(new Set(q.choices).size, 4, id);
    assert.ok(q.a >= 0 && q.a < 4, id);
  }
  const mock = J(`buildMockExam(4)`);
  assert.ok(mock.some(i => i.section === 'reading'));
});
