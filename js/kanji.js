/* ============================================================
   KANJI DRILLS (no DOM) — two exam question types built from the
   vocabulary the app already has:
     kread-<word>   漢字読み: see the word in kanji, pick its reading
     kwrite-<word>  表記:     see the reading, pick the right kanji
   <word> is the vocab entry's jp exactly as stored, readings and all
   (学生（がくせい）), so the id stays stable and maps back to one word.
   Wrong readings are near-misses a learner really makes (long vowel,
   small っ, voicing); wrong kanji come from KANJI_CONFUSABLES.
   Progress uses the shared Leitner boxes in PROGRESS.seen.
   ============================================================ */
const KANJI_ROUND_SIZE = 10;
// A kanji run followed by its reading in kana: 学生（がくせい）, 飲（の）.
const KANJI_PART_RE = /([一-鿿々〆ヵヶ]+)（([ぁ-ゖァ-ヺー・]+)）/g;

// Splits a stored word into parts: {k:'飲', r:'の'} for kanji, {lit:'みます'} for the rest.
function wordParts(jp){
  const parts = [];
  let last = 0;
  String(jp).replace(KANJI_PART_RE, (m, k, r, off)=>{
    if(off > last) pushLit(parts, jp.slice(last, off));
    parts.push({ k, r });
    last = off + m.length;
    return m;
  });
  if(last < jp.length) pushLit(parts, jp.slice(last));
  return parts;
}
// Plain text between kanji; a bracket note that is not a reading, like the
// な-adjective marker in 静（しず）か（な）, is dropped.
function pushLit(parts, text){
  const t = text.replace(/（[^）]*）/g, '');
  if(t) parts.push({ lit: t });
}
function wordKanji(jp){ return wordParts(jp).map(p => p.k !== undefined ? p.k : p.lit).join(''); }
function wordReading(jp){ return wordParts(jp).map(p => p.k !== undefined ? p.r : p.lit).join(''); }

// A word is drillable when it has kanji, one clear reading, and no
// placeholder or alternative (〜さん, 何（なん・なに）, A／B).
function isKanjiDrillable(jp){
  const parts = wordParts(jp);
  if(!parts.some(p => p.k !== undefined)) return false;
  if(/[〜~／/A-Za-z0-9０-９]/.test(jp)) return false;
  if(parts.some(p => p.k !== undefined && p.r.includes('・'))) return false;
  return true;
}

// Every drillable word the app knows: textbook vocab (with its lesson),
// then the JLPT word lists when vocab-data.js is loaded. First entry wins.
function kanjiWordBank(){
  const out = [];
  const seen = new Set();
  const add = (v, extra)=>{
    if(!isKanjiDrillable(v.jp) || seen.has(v.jp)) return;
    seen.add(v.jp);
    out.push(Object.assign({ jp: v.jp, en: v.en }, extra));
  };
  TEXTBOOK.forEach(t => t.vocab.forEach(v => add(v, { lesson: t.n, level: t.n <= 25 ? 5 : 4 })));
  if(typeof JLPT_VOCAB !== 'undefined') JLPT_VOCAB.forEach(v => add(v, { level: v.lvl, cat: v.cat }));
  return out;
}
let KANJI_BANK_CACHE = null;
function kanjiBank(){
  if(!KANJI_BANK_CACHE) KANJI_BANK_CACHE = kanjiWordBank();
  return KANJI_BANK_CACHE;
}
function kanjiBankEntry(jp){ return kanjiBank().find(w => w.jp === jp) || null; }

function kanjiReadIdsForLesson(n){
  const t = TEXTBOOK.find(x => x.n === n);
  if(!t) return [];
  return t.vocab.filter(v => isKanjiDrillable(v.jp)).map(v => 'kread-' + v.jp);
}
function kanjiWriteIdsForLesson(n){
  const t = TEXTBOOK.find(x => x.n === n);
  if(!t) return [];
  return t.vocab.filter(v => isKanjiDrillable(v.jp) && kanjiWriteDistractors(v.jp, Math.random).length >= 3)
    .map(v => 'kwrite-' + v.jp);
}

// ---------- Near-miss readings ----------
const DAKUTEN_PAIRS = {
  'か':'が','き':'ぎ','く':'ぐ','け':'げ','こ':'ご','さ':'ざ','し':'じ','す':'ず','せ':'ぜ','そ':'ぞ',
  'た':'だ','ち':'ぢ','つ':'づ','て':'で','と':'ど','は':'ば','ひ':'び','ふ':'ぶ','へ':'べ','ほ':'ぼ'
};
const DAKUTEN_BACK = Object.fromEntries(Object.entries(DAKUTEN_PAIRS).map(([a,b])=>[b,a]));
const O_ROW = 'おこごそぞとどのほぼぽもよろょ';
const E_ROW = 'えけげせぜてでねへべぺめれ';
const SMALL_TO_BIG = { 'ゃ':'や','ゅ':'ゆ','ょ':'よ' };
const TSU_BEFORE = 'かきくけこさしすせそたちつてとぱぴぷぺぽ';

