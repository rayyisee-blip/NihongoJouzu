/* ============================================================
   EXAM TAB (DOM only): exam date and countdown, readiness meters,
   the mock exam, past mock scores, and practice by exam format.
   ============================================================ */
let examLevelPick = null;

function examPlan(){
  const p = PROGRESS.examPlan || {};
  const dates = nextJlptDates(todayStr(), 2);
  return {
    level: examLevelPick || p.level || 5,
    date: p.date && p.date >= todayStr() ? p.date : dates[0]
  };
}
function setExamPlan(patch){
  PROGRESS.examPlan = Object.assign({}, examPlan(), patch);
  saveProgress();
  renderExam();
}
function longDate(d){
  return new Date(d + 'T00:00:00Z').toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
}

function startMockExam(level){
  const items = buildMockExam(level);
  const sectionOf = {};
  items.forEach(it => { sectionOf[it.qid] = it.section; });
  const label = id => (MOCK_BLUEPRINT.find(s => s.section === sectionOf[id]) || {}).label || '';
  startRound(items.map(it => it.qid), 'mock', {
    label: `Mock exam N${level}`, mode: 'mock', level, items,
    metaFor: q => `Mock N${level} &middot; ${escapeHtml(label(q.qid))}`,
    onDone: (answers) => finishMockExam(level, items, answers)
  });
}

function finishMockExam(level, items, answers){
  const s = scoreMock(level, items, answers);
  PROGRESS.mockResults.push({ date: todayStr(), level, langRead: s.langRead, listening: s.listening, total: s.total, pass: s.pass, raw: s.raw });
  if(PROGRESS.mockResults.length > 30) PROGRESS.mockResults.splice(0, PROGRESS.mockResults.length - 30);
  saveProgress();
  const pm = JLPT_PASS[level];
  const qids = items.map(it => it.qid);
  const sectionRows = MOCK_BLUEPRINT.map(sec => {
    const r = s.raw[sec.section];
    return r.total ? `<tr><td>${escapeHtml(sec.label)}</td><td>${r.right} / ${r.total}</td></tr>` : '';
  }).join('');
  main.innerHTML = `
    <div class="card"><div class="card-inner">
      <div class="section-title">Mock exam N${level}: ${s.pass ? 'pass' : 'not yet'}</div>
      <p class="done-score ${s.pass ? 'exam-pass' : 'exam-fail'}">${s.total} / 180</p>
      ${meterBarHtml('Language knowledge + reading', s.langRead, 120, pm.langRead)}
      ${meterBarHtml('Listening', s.listening, 60, pm.listening)}
      <p class="muted">Pass mark ${pm.total} / 180, with at least ${pm.langRead} in language knowledge + reading and ${pm.listening} in listening.
        ${s.pass ? '' : 'Not a pass because the ' + s.reasons.join('; and the ') + '.'}</p>
      <p class="muted" style="font-size:13px;">This mock has ${qids.length} questions; the real exam has many more. Treat the score as a rough guide and take a mock every few weeks to watch the trend.</p>
      <table class="exam-table"><tbody>${sectionRows}</tbody></table>
      <div class="section-title" style="font-size:16px; margin-top:18px;">Review your misses</div>
      <ul class="missed-list">${missedListHtml(answers, qids)}</ul>
      <div class="done-actions"><button class="primary" id="mockBackBtn">Back to Exam</button></div>
    </div></div>`;
  document.getElementById('mockBackBtn').addEventListener('click', ()=>{ quizState = null; render(); });
}

// A meter with a mark at the section minimum.
function meterBarHtml(label, value, max, minimum){
  const cls = value >= minimum ? 'is-pass' : 'is-fail';
  return `<div class="meter ${cls}">
    <div class="meter-head"><span>${escapeHtml(label)}</span><span class="meter-num">${value} / ${max} &middot; minimum ${minimum}</span></div>
    <div class="meter-bar"><div class="meter-fill" style="width:${Math.round(100 * value / max)}%"></div><div class="meter-mark" style="left:${Math.round(100 * minimum / max)}%"></div></div>
  </div>`;
}

