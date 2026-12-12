/* ============================================================
   VOCABULARY TAB (DOM only). Logic in vocab.js, words in vocab-data.js.
   ============================================================ */
let vocabLevel = null;      // 5 | 4; defaults to the exam level the learner aims for
let vocabBrowseCat = null;  // category whose word list is open

function vocabCurrentLevel(){
  if(vocabLevel) return vocabLevel;
  return (PROGRESS.examPlan && PROGRESS.examPlan.level) || 5;
}
function vocabCatLabel(key){
  if(key === 'lesson') return 'Textbook lessons';
  const c = VOCAB_CATEGORIES.find(x => x.key === key);
  return c ? c.label : key;
}
function startVocabRound(kind, level, cat){
  const label = 'Vocabulary · N' + level + (cat ? ' · ' + vocabCatLabel(cat) : '') + (kind === 'new' ? ' · new words' : kind === 'review' ? ' · review' : '');
  const again = ()=> vocabRoundIds(kind, level, cat);
  const ids = again();
  if(!ids.length) return;
  startRound(ids, 'vocab', { label, again, mode: 'vocab' });
}

function vocabWordRowHtml(w){
  const box = vocabBestBox(w);
  const state = box === 0 ? '' : box >= VOCAB_KNOWN_BOX ? ' is-known' : ' is-learning';
  return `<div class="tb-vocab-row voc-row${state}"><span class="tb-vocab-jp" lang="ja">${escapeHtml(w.jp)}</span><span class="tb-vocab-en">${escapeHtml(w.en)}</span></div>`;
}

function renderVocab(){
  if(quizState){ renderQuizQuestion(); return; }
  const level = vocabCurrentLevel();
  const all = vocabCoverage(level);
  const newLeft = all.total - all.seen;
  const cats = ['lesson', ...VOCAB_CATEGORIES.map(c => c.key)]
    .map(key => ({ key, cov: vocabCoverage(level, key) }))
    .filter(c => c.cov.total > 0);
  const n5 = vocabCoverage(5), n4 = vocabCoverage(4);

  const catTiles = cats.map(c => `
    <button class="conj-tile voc-tile${vocabBrowseCat === c.key ? ' is-open' : ''}" data-cat="${escapeHtml(c.key)}">
      <span class="conj-tile-label">${escapeHtml(vocabCatLabel(c.key))}</span>
      <span class="conj-tile-count">${c.cov.known}/${c.cov.total}</span>
    </button>`).join('');

  const browse = vocabBrowseCat ? (()=>{
    const words = vocabWordsFor(level, vocabBrowseCat);
    const cov = vocabCoverage(level, vocabBrowseCat);
    return `<div class="card"><div class="card-inner">
      <div class="section-title" style="font-size:17px;">${escapeHtml(vocabCatLabel(vocabBrowseCat))} &middot; N${level}</div>
      <p class="muted" style="font-size:13px;">${cov.known} known &middot; ${cov.seen - cov.known} learning &middot; ${cov.total - cov.seen} new. Green = known, amber = still learning.</p>
      <div class="done-actions" style="justify-content:flex-start;">
        <button class="primary" data-round="new" ${cov.total - cov.seen ? '' : 'disabled'}>Learn new words</button>
        <button class="ghost" data-round="review" ${cov.seen ? '' : 'disabled'}>Review these</button>
      </div>
      <div class="tb-vocab-list" style="margin-top:12px;">${words.map(vocabWordRowHtml).join('')}</div>
    </div></div>`;
  })() : '';

  main.innerHTML = `
    <div class="card"><div class="card-inner">
      <div class="section-title">Vocabulary</div>
      <p class="muted">The words the exam expects, by level and topic. New words come in sets of ${VOCAB_ROUND_SIZE}; words you've met come back more often until you know them (box ${VOCAB_KNOWN_BOX} in spaced repetition).</p>
      ${meterHtml('N5 words known', n5.known, n5.total, `${n5.seen} met`)}
      ${meterHtml('N4 words known', n4.known, n4.total, `${n4.seen} met`)}
      <div class="chips" role="group" aria-label="Level">
        ${[5, 4].map(l => `<button class="chip${level === l ? ' on' : ''}" data-vlevel="${l}">N${l}</button>`).join('')}
      </div>
      <div class="done-actions" style="justify-content:flex-start;">
        <button class="primary" id="vocabNewBtn" ${newLeft ? '' : 'disabled'}>Learn ${Math.min(VOCAB_ROUND_SIZE, newLeft)} new N${level} words</button>
        <button class="ghost" id="vocabReviewBtn" ${all.seen ? '' : 'disabled'}>Review N${level} words (${all.seen})</button>
      </div>
    </div></div>

    <div class="card"><div class="card-inner">
      <div class="section-title" style="font-size:17px;">By topic</div>
      <p class="muted" style="font-size:13px;">Tap a topic to see its words and study just those. Counts are words known / total.</p>
      <div class="conj-tiles">${catTiles}</div>
    </div></div>
    ${browse}`;

  main.querySelectorAll('[data-vlevel]').forEach(b => b.addEventListener('click', ()=>{
    vocabLevel = Number(b.dataset.vlevel); renderVocab();
  }));
  main.querySelectorAll('.voc-tile').forEach(b => b.addEventListener('click', ()=>{
    vocabBrowseCat = vocabBrowseCat === b.dataset.cat ? null : b.dataset.cat; renderVocab();
  }));
  main.querySelectorAll('[data-round]').forEach(b => b.addEventListener('click', ()=>
    startVocabRound(b.dataset.round, level, vocabBrowseCat)));
  document.getElementById('vocabNewBtn').addEventListener('click', ()=> startVocabRound('new', level, null));
  document.getElementById('vocabReviewBtn').addEventListener('click', ()=> startVocabRound('review', level, null));
}
