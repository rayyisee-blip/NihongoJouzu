/* ============================================================
   UI HELPERS shared by the newer tabs (DOM only; no test runs it).
   Loaded before app.js; uses its globals (main, quizState, PROGRESS,
   saveProgress, render, setTab) only inside functions, at call time.
   ============================================================ */

/* ---------- Furigana ----------
   Every screen writes readings inline (飲（の）みます). A watcher on #main
   turns them into ruby as soon as they appear, so no renderer has to know.
   The body class picks what shows: furi-show, furi-known (hide on words the
   learner reads reliably, see knownFuriganaKeys) or furi-hide. A hidden
   reading comes back with a tap on the word. */
function furiganaMode(){
  return (PROGRESS && PROGRESS.prefs && PROGRESS.prefs.furigana) || 'show';
}
function applyFuriganaClass(){
  const mode = furiganaMode();
  FURIGANA_MODES.forEach(m => document.body.classList.toggle('furi-' + m.key, m.key === mode));
}

function applyFurigana(root){
  if(!root) return;
  const test = /[一-鿿々〆ヵヶ]（[ぁ-ゖァ-ヺー・]+）/;
  const nodes = [];
  const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode(n){
      if(!test.test(n.nodeValue)) return NodeFilter.FILTER_REJECT;
      const p = n.parentElement;
      if(!p || p.closest('textarea, input, script, style, rt, .no-furi, .qs-form')) return NodeFilter.FILTER_REJECT;
      return NodeFilter.FILTER_ACCEPT;
    }
  });
  if(root.nodeType === 3){ if(test.test(root.nodeValue)) nodes.push(root); }
  else while(walk.nextNode()) nodes.push(walk.currentNode);
  if(!nodes.length) return;
  const known = furiganaMode() === 'known' ? knownFuriganaKeys() : null;
  nodes.forEach(n=>{
    const text = n.nodeValue;
    const frag = document.createDocumentFragment();
    let last = 0;
    text.replace(FURIGANA_RE, (m, k, r, off)=>{
      if(off > last) frag.appendChild(document.createTextNode(text.slice(last, off)));
      const ruby = document.createElement('ruby');
      ruby.appendChild(document.createTextNode(k));
      const rt = document.createElement('rt');
      rt.textContent = r;
      ruby.appendChild(rt);
      if(known && known.has(k + '|' + r)) ruby.className = 'known';
      frag.appendChild(ruby);
      last = off + m.length;
      return m;
    });
    if(last < text.length) frag.appendChild(document.createTextNode(text.slice(last)));
    n.parentNode.replaceChild(frag, n);
  });
}

let furiganaObserver = null;
function initFurigana(){
  const root = document.getElementById('main');
  applyFuriganaClass();
  applyFurigana(root);
  if(furiganaObserver) return;
  furiganaObserver = new MutationObserver(muts=>{
    muts.forEach(m => m.addedNodes.forEach(node => {
      if(node.nodeType === 1 || node.nodeType === 3) applyFurigana(node.nodeType === 3 ? node : node);
    }));
  });
  furiganaObserver.observe(root, { childList: true, subtree: true });
  // Peek at a hidden reading. Not inside buttons: there the tap is an answer.
  document.addEventListener('click', e=>{
    if(furiganaMode() === 'show') return;
    const ruby = e.target.closest && e.target.closest('ruby');
    if(!ruby || ruby.closest('button')) return;
    ruby.classList.toggle('peek');
  });
}
function setFuriganaMode(mode){
  PROGRESS.prefs.furigana = mode;
  saveProgress();
  applyFuriganaClass();
  render();
}
function furiganaChipsHtml(){
  const cur = furiganaMode();
  return `<div class="chips" role="group" aria-label="Furigana">${FURIGANA_MODES.map(m =>
    `<button class="chip${m.key === cur ? ' on' : ''}" data-furi="${m.key}" aria-pressed="${m.key === cur}">${escapeHtml(m.label)}</button>`
  ).join('')}</div>`;
}
function bindFuriganaChips(scope){
  (scope || document).querySelectorAll('[data-furi]').forEach(b =>
    b.addEventListener('click', ()=> setFuriganaMode(b.dataset.furi)));
}

/* ---------- Custom question screens ----------
   A question kind with its own screen (listening, sentence ordering)
   registers it here by id prefix; renderQuizQuestion asks first. */
const QUIZ_RENDERERS = [];
function registerQuizRenderer(prefix, fn){ QUIZ_RENDERERS.push([prefix, fn]); }
function quizRendererFor(qid){
  const hit = QUIZ_RENDERERS.find(([p]) => qid.indexOf(p) === 0);
  return hit ? hit[1] : null;
}

/* ---------- Rounds ----------
   A drill round started from any tab: quizState carries round =
   {label, tab, again: () => qids}. When it ends, this summary shows. */
function startRound(qids, mode, round){
  if(!qids.length) return;
  quizState = { qids, idx: 0, mode, answers: {}, round };
  renderQuizQuestion();
}
function renderRoundDone(answers, qids, round){
  if(round.onDone){ round.onDone(answers, qids); return; }
  const correctCount = qids.filter(qid => answers[qid] && answers[qid].correct).length;
  const missed = qids.filter(qid => !(answers[qid] && answers[qid].correct));
  main.innerHTML = `
    <div class="card"><div class="card-inner">
      <div class="section-title">Round complete</div>
      <p class="done-score">${correctCount} / ${qids.length} correct</p>
      ${missed.length ? `<div class="section-title" style="font-size:16px; margin-top:18px;">Missed</div><ul class="missed-list">${missedListHtml(answers, qids)}</ul>` : '<p class="muted">No misses this round.</p>'}
      <div class="done-actions">
        <button class="ghost" id="roundAgainBtn">Another round</button>
        <button class="primary" id="roundBackBtn">Back</button>
      </div>
    </div></div>`;
  document.getElementById('roundAgainBtn').addEventListener('click', ()=>{
    startRound(round.again(), round.mode || 'practice', round);
  });
  document.getElementById('roundBackBtn').addEventListener('click', ()=>{
    quizState = null;
    render();
  });
}

// "8 of 120" with a thin bar, used for syllabus coverage.
function meterHtml(label, done, total, extra){
  const pct = total ? Math.round(100 * done / total) : 0;
  return `<div class="meter">
    <div class="meter-head"><span>${escapeHtml(label)}</span><span class="meter-num">${done} / ${total}${extra ? ' &middot; ' + extra : ''}</span></div>
    <div class="meter-bar"><div class="meter-fill" style="width:${pct}%"></div></div>
  </div>`;
}