// Every one-step slip of a reading (kana only). Never returns the input.
function readingSlips(r){
  const out = new Set();
  const ch = [...r];
  ch.forEach((c, i)=>{
    const swap = (rep)=>{ const x = ch.slice(); x[i] = rep; out.add(x.join('')); };
    if(DAKUTEN_PAIRS[c]) swap(DAKUTEN_PAIRS[c]);
    if(DAKUTEN_BACK[c] && c !== 'ぢ' && c !== 'づ') swap(DAKUTEN_BACK[c]);
    if(SMALL_TO_BIG[c]) swap(SMALL_TO_BIG[c]);
    // long vowel dropped or added
    if(c === 'う' && i > 0 && O_ROW.includes(ch[i-1])) out.add(ch.slice(0, i).concat(ch.slice(i+1)).join(''));
    if(c === 'い' && i > 0 && E_ROW.includes(ch[i-1])) out.add(ch.slice(0, i).concat(ch.slice(i+1)).join(''));
    if(O_ROW.includes(c) && ch[i+1] !== 'う') out.add(ch.slice(0, i+1).concat(['う'], ch.slice(i+1)).join(''));
    // small っ dropped or added
    if(c === 'っ') out.add(ch.slice(0, i).concat(ch.slice(i+1)).join(''));
    if(i > 0 && TSU_BEFORE.includes(c) && ch[i-1] !== 'っ' && ch[i-1] !== 'ん') out.add(ch.slice(0, i).concat(['っ'], ch.slice(i)).join(''));
    // ん dropped
    if(c === 'ん' && i > 0) out.add(ch.slice(0, i).concat(ch.slice(i+1)).join(''));
  });
  out.delete(r);
  return [...out].filter(s => s.length > 0);
}

// Three wrong readings for a word: slips inside the kanji's reading (never in
// the okurigana), then real readings of other words that share a kanji.
function kanjiReadDistractors(jp, rand){
  const parts = wordParts(jp);
  const right = wordReading(jp);
  const slips = [];
  parts.forEach((p, i)=>{
    if(p.k === undefined) return;
    readingSlips(p.r).forEach(alt=>{
      const x = parts.map((q, j)=> j === i ? alt : (q.k !== undefined ? q.r : q.lit)).join('');
      if(x !== right) slips.push(x);
    });
  });
  const kanjiChars = new Set([...wordKanji(jp)].filter(c => /[一-鿿]/.test(c)));
  const relatives = kanjiBank()
    .filter(w => w.jp !== jp && [...wordKanji(w.jp)].some(c => kanjiChars.has(c)) && wordKanji(w.jp).length === wordKanji(jp).length)
    .map(w => wordReading(w.jp)).filter(x => x !== right);
  const picked = [];
  shuffle([...new Set(slips)], rand).forEach(x => { if(picked.length < 2 && !picked.includes(x)) picked.push(x); });
  shuffle([...new Set(relatives)], rand).forEach(x => { if(picked.length < 3 && !picked.includes(x)) picked.push(x); });
  shuffle([...new Set(slips)], rand).forEach(x => { if(picked.length < 3 && !picked.includes(x)) picked.push(x); });
  if(picked.length < 3){
    const len = right.length;
    const others = kanjiBank().map(w => wordReading(w.jp)).filter(x => x !== right && Math.abs(x.length - len) <= 1);
    shuffle([...new Set(others)], rand).forEach(x => { if(picked.length < 3 && !picked.includes(x)) picked.push(x); });
  }
  return picked.slice(0, 3);
}

// ---------- Look-alike kanji ----------
function confusablesOf(c){
  const set = new Set();
  KANJI_CONFUSABLES.forEach(g => { if(g.includes(c)) [...g].forEach(x => { if(x !== c) set.add(x); }); });
  return [...set];
}
// Three wrong spellings: the word with one kanji swapped for a look-alike,
// then two swapped if one swap alone gives too few.
function kanjiWriteDistractors(jp, rand){
  const word = [...wordKanji(jp)];
  const right = word.join('');
  const singles = [];
  word.forEach((c, i)=> confusablesOf(c).forEach(alt => { const x = word.slice(); x[i] = alt; singles.push(x.join('')); }));
  let pool = [...new Set(singles)].filter(x => x !== right);
  if(pool.length < 3){
    const doubles = [];
    word.forEach((c, i)=> confusablesOf(c).forEach(a => word.forEach((d, j)=>{
      if(j <= i) return;
      confusablesOf(d).forEach(b => { const x = word.slice(); x[i] = a; x[j] = b; doubles.push(x.join('')); });
    })));
    pool = pool.concat([...new Set(doubles)].filter(x => x !== right && !pool.includes(x)));
  }
  return shuffle(pool, rand || Math.random).slice(0, 3);
}

