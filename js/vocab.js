/* ============================================================
   VOCABULARY (no DOM) — every word the learner should know for the
   exam: the textbook's lesson vocabulary plus the JLPT lists in
   vocab-data.js, one entry per word. Two question ids per word:
     vjp-<jp>  see the Japanese, pick the meaning
     ven-<jp>  see the meaning, pick the Japanese
   A word counts as known once any of its questions (these two, its
   kanji reading, or the textbook's generated ones) reaches box 3.
   ============================================================ */
const VOCAB_ROUND_SIZE = 10;
const VOCAB_KNOWN_BOX = 3;

// [{jp, en, level, cat, lesson?, ids: [other qids that test this word]}]
function buildVocabWords(){
  const out = [];
  const at = new Map();
  TEXTBOOK.forEach(t => t.vocab.forEach((v, i) => {
    if(at.has(v.jp)) return;
    at.set(v.jp, out.length);
    out.push({ jp: v.jp, en: v.en, level: t.n <= 25 ? 5 : 4, cat: 'lesson', lesson: t.n,
      ids: [`gen-venjp-${t.n}-${i}`, `gen-vjpen-${t.n}-${i}`] });
  }));
  if(typeof JLPT_VOCAB !== 'undefined') JLPT_VOCAB.forEach(v => {
    if(at.has(v.jp)) return;
    at.set(v.jp, out.length);
    out.push({ jp: v.jp, en: v.en, level: v.lvl, cat: v.cat, ids: [] });
  });
  return out;
}
const VOCAB_WORDS = buildVocabWords();
const VOCAB_INDEX = new Map(VOCAB_WORDS.map(w => [w.jp, w]));

function vocabWordIds(w){
  return ['vjp-' + w.jp, 'ven-' + w.jp, 'kread-' + w.jp, ...w.ids];
}
function vocabBestBox(w){
  let best = 0;
  vocabWordIds(w).forEach(id => { const r = PROGRESS.seen[id]; if(r && r.count > 0) best = Math.max(best, r.box || 1); });
  return best;   // 0 = never practised
}
function vocabIsKnown(w){ return vocabBestBox(w) >= VOCAB_KNOWN_BOX; }
function vocabIsNew(w){ return vocabBestBox(w) === 0; }

function vocabWordsFor(level, cat){
  return VOCAB_WORDS.filter(w => (!level || w.level === level) && (!cat || w.cat === cat));
}
function vocabCoverage(level, cat){
  const words = vocabWordsFor(level, cat);
  return { known: words.filter(vocabIsKnown).length, seen: words.filter(w => !vocabIsNew(w)).length, total: words.length };
}

// Display form without the bracketed readings, for comparing look-alikes.
function vocabPlain(jp){ return String(jp).replace(/（[^）]*）/g, ''); }

// Three wrong options from the same topic and level when there are enough,
// close in script and length (see buildVocabDistractors).
function vocabDistractors(w, key){
  const usable = x => x.jp !== w.jp && x.en !== w.en && vocabPlain(x.jp) !== vocabPlain(w.jp);
  let pool = VOCAB_WORDS.filter(x => usable(x) && x.cat === w.cat && x.level === w.level);
  if(pool.length < 6) pool = VOCAB_WORDS.filter(x => usable(x) && x.cat === w.cat);
  if(pool.length < 6) pool = VOCAB_WORDS.filter(x => usable(x) && x.level === w.level);
  const picked = [];
  buildVocabDistractors(pool, w, key).forEach(s => { if(!picked.includes(s) && s !== w[key]) picked.push(s); });
  shuffle(pool, Math.random).forEach(x => { if(picked.length < 3 && !picked.includes(x[key]) && x[key] !== w[key]) picked.push(x[key]); });
  return picked.slice(0, 3);
}

function resolveVocabQuestion(qid){
  const jp = qid.slice(qid.indexOf('-') + 1);
  const w = VOCAB_INDEX.get(jp);
  if(!w) return null;
  const isJp = qid.indexOf('vjp-') === 0;
  const key = isJp ? 'en' : 'jp';
  const choices = shuffle([w[key], ...vocabDistractors(w, key)], Math.random);
  const cat = (typeof VOCAB_CATEGORIES !== 'undefined' && VOCAB_CATEGORIES.find(c => c.key === w.cat)) || null;
  return {
    qid, lesson: w.lesson || 0, type: 'vocab', kind: isJp ? 'vjp' : 'ven',
    metaLabel: `Vocabulary N${w.level}${cat ? ' · ' + cat.label : w.lesson ? ' · Lesson ' + w.lesson : ''}`,
    prompt: isJp ? `What does this mean?<br><span class="kq-sentence kq-word" lang="ja">${escapeHtml(w.jp)}</span>`
                 : `Which word means <b>${escapeHtml(w.en)}</b>?`,
    promptText: isJp ? `What does ${w.jp} mean?` : `Which word means "${w.en}"?`,
    choices, a: choices.indexOf(w[key]), lang: isJp ? '' : 'ja',
    note: escapeHtml(`${w.jp} = ${w.en}`)
  };
}

// One question per word. A word never met before is shown Japanese-first
// (recognise it), after that either way round.
function vocabQidFor(w){
  if(vocabIsNew(w)) return 'vjp-' + w.jp;
  return (Math.random() < 0.5 ? 'vjp-' : 'ven-') + w.jp;
}
function vocabWordBoxWeight(w){
  const b = vocabBestBox(w);
  return b === 0 ? 6 : Math.max(1, 6 - b);
}

// kind: 'new' (words not practised yet, in list order), 'review' (practised
// words, weakest first by weight) or 'mixed'. level and cat narrow the pool.
function vocabRoundIds(kind, level, cat, size){
  size = size || VOCAB_ROUND_SIZE;
  const words = vocabWordsFor(level, cat);
  let chosen;
  if(kind === 'new'){
    chosen = words.filter(vocabIsNew).slice(0, size);
  } else if(kind === 'review'){
    chosen = weightedSample(words.filter(w => !vocabIsNew(w)), vocabWordBoxWeight, size);
  } else {
    chosen = weightedSample(words, vocabWordBoxWeight, size);
  }
  return chosen.map(vocabQidFor);
}
