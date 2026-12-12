/* ============================================================
   JLPT FORMATS (no DOM)
     jlpt-<id>                  hand-written ctx / para / gram items (jlpt-data.js)
     order-<lesson>-<p>-<e>     並べ替え: put four pieces of a textbook
                                sentence in order; the exam asks which
                                piece goes in the ★ slot
   Plus kwrite- (表記) from kanji.js. The daily session draws a couple
   of these (SESSION_JLPT) so the exam's formats become familiar.
   ============================================================ */
const JLPT_TYPES = [
  {key:'part',  label:'Particles 助詞'},
  {key:'ctx',   label:'Word in context 文脈規定'},
  {key:'para',  label:'Same meaning 言い換え'},
  {key:'gram',  label:'Grammar form 文法形式'},
  {key:'order', label:'Sentence order 並べ替え ★'},
  {key:'kwrite',label:'Which kanji 表記'}
];
const ORDER_PIECES = 4;
const ORDER_STAR = 2;   // the ★ is on the third blank, as in most exam items

function jlptItem(id){ return JLPT_ITEMS.find(it => it.id === id) || null; }

// Blank （　　） and underline ［…］ markup, on already-escaped text.
function jlptMarkup(q){
  return escapeHtml(q)
    .replace(/（\s*　+\s*）/g, '<span class="jq-blank">（　　）</span>')
    .replace(/［([^］]*)］/g, '<u class="kq-target">$1</u>');
}
function jlptPlain(q){ return String(q).replace(/［([^］]*)］/g, '$1'); }

const JLPT_ASK = {
  ctx: 'Which word fits in （　　）?',
  para: 'Which is closest in meaning to the underlined part?',
  gram: 'Which fits in （　　）?',
  part: 'Which particle fits in （　　）?'
};

function resolveJlptQuestion(qid){
  const it = jlptItem(qid.slice('jlpt-'.length));
  if(!it) return null;
  const order = shuffle(it.choices.map((_, i) => i), Math.random);
  const choices = order.map(i => it.choices[i]);
  const t = JLPT_TYPES.find(x => x.key === it.type);
  return {
    qid, lesson: it.from || 0, type: it.type, kind: 'jlpt',
    metaLabel: `JLPT N${it.level} · ${t ? t.label : it.type}`,
    prompt: `${JLPT_ASK[it.type]}<br><span class="kq-sentence" lang="ja">${jlptMarkup(it.q)}</span>`,
    promptText: `${JLPT_ASK[it.type]} ${jlptPlain(it.q)}`,
    choices, a: order.indexOf(it.a), lang: 'ja',
    note: escapeHtml(it.en) + (it.note ? '<br>' + escapeHtml(it.note) : '')
  };
}

/* ---------- 並べ替え ---------- */
function orderChunks(jp){ return String(jp).split(/[\s　]+/).filter(Boolean); }
// Sentences of four or more phrases: textbook examples (order-<lesson>-<p>-<e>)
// and lesson capstone sentences (order-c-<lesson>-<i>), which run longer.
function orderIdsUpTo(lessonNum, fromLesson){
  const out = [];
  const ok = jp => !jp.includes('／') && orderChunks(jp).length >= ORDER_PIECES;
  const inRange = n => n <= lessonNum && n >= (fromLesson || 1);
  TEXTBOOK.filter(t => inRange(t.n)).forEach(t => t.patterns.forEach((p, pi) => p.examples.forEach((ex, ei) => {
    if(ok(ex.jp)) out.push(`order-${t.n}-${pi}-${ei}`);
  })));
  LESSONS.filter(l => inRange(l.n)).forEach(l => (l.cap || []).forEach((c, i) => {
    if(ok(c.jp)) out.push(`order-c-${l.n}-${i}`);
  }));
  return out;
}
function orderSource(qid){
  const parts = qid.split('-');
  if(parts[1] === 'c'){
    const lesson = Number(parts[2]);
    const l = LESSONS.find(x => x.n === lesson);
    const c = l.cap[Number(parts[3])];
    return { lesson, jp: c.jp, en: c.en, pattern: l.title, explain: c.note };
  }
  const [lesson, pi, ei] = parts.slice(1).map(Number);
  const p = TEXTBOOK.find(x => x.n === lesson).patterns[pi];
  const ex = p.examples[ei];
  return { lesson, jp: ex.jp, en: ex.en, pattern: p.title, explain: p.explain };
}
// {before, pieces (right order), after, star, en, model, lesson, pattern}.
// The four pieces end just before the last phrase when the sentence is long
// enough, so the verb at the end stays in place.
function orderPuzzle(qid){
  const src = orderSource(qid);
  const chunks = orderChunks(src.jp);
  const start = Math.max(0, chunks.length - ORDER_PIECES - 1);
  return {
    before: chunks.slice(0, start), pieces: chunks.slice(start, start + ORDER_PIECES),
    after: chunks.slice(start + ORDER_PIECES), star: ORDER_STAR,
    en: src.en, model: src.jp, lesson: src.lesson, pattern: src.pattern, explain: src.explain
  };
}
// The exam scores the ★ piece only; a different order that still puts the
// right piece under the ★ is accepted, the way the exam would.
function orderIsCorrect(puzzle, picked){
  return picked.length === puzzle.pieces.length && picked[puzzle.star] === puzzle.pieces[puzzle.star];
}
function resolveOrderQuestion(qid){
  const z = orderPuzzle(qid);
  return {
    qid, lesson: z.lesson, type: 'order', kind: 'order', puzzle: z,
    metaLabel: `JLPT · ${JLPT_TYPES.find(x => x.key === 'order').label}`,
    prompt: 'Put the pieces in order. Which one goes in ★?',
    promptText: `Order: ${z.en}`,
    choices: [z.model], a: 0, lang: 'ja',
    note: escapeHtml(`${z.pattern} — ${z.explain}`)
  };
}

/* ---------- Pools ---------- */
function jlptAuthoredIds(level, type, upToLesson){
  return JLPT_ITEMS.filter(it => (!level || it.level === level) && (!type || it.type === type)
    && (!upToLesson || (it.from || 1) <= upToLesson)).map(it => 'jlpt-' + it.id);
}
// Everything in an exam format the learner's lessons have covered so far.
// Particles are kept apart: the daily session always gives one of them a slot.
function jlptSessionPool(lessonNum){
  const kw = [];
  for(let n = 1; n <= lessonNum; n++) kw.push(...kanjiWriteIdsForLesson(n));
  const authored = jlptAuthoredIds(null, null, lessonNum).filter(id => !jlptIsParticle(id));
  return [...authored, ...orderIdsUpTo(lessonNum), ...kw];
}
function jlptIsParticle(qid){ return /^jlpt-pt\d/.test(qid); }
function particleSessionPool(lessonNum){ return jlptAuthoredIds(null, 'part', lessonNum); }
// A practice round of one format at one level, independent of lesson pace.
function jlptRoundIds(type, level, size){
  size = size || 10;
  let ids;
  if(type === 'order') ids = level === 4 ? orderIdsUpTo(LAST_LESSON, N5_LAST_LESSON + 1) : orderIdsUpTo(N5_LAST_LESSON);
  else if(type === 'kwrite') ids = kanjiRoundIds('write', level, 999);
  else ids = jlptAuthoredIds(level, type);
  return weightedSample(ids, boxWeight, size);
}
