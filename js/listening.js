/* ============================================================
   LISTENING (no DOM) — rounds, question records and what to say in
   which order. Items in listening-data.js; ids listen-<item id>,
   progress in the shared Leitner boxes.
   ============================================================ */
const LISTENING_ROUND_SIZE = 5;
const LISTEN_NUMBERS = ['いち', 'に', 'さん', 'よん'];

// Shown before playing; the English translation only appears after answering.
const LISTEN_INSTRUCTIONS = {
  task: 'Listen, then choose what they will do.',
  point: 'Listen for the key point, then choose.',
  utterance: 'Look at the situation, listen to the three options, and choose what you would say.',
  response: 'Listen to what is said and the three replies. Choose the best reply.'
};

function listenQid(id){ return 'listen-' + id; }
function listeningItem(id){ return LISTENING_ITEMS.find(it => it.id === id) || null; }
function listeningIdsFor(level, type){
  return LISTENING_ITEMS.filter(it => (!level || it.level === level) && (!type || it.type === type)).map(it => it.id);
}
// Choices are heard, not read, for these two types (as in the exam).
function listeningChoicesHeard(item){ return item.type === 'utterance' || item.type === 'response'; }

// Readings out, so the voice reads 学生 and not 学生（がくせい）.
function listenPlain(text){ return String(text).replace(/([一-鿿々〆ヵヶ0-9０-９]+)（[ぁ-ゖァ-ヺー・]+）/g, '$1').replace(/（[^）]*）/g, ''); }

// What is spoken, in order: [{who: 'N'|'M'|'F', text}]. Task and point
// items read the question before and after the talk, like the exam.
function listeningSegments(item){
  const out = [];
  const say = (who, text) => out.push({ who, text: listenPlain(text) });
  if(item.type === 'task' || item.type === 'point'){
    if(item.intro) say('N', item.intro);
    say('N', item.question);
    item.lines.forEach(([who, text]) => say(who, text));
    say('N', item.question);
  } else if(item.type === 'utterance'){
    say('N', item.question);
    item.choices.forEach((c, i) => { say('N', LISTEN_NUMBERS[i]); say('F', c); });
  } else {
    say('M', item.prompt);
    item.choices.forEach((c, i) => { say('N', LISTEN_NUMBERS[i]); say('F', c); });
  }
  return out;
}

function listeningTypeLabel(type){
  const t = LISTENING_TYPES.find(x => x.key === type);
  return t ? t.label : type;
}

function resolveListeningQuestion(qid){
  const item = listeningItem(qid.slice('listen-'.length));
  if(!item) return null;
  const heard = listeningChoicesHeard(item);
  return {
    qid, lesson: 0, type: 'listening', kind: 'listen', item, heard,
    metaLabel: `Listening N${item.level} · ${listeningTypeLabel(item.type)}`,
    prompt: escapeHtml(LISTEN_INSTRUCTIONS[item.type] || ''),
    promptText: `Listening: ${item.questionEn || ''}`,
    choices: item.choices.slice(), a: item.a, lang: 'ja',
    note: (item.questionEn ? `<i>${escapeHtml(item.questionEn)}</i><br>` : '') + escapeHtml(item.note || '')
  };
}

function listeningRoundIds(level, type, size){
  const ids = listeningIdsFor(level, type).map(listenQid);
  return weightedSample(ids, boxWeight, size || LISTENING_ROUND_SIZE);
}

// {done, correct, total} for a level: items tried, items right last time (box 2+).
function listeningProgress(level){
  const ids = listeningIdsFor(level).map(listenQid);
  let done = 0, correct = 0;
  ids.forEach(id => { const r = PROGRESS.seen[id]; if(r && r.count){ done++; if((r.box || 1) >= 2) correct++; } });
  return { done, correct, total: ids.length };
}
