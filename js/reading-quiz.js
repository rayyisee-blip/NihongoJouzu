/* ============================================================
   READING QUESTIONS (no DOM): ids, documents and question records
   for the information-search tasks and passage questions in
   reading-quiz-data.js. qid: rq-<task or passage id>-<index>.
   ============================================================ */
function readingSource(id){
  const task = INFO_TASKS.find(t => t.id === id);
  if(task) return { kind: 'info', level: task.level, title: task.title, task, questions: task.questions };
  const p = typeof READING !== 'undefined' ? READING.find(r => r.id === id) : null;
  if(p && PASSAGE_QUESTIONS[id]) return { kind: 'passage', level: 5, title: p.titleEn, passage: p, questions: PASSAGE_QUESTIONS[id] };
  return null;
}
function readingQidParts(qid){
  const rest = qid.slice('rq-'.length);
  const cut = rest.lastIndexOf('-');
  return { id: rest.slice(0, cut), qi: Number(rest.slice(cut + 1)) };
}
// All reading question ids at a level: info tasks first, then passages (N5).
function readingQuizIds(level, kind){
  const out = [];
  if(!kind || kind === 'info') INFO_TASKS.filter(t => !level || t.level === level).forEach(t => t.questions.forEach((_, i) => out.push(`rq-${t.id}-${i}`)));
  if((!kind || kind === 'passage') && (!level || level === 5)) Object.keys(PASSAGE_QUESTIONS).forEach(id => PASSAGE_QUESTIONS[id].forEach((_, i) => out.push(`rq-${id}-${i}`)));
  return out;
}

// The document as HTML, readings left inline for the furigana layer.
function readingDocHtml(src){
  if(src.kind === 'passage') return `<div class="rq-doc rq-passage" lang="ja">${src.passage.jp.map(s => `<p>${escapeHtml(s)}</p>`).join('')}</div>`;
  const d = src.task.doc;
  const table = d.table ? `<table class="rq-table"><thead><tr>${d.table[0].map(c => `<th>${escapeHtml(c)}</th>`).join('')}</tr></thead>
    <tbody>${d.table.slice(1).map(r => `<tr>${r.map(c => `<td>${escapeHtml(c)}</td>`).join('')}</tr>`).join('')}</tbody></table>` : '';
  const lines = (d.lines || []).map(l => `<p>${escapeHtml(l)}</p>`).join('');
  return `<div class="rq-doc rq-${src.task.kind}" lang="ja"><div class="rq-heading">${escapeHtml(d.heading)}</div>${table}${lines}</div>`;
}

function resolveReadingQuestion(qid){
  const { id, qi } = readingQidParts(qid);
  const src = readingSource(id);
  if(!src || !src.questions[qi]) return null;
  const item = src.questions[qi];
  const order = shuffle(item.choices.map((_, i) => i), Math.random);
  return {
    qid, lesson: 0, type: 'reading', kind: 'reading', src,
    metaLabel: `Reading N${src.level} · ${src.kind === 'info' ? '情報検索 Find the information' : '内容理解 Comprehension'}`,
    prompt: escapeHtml(item.q), promptText: `${src.title}: ${item.q}`,
    choices: order.map(i => item.choices[i]), a: order.indexOf(item.a), lang: 'ja',
    note: escapeHtml(item.note || '')
  };
}
