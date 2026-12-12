/* ============================================================
   TRAVEL PHRASES: the Travel tab (DOM only; no test runs it)
   Round logic lives in travel.js, items in travel-data.js. Relies on
   globals from app.js, storage.js and session.js: main, PROGRESS,
   saveProgress, escapeHtml, withRetry; markQuickSave comes from
   quick-save.js and is only called if it exists.
   ============================================================ */

// null while on the setup view, otherwise
// {seq: ids (Try again adds repeats), idx, answers: {id: first answer correct},
//  order: choice order of the current question, or null until it is drawn}
let travelRound = null;
let travelPicked = null;          // displayed position picked on the current question
let travelAudio = null;           // the Audio object loaded or playing, if any
let travelAudioFailedId = null;   // item whose clip could not be played

function stopTravelAudio(){
  if(travelAudio){
    const a = travelAudio;
    travelAudio = null;           // first, so the events below are ignored
    a.pause();
    a.src = '';
  }
  document.querySelectorAll('.travel-play.is-playing').forEach(b => b.classList.remove('is-playing'));
}

function travelSituationLabel(key){
  const s = TRAVEL_SITUATIONS.find(x => x.key === key);
  return s ? s.label : key;
}
function travelIsListening(item){ return item.type !== 'say'; }
// Only the English-choice type (meaning) has choices that are not Japanese.
function travelChoiceLang(item){ return item.type === 'meaning' ? '' : ' lang="ja"'; }

function renderTravel(){
  stopTravelAudio();
  if(!travelRound) renderTravelSetup();
  else if(travelRound.idx >= travelRound.seq.length) renderTravelEnd();
  else renderTravelQuestion();
}

// ---------- Setup ----------

function travelPrefs(){
  const p = PROGRESS.travelPrefs;
  if(!Array.isArray(p.situations)) p.situations = [];
  if(!Array.isArray(p.levels)) p.levels = [];
  return p;
}

function toggleTravelPref(group, value){
  const p = travelPrefs();
  const list = p[group];
  const at = list.indexOf(value);
  if(at === -1) list.push(value);
  else list.splice(at, 1);
  // keep a stable order whatever order the chips were tapped in
  if(group === 'situations') list.sort((a, b) => TRAVEL_SITUATIONS.findIndex(s => s.key === a) - TRAVEL_SITUATIONS.findIndex(s => s.key === b));
  else list.sort((a, b) => b - a);
  saveProgress();
}

function renderTravelSetup(){
  const p = travelPrefs();
  const matches = travelIdsFor(p.situations, p.levels);
  const n = matches.length;
  const sitChips = TRAVEL_SITUATIONS.map(s => {
    const on = p.situations.includes(s.key);
    return `<button type="button" class="travel-chip${on ? ' is-on' : ''}" data-group="situations" data-value="${escapeHtml(s.key)}" aria-pressed="${on}">${escapeHtml(s.label)}</button>`;
  }).join('');
  const lvChips = [5, 4, 3, 2, 1].map(l => {
    const on = p.levels.includes(l);
    return `<button type="button" class="travel-chip${on ? ' is-on' : ''}" data-group="levels" data-value="${l}" aria-pressed="${on}">N${l}</button>`;
  }).join('');
  main.innerHTML = `
    <div class="card"><div class="card-inner">
      <div class="section-title">Travel phrases</div>
      <p class="muted">Hear what staff say, pick what it means or how to reply, and choose what to say yourself.</p>
      <div class="travel-group-label">Situations</div>
      <div class="travel-chips" id="travelSituations">${sitChips}</div>
      <div class="travel-group-label">Levels</div>
      <div class="travel-chips" id="travelLevels">${lvChips}</div>
      <p class="travel-count" id="travelCount">${n} question${n === 1 ? '' : 's'} match${n === 1 ? 'es' : ''}</p>
      ${n === 0 ? '<p class="travel-empty">No questions match. Pick more situations or levels.</p>' : ''}
      <div class="done-actions">
        <button class="primary" id="travelStartBtn" ${n === 0 ? 'disabled' : ''}>Start</button>
      </div>
    </div></div>
  `;
  document.querySelectorAll('.travel-chip').forEach(btn => {
    btn.addEventListener('click', () => {
      const group = btn.dataset.group;
      const value = group === 'levels' ? Number(btn.dataset.value) : btn.dataset.value;
      toggleTravelPref(group, value);
      renderTravelSetup();
      // the redraw replaced the button; give keyboard users their place back
      const again = document.querySelector(`.travel-chip[data-group="${group}"][data-value="${btn.dataset.value}"]`);
      if(again) again.focus();
    });
  });
  document.getElementById('travelStartBtn').addEventListener('click', startTravelRound);
}

