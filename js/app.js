// Capstone unlock stays gated on the 4 original hand-written questions only
// (not the full generated pool) so lesson pacing doesn't change - the
// generated questions add practice depth without slowing progression.
function lessonFullySeen(lessonNum){
  const l = LESSONS.find(x=>x.n===lessonNum);
  const staticIds = l.q.map((q,i)=> l.n+"-"+i);
  return staticIds.every(qid => PROGRESS.seen[qid] && PROGRESS.seen[qid].count>0);
}
function qByQid(qid){
  return qByQidPure(qid);   // questions.js
}

// Builds an on-demand practice round for the current lesson, with no daily limit.
// Prioritizes questions from the current lesson not yet seen (so capstones unlock
// fast); once everything in the lesson has been seen at least once, it falls back
// to spaced-repetition weighting across the lesson's full pool (static + generated)
// so struggling questions resurface more than mastered ones.
function buildPracticeSet(){
  const cur = PROGRESS.currentLesson;
  const ids = lessonQuestionIds(cur);
  const unseen = ids.filter(qid => !PROGRESS.seen[qid] || PROGRESS.seen[qid].count===0);
  const pool = unseen.length>0 ? unseen : ids;
  return weightedSample(pool, boxWeight, pool.length);
}
function updateStreakOnComplete(){
  const date = todayStr();
  if(PROGRESS.lastCompletedDate === date) return;
  const yest = new Date(); yest.setDate(yest.getDate()-1);
  const yestStr = yest.getFullYear()+"-"+String(yest.getMonth()+1).padStart(2,'0')+"-"+String(yest.getDate()).padStart(2,'0');
  if(PROGRESS.lastCompletedDate === yestStr){
    PROGRESS.streak += 1;
  } else {
    PROGRESS.streak = 1;
  }
  PROGRESS.lastCompletedDate = date;
  if(!PROGRESS.stampDates.includes(date)){
    PROGRESS.stampDates.push(date);
    PROGRESS.totalStamps += 1;
  }
}
function checkLessonUnlocks(){
  const cur = PROGRESS.currentLesson;
  if(lessonFullySeen(cur) && (!PROGRESS.capstoneStatus[cur] || PROGRESS.capstoneStatus[cur]==='locked')){
    PROGRESS.capstoneStatus[cur] = 'available';
  }
}
function isCapstoneDone(lessonNum){
  return PROGRESS.capstoneStatus[lessonNum] === 'done';
}
function completeCapstone(lessonNum){
  PROGRESS.capstoneStatus[lessonNum] = 'done';
  if(REVIEW_CAPSTONES.some(rc=>rc.block===lessonNum) && !PROGRESS.reviewCapstoneStatus[lessonNum]){
    PROGRESS.reviewCapstoneStatus[lessonNum] = 'available';
  }
  if(lessonNum === PROGRESS.currentLesson && lessonNum < LAST_LESSON){
    PROGRESS.currentLesson = lessonNum + 1;
    if(!PROGRESS.capstoneStatus[lessonNum+1]) PROGRESS.capstoneStatus[lessonNum+1] = 'locked';
  }
}
// Sentences marked "needs more work" resurface later instead of disappearing.
function requeueSentence(sentence){
  if(!PROGRESS.capstoneRequeue.some(x=>x.jp===sentence.jp)){
    PROGRESS.capstoneRequeue.push({en:sentence.en, jp:sentence.jp, note:sentence.note, check:sentence.check||null});
  }
}

/* ============================================================
   RENDERING
   ============================================================ */
let activeTab = 'today';
let quizState = null; // {qids, idx, mode:'daily'|'practice', answers}
let capstoneState = null; // {mode:'lesson'|'review'|'requeue', lessonNum, idx, list}

const main = document.getElementById('main');

// Tabs sit in groups (Learn, Practice, Review, Test); the second row shows
// the active group's tabs. A group button reopens the tab last used in it.
const lastTabInGroup = {};
function tabGroupOf(tab){
  const b = document.querySelector(`nav.tabs button[data-tab="${tab}"]`);
  return b ? b.dataset.group : 'today';
}
function syncTabNav(tab){
  const group = tabGroupOf(tab);
  lastTabInGroup[group] = tab;
  const nav = document.querySelector('nav.tabs');
  if(nav) nav.dataset.group = group;
  document.querySelectorAll('nav.tabs button').forEach(b=> b.classList.toggle('active', b.dataset.tab===tab));
  document.querySelectorAll('nav.tabgroups button').forEach(b=> b.classList.toggle('active', b.dataset.group===group));
}
function setTab(tab){
  activeTab = tab;
  syncTabNav(tab);
  quizState = null;
  capstoneState = null;
  cardStudy = null;
  cardEditId = null;
  if(tab !== 'reading') stopReadingAudio();
  if(tab !== 'travel') stopTravelAudio();
  stopListeningAudio();
  render();
}
document.querySelectorAll('nav.tabs button').forEach(b=>{
  b.addEventListener('click', ()=> setTab(b.dataset.tab));
});
document.querySelectorAll('nav.tabgroups button').forEach(b=>{
  b.addEventListener('click', ()=>{
    const g = b.dataset.group;
    const first = document.querySelector(`nav.tabs button[data-group="${g}"]`);
    setTab(lastTabInGroup[g] || (first ? first.dataset.tab : 'today'));
  });
});

function render(){
  document.getElementById('streakNum').textContent = PROGRESS.streak;
  updateSaveStatusUI();
  applyFuriganaClass();
  if(activeTab==='today') renderToday();
  else if(activeTab==='lessons') renderLessons();
  else if(activeTab==='grammar') renderGrammar();
  else if(activeTab==='conjugate') renderConjugate();
  else if(activeTab==='textbook') renderTextbook();
  else if(activeTab==='reading') renderReading();
  else if(activeTab==='travel') renderTravel();
  else if(activeTab==='history') renderHistory();
  else if(activeTab==='flashcards') renderFlashcards();
  else if(activeTab==='kanji') renderKanji();
  else if(activeTab==='vocab') renderVocab();
  else if(activeTab==='listening') renderListening();
  else if(activeTab==='exam') renderExam();
}

