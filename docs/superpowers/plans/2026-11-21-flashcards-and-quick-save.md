# Flashcards and Highlight-to-Save Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the Notes tab with self-graded English→Japanese flashcards, migrate existing notes into cards, and let the learner save a card by highlighting words in any revealed answer without leaving the question.

**Architecture:** Pure card logic (creation, migration, scheduling, search, duplicates) lives in a new `js/cards.js` that the node tests load. The Flashcards tab UI replaces `renderNotes` in `js/app.js`. Highlight-to-save is DOM-only code in a new `js/quick-save.js`, attached to answer areas marked `data-quicksave`. Scheduling state lives on each card, so card reviews never touch `PROGRESS.seen`.

**Tech Stack:** Plain browser scripts with globals (no build, no modules), `node --test` with `tests/load.js` (node:vm).

**Spec:** `docs/superpowers/specs/2026-11-21-flashcards-and-travel-phrases-design.md` (parts 1 and 2)

## Global Constraints

- Plain scripts with globals; every new file is added to `index.html` (before `js/app.js`) and, if it has no DOM code at load time, to `FILES` in `tests/load.js`.
- All saved state goes in `PROGRESS` and is persisted with `saveProgress()`.
- Card front = English, back = Japanese, exactly as typed or selected; no automatic furigana.
- The learner grades themselves; the app never compares typed text with the back.
- Migration must never lose note text; `PROGRESS.notes` stays in the save after migration.
- Saving a card from a question must not re-render `main`, change `quizState` or `capstoneState`, or alter the score.
- Card reviews must not write to `PROGRESS.seen`, `PROGRESS.history` or `PROGRESS.dailyLog`.
- Tests: `node --test tests/*.test.js` must stay green after every task.
- Works at phone width.

## Review Focus

1. **A restored backup made before this change** (has `notes`, no `cards`) must migrate the same way as a normal load → Task 1 test `migrates a restored backup` and the `importBackup` hook in Task 1.
2. **Running migration twice** (reload, or a second device syncing) must not duplicate cards → Task 1 test `migration runs once`.
3. **Whitespace-only or very long selections** (a drag that catches a newline or a whole paragraph) → Task 4 test for `cleanSelection`.
4. **Pressing Next or Try again with the quick-save form open** should simply discard the form, not throw → Task 5 manual check step.
5. **A study round when every card is incomplete, or there are no cards** must show a message, not an empty card → Task 3 test `buildCardRound skips incomplete cards` and the empty-state step in Task 3.

---

### Task 1: Card model and notes migration

**Files:**
- Create: `js/cards.js`
- Modify: `js/storage.js` (`defaultProgress`, end of `loadProgress`, `importBackup`)
- Modify: `index.html` (add `<script src="js/cards.js"></script>` after `js/history.js`)
- Modify: `tests/load.js` (append `'cards.js'` to `FILES`)
- Test: `tests/cards.test.js`

**Interfaces:**
- Produces:
  - `newCard(front: string, back: string, now: number, source?: string) -> {id, front, back, createdAt, box:1, count:0, correct:0, source?}`; `front` and `back` trimmed; `id` unique (same scheme as notes: `String(now) + random 5 chars`).
  - `migrateNotesToCards(progress, now) -> number`: if `progress.notesMigrated` is true, returns 0 and changes nothing. Otherwise, for each entry in `progress.notes` (an array) pushes `newCard('', note.text, note.createdAt || now)` into `progress.cards` (created if missing), sets `progress.notesMigrated = true`, returns the number of cards added. Never modifies `progress.notes`.
  - `cardIsComplete(card) -> boolean`: both `front` and `back` non-empty after trim.
  - `defaultProgress()` gains `cards: []` and `notesMigrated: false`.

- [ ] **Step 1: Write the failing tests** in `tests/cards.test.js`