function renderExam(){
  if(quizState){ renderQuizQuestion(); return; }
  const plan = examPlan();
  const level = plan.level;
  const dates = nextJlptDates(todayStr(), 2);
  const days = daysBetween(todayStr(), plan.date);
  const pace = weeklyVocabPace(level, todayStr(), plan.date);
  const rows = readinessRows(level);
  const mocks = PROGRESS.mockResults.filter(m => m.level === level).slice(-6).reverse();
  const pm = JLPT_PASS[level];
  const fmtTiles = JLPT_TYPES.map(t => `<button class="chip" data-fmt="${t.key}">${escapeHtml(t.label)}</button>`).join('');

  main.innerHTML = `
    <div class="card"><div class="card-inner">
      <div class="section-title">JLPT N${level}</div>
      <div class="chips" role="group" aria-label="Level">
        ${[5, 4].map(l => `<button class="chip${level === l ? ' on' : ''}" data-elevel="${l}">N${l}</button>`).join('')}
      </div>
      <p class="exam-countdown"><b>${days}</b> days to go &middot; ${escapeHtml(longDate(plan.date))}</p>
      <div class="chips" role="group" aria-label="Exam date">
        ${dates.map(d => `<button class="chip${plan.date === d ? ' on' : ''}" data-edate="${d}">${escapeHtml(longDate(d).replace(/^\w+, /, ''))}</button>`).join('')}
      </div>
      <p class="muted" style="font-size:13px;">The JLPT is held on the first Sunday of July and December (dates vary in some countries; check your test centre). Pass mark: ${pm.total} / 180 overall, at least ${pm.langRead} / 120 in language knowledge + reading and ${pm.listening} / 60 in listening.</p>
    </div></div>
    <div class="card"><div class="card-inner">
      <div class="section-title">Readiness</div>
      ${rows.map(r => meterHtml(r.label, r.done, r.total, r.extra)).join('')}
      <p class="muted" style="font-size:14px;">To know all N${level} vocabulary by the exam, learn about <b>${pace}</b> new words a week.</p>
    </div></div>
    <div class="card"><div class="card-inner">
      <div class="section-title">Mock exam</div>
      <p class="muted">${MOCK_BLUEPRINT.map(s => s.label).join(' &middot; ')}. About 25 minutes. Each listening item plays once, as in the exam. You see each answer as you go; the score comes at the end.</p>
      <div class="done-actions" style="justify-content:flex-start;"><button class="primary" id="mockStartBtn">Start mock N${level}</button></div>
      ${mocks.length ? `<table class="exam-table">
        <thead><tr><th>Date</th><th>Lang + reading</th><th>Listening</th><th>Total</th><th></th></tr></thead>
        <tbody>${mocks.map(m => `<tr><td>${escapeHtml(m.date)}</td><td>${m.langRead}</td><td>${m.listening}</td><td><b>${m.total}</b></td><td class="${m.pass ? 'exam-pass' : 'exam-fail'}">${m.pass ? 'Pass' : 'Not yet'}</td></tr>`).join('')}</tbody>
      </table>` : '<p class="muted" style="font-size:14px;">No mocks yet at this level.</p>'}
    </div></div>
    <div class="card"><div class="card-inner">
      <div class="section-title">Practise one question type</div>
      <p class="muted">Ten questions of one exam format at N${level}.</p>
      <div class="chips">${fmtTiles}</div>
    </div></div>`;

  main.querySelectorAll('[data-elevel]').forEach(b => b.addEventListener('click', ()=>{ examLevelPick = Number(b.dataset.elevel); setExamPlan({ level: examLevelPick }); }));
  main.querySelectorAll('[data-edate]').forEach(b => b.addEventListener('click', ()=> setExamPlan({ date: b.dataset.edate })));
  document.getElementById('mockStartBtn').addEventListener('click', ()=> startMockExam(level));
  main.querySelectorAll('[data-fmt]').forEach(b => b.addEventListener('click', ()=>{
    const type = b.dataset.fmt;
    const t = JLPT_TYPES.find(x => x.key === type);
    const again = ()=> jlptRoundIds(type, level);
    startRound(again(), 'jlpt', { label: `JLPT N${level} · ${t.label}`, again, mode: 'jlpt' });
  }));
}
