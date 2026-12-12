/* ============================================================
   QUESTIONS (no DOM) — one place that turns any question id into the
   question to show, and the furigana helpers the renderer uses.
   Loaded after every data and logic file, before app.js.
   ============================================================ */

// Id prefix -> resolver. Each resolver returns the question record the
// quiz screens render ({prompt, choices, a, note, ...} for multiple choice).
const QUESTION_RESOLVERS = [
  ['gen-',    qid => resolveGeneratedQuestion(GENERATED_INDEX[qid])],
  ['type-',   qid => resolveTypedSentence(qid)],
  ['conjs-',  qid => resolveConjSentence(qid)],
  ['kread-',  qid => resolveKanjiQuestion(qid)],
  ['kwrite-', qid => resolveKanjiQuestion(qid)],
  ['vjp-',    qid => resolveVocabQuestion(qid)],
  ['ven-',    qid => resolveVocabQuestion(qid)],
  ['listen-', qid => resolveListeningQuestion(qid)],
  ['jlpt-',   qid => resolveJlptQuestion(qid)],
  ['order-',  qid => resolveOrderQuestion(qid)],
  ['rq-',     qid => resolveReadingQuestion(qid)]
];

function qByQidPure(qid){
  for(const [prefix, fn] of QUESTION_RESOLVERS){
    if(qid.indexOf(prefix) === 0) return fn(qid);
  }
  const [lessonNum, idx] = qid.split('-').map(Number);
  const l = LESSONS.find(x => x.n === lessonNum);
  return { ...l.q[idx], lesson: lessonNum, qid };
}

// Lets a later file add its own question kind without touching this one.
function registerQuestionKind(prefix, fn){
  QUESTION_RESOLVERS.unshift([prefix, fn]);
}

/* ---------- Furigana ----------
   Text stores readings inline: 飲（の）みます. On screen they become ruby
   (the reading small, above the kanji). Only a kanji run followed by kana in
   full-width brackets counts, so 辞書形（dictionary form） stays as it is. */
const FURIGANA_RE = /([一-鿿々〆ヵヶ]+)（([ぁ-ゖァ-ヺー・]+)）/g;
const FURIGANA_MODES = [
  { key: 'show',  label: 'Always show' },
  { key: 'known', label: 'Hide on words I can read' },
  { key: 'hide',  label: 'Hide (tap a word to peek)' }
];

// Escaped text in, HTML with <ruby> out. Used on text that is already safe.
function furiganaHtml(text){
  return String(text).replace(FURIGANA_RE, (m, k, r) => `<ruby>${k}<rt>${r}</rt></ruby>`);
}

// Turns ruby back into the stored form: what a learner copies or saves
// keeps its readings the way the rest of the app writes them.
function rubyToInline(html){
  return String(html).replace(/<ruby>([^<]*)<rt>([^<]*)<\/rt><\/ruby>/g, '$1（$2）');
}
