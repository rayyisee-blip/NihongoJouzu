/* ============================================================
   KANJI TAB (DOM only). Logic in kanji.js, data in kanji-data.js.
   ============================================================ */
let kanjiScope = 'lessons';   // 'lessons' | 5 | 4
let kanjiListLevel = 5;       // which level's kanji the grid shows
let openKanji = null;         // kanji whose detail panel is open

function kanjiScopeLabel(scope){
  return scope === 'lessons' ? 'My lessons' : 'N' + scope + ' words';
}

function startKanjiRound(kind){
  const scope = kanjiScope;
  const label = 'Kanji drill · ' + kanjiScopeLabel(scope);
  const again = ()=> kanjiRoundIds(kind, scope, PROGRESS.currentLesson);
  startRound(again(), 'kanji', { label, again, mode: 'kanji' });
}

function kanjiDetailHtml(row){
  const [k, meaning, on, kun] = row;
  const words = kanjiBank().filter(w => wordKanji(w.jp).includes(k)).slice(0, 8);
  return `<div class="kanji-detail">
    <div class="kanji-detail-big" lang="ja">${escapeHtml(k)}</div>
    <div>
      <div class="kanji-detail-meaning">${escapeHtml(meaning)}</div>
      ${on ? `<div class="kanji-detail-line"><b>On</b> <span lang="ja">${escapeHtml(on)}</span></div>` : ''}
      ${kun ? `<div class="kanji-detail-line"><b>Kun</b> <span lang="ja">${escapeHtml(kun)}</span></div>` : ''}
      ${words.length ? `<div class="kanji-detail-words" lang="ja">${words.map(w => `<span>${escapeHtml(w.jp)} <i>${escapeHtml(w.en)}</i></span>`).join('')}</div>` : ''}
    </div>
  </div>`;
}

function renderKanji(){
  if(quizState){ renderQuizQuestion(); return; }
  const n5 = kanjiProgress(5), n4 = kanjiProgress(4);
  const lessonWords = kanjiBank().filter(w => w.lesson && w.lesson <= PROGRESS.currentLesson).length;
  const rows = KANJI_LIST.filter(r => r[4] === kanjiListLevel);
  const open = rows.find(r => r[0] === openKanji);
  const seenKanji = new Set();
  Object.keys(PROGRESS.seen).forEach(q => {
    if(q.indexOf('kread-') === 0 && (PROGRESS.seen[q].box || 1) >= 3) [...wordKanji(kanjiQidWord(q))].forEach(c => seenKanji.add(c));
  });
  const grid = rows.map(r => `<button class="kanji-cell${seenKanji.has(r[0]) ? ' is-known' : ''}${r[0] === openKanji ? ' is-open' : ''}" data-k="${escapeHtml(r[0])}" lang="ja" title="${escapeHtml(r[1])}">${escapeHtml(r[0])}</button>`).join('');

  main.innerHTML = `
    <div class="card"><div class="card-inner">
      <div class="section-title">Kanji</div>
      <p class="muted">The exam shows words without furigana. Practise reading them (漢字読み) and picking the right kanji for a reading (表記), the two kanji question types in the vocabulary section.</p>
      ${meterHtml('N5 words you read reliably', n5.known, n5.total)}
      ${meterHtml('N4 words you read reliably', n4.known, n4.total)}
      <div class="tb-section-label" style="margin-top:16px;">Practise</div>
      <div class="chips" role="group" aria-label="Words to practise">
        ${['lessons', 5, 4].map(s => `<button class="chip${kanjiScope === s ? ' on' : ''}" data-scope="${s}">${escapeHtml(kanjiScopeLabel(s))}${s === 'lessons' ? ` (${lessonWords})` : ''}</button>`).join('')}
      </div>
      <div class="done-actions" style="justify-content:flex-start;">
        <button class="primary" id="kanjiReadBtn">Reading drill 漢字読み</button>
        <button class="ghost" id="kanjiWriteBtn">Which kanji? 表記</button>
      </div>
    </div></div>

    <div class="card"><div class="card-inner">
      <div class="section-title" style="font-size:17px;">Furigana</div>
      <p class="muted">How readings show above kanji everywhere in the app. "Hide on words I can read" drops them once a word's reading drill reaches box 3.</p>
      ${furiganaChipsHtml()}
    </div></div>

    <div class="card"><div class="card-inner">
      <div class="section-title" style="font-size:17px;">Kanji list</div>
      <div class="chips" role="group" aria-label="Level">
        ${[5, 4].map(l => `<button class="chip${kanjiListLevel === l ? ' on' : ''}" data-level="${l}">N${l} &middot; ${KANJI_LIST.filter(r => r[4] === l).length}</button>`).join('')}
      </div>
      <p class="muted" style="font-size:13px;">Tap a kanji for its meaning, readings and words. Green ones appear in words you already read reliably.</p>
      ${open ? kanjiDetailHtml(open) : ''}
      <div class="kanji-grid">${grid}</div>
    </div></div>`;

  bindFuriganaChips(main);
  main.querySelectorAll('[data-scope]').forEach(b => b.addEventListener('click', ()=>{
    kanjiScope = b.dataset.scope === 'lessons' ? 'lessons' : Number(b.dataset.scope);
    renderKanji();
  }));
  main.querySelectorAll('[data-level]').forEach(b => b.addEventListener('click', ()=>{
    kanjiListLevel = Number(b.dataset.level); openKanji = null; renderKanji();
  }));
  main.querySelectorAll('.kanji-cell').forEach(b => b.addEventListener('click', ()=>{
    openKanji = openKanji === b.dataset.k ? null : b.dataset.k; renderKanji();
  }));
  document.getElementById('kanjiReadBtn').addEventListener('click', ()=> startKanjiRound('read'));
  document.getElementById('kanjiWriteBtn').addEventListener('click', ()=> startKanjiRound('write'));
}
