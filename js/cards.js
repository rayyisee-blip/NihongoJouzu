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

function migrateNotesToCards(progress, now){
  if(progress.notesMigrated) return 0;
  if(!Array.isArray(progress.cards)) progress.cards = [];
  const notes = Array.isArray(progress.notes) ? progress.notes : [];
  notes.forEach(note => progress.cards.push(newCard('', note.text, note.createdAt || now)));
  progress.notesMigrated = true;
  return notes.length;
}

function cardIsComplete(card){
  return card.front.trim() !== '' && card.back.trim() !== '';
}
