/* ============================================================
   LISTENING TAB and the listening question screen (DOM only).
   Plays audio/listening/<id>.mp3 when an item has audio: true, and
   otherwise speaks the script with the browser's Japanese voice
   (speechSynthesis), a lower pitch for the man and a higher one for
   the woman so the two can be told apart.
   ============================================================ */
// Bump after re-recording the mp3s (tools/record-listening-audio.js) so
// browsers fetch the new clips instead of cached ones.
const LISTEN_AUDIO_VERSION = 2;
let listenLevel = null;
let listenPlaying = null;   // {qid} while something is playing
let listenAudioEl = null;

function listenRate(){
  if(quizState && quizState.mode === 'mock') return 1;
  return (PROGRESS.prefs && PROGRESS.prefs.listenRate) || 1;
}
function jaVoices(){
  if(typeof speechSynthesis === 'undefined') return [];
  return speechSynthesis.getVoices().filter(v => /^ja/i.test(v.lang));
}
function listeningSupported(){ return typeof speechSynthesis !== 'undefined' || typeof Audio !== 'undefined'; }

function stopListeningAudio(){
  if(typeof speechSynthesis !== 'undefined') speechSynthesis.cancel();
  if(listenAudioEl){ const a = listenAudioEl; listenAudioEl = null; a.pause(); a.src = ''; }
  listenPlaying = null;
  const btn = document.getElementById('listenPlayBtn');
  if(btn){ btn.classList.remove('is-playing'); btn.textContent = '▶ Play again'; }
}

function speakSegments(segs, onEnd){
  const voices = jaVoices();
  // Two different voices when the device has them; pitch does the rest.
  const female = voices.find(v => /kyoko|haruka|nanami|female|女性|o-ren|ayumi/i.test(v.name)) || voices[0];
  const male = voices.find(v => /otoya|ichiro|keita|male|男性|hattori/i.test(v.name) && !/female/i.test(v.name)) || voices[1] || voices[0];
  speechSynthesis.cancel();
  segs.forEach((s, i)=>{
    const u = new SpeechSynthesisUtterance(s.text);
    u.lang = 'ja-JP';
    u.rate = listenRate();
    const v = s.who === 'M' ? male : female;
    if(v) u.voice = v;
    u.pitch = s.who === 'M' ? 0.75 : s.who === 'F' ? 1.2 : 1;
    if(i === segs.length - 1) u.onend = onEnd;
    speechSynthesis.speak(u);
  });
}

function playListening(qid, item){
  stopListeningAudio();
  listenPlaying = { qid };
  const btn = document.getElementById('listenPlayBtn');
  if(btn){ btn.classList.add('is-playing'); btn.textContent = '■ Playing… tap to stop'; }
  const done = ()=>{
    if(!listenPlaying || listenPlaying.qid !== qid) return;
    listenPlaying = null;
    const b = document.getElementById('listenPlayBtn');
    const once = quizState && quizState.mode === 'mock';
    if(b){ b.classList.remove('is-playing'); b.textContent = once ? 'Played' : '▶ Play again'; b.disabled = once; }
  };
  const speak = ()=>{
    if(typeof speechSynthesis === 'undefined'){ done(); return; }
    speakSegments(listeningSegments(item), done);
  };
  if(item.audio){
    const a = new Audio(`audio/listening/${item.id}.mp3?v=${LISTEN_AUDIO_VERSION}`);
    a.playbackRate = listenRate();
    listenAudioEl = a;
    a.addEventListener('ended', done);
    a.addEventListener('error', ()=>{ if(listenAudioEl === a){ listenAudioEl = null; speak(); } });
    a.play().catch(()=>{ if(listenAudioEl === a){ listenAudioEl = null; speak(); } });
  } else {
    speak();
  }
}

function listeningTranscriptHtml(item){
  const who = {M:'男', F:'女', N:''};
  const lines = (item.type === 'task' || item.type === 'point')
    ? [item.intro ? ['N', item.intro] : null, ['N', item.question], ...item.lines].filter(Boolean)
    : item.type === 'utterance' ? [['N', item.question]] : [['M', item.prompt]];
  const choices = listeningChoicesHeard(item)
    ? `<ol class="listen-heard">${item.choices.map((c, i) => `<li class="${i === item.a ? 'is-answer' : ''}" lang="ja">${escapeHtml(c)}</li>`).join('')}</ol>` : '';
  return `<div class="listen-script">
    <div class="tb-section-label">Script</div>
    ${lines.map(([w, t]) => `<div class="listen-line"><span class="listen-who">${who[w] || ''}</span><span lang="ja">${escapeHtml(t)}</span></div>`).join('')}
    ${choices}
  </div>`;
}