function renderToday(){
  checkLessonUnlocks();
  const date = todayStr();
  const before = PROGRESS.dailyLog[date];
  const set = ensureTodaysSession(PROGRESS, date, PROGRESS.currentLesson);
  if(set !== before) saveProgress();   // only when a new set was built
  const curLesson = LESSONS.find(l=>l.n===PROGRESS.currentLesson);

  if(quizState){
    renderQuizQuestion();
    return;
  }

  let stampsHtml = '';
  const last14 = [];
  for(let i=13;i>=0;i--){
    const d = new Date(); d.setDate(d.getDate()-i);
    const ds = d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,'0')+"-"+String(d.getDate()).padStart(2,'0');
    last14.push(ds);
  }
  last14.forEach(ds=>{
    const filled = PROGRESS.stampDates.includes(ds);
    const day = Number(ds.split('-')[2]);
    stampsHtml += `<div class="stamp ${filled?'filled':'empty'}">${filled?'済':day}</div>`;
  });

  const answeredCount = Object.keys(set.answers||{}).length;
  let dotsHtml = '';
  set.qids.forEach(qid=>{
    const ans = set.answers ? set.answers[qid] : null;
    let cls = 'dot';
    if(ans!==undefined && ans!==null){ cls += ans.correct ? ' done' : ' wrong'; }
    dotsHtml += `<div class="${cls}"></div>`;
  });

  const capstoneAvailable = PROGRESS.capstoneStatus[PROGRESS.currentLesson] === 'available';
  const allDone = set.completed;
  const lessonRemaining = lessonQuestionIds(PROGRESS.currentLesson).filter(qid => !PROGRESS.seen[qid] || PROGRESS.seen[qid].count===0).length;

  main.innerHTML = `
    <section class="hero">
      <p class="eyebrow">A quiet place to begin</p>
      <h2 class="hero-title">A little Japanese, every day.</h2>
      <p class="hero-sub">Follow your curiosity through sounds, words, and small discoveries. Take your time; the journey is yours.</p>
      <div class="hero-actions">
        <button class="primary" id="heroStartBtn">${allDone ? 'Practise a little more' : answeredCount>0 ? 'Continue my session' : 'Begin a session'}</button>
        <button class="ghost" id="heroNotesBtn">Open my flashcards</button>
      </div>
    </section>

    <div class="card"><div class="card-inner">
      <div class="section-title">Today &mdash; ${date}</div>
      <p class="muted">Lesson ${PROGRESS.currentLesson} in rotation &middot; ${curLesson.title}</p>
      <div class="dots">${dotsHtml}</div>
      ${ allDone
        ? `<p class="muted" style="margin-top:14px;">Done for today &mdash; all ${set.qids.length} questions finished${capstoneAvailable ? '. Take on the lesson capstone below whenever you\'re ready.' : '.'}</p>`
        : `<button class="primary" id="startQuizBtn" style="margin-top:8px;">${answeredCount>0 ? 'Continue session' : "Start today's session"}</button>`
      }
      <div class="stampcard">${stampsHtml}</div>
      <p class="muted" style="font-size:11px;">Stamp trail &middot; last 14 days</p>
    </div></div>

    <div class="card"><div class="card-inner">
      <div class="section-title" style="font-size:17px;">Keep Going</div>
      <p class="muted">Not limited to once a day &mdash; drill Lesson ${PROGRESS.currentLesson} whenever you like to unlock its capstone and move on to the next lesson.</p>
      <button class="ghost" id="practiceBtn" style="margin-top:10px;">${lessonRemaining>0 ? `Practice Lesson ${PROGRESS.currentLesson} (${lessonRemaining} new)` : `Review Lesson ${PROGRESS.currentLesson} Again`}</button>
    </div></div>

    ${capstoneAvailable ? `
    <div class="card"><div class="card-inner">
      <div class="section-title">Lesson ${PROGRESS.currentLesson} Capstone Unlocked</div>
      <p class="muted">${curLesson.title} &middot; Translate short English sentences into Japanese using this lesson's grammar and vocabulary.</p>
      <button class="primary" id="startCapstoneBtn" style="margin-top:10px;">Begin Capstone</button>
    </div></div>` : '' }

    ${ (() => {
      const readyBlock = REVIEW_CAPSTONES.find(rc => PROGRESS.reviewCapstoneStatus[rc.block]==='available');
      if(!readyBlock) return '';
      return `
    <div class="card"><div class="card-inner">
      <div class="section-title">${readyBlock.title} Unlocked</div>
      <p class="muted">A cumulative check-in combining grammar from lessons ${readyBlock.block-4}&ndash;${readyBlock.block}, so earlier patterns don't fade as you move on.</p>
      <button class="primary" id="startReviewCapstoneBtn" data-block="${readyBlock.block}" style="margin-top:10px;">Begin Review</button>
    </div></div>`;
    })() }

    ${ PROGRESS.capstoneRequeue.length>0 ? `
    <div class="card"><div class="card-inner">
      <div class="section-title" style="font-size:17px;">Needs More Work (${PROGRESS.capstoneRequeue.length})</div>
      <p class="muted">Capstone sentences you marked "needs more work" — they stay here until you get them right.</p>
      <button class="ghost" id="startRequeueBtn" style="margin-top:10px;">Review Them</button>
    </div></div>` : '' }

    ${ (PROGRESS.currentLesson>1 || Object.values(PROGRESS.capstoneStatus).some(s=>s==='done')) ? `
    <div class="card"><div class="card-inner">
      <div class="section-title" style="font-size:16px;">Progress</div>
      <p class="muted">Lessons completed: ${Object.values(PROGRESS.capstoneStatus).filter(s=>s==='done').length} / ${LAST_LESSON} &middot; Currently on Lesson ${PROGRESS.currentLesson}</p>
    </div></div>` : ''}
  `;

  // Hero buttons reuse the card's own handlers: today's session, or a practice round once it's done.
  document.getElementById('heroStartBtn').addEventListener('click', ()=>{
    const target = document.getElementById('startQuizBtn') || document.getElementById('practiceBtn');
    if(target) target.click();
  });
  document.getElementById('heroNotesBtn').addEventListener('click', ()=> setTab('flashcards'));

  const startBtn = document.getElementById('startQuizBtn');
  if(startBtn) startBtn.addEventListener('click', ()=>{
    quizState = { qids: set.qids, idx: firstUnansweredIndex(set), mode:'daily', answers:{}, date };
    renderQuizQuestion();
  });
  const practiceBtn = document.getElementById('practiceBtn');
  if(practiceBtn) practiceBtn.addEventListener('click', ()=>{
    quizState = { qids: buildPracticeSet(), idx: 0, mode:'practice', answers:{} };
    renderQuizQuestion();
  });
  const capBtn = document.getElementById('startCapstoneBtn');
  if(capBtn) capBtn.addEventListener('click', ()=> startLessonCapstone(PROGRESS.currentLesson));

  const reviewBtn = document.getElementById('startReviewCapstoneBtn');
  if(reviewBtn) reviewBtn.addEventListener('click', ()=> startReviewCapstone(Number(reviewBtn.dataset.block)));

  const requeueBtn = document.getElementById('startRequeueBtn');
  if(requeueBtn) requeueBtn.addEventListener('click', startRequeueCapstone);
}

// The order questions are shown in. It starts as the round's ids; "Try again"
// puts a question back into it (see withRetry). quizState.qids never changes,
// so scoring and the saved daily set stay as they were.
function quizSeq(){
  if(!quizState.seq) quizState.seq = quizState.qids.slice();
  return quizState.seq;
}

function renderQuizQuestion(){
  const isDaily = quizState.mode === 'daily';
  const dailySet = isDaily ? PROGRESS.dailyLog[quizState.date || todayStr()] : null;

  if(quizState.idx >= quizSeq().length){
    const qids = quizState.qids;
    const isConj = quizState.mode === 'conjugation';
    const roundAnswers = quizState.answers || {};
    const roundSeg = quizState.seg || 'mixed';
    if(isDaily){
      dailySet.completed = true;
      updateStreakOnComplete();
    }
    checkLessonUnlocks();
    saveProgress();
    const quizRound = quizState.round || null;
    quizState = null;
    if(isDaily){
      document.getElementById('streakNum').textContent = PROGRESS.streak;
      renderDoneScreen(dailySet.answers || {}, qids);
      return;
    }
    if(isConj){
      renderConjRoundDone(roundAnswers, qids, roundSeg);
      return;
    }
    if(quizRound){
      renderRoundDone(roundAnswers, qids, quizRound);
      return;
    }
    render();
    return;
  }
  const qid = quizSeq()[quizState.idx];
  const q = qByQid(qid);
  const custom = quizRendererFor(qid);
  if(custom){
    custom(qid, q);
    return;
  }
  if(itemType(qid) === 'typed' || itemType(qid) === 'conj'){
    renderSentenceChoiceQuestion(qid, q);
    return;
  }

  main.innerHTML = `
    <div class="card"><div class="card-inner">
      <div class="qmeta">${quizMetaLine(q)}</div>
      <p class="qprompt">${q.prompt}</p>
      <div class="q-answer">
        <div class="choices" id="choicesWrap"></div>
        <div id="feedbackArea"></div>
        ${nextBarHtml()}
      </div>
    </div></div>
  `;
  const wrap = document.getElementById('choicesWrap');
  q.choices.forEach((choiceText, i)=>{
    const btn = document.createElement('button');
    btn.className = 'choice';
    if(q.lang) btn.lang = q.lang;
    btn.textContent = choiceText;
    btn.addEventListener('click', ()=> selectAnswer(qid, q, i));
    wrap.appendChild(btn);
  });
}

// Next and Try again, shown once a question is answered. Try again moves on
// like Next, and the question comes back a few questions later.
function nextBarHtml(){
  return `<div class="nextbar" id="nextBar" style="display:none;">
    <button class="ghost" id="tryAgainBtn">Try again</button>
    <button class="primary" id="nextBtn">Next &rarr;</button>
  </div>`;
}
function showNextBar(qid){
  document.getElementById('nextBar').style.display = 'flex';
  // A mock is a test: no second tries.
  if(quizState.mode === 'mock') document.getElementById('tryAgainBtn').style.display = 'none';
  document.getElementById('nextBtn').onclick = ()=>{
    quizState.idx += 1;
    renderQuizQuestion();
  };
  document.getElementById('tryAgainBtn').onclick = ()=>{
    quizState.seq = withRetry(quizSeq(), quizState.idx, qid);
    quizState.idx += 1;
    renderQuizQuestion();
  };
}

function selectAnswer(qid, q, pickedIdx){
  const isDaily = quizState.mode === 'daily';
  const correct = pickedIdx === q.a;
  // A question shown again by Try again is practice: it moves the Leitner box
  // but leaves the first attempt in the score, the saved set and History.
  const isRetry = qid in quizState.answers;
  if(!isRetry){
    quizState.answers[qid] = { picked: pickedIdx, correct };
    if(isDaily){
      const dailySet = PROGRESS.dailyLog[quizState.date || todayStr()];
      if(!dailySet.answers) dailySet.answers = {};
      dailySet.answers[qid] = { picked: pickedIdx, correct };
      // Generated questions pick fresh options each time they are built, so
      // the index alone can't say later what was chosen; History reads this.
      if(!correct) dailySet.answers[qid].pickedText = q.choices[pickedIdx];
    }
  }

  recordResult(qid, correct);
  if(!isDaily && !isRetry) logHistory(PROGRESS, { qid, mode: quizState.mode, correct, pickedText: q.choices[pickedIdx] });

  saveProgress();
  lockChoices(q, pickedIdx);
}

// ---------- Sentence and conjugation questions (multiple choice) ----------

// Meta line shared by every question screen.
function quizMetaLine(q){
  const label = quizState.mode==='daily' ? 'Today’s Quiz' : quizState.mode==='conjugation' ? 'Conjugation Drill' : 'Practice Round';
  if(quizState.round) return `${quizState.round.metaFor ? quizState.round.metaFor(q) : (q.metaLabel || quizState.round.label)} &middot; Question ${quizState.idx+1} of ${quizSeq().length}${q.qid in quizState.answers ? ' &middot; Try again' : ''}`;
  const label2 = label;
  return `${q.metaLabel ? q.metaLabel : q.kind==='conj' ? 'Conjugation Drill' : 'Lesson '+q.lesson}${q.metaLabel ? '' : ` &middot; ${q.type==='typed' ? 'multiple choice' : q.type}`} &middot; ${label2} &middot; Question ${quizState.idx+1} of ${quizSeq().length}${q.qid in quizState.answers ? ' &middot; Try again' : ''}`;
}

// Verb and form key behind a conjs-<verbIdx>-<formKey>-<frameIdx> id.
function conjParts(qid){
  const parts = qid.split('-');
  return { verb: VERBS[Number(parts[1])], formKey: parts[2] };
}

