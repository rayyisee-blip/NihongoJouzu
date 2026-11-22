const test=require('node:test'); const assert=require('node:assert/strict');
const {loadApp}=require('./load.js');
const j=(app,e)=>JSON.parse(app.run(`JSON.stringify(${e})`));

test('filters by situation and level', ()=>{
  const app=loadApp();
  const ids=j(app,"travelIdsFor(['eat'],[5])");
  assert.ok(ids.length>0);
  assert.ok(ids.every(id=>{const it=j(app,`travelItem('${id}')`); return it.sit==='eat'&&it.level===5;}));
});
test('empty filter gives no ids', ()=>{
  const app=loadApp();
  assert.deepEqual(j(app,"travelIdsFor([],[5,4])"),[]);
  assert.deepEqual(j(app,"buildTravelRound([])"),[]);
});
test('round is capped and has no repeats', ()=>{
  const app=loadApp();
  const r=j(app,"buildTravelRound(travelIdsFor(['eat'],[5,4,3,2,1]))");
  assert.equal(r.length,10); assert.equal(new Set(r).size,10);
});
test('display order is a permutation that moves the answer', ()=>{
  const app=loadApp();
  const it="TRAVEL_ITEMS[0]";
  const seen=new Set();
  for(let i=0;i<40;i++){ const o=j(app,`travelChoiceOrder(${it})`); assert.deepEqual([...o].sort(),[0,1,2,3]); seen.add(o.indexOf(app.run(`${it}.a`))); }
  assert.ok(seen.size>1);
});
test('results go to seen under travel- keys and a miss resets the box', ()=>{
  const app=loadApp();
  app.run("recordTravelResult('eat-001',true); recordTravelResult('eat-001',false)");
  assert.equal(app.run("PROGRESS.seen['travel-eat-001'].box"),1);
  assert.equal(app.run("PROGRESS.seen['travel-eat-001'].count"),2);
});