function renderListeningQuestion(qid, q){
  const item = q.item;
  const heard = q.heard;
  main.innerHTML = `
    <div class="card"><div class="card-inner">
      <div class="qmeta">${quizMetaLine(q)}</div>
      ${item.situation ? `<p class="listen-situation">${escapeHtml(item.situation)}</p>` : ''}
      <p class="qprompt">${q.prompt}</p>
      ${item.question && item.type !== 'utterance' ? `<p class="listen-q" lang="ja">${escapeHtml(item.question)}</p>` : ''}
      <div class="listen-controls">
        <button class="primary" id="listenPlayBtn">▶ Play</button>
        <span class="muted listen-rate">${listenRate() === 1 ? 'Exam speed' : 'Slower'} &middot; <button class="linklike" id="listenRateBtn">${listenRate() === 1 ? 'slow down' : 'exam speed'}</button></span>
      </div>
      ${jaVoices().length || item.audio ? '' : `<p class="muted listen-warn">No Japanese voice found on this device yet. If you hear nothing, add a Japanese voice in your system's speech settings.</p>`}
      <div class="q-answer">
        <div class="choices" id="choicesWrap"></div>
        <div id="feedbackArea"></div>
        ${nextBarHtml()}
      </div>
    </div></div>`;
  const wrap = document.getElementById('choicesWrap');
  q.choices.forEach((text, i)=>{
    const btn = document.createElement('button');
    btn.className = 'choice' + (heard ? ' choice-num' : '');
    btn.lang = 'ja';
    btn.textContent = heard ? String(i + 1) : text;
    btn.addEventListener('click', ()=>{
      stopListeningAudio();
      selectAnswer(qid, q, i);
      if(heard) Array.from(wrap.children).forEach((b, j)=>{ b.textContent = `${j + 1}. ${q.choices[j]}`; b.classList.remove('choice-num'); });
      const area = document.getElementById('feedbackArea');
      area.insertAdjacentHTML('beforeend', listeningTranscriptHtml(item));
    });
    wrap.appendChild(btn);
  });
  const play = document.getElementById('listenPlayBtn');
  const once = quizState && quizState.mode === 'mock';
  if(once){
    const rate = document.querySelector('.listen-rate');
    if(rate) rate.textContent = 'Exam speed · plays once';
  }
  play.addEventListener('click', ()=>{
    if(listenPlaying && listenPlaying.qid === qid){ if(!once) stopListeningAudio(); return; }
    if(once){
      if(quizState.played && quizState.played[qid]) return;
      quizState.played = quizState.played || {};
      quizState.played[qid] = true;
      playListening(qid, item);
      const b = document.getElementById('listenPlayBtn');
      b.textContent = '■ Playing…';
      return;
    }
    playListening(qid, item);
  });
  const rateBtn = document.getElementById('listenRateBtn');
  if(rateBtn) rateBtn.addEventListener('click', ()=>{
    PROGRESS.prefs.listenRate = listenRate() === 1 ? 0.8 : 1;
    saveProgress();
    stopListeningAudio();
    renderListeningQuestion(qid, q);
  });
}
registerQuizRenderer('listen-', renderListeningQuestion);

function startListeningRound(level, type){
  const label = `Listening N${level}` + (type ? ' · ' + listeningTypeLabel(type) : '');
  const again = ()=> listeningRoundIds(level, type);
  startRound(again(), 'listening', { label, again, mode: 'listening' });
}

function renderListening(){
  if(quizState){ renderQuizQuestion(); return; }
  const level = listenLevel || (PROGRESS.examPlan && PROGRESS.examPlan.level) || 5;
  const p5 = listeningProgress(5), p4 = listeningProgress(4);
  const tiles = LISTENING_TYPES.map(t => {
    const n = listeningIdsFor(level, t.key).length;
    return `<button class="conj-tile" data-ltype="${t.key}" ${n ? '' : 'disabled'}>
      <span class="conj-tile-label">${escapeHtml(t.label)}<span class="conj-tile-jp">${escapeHtml(t.hint)}</span></span>
      <span class="conj-tile-count">${n}</span></button>`;
  }).join('');
  main.innerHTML = `
    <div class="card"><div class="card-inner">
      <div class="section-title">Listening 聴解</div>
      <p class="muted">Listening is a third of the exam and has its own pass mark. Each item plays like the exam: the question, the conversation, then the question again. Replay as often as you like here; in a mock exam you hear it once.</p>
      ${meterHtml('N5 items answered right', p5.correct, p5.total, `${p5.done} tried`)}
      ${meterHtml('N4 items answered right', p4.correct, p4.total, `${p4.done} tried`)}
      <div class="chips" role="group" aria-label="Level">
        ${[5, 4].map(l => `<button class="chip${level === l ? ' on' : ''}" data-llevel="${l}">N${l}</button>`).join('')}
      </div>
      <div class="done-actions" style="justify-content:flex-start;">
        <button class="primary" id="listenMixBtn">Mixed round (${LISTENING_ROUND_SIZE})</button>
      </div>
      <div class="conj-tiles-title">By question type</div>
      <div class="conj-tiles">${tiles}</div>
      <p class="muted" style="font-size:13px; margin-top:12px;">Speed: <b>${listenRate() === 1 ? 'exam speed' : 'slower (0.8×)'}</b> &middot; <button class="linklike" id="listenRateTabBtn">switch</button></p>
    </div></div>`;
  main.querySelectorAll('[data-llevel]').forEach(b => b.addEventListener('click', ()=>{ listenLevel = Number(b.dataset.llevel); renderListening(); }));
  main.querySelectorAll('[data-ltype]').forEach(b => b.addEventListener('click', ()=> startListeningRound(level, b.dataset.ltype)));
  document.getElementById('listenMixBtn').addEventListener('click', ()=> startListeningRound(level, null));
  document.getElementById('listenRateTabBtn').addEventListener('click', ()=>{
    PROGRESS.prefs.listenRate = listenRate() === 1 ? 0.8 : 1; saveProgress(); renderListening();
  });
}
if(typeof speechSynthesis !== 'undefined' && speechSynthesis.addEventListener){
  speechSynthesis.addEventListener('voiceschanged', ()=>{});   // warms the voice list on Chrome
  speechSynthesis.getVoices();
}
