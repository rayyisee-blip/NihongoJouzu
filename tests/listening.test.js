const test = require('node:test');
const assert = require('node:assert/strict');
const { loadApp } = require('./load.js');
const app = loadApp();
const J = expr => JSON.parse(app.run(`JSON.stringify(${expr})`));

test('listening items are well formed', () => {
  const items = J(`LISTENING_ITEMS`);
  assert.equal(new Set(items.map(i => i.id)).size, items.length);
  const types = J(`LISTENING_TYPES.map(t=>t.key)`);
  for (const it of items) {
    assert.ok(types.includes(it.type), it.id);
    assert.ok([4, 5].includes(it.level), it.id);
    const heard = it.type === 'utterance' || it.type === 'response';
    assert.equal(it.choices.length, heard ? 3 : 4, it.id);
    assert.equal(new Set(it.choices).size, it.choices.length, it.id);
    assert.ok(it.a >= 0 && it.a < it.choices.length, it.id);
    if (it.type === 'task' || it.type === 'point') assert.ok(it.lines.length >= 2 && it.question, it.id);
    if (it.type === 'response') assert.ok(it.prompt, it.id);
    assert.ok(it.note, it.id);
  }
  for (const l of [5, 4]) for (const t of types) assert.ok(J(`listeningIdsFor(${l}, '${t}').length`) >= 2, `N${l} ${t}`);
});

test('segments read the question twice and never read furigana', () => {
  const segs = J(`listeningSegments(listeningItem('L5-001'))`);
  const q = segs.filter(s => s.who === 'N').map(s => s.text);
  assert.equal(q[1], q[q.length - 1]);
  assert.ok(segs.every(s => !/（/.test(s.text)));
  assert.equal(segs[1].text, '女の人は 何を 買いますか。');
  const heard = J(`listeningSegments(listeningItem('L5-301'))`);
  assert.deepEqual(heard.filter(s => s.who === 'N').map(s => s.text), ['いち', 'に', 'さん']);
});

test('listening questions resolve for history and rounds', () => {
  const q = J(`qByQidPure('listen-L4-001')`);
  assert.equal(q.kind, 'listen');
  assert.equal(q.choices.length, 4);
  const ids = J(`listeningRoundIds(5, null)`);
  assert.equal(ids.length, 5);
  assert.ok(ids.every(id => id.startsWith('listen-L5')));
});