```js
const test=require('node:test'); const assert=require('node:assert/strict');
const {loadApp}=require('./load.js');
const j=(app,e)=>JSON.parse(app.run(`JSON.stringify(${e})`));

test('newCard trims both sides and starts in box 1', ()=>{
  const app=loadApp();
  const c=j(app,`newCard('  letter ', ' 手紙（てがみ） ', 1000)`);
  assert.equal(c.front,'letter'); assert.equal(c.back,'手紙（てがみ）');
  assert.equal(c.box,1); assert.equal(c.count,0); assert.equal(c.createdAt,1000);
});
test('migrates each note to a card with text on the back', ()=>{
  const app=loadApp();
  app.run(`PROGRESS.notes=[{id:'a',text:'食べる = eat',createdAt:5},{id:'b',text:'line1\\nline2',createdAt:6}]`);
  assert.equal(app.run(`migrateNotesToCards(PROGRESS, 9)`),2);
  const cards=j(app,'PROGRESS.cards');
  assert.deepEqual(cards.map(c=>[c.front,c.back,c.createdAt]),[['','食べる = eat',5],['','line1\nline2',6]]);
  assert.equal(j(app,'PROGRESS.notes').length,2, 'notes are kept');
});
test('migration runs once', ()=>{
  const app=loadApp();
  app.run(`PROGRESS.notes=[{id:'a',text:'x',createdAt:1}]`);
  app.run(`migrateNotesToCards(PROGRESS, 2)`);
  assert.equal(app.run(`migrateNotesToCards(PROGRESS, 3)`),0);
  assert.equal(j(app,'PROGRESS.cards').length,1);
});
test('migrates a restored backup that has notes but no cards', ()=>{
  const app=loadApp();
  app.run(`PROGRESS=Object.assign(defaultProgress(), {notes:[{id:'n',text:'駅',createdAt:4}]}); delete PROGRESS.cards; PROGRESS.notesMigrated=false;`);
  app.run(`migrateNotesToCards(PROGRESS, 5)`);
  assert.equal(j(app,'PROGRESS.cards')[0].back,'駅');
});
test('cardIsComplete needs both sides', ()=>{
  const app=loadApp();
  assert.equal(app.run(`cardIsComplete(newCard('','駅',1))`),false);
  assert.equal(app.run(`cardIsComplete(newCard('station','駅',1))`),true);
});
```

- [ ] **Step 2: Run** `node --test tests/cards.test.js`. Expected: FAIL, `newCard is not defined`.

- [ ] **Step 3: Implement** `newCard`, `migrateNotesToCards` and `cardIsComplete` in `js/cards.js`. Add `cards: []` and `notesMigrated: false` to `defaultProgress()`. At the end of `loadProgress()` (after the existing notes normalisation) add `if(!Array.isArray(PROGRESS.cards)) PROGRESS.cards = []; migrateNotesToCards(PROGRESS, Date.now());`. Apply the same two lines in `importBackup` after `PROGRESS = Object.assign(...)`, before `saveProgress()`. Add the script tag and the `FILES` entry.

- [ ] **Step 4: Run** `node --test tests/*.test.js`. Expected: all pass.

- [ ] **Step 5: Commit** `git add js/cards.js js/storage.js index.html tests/load.js tests/cards.test.js && git commit -m "Add flashcard model and migrate notes into cards"`

---

### Task 2: Card scheduling, search and duplicates

**Files:**
- Modify: `js/cards.js`
- Test: `tests/cards.test.js`

**Interfaces:**
- Consumes: `newCard`, `cardIsComplete` (Task 1); `weightedSample(items, weightFn, count)` (`js/conjugation.js`); `CHECK_KANJI_READING_RE` (`js/answer-check.js`).
- Produces:
  - `cardWeight(card) -> number`: `6` when `count === 0`, else `Math.max(1, 6 - box)` (same curve as `boxWeight`).
  - `recordCardResult(card, knew: boolean, now: number) -> void`: `count += 1`; if knew, `correct += 1` and `box = min(5, box + 1)`; else `box = 1`; sets `lastReviewed = now`.
  - `CARD_ROUND_SIZE = 10`.
  - `buildCardRound(cards, size = CARD_ROUND_SIZE) -> string[]` (card ids): only complete cards, sampled with `weightedSample` by `cardWeight`, at most `size`.
  - `searchCards(cards, query) -> card[]`: case-insensitive substring match on front or back; empty query returns all.
  - `sortCardsForList(cards) -> card[]`: incomplete cards first, then newest `createdAt` first. Returns a new array.
  - `normalizeBack(text) -> string`: trims and strips readings, `手紙（てがみ）` → `手紙`.
  - `findDuplicateCard(cards, back, exceptId?) -> card | null`: first card whose `normalizeBack(back)` equals the given one, ignoring `exceptId`.