// Screen for sentence (type-) and conjugation (conjs-) items: four options,
// built by sentenceChoices or conjChoices. Their records keep type:'typed'
// and a model answer, which the summaries and History read. The pick is
// recorded at once; Next moves on.
function renderSentenceChoiceQuestion(qid, q){
  const isConj = q.kind === 'conj';
  const choices = isConj
    ? (({verb, formKey}) => conjChoices(verb, formKey).map(text => ({text})))(conjParts(qid))
    : sentenceChoices(qid);
  const promptHtml = isConj
    ? `<p class="frame-jp">${escapeHtml(q.frameJp).replace('___', '<span class="blank">&nbsp;&nbsp;&nbsp;&nbsp;</span>')} <span class="muted">(${escapeHtml(q.dict)})</span></p>`
    : `<p class="muted typed-hint">${escapeHtml(q.hint)}</p>`;
  main.innerHTML = `
    <div class="card"><div class="card-inner">
      <div class="qmeta">${quizMetaLine(q)}</div>
      <p class="qprompt">${escapeHtml(q.promptEn)}</p>
      ${promptHtml}
      <div class="q-answer">
        <div class="choices" id="choicesWrap"></div>
        <div id="feedbackArea"></div>
        ${nextBarHtml()}
      </div>
    </div></div>
  `;
  const wrap = document.getElementById('choicesWrap');
  choices.forEach(opt=>{
    const btn = document.createElement('button');
    btn.className = 'choice';
    btn.lang = 'ja';
    btn.textContent = opt.text;
    btn.dataset.text = opt.text;   // textContent changes once furigana becomes ruby
    btn.addEventListener('click', ()=> pickSentenceChoice(qid, q, opt));
    wrap.appendChild(btn);
  });
}

// Why a wrong option is wrong: the conjugation slip, the swapped particle,
// or what the other sentence actually says.
function choiceSlip(qid, q, opt){
  if(q.kind === 'conj'){
    const { verb, formKey } = conjParts(qid);
    return diagnoseConj(verb, formKey, opt.text) || '';
  }
  if(opt.kind === 'particle') return `Particle: that one uses ${opt.used}, this needs ${opt.needed}.`;
  if(opt.kind === 'other') return `That one means: “${opt.en}”`;
  return '';
}

function pickSentenceChoice(qid, q, opt){
  const picked = opt.text;
  const correct = picked === q.model;
  Array.from(document.getElementById('choicesWrap').children).forEach(btn=>{
    btn.disabled = true;
    if(btn.dataset.text === q.model) btn.classList.add('correct');
    else if(btn.dataset.text === picked) btn.classList.add('incorrect');
  });

  recordResult(qid, correct);
  // As in selectAnswer: only the first attempt is scored and logged.
  if(!(qid in quizState.answers)){
    quizState.answers[qid] = { correct, pickedText: picked };
    if(quizState.mode === 'daily'){
      const dailySet = PROGRESS.dailyLog[quizState.date || todayStr()];
      if(!dailySet.answers) dailySet.answers = {};
      dailySet.answers[qid] = { correct, pickedText: picked };
    } else {
      logHistory(PROGRESS, { qid, mode: quizState.mode, correct, pickedText: picked });
    }
  }
  saveProgress();

  const isConj = q.kind === 'conj';
  const sentence = isConj
    ? `<div class="verdict-model" lang="ja">${escapeHtml(q.frameJp).replace('___', `<b class="conj-chg">${escapeHtml(q.model)}</b>`)}</div>`
    : `<div class="verdict-model" lang="ja">${escapeHtml(q.model)}</div>`;
  const why = (isConj ? [q.use, q.explain] : [q.explain]).filter(Boolean);
  const area = document.getElementById('feedbackArea');
  if(correct){
    area.innerHTML = `<div class="feedback-note verdict-ok"><strong>Correct</strong>${sentence}<p class="verdict-line">${escapeHtml(why[0] || '')}</p></div>`;
  } else {
    const specific = choiceSlip(qid, q, opt);
    area.innerHTML = `
      <div class="feedback-note verdict-bad">
        <strong>Not quite</strong>
        ${sentence}
        ${specific ? `<p class="verdict-line">${escapeHtml(specific)}</p>` : ''}
        ${why.map(t=>`<p class="verdict-line">${escapeHtml(t)}</p>`).join('')}
      </div>`;
  }
  markQuickSave(area, qid);
  showNextBar(qid);
}

// Shared by the daily and conjugation-round summaries: each missed item with its right answer.
function missedListHtml(answers, qids){
  const missed = qids.filter(qid => !(answers[qid] && answers[qid].correct));
  return missed.map(qid=>{
    const q = qByQid(qid);
    const prompt = q.type === 'typed' ? q.promptEn : (q.promptText || q.prompt);
    const answer = q.type === 'typed' ? q.model : q.choices[q.a];
    return `<li><div class="missed-prompt">${escapeHtml(prompt)}</div><div class="missed-answer">${escapeHtml(answer)}</div></li>`;
  }).join('');
}

// End-of-day summary: score, streak, and what was missed with the right answer.
function renderDoneScreen(answers, qids){
  const correctCount = qids.filter(qid => answers[qid] && answers[qid].correct).length;
  const missed = qids.filter(qid => !(answers[qid] && answers[qid].correct));
  const missedHtml = missedListHtml(answers, qids);
  main.innerHTML = `
    <div class="card"><div class="card-inner">
      <div class="section-title">Done for today</div>
      <p class="done-score">${correctCount} / ${qids.length} correct</p>
      <p class="muted">Streak: ${PROGRESS.streak} day${PROGRESS.streak===1?'':'s'}</p>
      ${missed.length ? `<div class="section-title" style="font-size:16px; margin-top:18px;">Missed</div><ul class="missed-list">${missedHtml}</ul>` : '<p class="muted">No misses today.</p>'}
      <div class="done-actions">
        <button class="ghost" id="anotherRoundBtn">Another round</button>
        <button class="primary" id="backTodayBtn">Back to Today</button>
      </div>
    </div></div>
  `;
  document.getElementById('anotherRoundBtn').addEventListener('click', ()=>{
    quizState = { qids: buildPracticeSet(), idx: 0, mode:'practice', answers:{} };
    renderQuizQuestion();
  });
  document.getElementById('backTodayBtn').addEventListener('click', ()=>{
    quizState = null;
    render();
  });
}

// End of a conjugation drill round: score and misses. Does not touch the daily streak.
function renderConjRoundDone(answers, qids, segKey){
  const correctCount = qids.filter(qid => answers[qid] && answers[qid].correct).length;
  const missed = qids.filter(qid => !(answers[qid] && answers[qid].correct));
  const missedHtml = missedListHtml(answers, qids);
  main.innerHTML = `
    <div class="card"><div class="card-inner">
      <div class="section-title">Round complete</div>
      <p class="done-score">${correctCount} / ${qids.length} correct</p>
      ${missed.length ? `<div class="section-title" style="font-size:16px; margin-top:18px;">Missed</div><ul class="missed-list">${missedHtml}</ul>` : '<p class="muted">No misses this round.</p>'}
      <div class="done-actions">
        <button class="ghost" id="conjAgainBtn">Another round</button>
        <button class="primary" id="conjBackBtn">Back to drills</button>
      </div>
    </div></div>
  `;
  document.getElementById('conjAgainBtn').addEventListener('click', ()=>{
    quizState = { qids: segmentRound(segKey), idx:0, mode:'conjugation', seg:segKey, answers:{} };
    renderQuizQuestion();
  });
  document.getElementById('conjBackBtn').addEventListener('click', ()=>{
    quizState = null;
    render();
  });
}

function lockChoices(q, pickedIdx){
  const wrap = document.getElementById('choicesWrap');
  Array.from(wrap.children).forEach((btn, i)=>{
    btn.disabled = true;
    if(i===q.a) btn.classList.add('correct');
    else if(i===pickedIdx) btn.classList.add('incorrect');
  });
  document.getElementById('feedbackArea').innerHTML = `<div class="feedback-note"><div class="verdict-model" lang="ja">${escapeHtml(q.choices[q.a])}</div>${q.note}</div>`;
  markQuickSave(document.getElementById('feedbackArea'), q.qid);
  showNextBar(q.qid);
}

