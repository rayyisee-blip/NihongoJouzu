/* ============================================================
   MOCK EXAM and READINESS (no DOM)
   A short mock in the shape of the real test, scored on the JLPT's
   scale: language knowledge + reading 0–120, listening 0–60, with the
   real pass marks (N5 80/180, N4 90/180) and sectional minimums
   (38 and 19). The mock is much shorter than the real exam, so its
   score is a rough guide, and the screen says so.
   ============================================================ */
const JLPT_PASS = {
  5: { total: 80, langRead: 38, listening: 19 },
  4: { total: 90, langRead: 38, listening: 19 }
};
const JLPT_SECTION_MAX = { langRead: 120, listening: 60 };

// How many of each kind a mock draws. 文字・語彙, 文法, 読解 and 聴解.
const MOCK_BLUEPRINT = [
  { section: 'vocab',     label: '文字・語彙 Vocabulary',   kinds: [['kread', 6], ['kwrite', 4], ['ctx', 4], ['para', 3]] },
  { section: 'grammar',   label: '文法 Grammar',            kinds: [['part', 4], ['gram', 3], ['order', 3]] },
  { section: 'reading',   label: '読解 Reading',            kinds: [['reading', 4]] },
  { section: 'listening', label: '聴解 Listening',          kinds: [['listen', 8]] }
];

/* ---------- Exam dates ---------- */
// The JLPT is held on the first Sunday of July and of December.
function firstSunday(year, monthIdx){
  const d = new Date(Date.UTC(year, monthIdx, 1));
  while(d.getUTCDay() !== 0) d.setUTCDate(d.getUTCDate() + 1);
  return d.toISOString().slice(0, 10);
}
// The next n exam dates on or after a YYYY-MM-DD date.
function nextJlptDates(fromStr, n){
  const out = [];
  let y = Number(fromStr.slice(0, 4));
  while(out.length < (n || 2)){
    [6, 11].forEach(m => { const d = firstSunday(y, m); if(d >= fromStr && out.length < (n || 2)) out.push(d); });
    y++;
  }
  return out;
}
function daysBetween(fromStr, toStr){
  return Math.round((Date.parse(toStr + 'T00:00:00Z') - Date.parse(fromStr + 'T00:00:00Z')) / 86400000);
}

/* ---------- Building a mock ---------- */
function mockPool(kind, level){
  switch(kind){
    case 'kread':  return kanjiRoundIds('read', level, 999);
    case 'kwrite': return kanjiRoundIds('write', level, 999);
    case 'ctx': case 'para': case 'gram': case 'part': return jlptAuthoredIds(level, kind);
    case 'order':  return level === 4 ? orderIdsUpTo(LAST_LESSON, N5_LAST_LESSON + 1) : orderIdsUpTo(N5_LAST_LESSON);
    case 'reading': return typeof readingQuizIds === 'function' ? readingQuizIds(level) : [];
    case 'listen': return listeningIdsFor(level).map(listenQid);
  }
  return [];
}
// [{qid, section}] in exam order. A mock is a test, so it samples evenly,
// not weighted toward weak items the way practice rounds are.
function buildMockExam(level, rng){
  rng = rng || Math.random;
  const out = [];
  MOCK_BLUEPRINT.forEach(sec => sec.kinds.forEach(([kind, n]) => {
    shuffle(mockPool(kind, level), rng).slice(0, n).forEach(qid => out.push({ qid, section: sec.section }));
  }));
  return out;
}

/* ---------- Scoring ---------- */
// answers: {qid: {correct}}; items: [{qid, section}].
// Returns {raw: {section: {right, total}}, langRead, listening, total, pass, reasons[]}.
function scoreMock(level, items, answers){
  const raw = {};
  MOCK_BLUEPRINT.forEach(s => { raw[s.section] = { right: 0, total: 0 }; });
  items.forEach(it => {
    raw[it.section].total++;
    if(answers[it.qid] && answers[it.qid].correct) raw[it.section].right++;
  });
  const lr = ['vocab', 'grammar', 'reading'].reduce((a, k) => ({ right: a.right + raw[k].right, total: a.total + raw[k].total }), { right: 0, total: 0 });
  const langRead = lr.total ? Math.round(JLPT_SECTION_MAX.langRead * lr.right / lr.total) : 0;
  const listening = raw.listening.total ? Math.round(JLPT_SECTION_MAX.listening * raw.listening.right / raw.listening.total) : 0;
  const total = langRead + listening;
  const pm = JLPT_PASS[level];
  const reasons = [];
  if(total < pm.total) reasons.push(`total ${total} is under the pass mark of ${pm.total}`);
  if(langRead < pm.langRead) reasons.push(`language knowledge and reading ${langRead} is under the section minimum of ${pm.langRead}`);
  if(listening < pm.listening) reasons.push(`listening ${listening} is under the section minimum of ${pm.listening}`);
  return { raw, langRead, listening, total, pass: reasons.length === 0, reasons };
}

/* ---------- Readiness ---------- */
// What the learner has covered of a level, from their own practice records.
function lessonsDone(level){
  const [from, to] = level === 4 ? [N5_LAST_LESSON + 1, LAST_LESSON] : [1, N5_LAST_LESSON];
  let done = 0;
  for(let n = from; n <= to; n++) if(PROGRESS.capstoneStatus[n] === 'done') done++;
  return { done, total: to - from + 1 };
}
function jlptFormatProgress(level){
  const ids = jlptAuthoredIds(level);
  const good = ids.filter(id => { const r = PROGRESS.seen[id]; return r && (r.box || 1) >= 2; }).length;
  return { done: good, total: ids.length };
}
function readinessRows(level){
  const v = vocabCoverage(level), k = kanjiProgress(level), g = lessonsDone(level), l = listeningProgress(level), f = jlptFormatProgress(level);
  return [
    { key: 'vocab',     label: 'Vocabulary you know',         done: v.known,   total: v.total, extra: `${v.seen} seen` },
    { key: 'kanji',     label: 'Kanji words you can read',    done: k.known,   total: k.total },
    { key: 'grammar',   label: 'Grammar lessons finished',    done: g.done,    total: g.total },
    { key: 'formats',   label: 'Exam-format questions right', done: f.done,    total: f.total },
    { key: 'listening', label: 'Listening items right',       done: l.correct, total: l.total }
  ];
}
// Words still to learn per week to cover the level's vocabulary by the exam.
function weeklyVocabPace(level, todayStr_, examDate){
  const v = vocabCoverage(level);
  const weeks = Math.max(1, daysBetween(todayStr_, examDate) / 7);
  return Math.ceil(Math.max(0, v.total - v.known) / weeks);
}
