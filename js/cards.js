/* ============================================================
   CARDS — flashcards you make yourself.
   Each card has a front (the prompt) and a back (the answer) and sits
   in a Leitner box (box 1 = new). Cards live in PROGRESS.cards.
   The old Notes tab stored one text per note in PROGRESS.notes; each
   note is copied once into a card (text on the back, front left blank
   for you to fill in), and the notes themselves are never touched.
   ============================================================ */
function newCard(front, back, now, source){
  const card = {
    id: String(now) + Math.random().toString(36).slice(2,7),
    front: String(front).trim(),
    back: String(back).trim(),
    createdAt: now,
    box: 1,
    count: 0,
    correct: 0
  };
  if(source) card.source = source;
  return card;
}

/* Notes used to be a single freeform string; turn any old value into the
   {id, text, createdAt}[] shape. Used when loading and when restoring a backup. */
function normalizeNotes(progress, now){
  if(typeof progress.notes === 'string'){
    progress.notes = progress.notes.trim()
      ? [{ id: String(now), text: progress.notes, createdAt: now }]
      : [];
  } else if(!Array.isArray(progress.notes)){
    progress.notes = [];
  }
}

function migrateNotesToCards(progress, now){
  if(progress.notesMigrated) return 0;
  if(!Array.isArray(progress.cards)) progress.cards = [];
  if(!Array.isArray(progress.notes)) normalizeNotes(progress, now);
  const notes = progress.notes.filter(n => n && typeof n.text === 'string');
  notes.forEach(note => progress.cards.push(newCard('', note.text, note.createdAt || now)));
  progress.notesMigrated = true;
  return notes.length;
}

function cardIsComplete(card){
  return card.front.trim() !== '' && card.back.trim() !== '';
}

/* Scheduling: same Leitner curve as the quiz boxes, but the state lives on
   the card itself rather than in PROGRESS.seen. */
const CARD_ROUND_SIZE = 10;

function cardWeight(card){
  return card.count === 0 ? 6 : Math.max(1, 6 - card.box);
}

function recordCardResult(card, knew, now){
  card.count += 1;
  if(knew){
    card.correct += 1;
    card.box = Math.min(5, card.box + 1);
  } else {
    card.box = 1;
  }
  card.lastReviewed = now;
}

function buildCardRound(cards, size = CARD_ROUND_SIZE){
  const ready = cards.filter(cardIsComplete);
  return weightedSample(ready, cardWeight, size).map(c => c.id);
}

function searchCards(cards, query){
  const q = String(query).trim().toLowerCase();
  if(!q) return cards.slice();
  return cards.filter(c => c.front.toLowerCase().includes(q) || c.back.toLowerCase().includes(q));
}

function sortCardsForList(cards){
  return cards.slice().sort((a, b) => {
    const ai = cardIsComplete(a) ? 1 : 0, bi = cardIsComplete(b) ? 1 : 0;
    return ai - bi || b.createdAt - a.createdAt;
  });
}

function normalizeBack(text){
  return String(text).replace(CHECK_KANJI_READING_RE, '$1').trim();
}

function findDuplicateCard(cards, back, exceptId){
  const key = normalizeBack(back);
  return cards.find(c => c.id !== exceptId && normalizeBack(c.back) === key) || null;
}

/* Highlight-to-save: tidy a passage the learner dragged across before it
   pre-fills a card's Japanese side. */
const QUICKSAVE_MAX = 120;

function cleanSelection(text){
  return String(text).replace(/\s+/g, ' ').trim().slice(0, QUICKSAVE_MAX);
}