// capstoneState shapes:
//   {mode:'lesson',  lessonNum, idx, list: lesson.cap}
//   {mode:'review',  lessonNum: block, idx, list: reviewSet.cap}
//   {mode:'requeue', idx, list: snapshot of PROGRESS.capstoneRequeue}
function startLessonCapstone(lessonNum){
  const lesson = LESSONS.find(l=>l.n===lessonNum);
  capstoneState = { mode:'lesson', lessonNum, idx:0, list: lesson.cap };
  renderCapstone();
}
function startReviewCapstone(block){
  const rc = REVIEW_CAPSTONES.find(r=>r.block===block);
  capstoneState = { mode:'review', lessonNum: block, idx:0, list: rc.cap };
  renderCapstone();
}
function startRequeueCapstone(){
  capstoneState = { mode:'requeue', idx:0, list: PROGRESS.capstoneRequeue.slice() };
  renderCapstone();
}
function renderCapstone(){
  // order holds positions in list; Try again puts one back (see withRetry),
  // and list itself is never touched, so results stay keyed by list position.
  if(!capstoneState.order) capstoneState.order = capstoneState.list.map((_, i)=> i);
  const order = capstoneState.order;
  const pos = order[capstoneState.idx];
  const isRetry = order.indexOf(pos) < capstoneState.idx;
  const sentence = capstoneState.list[pos];
  const heading = capstoneState.mode==='lesson' ? `Lesson ${capstoneState.lessonNum} Capstone`
    : capstoneState.mode==='review' ? REVIEW_CAPSTONES.find(r=>r.block===capstoneState.lessonNum).title
    : 'Needs-Work Review';

  main.innerHTML = `
    <div class="card"><div class="card-inner">
      <div class="qmeta">${heading} &middot; ${capstoneState.idx+1} of ${order.length}${isRetry ? ' &middot; Try again' : ''}</div>
      <p class="en-sentence">&ldquo;${sentence.en}&rdquo;</p>
      <div class="q-answer">
        <textarea id="capInput" placeholder="Type your Japanese translation here..."></textarea>
        <div style="margin-top:14px;" id="capActionArea">
          <button class="primary" id="revealBtn">Show Model Answer</button>
        </div>
        <div id="capAnswerArea"></div>
      </div>
    </div></div>
  `;

  // The answer can be revealed with nothing typed; the label says so.
  const capInput = document.getElementById('capInput');
  const revealBtn = document.getElementById('revealBtn');
  capInput.addEventListener('input', ()=>{
    revealBtn.textContent = capInput.value.trim() ? 'Show Model Answer' : 'Skip & Show Model Answer';
  });
  revealBtn.textContent = 'Skip & Show Model Answer';

  revealBtn.addEventListener('click', ()=>{
    const checkHtml = sentence.check ? `
      <div class="feedback-note" style="margin-top:12px;">
        <b>Check your answer for:</b>
        <ul style="margin:8px 0 0; padding-left:18px;">${sentence.check.map(c=>`<li style="margin-bottom:4px;">${c}</li>`).join('')}</ul>
      </div>` : '';
    document.getElementById('capAnswerArea').innerHTML = `
      <div class="model-answer">
        <div class="jp">${sentence.jp}</div>
        <div class="note">${sentence.note}</div>
      </div>
      ${checkHtml}
      <div class="selfgrade">
        <button class="ghost" id="gotItBtn">✓ Got it right</button>
        <button class="ghost" id="retryBtn">Needs more work</button>
        <button class="ghost" id="tryAgainBtn">Try again</button>
      </div>
    `;
    markQuickSave(document.getElementById('capAnswerArea'),
      'cap-' + capstoneState.mode + '-' + (capstoneState.lessonNum || 0) + '-' + pos);
    document.getElementById('capActionArea').innerHTML = '';
    document.getElementById('gotItBtn').addEventListener('click', ()=> gradeCapstone(true));
    document.getElementById('retryBtn').addEventListener('click', ()=> gradeCapstone(false));
    // Try again grades nothing now: the sentence comes back a few sentences later.
    document.getElementById('tryAgainBtn').addEventListener('click', ()=>{
      capstoneState.order = withRetry(order, capstoneState.idx, pos);
      advance();
    });
  });

  function advance(){
    if(capstoneState.idx === capstoneState.order.length - 1){
      if(capstoneState.mode==='lesson') completeCapstone(capstoneState.lessonNum);
      else if(capstoneState.mode==='review') PROGRESS.reviewCapstoneStatus[capstoneState.lessonNum] = 'done';
      saveProgress();
      capstoneState = null;
      setTab('today');
    } else {
      capstoneState.idx += 1;
      renderCapstone();
    }
  }

  function gradeCapstone(good){
    if(capstoneState.mode==='lesson'){
      if(!PROGRESS.capstoneResults[capstoneState.lessonNum]) PROGRESS.capstoneResults[capstoneState.lessonNum] = {};
      PROGRESS.capstoneResults[capstoneState.lessonNum][pos] = good ? 'good' : 'retry';
      if(!good) requeueSentence(sentence);
    } else if(capstoneState.mode==='review'){
      if(!good) requeueSentence(sentence);
    } else if(capstoneState.mode==='requeue' && good){
      PROGRESS.capstoneRequeue = PROGRESS.capstoneRequeue.filter(x=>x.jp!==sentence.jp);
    }
    // Getting a sentence right on a retry clears the "needs more work" mark
    // an earlier attempt in this run may have left.
    if(good && isRetry) PROGRESS.capstoneRequeue = PROGRESS.capstoneRequeue.filter(x=>x.jp!==sentence.jp);
    saveProgress();
    advance();
  }
}

// The JLPT exam a lesson prepares for: 1–25 (Minna no Nihongo I) are N5,
// 26–50 (Minna no Nihongo II) are N4.
function lessonJlptLevel(n){ return n <= N5_LAST_LESSON ? 5 : 4; }
function lessonLevelTag(n){
  const lvl = lessonJlptLevel(n);
  return `<span class="level-tag n${lvl}" title="JLPT N${lvl} exam">N${lvl}</span>`;
}
// The heading above each level's first lesson in the Textbook and Capstone lists.
function lessonLevelHeading(n){
  if(n === 1) return `<div class="level-head">JLPT N5 exam <span>Lessons 1&ndash;${N5_LAST_LESSON} &middot; Minna no Nihongo I</span></div>`;
  if(n === N5_LAST_LESSON + 1) return `<div class="level-head n4">JLPT N4 exam <span>Lessons ${N5_LAST_LESSON + 1}&ndash;${LAST_LESSON} &middot; Minna no Nihongo II</span></div>`;
  return '';
}

function renderLessons(){
  let rows = '';
  LESSONS.forEach(l=>{
    const status = PROGRESS.capstoneStatus[l.n] || (l.n < PROGRESS.currentLesson ? 'done' : (l.n===PROGRESS.currentLesson ? 'locked' : 'locked'));
    let label = 'Locked', cls = '';
    if(status==='done'){ label='Complete'; cls='done'; }
    else if(status==='available'){ label='Capstone Ready'; cls='avail'; }
    else if(l.n===PROGRESS.currentLesson){ label='In Progress'; cls='avail'; }
    const rowCls = status==='done' ? 'done' : (l.n<=PROGRESS.currentLesson ? 'unlocked' : '');
    rows += `${lessonLevelHeading(l.n)}
      <div class="lesson-row ${rowCls}" data-lesson="${l.n}">
        <div class="lesson-num">${String(l.n).padStart(2,'0')}</div>
        <div class="lesson-title"><b>${l.title}</b><span>${l.topic}</span></div>
        ${lessonLevelTag(l.n)}
        <div class="lesson-status ${cls}">${label}</div>
      </div>
    `;
  });
  main.innerHTML = `<div class="card"><div class="card-inner">
    <div class="section-title">Lesson capstones</div>
    <p class="muted">Lessons 1&ndash;25 cover JLPT N5 (Minna no Nihongo I); 26&ndash;50 cover N4 (Minna no Nihongo II).</p>
    <p class="muted">Tap an unlocked lesson to review its capstone.</p>
    ${rows}
  </div></div>`;

  document.querySelectorAll('.lesson-row').forEach(row=>{
    row.addEventListener('click', ()=>{
      const n = Number(row.dataset.lesson);
      const status = PROGRESS.capstoneStatus[n];
      if(status==='available' || status==='done'){
        activeTab = 'today';
        syncTabNav('today');
        startLessonCapstone(n);
      }
    });
  });
}

let openParticle = null; // currently expanded particle in the accordion

function renderGrammar(){
  let structureHtml = SENTENCE_STRUCTURE.map(s => `
    <div class="gstruct">
      <div class="gstruct-title">${s.title}</div>
      <p class="muted" style="margin:6px 0 10px;">${s.body}</p>
      <div class="gexample">
        <div class="gexample-jp">${s.example.jp}</div>
        <div class="gexample-en">${s.example.en}</div>
        <div class="gexample-note">${s.example.note}</div>
      </div>
    </div>
  `).join('');

  let particleRows = PARTICLES.map((pt, i) => {
    const open = openParticle === i;
    const examplesHtml = pt.examples.map(ex => `
      <div class="gexample">
        <div class="gexample-jp">${ex.jp}</div>
        <div class="gexample-en">${ex.en}</div>
      </div>
    `).join('');
    return `
      <div class="particle-row">
        <button class="particle-head" data-idx="${i}">
          <span class="particle-char">${pt.p}</span>
          <span class="particle-role">${pt.role}</span>
          <span class="particle-level">${pt.level}</span>
          <span class="particle-caret">${open ? '\u2212' : '+'}</span>
        </button>
        <div class="particle-body" style="display:${open?'block':'none'};">
          <p class="muted" style="margin:10px 0;">${pt.explain}</p>
          <div class="gpattern">${pt.pattern}</div>
          ${examplesHtml}
          ${pt.confuse ? `<div class="feedback-note" style="margin-top:12px;">${pt.confuse}</div>` : ''}
        </div>
      </div>
    `;
  }).join('');

  main.innerHTML = `
    <div class="card"><div class="card-inner">
      <div class="section-title">Sentence Structure Basics</div>
      <p class="muted">The core shape of a Japanese sentence, before diving into individual particles.</p>
      ${structureHtml}
    </div></div>

    <div class="card"><div class="card-inner">
      <div class="section-title">Particle Reference</div>
      <p class="muted">Tap a particle to see how it's used, with example sentences. Covers the particles of JLPT N5 and N4.</p>
      <div class="particle-list">${particleRows}</div>
    </div></div>
  `;

  document.querySelectorAll('.particle-head').forEach(btn=>{
    btn.addEventListener('click', ()=>{
      const idx = Number(btn.dataset.idx);
      openParticle = (openParticle === idx) ? null : idx;
      renderGrammar();
    });
  });
}

// ---- Conjugate tab: reference tables and sentence panels ------------------
// These HTML builders take no DOM, so they can be exercised headless.