- [ ] **Step 1: Write the failing tests** (append to `tests/cards.test.js`)

```js
test('a missed card drops to box 1 and weighs more than a known one', ()=>{
  const app=loadApp();
  app.run(`var a=newCard('eat','食べる',1), b=newCard('drink','飲む',1);
           recordCardResult(a,true,2); recordCardResult(a,true,3); recordCardResult(b,false,2);`);
  assert.equal(app.run('a.box'),3); assert.equal(app.run('b.box'),1);
  assert.ok(app.run('cardWeight(b) > cardWeight(a)'));
  assert.equal(app.run('cardWeight(newCard("x","y",1))'),6);
});
test('buildCardRound skips incomplete cards and caps the size', ()=>{
  const app=loadApp();
  app.run(`var cs=[newCard('','駅',1)]; for(let i=0;i<15;i++) cs.push(newCard('w'+i,'語'+i,1));`);
  const ids=j(app,'buildCardRound(cs)');
  assert.equal(ids.length,10);
  assert.ok(!ids.includes(app.run('cs[0].id')));
  assert.deepEqual(j(app,"buildCardRound([newCard('','駅',1)])"),[]);
});
test('search matches either side, case-insensitively', ()=>{
  const app=loadApp();
  app.run(`var cs=[newCard('Station','駅',1), newCard('letter','手紙（てがみ）',2)];`);
  assert.deepEqual(j(app,"searchCards(cs,'station').map(c=>c.back)"),['駅']);
  assert.deepEqual(j(app,"searchCards(cs,'てがみ').map(c=>c.front)"),['letter']);
  assert.equal(app.run("searchCards(cs,'').length"),2);
});
test('incomplete cards sort to the top, then newest first', ()=>{
  const app=loadApp();
  app.run(`var cs=[newCard('a','A',1), newCard('','B',2), newCard('c','C',3)];`);
  assert.deepEqual(j(app,'sortCardsForList(cs).map(c=>c.back)'),['B','C','A']);
});
test('duplicates match with or without the reading', ()=>{
  const app=loadApp();
  app.run(`var cs=[newCard('letter','手紙（てがみ）',1)];`);
  assert.equal(app.run("findDuplicateCard(cs,' 手紙 ').front"),'letter');
  assert.equal(app.run("findDuplicateCard(cs,'手紙',cs[0].id)"),null);
});
```

- [ ] **Step 2: Run** `node --test tests/cards.test.js`. Expected: FAIL, `recordCardResult is not defined`.
- [ ] **Step 3: Implement** the Produces list in `js/cards.js`.
- [ ] **Step 4: Run** `node --test tests/*.test.js`. Expected: all pass.
- [ ] **Step 5: Commit** `git add js/cards.js tests/cards.test.js && git commit -m "Add flashcard scheduling, search and duplicate checks"`

---

### Task 3: Flashcards tab (manage and study)

**Files:**
- Modify: `index.html` (tab button `data-tab="notes">Notes` → `data-tab="flashcards">Flashcards`)
- Modify: `js/app.js`: replace the "MY NOTES" block (`notesSearchQuery`, `formatNoteDate`, `renderNotesList`, `renderNotes`, about lines 1150–1243); `render()` routes `'flashcards'` to `renderFlashcards()`; the hero button (`heroNotesBtn`) reads "Open my flashcards" and calls `setTab('flashcards')`.
- Modify: `css/styles.css` (styles for the card face and study buttons; reuse `.card`, `.card-inner`, `.section-title`, `.primary`, `.ghost`, `.feedback-note`)

