/* ============================================================
   QUICK SAVE — highlight a word in a revealed answer and turn it into a
   flashcard without leaving the question.
   DOM only (no test runs it). Relies on globals from cards.js and app.js:
   cleanSelection, newCard, findDuplicateCard, PROGRESS, saveProgress.
   An answer area opts in with markQuickSave(areaEl, sourceId); the form is
   built with DOM calls and .value so selected text is never parsed as HTML.
   ============================================================ */
const QS_SELECTOR = '[data-quicksave]';
const QS_IGNORE = '.qs-form, .qs-link, .qs-float, .qs-saved';
let qsInstalled = false;
let qsFloatBtn = null;
let qsPending = null;        // { area, text } the floating button will open
let qsPressing = false;      // button is being tapped: keep it alive through selection churn
let qsTimer = null;

function qsFloat(){
  if(qsFloatBtn) return qsFloatBtn;
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'qs-float';
  btn.textContent = '＋ Flashcard';
  btn.style.display = 'none';
  // Pressing a button normally clears the text selection; hold it.
  // qsPressing times out so a press that never becomes a click cannot pin the button.
  const press = () => { qsPressing = true; setTimeout(() => { qsPressing = false; }, 1000); };
  btn.addEventListener('mousedown', e => { press(); e.preventDefault(); });
  btn.addEventListener('touchstart', press, { passive: true });
  btn.addEventListener('click', () => {
    const p = qsPending;
    qsPressing = false;
    qsHideFloat();
    if(!p || !p.area.isConnected) return;
    const sel = window.getSelection();
    if(sel) sel.removeAllRanges();
    openQuickSaveForm(p.area, p.text);
  });
  document.body.appendChild(btn);
  qsFloatBtn = btn;
  return btn;
}

function qsHideFloat(){
  qsPending = null;
  if(qsFloatBtn) qsFloatBtn.style.display = 'none';
}

// Selected text with furigana written back inline (食（た）べます), the way
// the rest of the app stores Japanese, instead of the ruby's 食たべます.
function qsSelectionText(range){
  const frag = range.cloneContents();
  frag.querySelectorAll('rt').forEach(rt => rt.replaceWith('（' + rt.textContent + '）'));
  frag.querySelectorAll('rp').forEach(rp => rp.remove());
  return frag.textContent;
}

// The answer area holding the whole selection, or null.
function qsAreaForRange(range){
  let node = range.commonAncestorContainer;
  if(node && node.nodeType !== 1) node = node.parentElement;
  if(!node || !node.closest) return null;
  if(node.closest(QS_IGNORE)) return null;
  return node.closest(QS_SELECTOR);
}

function qsUpdate(){
  const sel = window.getSelection();
  if(!sel || sel.rangeCount === 0 || sel.isCollapsed){
    if(!qsPressing) qsHideFloat();
    return;
  }
  const range = sel.getRangeAt(0);
  const text = cleanSelection(qsSelectionText(range));
  const area = text ? qsAreaForRange(range) : null;
  if(!area){
    if(!qsPressing) qsHideFloat();
    return;
  }
  qsPending = { area, text };
  const btn = qsFloat();
  btn.style.display = 'block';
  const rect = range.getBoundingClientRect();
  const doc = document.documentElement;
  const bw = btn.offsetWidth, bh = btn.offsetHeight;
  const coarse = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
  // Above the selection on desktop; below on touch, where the system menu sits above.
  const above = !coarse && rect.top > bh + 12;
  const top = above ? rect.top - bh - 8 : rect.bottom + 8;
  const left = Math.max(8, Math.min(rect.left, doc.clientWidth - bw - 8));
  btn.style.top = (top + window.scrollY) + 'px';
  btn.style.left = (left + window.scrollX) + 'px';
}

function initQuickSave(){
  if(qsInstalled) return;
  qsInstalled = true;
  const soon = () => { clearTimeout(qsTimer); qsTimer = setTimeout(qsUpdate, 10); };
  document.addEventListener('mouseup', soon);
  document.addEventListener('touchend', soon);
  document.addEventListener('selectionchange', () => {
    clearTimeout(qsTimer);
    qsTimer = setTimeout(qsUpdate, 150);
  });
}

function markQuickSave(areaEl, sourceId){
  if(!areaEl) return;
  areaEl.dataset.quicksave = sourceId;
  const old = areaEl.querySelector(':scope > .qs-link');
  if(old) old.remove();
  const link = document.createElement('button');
  link.type = 'button';
  link.className = 'qs-link';
  link.textContent = '＋ Flashcard';
  link.title = 'Save a word from this answer as a flashcard';
  link.addEventListener('click', () => openQuickSaveForm(areaEl, ''));
  areaEl.appendChild(link);
}

function openQuickSaveForm(areaEl, backText){
  if(!areaEl) return;
  const sourceId = areaEl.dataset.quicksave || '';
  areaEl.querySelectorAll(':scope > .qs-form, :scope > .qs-saved').forEach(el => el.remove());

  const form = document.createElement('div');
  form.className = 'qs-form';

  function field(label, lang){
    const wrap = document.createElement('label');
    wrap.className = 'qs-field';
    const cap = document.createElement('span');
    cap.className = 'qs-label';
    cap.textContent = label;
    const input = document.createElement('input');
    input.type = 'text';
    input.className = 'fc-input';
    input.autocomplete = 'off';
    if(lang) input.lang = lang;
    // Typing here must not reach any quiz keyboard handler.
    input.addEventListener('keydown', e => e.stopPropagation());
    wrap.appendChild(cap);
    wrap.appendChild(input);
    form.appendChild(wrap);
    return input;
  }
  const backEl = field('Back (Japanese)', 'ja');
  const frontEl = field('Front (English)', '');
  backEl.value = backText || '';

  const warnEl = document.createElement('div');
  warnEl.className = 'qs-warn';
  form.appendChild(warnEl);

  const bar = document.createElement('div');
  bar.className = 'qs-actions';
  const saveBtn = document.createElement('button');
  saveBtn.type = 'button';
  saveBtn.className = 'primary';
  saveBtn.textContent = 'Save card';
  const cancelBtn = document.createElement('button');
  cancelBtn.type = 'button';
  cancelBtn.className = 'ghost';
  cancelBtn.textContent = 'Cancel';
  bar.appendChild(saveBtn);
  bar.appendChild(cancelBtn);
  form.appendChild(bar);

  function refresh(){
    const back = backEl.value.trim();
    const front = frontEl.value.trim();
    saveBtn.disabled = !back || !front;
    const dup = back ? findDuplicateCard(PROGRESS.cards, back) : null;
    warnEl.textContent = dup ? `You already have a card for ${dup.back}` : '';
  }
  function save(){
    if(saveBtn.disabled) return;
    PROGRESS.cards.push(newCard(frontEl.value, backEl.value, Date.now(), sourceId));
    saveProgress();
    const done = document.createElement('div');
    done.className = 'qs-saved';
    done.textContent = 'Saved ✓';
    form.replaceWith(done);
    setTimeout(() => done.remove(), 1500);
  }

  backEl.addEventListener('input', refresh);
  frontEl.addEventListener('input', refresh);
  frontEl.addEventListener('keydown', e => {
    // Enter confirms a Japanese IME candidate; only a plain Enter saves.
    if(e.key === 'Enter' && !e.isComposing && e.keyCode !== 229) save();
  });
  saveBtn.addEventListener('click', save);
  cancelBtn.addEventListener('click', () => form.remove());

  areaEl.appendChild(form);
  refresh();
  frontEl.focus();
}