// The basic-form cell: dictionary form with readings in brackets, the final
// kana picked out in vermillion, the meaning muted and an N5/N4 tag.
function referenceBasicCell(verb){
  const dict = verb.dict;
  // Words as well as colour, so the odd and trap rows read in greyscale too.
  const flag = verb.irregularTe ? 'odd one' : (verb.trap ? 'looks like Group 2' : '');
  return `<td class="conj-basic"><span class="conj-dict">${escapeHtml(dict.slice(0, -1))}<span class="conj-final">${escapeHtml(dict.slice(-1))}</span></span>`
    + ` <span class="conj-meaning">${escapeHtml(verb.meaning)}${flag ? ` &mdash; ${escapeHtml(flag)}` : ''}</span>`
    + ` <span class="conj-jlpt">N${verb.jlpt}</span></td>`;
}

function referenceRowHtml(verb){
  const cls = verb.irregularTe ? ' class="is-odd"' : (verb.trap ? ' class="is-trap"' : '');
  const cells = REFERENCE_COLUMNS.slice(1).map(c => {
    const f = displayForm(verb, c.key);
    return `<td>${escapeHtml(f.lead)}${f.changed ? `<b class="conj-chg">${escapeHtml(f.changed)}</b>` : ''}${escapeHtml(f.tail)}</td>`;
  }).join('');
  return `<tr${cls}>${referenceBasicCell(verb)}${cells}</tr>`;
}

function referenceTableHtml(verbs){
  const head = REFERENCE_COLUMNS.map(c =>
    `<th>${escapeHtml(c.en)}${c.hint ? ` <span class="conj-hint">${escapeHtml(c.hint)}</span>` : ''}</th>`
  ).join('');
  return `<div class="conj-table-wrap"><table class="conj-table">
    <thead><tr>${head}</tr></thead>
    <tbody>${verbs.map(referenceRowHtml).join('')}</tbody>
  </table></div>`;
}

function endingsGlanceHtml(){
  const teTa = endingsAtGlance().map(r =>
    `<div class="conj-glance-row"><span class="conj-glance-ends">${r.endings.join('・')}</span> <span>→ ${r.ta} / ${r.te}</span></div>`
  ).join('');
  const rowPairs = idx => Object.keys(GODAN_ROWS).map(k => `${k}→${GODAN_ROWS[k][idx]}`).join('　');
  const odd = irregularTeNote();
  return `<div class="conj-glance">
    <div class="conj-glance-title">Endings at a glance (Group 1)</div>
    <div class="conj-glance-sub">Past / て-form, by the verb's last kana</div>
    ${teTa}
    <div class="conj-glance-line"><b>Negative:</b> change the last kana to the あ-row, then add ない (う becomes わ). ${rowPairs(0)}</div>
    <div class="conj-glance-line"><b>Polite:</b> change the last kana to the い-row, then add ます. ${rowPairs(1)}</div>
    <div class="conj-glance-line"><b>Exception:</b> ${escapeHtml(`${odd.dict} does not follow the く rule: ${odd.ta}・${odd.te}, not ${odd.wrongTa}・${odd.wrongTe}.`)}</div>
  </div>`;
}

// One line under the Group 3 table naming the noun+する verbs it leaves out.
function group3ExtrasNote(){
  const extras = referenceGroup3Extras();
  if(!extras.length) return '';
  const ex = extras[0];
  return `Also noun＋する, conjugated just like する (${stripReadings(ex.dict)} → ${stripReadings(computeForms(ex).ta)}): `
    + `${extras.map(v => stripReadings(v.dict)).join('・')}.`;
}

function referenceCardHtml(){
  const [g1, g2, g3] = referenceGroups();
  const sections = g1.sections.map(sec => `
    <details class="conj-section" open>
      <summary><span class="conj-ending">${escapeHtml(sec.label)}</span> <span class="conj-count">${sec.verbs.length} verbs</span></summary>
      ${referenceTableHtml(sec.verbs)}
    </details>`).join('');
  return `<div class="card"><div class="card-inner">
    <div class="section-title" style="font-size:17px;">Reference &mdash; the three groups</div>
    <p class="muted" style="margin:6px 0 0;">Readings are in brackets. The <span class="conj-final">red kana</span> is the verb's last kana and the <b class="conj-chg">green part</b> is what changes in each form.</p>
    ${endingsGlanceHtml()}
    <div class="gstruct">
      <div class="gstruct-title">Group 1 &mdash; godan / う-verbs</div>
      <p class="muted" style="margin:6px 0 10px;">Every form branches off the verb's final kana. Find the kana, then read across the row.</p>
      ${sections}
      <p class="conj-legend">Orange rows look like Group 2 (ichidan) but are Group 1. Amber row: 行く has an odd て/past form.</p>
    </div>
    <div class="gstruct">
      <div class="gstruct-title">Group 2 &mdash; ichidan / る-verbs</div>
      <p class="muted" style="margin:6px 0 10px;">How to tell: the verb ends in る and the sound before it is an い-row or え-row kana (見る, 食べる, 起きる). Drop る, then attach the ending. If the kana before る is from the あ-, う- or お-row, it is always Group 1. If it is い-row or え-row, check the orange rows above before you decide.</p>
      ${referenceTableHtml(g2.verbs)}
    </div>
    <div class="gstruct">
      <div class="gstruct-title">Group 3 &mdash; irregular</div>
      <p class="muted" style="margin:6px 0 10px;">Only する and 来る, plus noun＋する compounds like 勉強する. Learn them outright; 来る shifts its reading between き and こ depending on the form.</p>
      ${referenceTableHtml(g3.verbs)}
      <p class="conj-legend">${escapeHtml(group3ExtrasNote())}</p>
    </div>
  </div></div>`;
}

function formPanelHtml(k){
  const rules = FORM_BUILD_RULES[k];
  const polite = ['masuNeg','masuPast','masuPastNeg'].includes(k)
    ? `<p class="conj-panel-note">${escapeHtml(`The polite present is the ます form (${politeNoteExamples().join(', ')}). This form builds on it.`)}</p>` : '';
  const examples = panelExamples(k).map(ex => `
    <div class="gexample">
      <div class="gexample-jp">${escapeHtml(ex.jpBefore)}<b class="conj-chg">${escapeHtml(ex.model)}</b>${escapeHtml(ex.jpAfter)}</div>
      <div class="gexample-en">${escapeHtml(ex.en)}</div>
      <div class="conj-use">${escapeHtml(ex.use)}</div>
    </div>`).join('');
  return `<details class="conj-panel">
    <summary>${escapeHtml(FORM_EN[k])} <span class="conj-panel-jp">${escapeHtml(FORM_JP[k])}</span></summary>
    ${polite}
    <ul class="conj-rules">
      <li><b>Group 1:</b> ${escapeHtml(rules.godan)}</li>
      <li><b>Group 2:</b> ${escapeHtml(rules.ichidan)}</li>
      <li><b>Group 3:</b> ${escapeHtml(rules.irregular)}</li>
    </ul>
    ${examples}
  </details>`;
}

function formPanelsHtml(){
  return `<div class="card"><div class="card-inner">
    <div class="section-title" style="font-size:17px;">Using a form in a sentence</div>
    <p class="muted" style="margin:6px 0 10px;">Tap a form to see how it is built and how it sits in a sentence.</p>
    ${PANEL_ORDER.map(formPanelHtml).join('')}
  </div></div>`;
}

function drillTileHtml(seg){
  const {done, total} = segmentProgress(seg.key);
  const cls = 'conj-tile' + (seg.key === 'trap' ? ' is-trap' : '');
  // A segment with no sentences cannot start a round, so its tile is inert.
  const disabled = total === 0 ? ' disabled' : '';
  const jp = seg.labelJp ? `<span class="conj-tile-jp">${escapeHtml(seg.labelJp)}</span>` : '';
  return `<button class="${cls}" data-seg="${escapeHtml(seg.key)}"${disabled}>
    <span class="conj-tile-label">${escapeHtml(seg.label)}${jp}</span>
    <span class="conj-tile-count">${done}/${total}</span>
  </button>`;
}

function drillMenuHtml(){
  const grid = kind => `<div class="conj-tiles">${CONJ_SEGMENTS.filter(s => s.kind === kind).map(drillTileHtml).join('')}</div>`;
  return `
    <div class="conj-tiles-title">By verb type</div>
    ${grid('type')}
    <div class="conj-tiles-title">By form</div>
    ${grid('form')}`;
}

function renderConjugate(){
  if(quizState){ renderQuizQuestion(); return; }

  const seenConj = CONJ_SENTENCE_POOL.filter(it=>PROGRESS.seen[it.qid] && PROGRESS.seen[it.qid].count>0).length;

  main.innerHTML = `
    <div class="card"><div class="card-inner">
      <div class="section-title">Conjugation Drill</div>
      <p class="muted">Drill any verb in any form inside a real sentence, independent of your lesson pace. Pick the right form of the verb from four options; if you slip, you'll see which rule you broke (verb group, godan branch, or wrong tense).</p>
      <p class="muted" style="margin-top:10px; font-size:12px;">${VERBS.length} verbs &middot; ${Object.keys(FORM_LABELS).length} forms each &middot; ${seenConj}/${CONJ_SENTENCE_POOL.length} sentence drills practiced so far</p>
      ${drillMenuHtml()}
    </div></div>

    ${referenceCardHtml()}
    ${formPanelsHtml()}
  `;

  main.querySelectorAll('.conj-tile').forEach(btn=>{
    btn.addEventListener('click', ()=>{
      const key = btn.dataset.seg;
      quizState = { qids: segmentRound(key), idx:0, mode:'conjugation', seg:key, answers:{} };
      renderQuizQuestion();
    });
  });
}