**Interfaces:**
- Consumes: everything in Tasks 1–2; `withRetry(seq, idx, item, gap)` (`js/session.js`); `escapeHtml`, `saveProgress`, `main`.
- Produces: `renderFlashcards()`; module state `cardSearchQuery: string`, `cardStudy: null | {seq: string[], idx: number, answered: {[id]: boolean}, typed: string, flipped: boolean}`.

UI behaviour (from the spec; markup and styling follow the existing cards):

- **Manage view** (when `cardStudy` is null): title "My Flashcards"; a **Study** button showing the number of complete cards, disabled with the text "Add a card with both sides to start studying" when there are none; the search box (filters with `searchCards`); an "Add a card" form with Front (English) and Back (Japanese) inputs and **Save card**, which warns with `findDuplicateCard` ("You already have a card for 手紙") but still saves on a second press; the list from `sortCardsForList(searchCards(...))`. Each row shows front, back and Edit/Delete. Incomplete rows show a "Needs a front" or "Needs a back" tag. **Edit** swaps the row to two inputs with Save/Cancel and sets `updatedAt`. **Delete** asks `confirm('Delete this card?')`.
- **Study view**: `seq = buildCardRound(PROGRESS.cards)`. Card face shows front, a text box "Type the Japanese…", and **Flip** (allowed with nothing typed). After flipping: back, "You typed: …" (or "You didn't type anything"), **✓ I knew it** and **✗ Missed it**. On the first answer of a card in this round call `recordCardResult(card, knew, Date.now())` and `saveProgress()`. Repeats in the same round don't record. On Missed, `seq = withRetry(seq, idx, id)`. Then advance. End screen: known and missed counts, the missed cards listed front → back, buttons **Study again** and **Back to cards**.
- Header line during study: "Card N of M".

- [ ] **Step 1: Replace the notes block and wire the tab** as above.
- [ ] **Step 2: Run** `node --test tests/*.test.js`. Expected: all pass (no UI tests; this guards against breaking the loaded files).
- [ ] **Step 3: Check in the browser** (preview server `site` in `.claude/launch.json`). Reload and confirm each:
  - existing notes appear as "Needs a front" cards;
  - adding a card works, and the duplicate warning shows;
  - edit and delete work, and delete asks first;
  - a study round shows English first, then Flip, then the grade buttons;
  - a missed card reappears within the round;
  - with no complete cards, the Study button is disabled with its message;
  - the layout holds at 375px width;
  - the console shows no errors.
- [ ] **Step 4: Commit** `git add index.html js/app.js css/styles.css && git commit -m "Replace the Notes tab with self-graded flashcards"`

---

### Task 4: Selection cleanup helper

**Files:**
- Modify: `js/cards.js`
- Test: `tests/cards.test.js`

**Interfaces:**
- Produces: `cleanSelection(text) -> string`: collapses runs of whitespace (including newlines) to one space, trims, and cuts to `QUICKSAVE_MAX = 120` characters. Returns `''` for whitespace-only input.

- [ ] **Step 1: Write the failing test**

```js
test('cleanSelection tidies what the learner dragged across', ()=>{
  const app=loadApp();
  assert.equal(app.run("cleanSelection('  手紙（てがみ）\\n を ')"),'手紙（てがみ） を');
  assert.equal(app.run("cleanSelection(' \\n\\t ')"),'');
  assert.equal(app.run("cleanSelection('あ'.repeat(200)).length"),120);
});
```

- [ ] **Step 2: Run** `node --test tests/cards.test.js`. Expected: FAIL, `cleanSelection is not defined`.
- [ ] **Step 3: Implement** `cleanSelection` and `QUICKSAVE_MAX` in `js/cards.js`.
- [ ] **Step 4: Run** `node --test tests/*.test.js`. Expected: all pass.
- [ ] **Step 5: Commit** `git add js/cards.js tests/cards.test.js && git commit -m "Add selection cleanup for highlight-to-save"`

