const test=require('node:test'); const assert=require('node:assert/strict');
const {loadApp}=require('./load.js');
const j=(app,e)=>JSON.parse(app.run(`JSON.stringify(${e})`));

test('newCard trims both sides and starts in box 1', ()=>{
  const app=loadApp();
  const c=j(app,`newCard('  letter ', ' 手紙（てがみ） ', 1000)`);
  assert.equal(c.front,'letter'); assert.equal(c.back,'手紙（てがみ）');
  assert.equal(c.box,1); assert.equal(c.count,0); assert.equal(c.createdAt,1000);
});
test('migrates each note to a card with text on the back', ()=>{
  const app=loadApp();
  app.run(`PROGRESS.notes=[{id:'a',text:'食べる = eat',createdAt:5},{id:'b',text:'line1\\nline2',createdAt:6}]`);
  assert.equal(app.run(`migrateNotesToCards(PROGRESS, 9)`),2);
  const cards=j(app,'PROGRESS.cards');
  assert.deepEqual(cards.map(c=>[c.front,c.back,c.createdAt]),[['','食べる = eat',5],['','line1\nline2',6]]);
  assert.equal(j(app,'PROGRESS.notes').length,2, 'notes are kept');
});
test('migration runs once', ()=>{
  const app=loadApp();
  app.run(`PROGRESS.notes=[{id:'a',text:'x',createdAt:1}]`);
  app.run(`migrateNotesToCards(PROGRESS, 2)`);
  assert.equal(app.run(`migrateNotesToCards(PROGRESS, 3)`),0);
  assert.equal(j(app,'PROGRESS.cards').length,1);
});
test('migrates a restored backup that has notes but no cards', ()=>{
  const app=loadApp();
  app.run(`PROGRESS=Object.assign(defaultProgress(), {notes:[{id:'n',text:'駅',createdAt:4}]}); delete PROGRESS.cards; PROGRESS.notesMigrated=false;`);
  app.run(`migrateNotesToCards(PROGRESS, 5)`);
  assert.equal(j(app,'PROGRESS.cards')[0].back,'駅');
});
test('cardIsComplete needs both sides', ()=>{
  const app=loadApp();
  assert.equal(app.run(`cardIsComplete(newCard('','駅',1))`),false);
  assert.equal(app.run(`cardIsComplete(newCard('station','駅',1))`),true);
});