let openTextbookLesson = null; // currently expanded lesson in the N5 Textbook accordion

function renderTextbook(){
  const rows = TEXTBOOK.map(l => {
    const lessonMeta = LESSONS.find(x=>x.n===l.n);
    const open = openTextbookLesson === l.n;

    const vocabHtml = l.vocab.map(v => `
      <div class="tb-vocab-row"><span class="tb-vocab-jp">${v.jp}</span><span class="tb-vocab-en">${v.en}</span></div>
    `).join('');

    const patternsHtml = l.patterns.map(p => `
      <div class="tb-pattern">
        <div class="tb-pattern-title">${p.title}</div>
        <p class="muted" style="margin:6px 0 10px;">${p.explain}</p>
        ${p.examples.map(ex => `
          <div class="gexample">
            <div class="gexample-jp">${ex.jp}</div>
            <div class="gexample-en">${ex.en}</div>
          </div>
        `).join('')}
      </div>
    `).join('');

    return `${lessonLevelHeading(l.n)}
      <div class="tb-lesson">
        <button class="tb-lesson-head" data-lesson="${l.n}">
          <span class="tb-lesson-num">${String(l.n).padStart(2,'0')}</span>
          <span class="tb-lesson-title-wrap"><b>${lessonMeta.title}</b><span>${lessonMeta.topic}</span></span>
          ${lessonLevelTag(l.n)}
          <span class="particle-caret">${open ? '\u2212' : '+'}</span>
        </button>
        <div class="tb-lesson-body" style="display:${open?'block':'none'};">
          <div class="tb-section-label">I. Vocabulary</div>
          <div class="tb-vocab-list">${vocabHtml}</div>
          <div class="tb-section-label" style="margin-top:18px;">II. Sentence Patterns</div>
          ${patternsHtml}
        </div>
      </div>
    `;
  }).join('');

  main.innerHTML = `
    <div class="card"><div class="card-inner">
      <div class="section-title">Textbook</div>
      <p class="muted">Vocabulary and grammar for all ${LAST_LESSON} lessons: 1&ndash;25 follow Minna no Nihongo I (JLPT N5), 26&ndash;50 follow Minna no Nihongo II (JLPT N4). Tap a lesson to open it.</p>
    </div></div>
    <div class="card"><div class="card-inner">
      <div class="tb-lesson-list">${rows}</div>
    </div></div>
  `;

  document.querySelectorAll('.tb-lesson-head').forEach(btn=>{
    btn.addEventListener('click', ()=>{
      const n = Number(btn.dataset.lesson);
      openTextbookLesson = (openTextbookLesson === n) ? null : n;
      renderTextbook();
      if(openTextbookLesson === n){
        btn.scrollIntoView({behavior:'smooth', block:'start'});
      }
    });
  });
}

/* ============================================================
   READING — short N5 passages with a translation toggle and an
   ElevenLabs-narrated Listen button (pre-generated static audio files,
   see audio/reading/). Follows the same expand/toggle + re-render
   pattern as renderGrammar/renderTextbook above.
   ============================================================ */
let revealedReading = new Set(); // passage ids currently showing their translation
let readingAudio = null;         // the Audio object currently loaded/playing, if any
let readingPlaybackId = null;    // passage id that owns readingAudio
let readingPlaybackState = null; // 'loading' | 'playing' | null

function stopReadingAudio(){
  if(readingAudio){
    readingAudio.pause();
    readingAudio.src = '';
  }
  readingAudio = null;
  readingPlaybackId = null;
  readingPlaybackState = null;
}

function renderReading(){
  if(quizState){ renderQuizQuestion(); return; }
  const cards = READING.map(p => {
    const revealed = revealedReading.has(p.id);
    const isThis = readingPlaybackId === p.id;
    const btnState = isThis ? readingPlaybackState : null;
    const btnLabel = btnState === 'loading' ? 'LOADING…' : btnState === 'playing' ? '■ PLAYING' : '▶ LISTEN';
    const btnClass = btnState ? ` is-${btnState}` : '';

    const jpHtml = p.jp.map(s => `<p class="reading-line">${s}</p>`).join('');

    return `
      <div class="card"><div class="card-inner">
        <div class="reading-head">
          <div>
            <div class="section-title" style="margin-bottom:2px;">${p.title}</div>
            <div class="muted" style="font-size:12px;">${p.titleEn} &middot; ${p.lessons}</div>
          </div>
          <button class="ghost reading-listen${btnClass}" data-id="${p.id}" ${btnState ? 'disabled' : ''}>${btnLabel}</button>
        </div>
        <div class="reading-jp">${jpHtml}</div>
        <button class="reading-toggle" data-id="${p.id}">${revealed ? 'Hide translation' : 'Show translation'}</button>
        <div class="reading-en" style="display:${revealed ? 'block' : 'none'};">${p.en}</div>
      </div></div>
    `;
  }).join('');

  main.innerHTML = `
    <div class="card"><div class="card-inner">
      <div class="section-title">Reading</div>
      <p class="muted">Short N5-level passages built from vocabulary and grammar you've already met in the Textbook. Read first, then reveal the translation to check yourself &mdash; or tap Listen to hear it read aloud.</p>
    </div></div>
    ${readingQuizCardHtml()}
    ${cards}
  `;
  bindReadingQuiz();

  document.querySelectorAll('.reading-toggle').forEach(btn=>{
    btn.addEventListener('click', ()=>{
      const id = btn.dataset.id;
      if(revealedReading.has(id)) revealedReading.delete(id);
      else revealedReading.add(id);
      renderReading();
    });
  });

  document.querySelectorAll('.reading-listen').forEach(btn=>{
    btn.addEventListener('click', ()=>{
      const id = btn.dataset.id;
      const passage = READING.find(p=>p.id===id);
      if(!passage) return;

      stopReadingAudio();
      readingPlaybackId = id;
      readingPlaybackState = 'loading';
      renderReading();

      const audio = new Audio(passage.audio);
      audio.playbackRate = 0.7; // slowed down for learners — raw files are normal-speed narration
      readingAudio = audio;

      audio.addEventListener('playing', ()=>{
        if(readingPlaybackId===id){ readingPlaybackState = 'playing'; renderReading(); }
      });
      audio.addEventListener('ended', ()=>{
        if(readingPlaybackId===id){ stopReadingAudio(); renderReading(); }
      });
      audio.addEventListener('error', ()=>{
        if(readingPlaybackId===id){ stopReadingAudio(); renderReading(); }
      });
      audio.play().catch(()=>{
        if(readingPlaybackId===id){ stopReadingAudio(); renderReading(); }
      });
    });
  });
}

/* ============================================================
   HISTORY — the questions answered over the past 7 days, grouped by
   day (see history.js). Backup & Restore also lives here.
   ============================================================ */
const HISTORY_MODE_LABELS = { daily:'Daily session', practice:'Practice round', conjugation:'Conjugation drill', kanji:'Kanji drill', vocab:'Vocabulary', listening:'Listening', jlpt:'JLPT practice', mock:'Mock exam' };

// The question behind a logged qid, or null if it no longer resolves
// (content that was removed or renamed since it was answered).
function historyQuestion(qid){
  try{ return qByQid(qid) || null; }catch(e){ return null; }
}

function historyDayLabel(date, today){
  if(date === today) return 'Today';
  if(date === recentDates(today, 2)[1]) return 'Yesterday';
  const [y, m, d] = date.split('-').map(Number);
  return new Date(y, m-1, d).toLocaleDateString(undefined, {weekday:'short', month:'short', day:'numeric'});
}

function historyItemHtml(e){
  const q = historyQuestion(e.qid);
  const isTyped = q.type === 'typed';
  const prompt = isTyped ? q.promptEn : (q.promptText || q.prompt);
  // Conjugation drills show the whole sentence, not just the missing word.
  let answer = isTyped ? q.model : q.choices[q.a];
  if(q.kind === 'conj' && q.frameJp) answer = q.frameJp.replace('___', q.model);
  let yours = '';
  if(!e.correct){
    // Older daily answers only have an index, which is only meaningful for the
    // fixed lesson questions; generated ones (gen-) shuffle on every build.
    const said = e.typed !== undefined ? e.typed
      : e.pickedText !== undefined ? e.pickedText
      : (e.picked !== undefined && q.choices && e.qid.indexOf('gen-') !== 0 ? q.choices[e.picked] : '');
    if(said) yours = `<div class="hist-yours">You answered: ${escapeHtml(said)}</div>`;
  }
  return `<li>
    <span class="hist-mark ${e.correct ? 'ok' : 'miss'}" aria-label="${e.correct ? 'Correct' : 'Missed'}">${e.correct ? '&#10003;' : '&#10007;'}</span>
    <div class="hist-prompt">${escapeHtml(prompt)} <span class="hist-mode">${escapeHtml(HISTORY_MODE_LABELS[e.mode] || '')}</span></div>
    <div class="hist-answer">${escapeHtml(answer)}</div>
    ${yours}
  </li>`;
}