---

### Task 5: Highlight-to-save in answer areas

**Files:**
- Create: `js/quick-save.js` (DOM only; add to `index.html` before `js/app.js`; **not** added to `tests/load.js`)
- Modify: `js/app.js`:
  - after `lockChoices` writes `#feedbackArea`, call `markQuickSave(document.getElementById('feedbackArea'), q.qid)`;
  - same after the typed/conjugation feedback writes `#feedbackArea` (about line 438), with `qid`;
  - after the capstone reveal writes `#capAnswerArea` (about line 583), with `'cap-' + lessonNum + '-' + idx` or the sentence's existing key;
  - call `initQuickSave()` once in `bootProgress()`.
- Modify: `css/styles.css` (floating button, inline form)

**Interfaces:**
- Consumes: `newCard`, `findDuplicateCard`, `cleanSelection` (Tasks 1, 2, 4); `PROGRESS`, `saveProgress`, `escapeHtml`.
- Produces:
  - `initQuickSave() -> void`: installs one document-level listener (`mouseup` and `touchend`, plus `selectionchange` debounced about 150 ms). When the current selection is non-empty after `cleanSelection` and lies entirely inside one element with a `data-quicksave` attribute, it shows a floating **"＋ Flashcard"** button near the selection's bounding rect. Otherwise it hides it.
  - `markQuickSave(areaEl, sourceId: string) -> void`: sets `areaEl.dataset.quicksave = sourceId` and appends a small "＋ Flashcard" link (touch-screen fallback) that opens the form with an empty back.
  - `openQuickSaveForm(areaEl, backText: string) -> void`: appends (or replaces) one inline form at the end of `areaEl`. Fields: Back (Japanese), pre-filled with `backText` and editable; Front (English), empty and focused. Buttons: **Save card** and **Cancel**. If `findDuplicateCard` finds a match, show "You already have a card for X" above the buttons; Save still saves. Save pushes `newCard(front, back, Date.now(), sourceId)` into `PROGRESS.cards`, calls `saveProgress()`, removes the form, and shows "Saved ✓" in place for about 1.5 s. Empty back or front: Save is disabled.
  - The form's inputs stop `keydown` propagation, so no quiz handler sees typing.

- [ ] **Step 1: Implement** `js/quick-save.js` and the `js/app.js` hooks above.
- [ ] **Step 2: Run** `node --test tests/*.test.js`. Expected: all pass.
- [ ] **Step 3: Check in the browser.** For each answer type (a lesson multiple-choice question, a typed-sentence multiple-choice question, a conjugation drill item and a sentence capstone):
  - select 手紙（てがみ） in the revealed answer and tap ＋ Flashcard; the form shows the Japanese pre-filled;
  - type the English and save; "Saved ✓" appears, and the question, its buttons and the round counter are unchanged;
  - press Next and confirm the round continues;
  - press Next with the form open and confirm the form is simply gone, with no console error;
  - open Flashcards and confirm the card is there;
  - confirm the fallback link opens an empty form;
  - selecting text outside answer areas shows no button;
  - repeat the save at 375px width.
- [ ] **Step 4: Commit** `git add js/quick-save.js js/app.js index.html css/styles.css && git commit -m "Save flashcards by highlighting words in a revealed answer"`

---

## Self-review notes

- Spec coverage. Part 1:
  - card shape: Task 1;
  - migration, kept notes, empty-side cards: Tasks 1 and 3;
  - self-grading, flip with nothing typed, missed cards return sooner and within the round: Tasks 2 and 3;
  - delete confirmation, search, tab rename, hero button: Task 3;
  - card reviews don't touch `seen` or history: global constraint and the Task 2 design.
- Spec coverage. Part 2:
  - selection inside answer areas with the Japanese pre-filled: Task 5;
  - fallback link, duplicate warning, no navigation: Task 5;
  - the travel feedback area is hooked up in the travel plan with the same `markQuickSave`.
