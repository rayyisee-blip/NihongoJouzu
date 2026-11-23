const test=require('node:test'); const assert=require('node:assert/strict');
const {loadApp}=require('./load.js'); const app=loadApp();
const items=JSON.parse(app.run('JSON.stringify(TRAVEL_ITEMS)'));
const sits=JSON.parse(app.run('JSON.stringify(TRAVEL_SITUATIONS.map(s=>s.key))'));

test('situations are the seven agreed keys', ()=> assert.deepEqual(sits,['eat','shop','move','hotel','sight','trouble','talk']));
test('every item is well formed', ()=>{
  const ids=new Set();
  for(const it of items){
    assert.match(it.id,/^(eat|shop|move|hotel|sight|trouble|talk)-\d{3}$/, it.id);
    assert.ok(!ids.has(it.id), 'duplicate '+it.id); ids.add(it.id);
    assert.equal(it.id.split('-')[0], it.sit, it.id+' prefix matches sit');
    assert.ok([1,2,3,4,5].includes(it.level), it.id);
    assert.ok(['meaning','reply','say'].includes(it.type), it.id);
    assert.equal(it.choices.length,4,it.id); assert.equal(new Set(it.choices).size,4,it.id);
    assert.ok(Number.isInteger(it.a)&&it.a>=0&&it.a<4, it.id);
    assert.ok(it.en && it.note, it.id);
    if(it.type==='say'){ assert.ok(it.prompt && !it.audio && !it.jp, it.id); }
    else { assert.ok(it.jp, it.id); assert.equal(it.audio,`audio/travel/${it.id}.mp3`, it.id); }
    if('unverified' in it) assert.equal(typeof it.unverified,'boolean', it.id);
  }
});
test('coverage across situations, levels and types', ()=>{
  assert.ok(items.length>=150 && items.length<=210, 'total '+items.length);
  for(const s of sits){
    const own=items.filter(i=>i.sit===s);
    assert.ok(own.length>=20, s+' has '+own.length);
    for(const t of ['meaning','reply','say']) assert.ok(own.some(i=>i.type===t), s+' lacks '+t);
  }
  const lowShare=items.filter(i=>i.level>=3).length/items.length;
  assert.ok(lowShare>=0.6, 'N5–N3 share '+lowShare);
  assert.ok(items.some(i=>i.level===1), 'has N1 items');
  assert.ok(items.filter(i=>i.unverified).length <= items.length*0.15, 'too many unverified');
});
const fs=require('fs'), path=require('path');
test('every listening item has its recorded audio file', ()=>{
  for(const it of items.filter(i=>i.audio))
    assert.ok(fs.existsSync(path.join(__dirname,'..',it.audio)), 'missing '+it.audio);
});