function renderHistory(){
  const today = todayStr();
  const week = weekHistory(PROGRESS, today, 7)
    .map(day => ({ date: day.date, entries: day.entries.filter(e => historyQuestion(e.qid)) }))
    .filter(day => day.entries.length);
  const sum = weekSummary(week);
  const pct = sum.total ? Math.round(100*sum.correct/sum.total) : 0;

  const daysHtml = week.map((day, i) => {
    const ds = weekSummary([day]);
    return `<details class="hist-day"${i === 0 ? ' open' : ''}>
      <summary><span class="hist-date">${escapeHtml(historyDayLabel(day.date, today))}</span><span class="hist-count">${ds.correct} / ${ds.total} correct</span></summary>
      <ul class="hist-list">${day.entries.map(historyItemHtml).join('')}</ul>
    </details>`;
  }).join('');

  main.innerHTML = `
    <div class="card"><div class="card-inner">
      <div class="section-title">History</div>
      <p class="muted">The questions you answered in the past 7 days.</p>
      ${sum.total
        ? `<p class="muted" style="margin-top:10px; font-size:13px;">${sum.total} question${sum.total===1?'':'s'} &middot; ${sum.correct} correct (${pct}%)</p><div class="hist-days">${daysHtml}</div>`
        : `<p class="muted" style="margin-top:14px;">Nothing yet this week. Finish a daily session, a practice round or a conjugation drill and it will show up here.</p>`}
    </div></div>

    <div class="card"><div class="card-inner">
      <div class="section-title" style="font-size:17px;">Backup &amp; Restore</div>
      <p class="muted">
        ${STORAGE_MODE==='local'
          ? "Progress currently saves to this browser's storage. Clearing your browser data will erase it, so download a backup now and then to be safe."
          : STORAGE_MODE==='cloud'
            ? "Progress saves to your Claude.ai account automatically. A backup file is still handy if you want to move your progress to a locally-opened copy of this file."
            : "This browser doesn't support saved storage right now, so progress will reset when you close the page. Download a backup before closing so you can restore it next time."}
      </p>
      <div style="display:flex; gap:10px; flex-wrap:wrap; margin-top:14px;">
        <button class="ghost" id="exportBtn">Download Backup (.json)</button>
        <label class="ghost" for="importFile" style="display:inline-block; cursor:pointer;">Restore From Backup</label>
        <input type="file" id="importFile" accept="application/json" style="display:none;">
      </div>
    </div></div>
  `;

  document.getElementById('exportBtn').addEventListener('click', exportBackup);
  document.getElementById('importFile').addEventListener('change', (e)=>{
    if(e.target.files && e.target.files[0]) importBackup(e.target.files[0]);
  });
}

/* ============================================================
   MY FLASHCARDS — cards you make yourself (front = English prompt,
   back = Japanese answer), stored in PROGRESS.cards so they sync and
   back up alongside quiz progress. Manage them here, or study a round:
   type your answer, flip, then grade yourself.
   ============================================================ */
let cardSearchQuery = '';
let cardEditId = null;   // id of the card row being edited
let cardStudy = null;    // null | {seq, idx, answered:{[id]:knew}, typed, flipped}

function renderFlashcards(){
  if(cardStudy) renderCardStudy();
  else renderCardManager();
}

function cardReadyCount(){
  return PROGRESS.cards.filter(cardIsComplete).length;
}

function startCardStudy(){
  const seq = buildCardRound(PROGRESS.cards);
  if(seq.length === 0) return;
  cardStudy = { seq, idx: 0, answered: {}, typed: '', flipped: false };
  renderCardStudy();
}

function renderCardList(){
  const listEl = document.getElementById('cardList');
  const studyEl = document.getElementById('cardStudyArea');
  if(!listEl || !studyEl) return;

  const ready = cardReadyCount();
  studyEl.innerHTML = ready > 0
    ? `<button class="primary" id="cardStudyBtn">Study ${ready} card${ready===1?'':'s'}</button>`
    : `<button class="primary" id="cardStudyBtn" disabled>Add a card with both sides to start studying</button>`;
  document.getElementById('cardStudyBtn').addEventListener('click', startCardStudy);

  const all = PROGRESS.cards;
  const shown = sortCardsForList(searchCards(all, cardSearchQuery));

  if(all.length === 0){
    listEl.innerHTML = `<p class="muted">No cards yet &mdash; add your first one above.</p>`;
  } else if(shown.length === 0){
    listEl.innerHTML = `<p class="muted">No cards match &ldquo;${escapeHtml(cardSearchQuery)}&rdquo;.</p>`;
  } else {
    listEl.innerHTML = shown.map(c => {
      if(c.id === cardEditId){
        return `
      <div class="card fc-row"><div class="card-inner">
        <input type="text" class="fc-input" data-edit="front" placeholder="Front (English)" value="${escapeHtml(c.front)}">
        <textarea class="fc-input" data-edit="back" rows="3" lang="ja" placeholder="Back (Japanese)">${escapeHtml(c.back)}</textarea>
        <div class="fc-actions">
          <button class="primary" data-act="save" data-id="${c.id}">Save</button>
          <button class="ghost" data-act="cancel" data-id="${c.id}">Cancel</button>
        </div>
      </div></div>`;
      }
      const tag = !c.front.trim() ? 'Needs a front' : !c.back.trim() ? 'Needs a back' : '';
      return `
      <div class="card fc-row"><div class="card-inner">
        <div class="fc-sides">
          <div class="fc-side-front">${c.front.trim() ? escapeHtml(c.front) : '&mdash;'}</div>
          <div class="fc-side-back" lang="ja">${c.back.trim() ? escapeHtml(c.back) : '&mdash;'}</div>
        </div>
        ${tag ? `<span class="fc-tag">${tag}</span>` : ''}
        <div class="fc-actions">
          <button class="ghost" data-act="edit" data-id="${c.id}">Edit</button>
          <button class="linklike-delete" data-act="delete" data-id="${c.id}">Delete</button>
        </div>
      </div></div>`;
    }).join('');
  }

  listEl.querySelectorAll('button[data-act]').forEach(btn=>{
    btn.addEventListener('click', ()=>{
      const id = btn.dataset.id;
      const act = btn.dataset.act;
      if(act === 'edit'){
        cardEditId = id;
        renderCardList();
      } else if(act === 'cancel'){
        cardEditId = null;
        renderCardList();
      } else if(act === 'save'){
        const card = PROGRESS.cards.find(c => c.id === id);
        if(!card) return;
        card.front = listEl.querySelector('[data-edit="front"]').value.trim();
        card.back = listEl.querySelector('[data-edit="back"]').value.trim();
        card.updatedAt = Date.now();
        cardEditId = null;
        saveProgress();
        renderCardList();
      } else if(act === 'delete'){
        if(!confirm('Delete this card?')) return;
        PROGRESS.cards = PROGRESS.cards.filter(c => c.id !== id);
        if(cardEditId === id) cardEditId = null;
        saveProgress();
        renderCardList();
      }
    });
  });
}

function renderCardManager(){
  main.innerHTML = `
    <div class="card"><div class="card-inner">
      <div class="section-title">My Flashcards</div>
      <p class="muted">Make cards with an English front and a Japanese back, then study a round: type your answer, flip, and say whether you knew it.</p>
      <div id="cardStudyArea" style="margin-top:14px;"></div>
      <input type="text" id="cardSearch" class="fc-input" placeholder="Search cards…" value="${escapeHtml(cardSearchQuery)}" style="margin-top:14px;">
    </div></div>

    <div class="card"><div class="card-inner">
      <div class="section-title" style="font-size:17px;">Add a card</div>
      <input type="text" id="cardFront" class="fc-input" placeholder="Front (English)">
      <textarea id="cardBack" class="fc-input" rows="3" lang="ja" placeholder="Back (Japanese)"></textarea>
      <div class="fc-savebar">
        <span class="fc-savestatus" id="cardAddStatus"></span>
        <button class="primary" id="cardAddBtn">Save card</button>
      </div>
    </div></div>

    <div id="cardList"></div>
  `;

  renderCardList();

  const frontEl = document.getElementById('cardFront');
  const backEl = document.getElementById('cardBack');
  const statusEl = document.getElementById('cardAddStatus');
  let warnedKey = null;   // the front/back pair the duplicate warning was already shown for

  function saveNewCard(){
    const front = frontEl.value.trim();
    const back = backEl.value.trim();
    if(!front && !back){
      statusEl.textContent = 'Write at least one side first';
      return;
    }
    const key = front + '\u0000' + back;
    const dup = back ? findDuplicateCard(PROGRESS.cards, back) : null;
    if(dup && warnedKey !== key){
      warnedKey = key;
      statusEl.textContent = `You already have a card for ${dup.back}. Press Save card again to add it anyway.`;
      return;
    }
    PROGRESS.cards.push(newCard(front, back, Date.now()));
    warnedKey = null;
    frontEl.value = '';
    backEl.value = '';
    statusEl.textContent = 'Saved';
    saveProgress();
    renderCardList();
    frontEl.focus();
    setTimeout(()=>{ if(statusEl.textContent==='Saved') statusEl.textContent = ''; }, 1500);
  }

  document.getElementById('cardAddBtn').addEventListener('click', saveNewCard);
  [frontEl, backEl].forEach(el => el.addEventListener('input', ()=>{
    warnedKey = null;
    statusEl.textContent = '';
  }));
  document.getElementById('cardSearch').addEventListener('input', (e)=>{
    cardSearchQuery = e.target.value;
    renderCardList();
  });
}

