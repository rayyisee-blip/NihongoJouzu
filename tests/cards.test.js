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
test('a missed card drops to box 1 and weighs more than a known one', ()=>{
  const app=loadApp();
  app.run(`var a=newCard('eat','食べる',1), b=newCard('drink','飲む',1);
           recordCardResult(a,true,2); recordCardResult(a,true,3); recordCardResult(b,false,2);`);
  assert.equal(app.run('a.box'),3); assert.equal(app.run('b.box'),1);
  assert.ok(app.run('cardWeight(b) > cardWeight(a)'));
  assert.equal(app.run('cardWeight(newCard("x","y",1))'),6);
});
test('buildCardRound skips incomplete cards and caps the size', ()=>{
  const app=loadApp();
  app.run(`var cs=[newCard('','駅',1)]; for(let i=0;i<15;i++) cs.push(newCard('w'+i,'語'+i,1));`);
  const ids=j(app,'buildCardRound(cs)');
  assert.equal(ids.length,10);
  assert.ok(!ids.includes(app.run('cs[0].id')));
  assert.deepEqual(j(app,"buildCardRound([newCard('','駅',1)])"),[]);
});
test('search matches either side, case-insensitively', ()=>{
  const app=loadApp();
  app.run(`var cs=[newCard('Station','駅',1), newCard('letter','手紙（てがみ）',2)];`);
  assert.deepEqual(j(app,"searchCards(cs,'station').map(c=>c.back)"),['駅']);
  assert.deepEqual(j(app,"searchCards(cs,'てがみ').map(c=>c.front)"),['letter']);
  assert.equal(app.run("searchCards(cs,'').length"),2);
});
test('incomplete cards sort to the top, then newest first', ()=>{
  const app=loadApp();
  app.run(`var cs=[newCard('a','A',1), newCard('','B',2), newCard('c','C',3)];`);
  assert.deepEqual(j(app,'sortCardsForList(cs).map(c=>c.back)'),['B','C','A']);
});
test('duplicates match with or without the reading', ()=>{
  const app=loadApp();
  app.run(`var cs=[newCard('letter','手紙（てがみ）',1)];`);
  assert.equal(app.run("findDuplicateCard(cs,' 手紙 ').front"),'letter');
  assert.equal(app.run("findDuplicateCard(cs,'手紙',cs[0].id)"),null);
});
test('cleanSelection tidies what the learner dragged across', ()=>{
  const app=loadApp();
  assert.equal(app.run("cleanSelection('  手紙（てがみ）\\n を ')"),'手紙（てがみ） を');
  assert.equal(app.run("cleanSelection(' \\n\\t ')"),'');
  assert.equal(app.run("cleanSelection('あ'.repeat(200)).length"),120);
});

test('normalizeNotes turns a legacy string into one note and migration copies it', ()=>{
  const app=loadApp();
  app.run(`PROGRESS.notes='old text'`);
  app.run(`normalizeNotes(PROGRESS, 1); migrateNotesToCards(PROGRESS, 1)`);
  assert.equal(j(app,'PROGRESS.cards')[0].back,'old text');
  assert.equal(j(app,'PROGRESS.notes')[0].text,'old text');
});
test('migrateNotesToCards itself handles a legacy string notes value', ()=>{
  const app=loadApp();
  app.run(`PROGRESS.notes='old text'`);
  assert.equal(app.run(`migrateNotesToCards(PROGRESS, 1)`),1);
  assert.equal(j(app,'PROGRESS.cards')[0].back,'old text');
  assert.equal(j(app,'PROGRESS.notesMigrated'),true);
});
test('a whitespace-only legacy notes string gives no cards', ()=>{
  const app=loadApp();
  app.run(`PROGRESS.notes='  \\n '`);
  app.run(`normalizeNotes(PROGRESS, 1); migrateNotesToCards(PROGRESS, 1)`);
  assert.deepEqual(j(app,'PROGRESS.cards'),[]);
  assert.deepEqual(j(app,'PROGRESS.notes'),[]);
});
test('normalizeNotes replaces non-array, non-string notes with an empty list', ()=>{
  const app=loadApp();
  app.run(`PROGRESS.notes=42; normalizeNotes(PROGRESS, 1)`);
  assert.deepEqual(j(app,'PROGRESS.notes'),[]);
});
test('malformed notes are skipped without throwing', ()=>{
  const app=loadApp();
  app.run(`PROGRESS.notes=[null,{id:'x'},{id:'y',text:'駅',createdAt:1}]`);
  assert.equal(app.run(`migrateNotesToCards(PROGRESS, 2)`),1);
  const cards=j(app,'PROGRESS.cards');
  assert.equal(cards.length,1); assert.equal(cards[0].back,'駅');
});
