/* ============================================================
   READING QUESTION SCREEN (DOM only): the document above the
   question, multiple choice below. Rounds start from the Reading tab.
   ============================================================ */
function renderReadingQuestion(qid, q){
  main.innerHTML = `
    <div class="card"><div class="card-inner">
      <div class="qmeta">${quizMetaLine(q)}</div>
      <div class="muted rq-title">${escapeHtml(q.src.title)}</div>
      ${readingDocHtml(q.src)}
      <div class="q-answer">
        <p class="qprompt rq-question" lang="ja">${q.prompt}</p>
        <div class="choices" id="choicesWrap"></div>
        <div id="feedbackArea"></div>
        ${nextBarHtml()}
      </div>
    </div></div>`;
  const wrap = document.getElementById('choicesWrap');
  q.choices.forEach((text, i)=>{
    const btn = document.createElement('button');
    btn.className = 'choice';
    btn.lang = 'ja';
    btn.textContent = text;
    btn.addEventListener('click', ()=> selectAnswer(qid, q, i));
    wrap.appendChild(btn);
  });
}
registerQuizRenderer('rq-', renderReadingQuestion);

function startReadingRound(level, kind, label){
  const again = ()=> weightedSample(readingQuizIds(level, kind), boxWeight, 6);
  startRound(again(), 'reading', { label, again, mode: 'reading' });
}
function readingQuizCardHtml(){
  const n5 = readingQuizIds(5, 'info').length, n4 = readingQuizIds(4, 'info').length, p = readingQuizIds(5, 'passage').length;
  return `<div class="card"><div class="card-inner">
    <div class="section-title">Exam-style reading</div>
    <p class="muted">The exam's reading section includes 情報検索: finding one fact in a notice, timetable, menu or schedule. Read the question first, then scan for the answer.</p>
    <div class="done-actions" style="justify-content:flex-start; flex-wrap:wrap;">
      <button class="primary" data-rq="5|info">Notices &amp; timetables N5 (${n5})</button>
      <button class="ghost" data-rq="4|info">Notices &amp; timetables N4 (${n4})</button>
      <button class="ghost" data-rq="5|passage">Questions on the passages below (${p})</button>
    </div>
  </div></div>`;
}
function bindReadingQuiz(){
  main.querySelectorAll('[data-rq]').forEach(b => b.addEventListener('click', ()=>{
    const [level, kind] = b.dataset.rq.split('|');
    startReadingRound(Number(level), kind, kind === 'info' ? `Reading N${level} · Find the information` : 'Reading · Passage questions');
  }));
}