function startTravelRound(){
  const p = travelPrefs();
  const seq = buildTravelRound(travelIdsFor(p.situations, p.levels));
  if(!seq.length){ renderTravelSetup(); return; }
  travelRound = { seq, idx: 0, answers: {}, order: null };
  travelPicked = null;
  renderTravel();
}

// ---------- Question ----------

function travelAdvance(){
  travelRound.idx += 1;
  travelRound.order = null;
  travelPicked = null;
  renderTravel();
}

function travelAudioUnavailable(item){
  travelAudioFailedId = item.id;
  stopTravelAudio();
  const msg = document.getElementById('travelAudioMsg');
  if(msg) msg.textContent = 'Audio unavailable';
  // Once answered, the feedback already shows the Japanese.
  const jp = document.getElementById('travelJp');
  if(jp && travelPicked === null) jp.innerHTML = escapeHtml(item.jp || '');
}

function playTravelAudio(item, rate){
  stopTravelAudio();
  if(!item.audio){ travelAudioUnavailable(item); return; }
  const audio = new Audio(item.audio);
  audio.playbackRate = rate;       // 0.7 slowed for learners, 1.0 as recorded
  travelAudio = audio;
  const failed = () => { if(travelAudio === audio) travelAudioUnavailable(item); };
  audio.addEventListener('playing', () => {
    if(travelAudio !== audio) return;
    document.querySelectorAll('.travel-play').forEach(b => b.classList.toggle('is-playing', Number(b.dataset.rate) === rate));
  });
  audio.addEventListener('ended', () => { if(travelAudio === audio) stopTravelAudio(); });
  audio.addEventListener('error', failed);
  audio.play().catch(failed);
}

function renderTravelQuestion(){
  const r = travelRound;
  const id = r.seq[r.idx];
  const item = travelItem(id);
  if(!item){ r.idx += 1; renderTravel(); return; }   // an id the data no longer has
  if(!r.order) r.order = travelChoiceOrder(item);
  const listening = travelIsListening(item);

  const meta = `${escapeHtml(travelSituationLabel(item.sit))} &middot; N${item.level} &middot; ${listening ? 'listening' : 'speaking'} &middot; Question ${r.idx + 1} of ${r.seq.length}`
    + (item.unverified ? ' <span class="travel-tag">unverified</span>' : '');
  const promptHtml = listening
    ? `<p class="qprompt">The staff member says:</p>
       <div class="travel-play-row">
         <button type="button" class="ghost travel-play" data-rate="0.7" id="travelPlayBtn">&#9654; Play</button>
         <button type="button" class="ghost travel-play" data-rate="1" id="travelNormalBtn">Normal speed</button>
       </div>
       <p class="travel-audio-msg muted" id="travelAudioMsg" role="status"></p>
       <div class="travel-jp" id="travelJp" lang="ja"></div>`
    : `<p class="qprompt">${escapeHtml(item.prompt)}</p>`;

  main.innerHTML = `
    <div class="card"><div class="card-inner">
      <div class="qmeta">${meta}</div>
      ${promptHtml}
      <div class="q-answer">
        <div class="choices" id="travelChoices"></div>
        <div id="travelFeedback"></div>
        <div class="nextbar" id="travelNextBar" style="display:none;">
          <button class="ghost" id="travelTryAgainBtn">Try again</button>
          <button class="primary" id="travelNextBtn">Next &rarr;</button>
        </div>
      </div>
    </div></div>
  `;

  const wrap = document.getElementById('travelChoices');
  r.order.forEach((choiceIdx, pos) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'choice';
    if(item.type !== 'meaning') btn.lang = 'ja';
    btn.textContent = item.choices[choiceIdx];
    btn.addEventListener('click', () => answerTravel(item, pos));
    wrap.appendChild(btn);
  });

  if(listening){
    document.getElementById('travelPlayBtn').addEventListener('click', () => playTravelAudio(item, 0.7));
    document.getElementById('travelNormalBtn').addEventListener('click', () => playTravelAudio(item, 1.0));
    if(travelAudioFailedId === item.id && travelPicked === null){
      document.getElementById('travelAudioMsg').textContent = 'Audio unavailable';
      document.getElementById('travelJp').innerHTML = escapeHtml(item.jp || '');
    }
  }
  // Redrawn after the answer (switching tabs and back): show the result again.
  if(travelPicked !== null) showTravelResult(item, travelPicked);
}