// ---------- Context sentence ----------
// A textbook example that uses the word, so the question looks like the exam's
// underlined word in a sentence. Returns {before, after, en} or null.
function kanjiContext(jp){
  for(const t of TEXTBOOK){
    for(const p of t.patterns){
      for(const ex of p.examples){
        if(ex.jp.includes('／')) continue;
        const at = ex.jp.indexOf(jp);
        // Skip sentences that use the word twice: the second one would show its reading.
        if(at >= 0 && ex.jp.indexOf(jp, at + 1) < 0) return { before: ex.jp.slice(0, at), after: ex.jp.slice(at + jp.length), en: ex.en };
      }
    }
  }
  return null;
}

// ---------- Questions ----------
function kanjiQidWord(qid){ return qid.slice(qid.indexOf('-') + 1); }

// {qid, lesson, type, prompt (HTML), promptText, choices, a, note, metaLabel}
function resolveKanjiQuestion(qid, rand){
  rand = rand || Math.random;
  const jp = kanjiQidWord(qid);
  const entry = kanjiBankEntry(jp) || { jp, en: '' };
  const isRead = qid.indexOf('kread-') === 0;
  const right = isRead ? wordReading(jp) : wordKanji(jp);
  const wrong = isRead ? kanjiReadDistractors(jp, rand) : kanjiWriteDistractors(jp, rand);
  const choices = shuffle([right, ...wrong], rand);
  const shown = isRead ? wordKanji(jp) : wordReading(jp);
  const ctx = kanjiContext(jp);
  const target = `<u class="kq-target" lang="ja">${escapeHtml(shown)}</u>`;
  const sentence = ctx
    ? `<span class="kq-sentence" lang="ja">${escapeHtml(ctx.before)}${target}${escapeHtml(ctx.after)}</span>`
    : `<span class="kq-sentence kq-word" lang="ja">${target}</span>`;
  const ask = isRead ? 'How is the underlined word read?' : 'Which is the right way to write the underlined word?';
  const kanjiNotes = [...wordKanji(jp)].map(c => KANJI_LIST.find(r => r[0] === c)).filter(Boolean)
    .map(r => `${r[0]} ${r[1]} (${[r[2], r[3]].filter(Boolean).join(' / ')})`);
  return {
    qid, lesson: entry.lesson || 0, type: isRead ? 'kanji reading' : 'kanji writing', kind: isRead ? 'kread' : 'kwrite',
    metaLabel: isRead ? '漢字読み · Kanji reading' : '表記 · Which kanji',
    prompt: `${ask}<br>${sentence}`,
    promptText: `${ask} ${ctx ? ctx.before.replace(KANJI_PART_RE, '$1') + '［' + shown + '］' + ctx.after.replace(KANJI_PART_RE, '$1') : shown}`,
    choices, a: choices.indexOf(right), lang: 'ja',
    note: escapeHtml(`${wordKanji(jp)}（${wordReading(jp)}）${entry.en ? ' = ' + entry.en : ''}`)
      + (kanjiNotes.length ? `<br><span class="muted">${kanjiNotes.map(escapeHtml).join('<br>')}</span>` : '')
  };
}

// A drill round. scope: 'lessons' (words from lessons up to the current one)
// or a JLPT level (5 or 4). kind: 'read' or 'write'.
function kanjiRoundIds(kind, scope, currentLesson){
  const words = kanjiBank().filter(w => scope === 'lessons' ? (w.lesson && w.lesson <= currentLesson) : w.level === scope);
  const prefix = kind === 'read' ? 'kread-' : 'kwrite-';
  let ids = words.map(w => prefix + w.jp);
  if(kind === 'write') ids = ids.filter(id => kanjiWriteDistractors(kanjiQidWord(id), Math.random).length >= 3);
  return weightedSample(ids, boxWeight, KANJI_ROUND_SIZE);
}

// How many words of a level the learner reads reliably (box 3+ on kread).
function kanjiProgress(level){
  const words = kanjiBank().filter(w => w.level === level);
  const known = words.filter(w => { const r = PROGRESS.seen['kread-' + w.jp]; return r && (r.box || 1) >= 3; }).length;
  return { known, total: words.length };
}

// Kanji+reading pairs the learner reads reliably, for the "hide furigana on
// words I know" setting: '学生|がくせい', '飲|の'.
function knownFuriganaKeys(){
  const out = new Set();
  Object.keys(PROGRESS.seen || {}).forEach(qid=>{
    if(qid.indexOf('kread-') !== 0) return;
    const rec = PROGRESS.seen[qid];
    if(!rec || (rec.box || 1) < 3) return;
    wordParts(kanjiQidWord(qid)).forEach(p => { if(p.k !== undefined) out.add(p.k + '|' + p.r); });
  });
  return out;
}