function renderCardStudy(){
  const s = cardStudy;
  if(s.idx >= s.seq.length){
    renderCardStudyDone();
    return;
  }
  const card = PROGRESS.cards.find(c => c.id === s.seq[s.idx]);
  if(!card){   // card vanished (e.g. deleted by a sync); skip it
    s.idx += 1;
    renderCardStudy();
    return;
  }

  const header = `<p class="muted fc-progress">Card ${s.idx + 1} of ${s.seq.length}</p>`;
  if(!s.flipped){
    main.innerHTML = `
      <div class="card"><div class="card-inner">
        ${header}
        <div class="fc-face">${escapeHtml(card.front)}</div>
        <input type="text" id="cardTyped" class="typed-input" lang="ja" placeholder="Type the Japanese…" value="${escapeHtml(s.typed)}" autocomplete="off">
        <div class="done-actions">
          <button class="primary" id="cardFlipBtn">Flip</button>
        </div>
      </div></div>
    `;
    const typedEl = document.getElementById('cardTyped');
    typedEl.addEventListener('input', ()=>{ s.typed = typedEl.value; });
    // Enter also confirms an IME conversion; Safari/iOS reports that as keyCode 229 with isComposing false.
    typedEl.addEventListener('keydown', (e)=>{
      if(e.key === 'Enter' && !e.isComposing && e.keyCode !== 229) document.getElementById('cardFlipBtn').click();
    });
    document.getElementById('cardFlipBtn').addEventListener('click', ()=>{
      s.typed = typedEl.value;
      s.flipped = true;
      renderCardStudy();
    });
    typedEl.focus();
    return;
  }

  const typedText = s.typed.trim();
  main.innerHTML = `
    <div class="card"><div class="card-inner">
      ${header}
      <div class="fc-face fc-face-back">
        <div class="fc-face-front-small">${escapeHtml(card.front)}</div>
        <div class="fc-face-back-text" lang="ja">${escapeHtml(card.back)}</div>
      </div>
      <p class="muted">${typedText ? `You typed: ${escapeHtml(typedText)}` : "You didn't type anything"}</p>
      <div class="fc-grade">
        <button class="primary" id="cardKnewBtn">✓ I knew it</button>
        <button class="ghost" id="cardMissedBtn">✗ Missed it</button>
      </div>
    </div></div>
  `;
  function grade(knew){
    const id = card.id;
    if(!(id in s.answered)){   // only the first answer of a card in this round counts
      s.answered[id] = knew;
      recordCardResult(card, knew, Date.now());
      saveProgress();
    }
    if(!knew) s.seq = withRetry(s.seq, s.idx, id);
    s.idx += 1;
    s.typed = '';
    s.flipped = false;
    renderCardStudy();
  }
  document.getElementById('cardKnewBtn').addEventListener('click', ()=> grade(true));
  document.getElementById('cardMissedBtn').addEventListener('click', ()=> grade(false));
}

function renderCardStudyDone(){
  const ids = Object.keys(cardStudy.answered);
  const knewCount = ids.filter(id => cardStudy.answered[id]).length;
  const missed = ids.filter(id => !cardStudy.answered[id])
    .map(id => PROGRESS.cards.find(c => c.id === id)).filter(Boolean);
  main.innerHTML = `
    <div class="card"><div class="card-inner">
      <div class="section-title">Round complete</div>
      <p class="done-score">${knewCount} known &middot; ${missed.length} missed</p>
      ${missed.length ? `<div class="section-title" style="font-size:16px; margin-top:18px;">Missed</div><ul class="missed-list">${missed.map(c =>
        `<li><div class="missed-prompt">${escapeHtml(c.front)}</div><div class="missed-answer" lang="ja">${escapeHtml(c.back)}</div></li>`).join('')}</ul>` : '<p class="muted">No misses this round.</p>'}
      <div class="done-actions">
        <button class="ghost" id="cardAgainBtn">Study again</button>
        <button class="primary" id="cardBackBtn">Back to cards</button>
      </div>
    </div></div>
  `;
  document.getElementById('cardAgainBtn').addEventListener('click', startCardStudy);
  document.getElementById('cardBackBtn').addEventListener('click', ()=>{
    cardStudy = null;
    renderFlashcards();
  });
}

/* ============================================================
   ACCOUNT / SYNC BAR (Firebase email+password login)
   ============================================================ */
let showAuthForm = false;
let authFormMode = 'login'; // 'login' | 'signup'
let authError = '';
let authBusy = false;

function renderAuthBar(){
  const bar = document.getElementById('authBar');
  if(!bar) return;

  if(!FIREBASE_ENABLED){
    bar.innerHTML = '';
    return;
  }

  if(FIREBASE_ENABLED && !FIREBASE_READY){
    bar.innerHTML = `
      <div class="authbar" style="border-color:var(--vermillion); color:var(--vermillion);">
        <span>Sync setup error — check your FIREBASE_CONFIG values in the file (see setup guide).${FIREBASE_INIT_ERROR ? ' Details: ' + (FIREBASE_INIT_ERROR.message || FIREBASE_INIT_ERROR) : ''}</span>
      </div>
    `;
    return;
  }

  if(fbUser){
    bar.innerHTML = `
      <div class="authbar">
        <span>Signed in as <b>${fbUser.email}</b> &middot; syncing across devices</span>
        <button class="linklike" id="signOutBtn">Sign out</button>
      </div>
    `;
    document.getElementById('signOutBtn').addEventListener('click', ()=> fbAuth.signOut());
    return;
  }

  if(!showAuthForm){
    bar.innerHTML = `
      <div class="authbar">
        <span>Not signed in &mdash; progress is only saved on this device</span>
        <button class="linklike" id="openAuthBtn">Sign in to sync</button>
      </div>
    `;
    document.getElementById('openAuthBtn').addEventListener('click', ()=>{ showAuthForm = true; renderAuthBar(); });
    return;
  }

  bar.innerHTML = `
    <div class="card authcard"><div class="card-inner">
      <div class="authtabs">
        <button data-mode="login" class="${authFormMode==='login'?'active':''}">Log In</button>
        <button data-mode="signup" class="${authFormMode==='signup'?'active':''}">Create Account</button>
      </div>
      <div class="authfield">
        <label>Email</label>
        <input type="email" id="authEmail" autocomplete="email" placeholder="you@example.com">
      </div>
      <div class="authfield">
        <label>Password</label>
        <input type="password" id="authPassword" autocomplete="${authFormMode==='signup'?'new-password':'current-password'}" placeholder="At least 6 characters">
      </div>
      ${authError ? `<p class="autherror">${authError}</p>` : ''}
      <div style="display:flex; gap:10px; margin-top:6px;">
        <button class="primary" id="authSubmitBtn">${authBusy ? 'Please wait…' : (authFormMode==='login' ? 'Log In' : 'Create Account')}</button>
        <button class="ghost" id="authCancelBtn">Cancel</button>
      </div>
      <p class="authnote">Your account only unlocks sync for this quiz app &mdash; use any email and password you'll remember. There's no password recovery yet, so keep it somewhere safe.</p>
    </div></div>
  `;
  document.querySelectorAll('.authtabs button').forEach(b=>{
    b.addEventListener('click', ()=>{ authFormMode = b.dataset.mode; authError=''; renderAuthBar(); });
  });
  document.getElementById('authCancelBtn').addEventListener('click', ()=>{ showAuthForm=false; authError=''; renderAuthBar(); });
  document.getElementById('authSubmitBtn').addEventListener('click', submitAuthForm);
}

async function submitAuthForm(){
  const email = document.getElementById('authEmail').value.trim();
  const password = document.getElementById('authPassword').value;
  authError = '';
  if(!email || !password){
    authError = 'Please fill in both fields.';
    renderAuthBar();
    return;
  }
  authBusy = true;
  renderAuthBar();
  try{
    if(authFormMode === 'signup'){
      await fbAuth.createUserWithEmailAndPassword(email, password);
    } else {
      await fbAuth.signInWithEmailAndPassword(email, password);
    }
    showAuthForm = false;
    authError = '';
    // onAuthStateChanged below picks up the new session, reloads progress, and re-renders.
  }catch(e){
    authError = friendlyAuthError(e);
  }
  authBusy = false;
  renderAuthBar();
}

function friendlyAuthError(e){
  const code = e && e.code ? e.code : '';
  if(code.includes('email-already-in-use')) return 'That email already has an account — try Log In instead.';
  if(code.includes('wrong-password') || code.includes('user-not-found') || code.includes('invalid-credential')) return 'Email or password not recognized.';
  if(code.includes('weak-password')) return 'Password should be at least 6 characters.';
  if(code.includes('invalid-email')) return 'That email address doesn\u2019t look right.';
  return 'Something went wrong — please try again.';
}

/* ============================================================
   INIT
   ============================================================ */
async function bootProgress(){
  await loadProgress();
  render();
  renderAuthBar();
  initQuickSave();
  initFurigana();
  main.dataset.loaded = 'true';
}

function showFatalError(e){
  console.error('Nihongo Daily failed to load:', e);
  main.innerHTML = `
    <div class="card"><div class="card-inner">
      <div class="section-title">Couldn't load the app</div>
      <p class="muted" style="margin-top:8px;">${(e && e.message) ? e.message : 'An unexpected error occurred.'}</p>
      <p class="muted" style="margin-top:10px;">Try reloading the page. If this keeps happening, open your browser's developer console (F12 or right-click → Inspect → Console) for the full error, or double-check the FIREBASE_CONFIG values in the file against the setup guide.</p>
    </div></div>
  `;
}

async function init(){
  main.innerHTML = `<div class="empty-state"><div class="glyph">読</div>Loading your progress&hellip;</div>`;
  renderAuthBar();
  if(FIREBASE_READY){
    fbAuth.onAuthStateChanged(async (user)=>{
      try{
        fbUser = user;
        await bootProgress();
      }catch(e){
        showFatalError(e);
      }
    });
  } else {
    try{
      await bootProgress();
    }catch(e){
      showFatalError(e);
    }
  }
}
init();