function answerTravel(item, pos){
  const r = travelRound;
  if(travelPicked !== null) return;
  travelPicked = pos;
  const correct = r.order[pos] === item.a;
  if(!(item.id in r.answers)){        // only the first answer counts
    r.answers[item.id] = correct;
    recordTravelResult(item.id, correct);
    saveProgress();
  }
  showTravelResult(item, pos);
}

function showTravelResult(item, pos){
  const r = travelRound;
  stopTravelAudio();
  const correctPos = r.order.indexOf(item.a);
  Array.from(document.getElementById('travelChoices').children).forEach((btn, i) => {
    btn.disabled = true;
    if(i === correctPos) btn.classList.add('correct');
    else if(i === pos) btn.classList.add('incorrect');
  });

  const listening = travelIsListening(item);
  const answer = item.choices[item.a];
  const jpEl = document.getElementById('travelJp');
  if(jpEl) jpEl.innerHTML = '';        // the feedback below shows it
  const feedback = document.getElementById('travelFeedback');
  feedback.innerHTML = `<div class="feedback-note">
    ${listening ? `<div class="verdict-model" lang="ja">${escapeHtml(item.jp || '')}</div>` : ''}
    <div class="travel-en">${escapeHtml(item.en)}</div>
    ${answer !== item.en ? `<div class="travel-answer">Answer: <span${travelChoiceLang(item)}>${escapeHtml(answer)}</span></div>` : ''}
    <div class="travel-note">${escapeHtml(item.note || '')}</div>
  </div>`;
  if(typeof markQuickSave === 'function') markQuickSave(feedback, travelQid(item.id));

  document.getElementById('travelNextBar').style.display = 'flex';
  document.getElementById('travelNextBtn').onclick = travelAdvance;
  document.getElementById('travelTryAgainBtn').onclick = () => {
    r.seq = withRetry(r.seq, r.idx, item.id);
    travelAdvance();
  };
}

// ---------- End of round ----------

function renderTravelEnd(){
  const r = travelRound;
  const ids = Object.keys(r.answers);
  const right = ids.filter(id => r.answers[id]).length;
  const missed = ids.filter(id => !r.answers[id]).map(travelItem).filter(Boolean);
  const missedHtml = missed.map(item => {
    const answer = item.choices[item.a];
    const tag = item.unverified ? ' <span class="travel-tag" lang="en">unverified</span>' : '';
    const head = travelIsListening(item)
      ? `<div class="missed-prompt" lang="ja">${escapeHtml(item.jp || '')}${tag}</div>`
      : `<div class="missed-prompt">${escapeHtml(item.prompt)}${tag}</div>`;
    return `<li>${head}
      <div class="missed-answer"${travelChoiceLang(item)}>${escapeHtml(answer)}</div>
      ${answer !== item.en ? `<div class="travel-en">${escapeHtml(item.en)}</div>` : ''}</li>`;
  }).join('');
  main.innerHTML = `
    <div class="card"><div class="card-inner">
      <div class="section-title">Round done</div>
      <p class="done-score">${right} / ${ids.length} correct</p>
      ${missed.length ? `<div class="section-title" style="font-size:16px; margin-top:18px;">Missed</div><ul class="missed-list">${missedHtml}</ul>` : '<p class="muted">No misses this round.</p>'}
      <div class="done-actions">
        <button class="ghost" id="travelChangeBtn">Change situations</button>
        <button class="primary" id="travelNewRoundBtn">New round</button>
      </div>
    </div></div>
  `;
  document.getElementById('travelNewRoundBtn').addEventListener('click', startTravelRound);
  document.getElementById('travelChangeBtn').addEventListener('click', () => {
    travelRound = null;
    travelPicked = null;
    renderTravel();
  });
}
