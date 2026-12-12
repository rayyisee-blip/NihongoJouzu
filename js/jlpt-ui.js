/* ============================================================
   並べ替え ★ SCREEN (DOM only). Tap the pieces into the blanks;
   tap a filled blank to take its piece back. Check scores the ★
   piece, as the exam does, and shows the whole sentence.
   ============================================================ */

// Score and log a pick the way selectAnswer does: the first attempt counts,
// a Try-again attempt only moves the Leitner box.
function recordQuizPick(qid, correct, pickedText){
  recordResult(qid, correct);
  if(!(qid in quizState.answers)){
    quizState.answers[qid] = { correct, pickedText };
    if(quizState.mode === 'daily'){
      const dailySet = PROGRESS.dailyLog[quizState.date || todayStr()];
      if(!dailySet.answers) dailySet.answers = {};
      dailySet.answers[qid] = { correct, pickedText };
    } else {
      logHistory(PROGRESS, { qid, mode: quizState.mode, correct, pickedText });
    }
  }
  saveProgress();
}

function renderOrderQuestion(qid, q){
  const z = q.puzzle;
  // Shuffle until the order differs from the answer.
  let deck = z.pieces.map((text, i) => ({ text, i }));
  for(let tries = 0; tries < 8; tries++){
    deck = shuffle(deck, Math.random);
    if(deck.some((d, k) => d.i !== k)) break;
  }
  const slots = z.pieces.map(() => null);   // deck indexes
  let checked = false;

  main.innerHTML = `
    <div class="card"><div class="card-inner">
      <div class="qmeta">${quizMetaLine(q)}</div>
      <p class="qprompt">${q.prompt}</p>
      <div class="q-answer">
        <div class="order-sentence" lang="ja" id="orderSentence"></div>
        <div class="order-pieces" id="orderPieces"></div>
        <p class="muted order-meaning"><button class="linklike" id="orderMeaningBtn">Show the meaning</button></p>
        <div class="done-actions" style="justify-content:flex-start;"><button class="primary" id="orderCheckBtn" disabled>Check</button></div>
        <div id="feedbackArea"></div>
        ${nextBarHtml()}
      </div>
    </div></div>`;

  const sentence = document.getElementById('orderSentence');
  const piecesEl = document.getElementById('orderPieces');
  const checkBtn = document.getElementById('orderCheckBtn');

  function draw(){
    const fixed = arr => arr.map(t => `<span class="order-fixed">${escapeHtml(t)}</span>`).join(' ');
    sentence.innerHTML = `${fixed(z.before)} ${slots.map((d, k) => {
      const star = k === z.star ? '<span class="order-star">★</span>' : '';
      const cls = 'order-slot' + (d === null ? ' is-empty' : '') + (k === z.star ? ' is-star' : '')
        + (checked ? (deck[d].text === z.pieces[k] ? ' is-right' : ' is-wrong') : '');
      return `<button class="${cls}" data-slot="${k}" ${checked ? 'disabled' : ''}>${star}${d === null ? '&nbsp;' : escapeHtml(deck[d].text)}</button>`;
    }).join(' ')} ${fixed(z.after)}`;
    piecesEl.innerHTML = deck.map((d, j) => {
      const used = slots.includes(j);
      return `<button class="choice order-piece${used ? ' is-used' : ''}" data-piece="${j}" ${used || checked ? 'disabled' : ''} lang="ja">${escapeHtml(d.text)}</button>`;
    }).join('');
    checkBtn.disabled = checked || slots.includes(null);
    sentence.querySelectorAll('[data-slot]').forEach(b => b.addEventListener('click', ()=>{
      slots[Number(b.dataset.slot)] = null; draw();
    }));
    piecesEl.querySelectorAll('[data-piece]').forEach(b => b.addEventListener('click', ()=>{
      const free = slots.indexOf(null);
      if(free >= 0){ slots[free] = Number(b.dataset.piece); draw(); }
    }));
  }
  draw();

  document.getElementById('orderMeaningBtn').addEventListener('click', e=>{
    e.target.parentNode.textContent = `“${z.en}”`;
  });
  checkBtn.addEventListener('click', ()=>{
    const picked = slots.map(d => deck[d].text);
    const correct = orderIsCorrect(z, picked);
    checked = true;
    draw();
    recordQuizPick(qid, correct, picked.join(' '));
    const exact = picked.every((t, k) => t === z.pieces[k]);
    const area = document.getElementById('feedbackArea');
    area.innerHTML = `<div class="feedback-note ${correct ? 'verdict-ok' : 'verdict-bad'}">
      <strong>${correct ? (exact ? 'Correct' : 'Correct ★') : 'Not quite'}</strong>
      <div class="verdict-model" lang="ja">${escapeHtml(z.model)}</div>
      <p class="verdict-line">“${escapeHtml(z.en)}”</p>
      <p class="verdict-line">The ★ piece is <b lang="ja">${escapeHtml(z.pieces[z.star])}</b>.${correct && !exact ? ' Your order differs elsewhere, but the exam only scores the ★.' : ''}</p>
      ${q.note ? `<p class="verdict-line muted">${q.note}</p>` : ''}
    </div>`;
    showNextBar(qid);
  });
}
registerQuizRenderer('order-', renderOrderQuestion);
