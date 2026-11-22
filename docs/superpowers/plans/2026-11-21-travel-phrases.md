# Travel Phrases Section Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a "Travel" tab: multiple-choice rounds on the Japanese a visitor hears and says across seven situations, N5–N1, with recorded audio for staff lines.

**Architecture:** Item data lives in `js/travel-data.js` and pure logic in `js/travel.js` (filtering, rounds, the qid scheme), both loaded by the node tests. The tab UI is DOM-only code in `js/travel-ui.js`. Spaced repetition reuses `recordResult`/`boxWeight` with `travel-<id>` keys in `PROGRESS.seen`. Audio is pre-recorded MP3 in `audio/travel/`, made through the connected ElevenLabs account.

**Tech Stack:** Plain browser scripts with globals, `node --test` with `tests/load.js`, ElevenLabs via its connected tools.

**Spec:** `docs/superpowers/specs/2026-11-21-flashcards-and-travel-phrases-design.md` (part 3)

**Depends on:** the flashcards plan's Task 5 (`markQuickSave`) for highlight-to-save in travel feedback. If travel ships first, skip that one call and add it later.

## Global Constraints

- Plain scripts with globals; new files go in `index.html` before `js/app.js`. Non-DOM files also go in `FILES` in `tests/load.js`.
- Item ids are stable and append-only; never reorder, renumber or delete items.
- Furigana inline as `漢字（かな）`.
- Situations, with exactly these keys and labels: `eat` "Eating out", `shop` "Shops & konbini", `move` "Getting around", `hotel` "Hotels", `sight` "Sightseeing", `trouble` "Problems", `talk` "Small talk".
- Levels 5…1 (N5…N1). Spread weighted toward N5–N3.
- Types: `meaning` (hear a staff line, pick its English meaning), `reply` (hear a staff line, pick the Japanese reply), `say` (read an English situation, pick the Japanese to say). Types `meaning` and `reply` have audio; `say` has none.
- For `meaning` and `reply`, the staff line's Japanese stays hidden until the learner answers.
- Uncertain items carry `unverified: true` and show an "unverified" tag; they are still included in rounds.
- Audio: voice "Alice" `Xb7hH8MSUJpSbSDYk0k2`, model `eleven_v3`, recorded at normal speed. Playback is 0.7× by default with a "Normal speed" (1.0×) control. **Ask the learner before generating, stating the clip count.** Generation uses ElevenLabs credits.
- Travel answers do not go into `PROGRESS.history`, `dailyLog`, streaks or lesson unlocks (decided here: the History tab resolves qids through `qByQid`, which knows no travel ids).
- Tests: `node --test tests/*.test.js` stays green after every task.

## Review Focus

1. **A filter that matches no items** (e.g. Hotels + N1 before content exists) must say so, not start an empty round → Task 2 test `empty filter gives no ids` and the empty-state step in Task 3.
2. **A missing or failed audio file** must show "Audio unavailable" and reveal the Japanese, keeping the question answerable → Task 3 browser check.
3. **Choice order**: answers are stored at a fixed index, so display order must be shuffled or every answer sits in the same slot → Task 2 test `display order is a permutation that moves the answer`.
4. **Deselecting every situation or level chip** must disable Start, not crash → Task 3 browser check.
5. **Leaving the tab while audio plays** must stop it → Task 3 (`setTab` stops travel audio).

---

### Task 1: Data format, validation, and the first items

**Files:**
- Create: `js/travel-data.js`
- Modify: `index.html`, `tests/load.js` (add `'travel-data.js'`)
- Test: `tests/travel-data.test.js`

**Interfaces:**
- Produces:
  - `TRAVEL_SITUATIONS`: an array of `{key, label}` in the order listed above.
  - `TRAVEL_ITEMS`: an array of items:
    ```
    { id: 'eat-001',            // '<situation>-<3 digits>', append-only
      sit: 'eat', level: 4,     // 5..1
      type: 'meaning'|'reply'|'say',
      jp: '…',                  // meaning/reply: the staff line. say: omitted
      prompt: '…',              // say only: English situation, e.g. "You want to ask where the station is."
      en: '…',                  // English meaning of jp (meaning/reply) or of the correct choice (say)
      choices: ['…','…','…','…'], // exactly 4, unique. meaning: English; reply/say: Japanese
      a: 0,                     // index of the correct choice
      note: '…',                // the key word or set phrase, and when you hear or say it
      audio: 'audio/travel/eat-001.mp3', // meaning/reply only
      unverified: true }        // optional
    ```
  - In `reply` items, `note` also explains the meaning of the correct reply.

- [ ] **Step 1: Write the failing tests** in `tests/travel-data.test.js`

```js
const test=require('node:test'); const assert=require('node:assert/strict');
const {loadApp}=require('./load.js'); const app=loadApp();
const items=JSON.parse(app.run('JSON.stringify(TRAVEL_ITEMS)'));
const sits=JSON.parse(app.run('JSON.stringify(TRAVEL_SITUATIONS.map(s=>s.key))'));

test('situations are the seven agreed keys', ()=> assert.deepEqual(sits,['eat','shop','move','hotel','sight','trouble','talk']));
test('every item is well formed', ()=>{
  const ids=new Set();
  for(const it of items){
    assert.match(it.id,/^(eat|shop|move|hotel|sight|trouble|talk)-\d{3}$/, it.id);
    assert.ok(!ids.has(it.id), 'duplicate '+it.id); ids.add(it.id);
    assert.equal(it.id.split('-')[0], it.sit, it.id+' prefix matches sit');
    assert.ok([1,2,3,4,5].includes(it.level), it.id);
    assert.ok(['meaning','reply','say'].includes(it.type), it.id);
    assert.equal(it.choices.length,4,it.id); assert.equal(new Set(it.choices).size,4,it.id);
    assert.ok(Number.isInteger(it.a)&&it.a>=0&&it.a<4, it.id);
    assert.ok(it.en && it.note, it.id);
    if(it.type==='say'){ assert.ok(it.prompt && !it.audio && !it.jp, it.id); }
    else { assert.ok(it.jp, it.id); assert.equal(it.audio,`audio/travel/${it.id}.mp3`, it.id); }
    if('unverified' in it) assert.equal(typeof it.unverified,'boolean', it.id);
  }
});
```

- [ ] **Step 2: Run** `node --test tests/travel-data.test.js`. Expected: FAIL, `TRAVEL_ITEMS is not defined`.
- [ ] **Step 3: Create `js/travel-data.js`** with `TRAVEL_SITUATIONS` and the first **25 `eat` items**. The content rules below apply to every content task.
- [ ] **Step 4: Run** `node --test tests/*.test.js`. Expected: all pass.
- [ ] **Step 5: Commit** `git add js/travel-data.js index.html tests/load.js tests/travel-data.test.js && git commit -m "Add travel phrase data format and the eating-out items"`

**Content rules (Tasks 1, 4, 5 and 6):**
- **About 25 items per situation:** roughly 7 at N5, 7 at N4, 6 at N3, 3 at N2 and 2 at N1, with at least 8 `meaning`, 8 `reply` and 6 `say`.
- **What each level means:**
  - N5–N4: plain polite Japanese you'd say yourself, plus short staff questions.
  - N3–N2: set service keigo (お召し上がりですか, 温めますか, お持ちですか).
  - N1: the most formal service speech, and longer announcements.
- **Cover the situation, not just one exchange.** Eating out, for example, covers ordering, ticket machines, allergies, the bill, eat-in or takeaway, and izakaya, not only the till. Use the spec's situation lists.
- **Real language only:** phrases staff and visitors actually use today. If you're unsure a line is natural, mark it `unverified: true`. Keep those few, and drop a line you seriously doubt rather than flag it.
- **Plausible wrong choices:** real phrases from the same situation, or replies to a different question. Never filler.
- **Notes:** each note names the key word or set phrase and when you'd hear or say it.

---

### Task 2: Round logic

**Files:**
- Create: `js/travel.js` (add to `index.html` and `tests/load.js` after `travel-data.js`)
- Modify: `js/storage.js` (`defaultProgress` gains `travelPrefs: {situations:['eat'], levels:[5,4]}`; `loadProgress` fills it in if missing)
- Test: `tests/travel.test.js`

**Interfaces:**
- Consumes: `TRAVEL_ITEMS`; `boxWeight(qid)`, `recordResult(qid, correct)`, `weightedSample` (`js/conjugation.js`); `shuffle(arr, rand)` (`js/storage.js`).
- Produces:
  - `travelQid(id) -> 'travel-' + id`
  - `travelItem(id) -> item | undefined`
  - `travelIdsFor(situations: string[], levels: number[]) -> string[]`: ids of items matching both filters, in data order.
  - `TRAVEL_ROUND_SIZE = 10`
  - `buildTravelRound(ids, size = TRAVEL_ROUND_SIZE) -> string[]`: `weightedSample(ids, id => boxWeight(travelQid(id)), size)`.
  - `travelChoiceOrder(item, rand = Math.random) -> number[]`: a shuffled permutation of `[0,1,2,3]`. Display position `i` shows `item.choices[order[i]]`.
  - `recordTravelResult(id, correct) -> void`: `recordResult(travelQid(id), correct)`.

- [ ] **Step 1: Write the failing tests**

```js
const test=require('node:test'); const assert=require('node:assert/strict');
const {loadApp}=require('./load.js');
const j=(app,e)=>JSON.parse(app.run(`JSON.stringify(${e})`));

test('filters by situation and level', ()=>{
  const app=loadApp();
  const ids=j(app,"travelIdsFor(['eat'],[5])");
  assert.ok(ids.length>0);
  assert.ok(ids.every(id=>{const it=j(app,`travelItem('${id}')`); return it.sit==='eat'&&it.level===5;}));
});
test('empty filter gives no ids', ()=>{
  const app=loadApp();
  assert.deepEqual(j(app,"travelIdsFor([],[5,4])"),[]);
  assert.deepEqual(j(app,"buildTravelRound([])"),[]);
});
test('round is capped and has no repeats', ()=>{
  const app=loadApp();
  const r=j(app,"buildTravelRound(travelIdsFor(['eat'],[5,4,3,2,1]))");
  assert.equal(r.length,10); assert.equal(new Set(r).size,10);
});
test('display order is a permutation that moves the answer', ()=>{
  const app=loadApp();
  const it="TRAVEL_ITEMS[0]";
  const seen=new Set();
  for(let i=0;i<40;i++){ const o=j(app,`travelChoiceOrder(${it})`); assert.deepEqual([...o].sort(),[0,1,2,3]); seen.add(o.indexOf(app.run(`${it}.a`))); }
  assert.ok(seen.size>1);
});
test('results go to seen under travel- keys and a miss resets the box', ()=>{
  const app=loadApp();
  app.run("recordTravelResult('eat-001',true); recordTravelResult('eat-001',false)");
  assert.equal(app.run("PROGRESS.seen['travel-eat-001'].box"),1);
  assert.equal(app.run("PROGRESS.seen['travel-eat-001'].count"),2);
});
```

- [ ] **Step 2: Run** `node --test tests/travel.test.js`. Expected: FAIL, `travelIdsFor is not defined`.
- [ ] **Step 3: Implement** the Produces list, plus the `travelPrefs` default and fill-in.
- [ ] **Step 4: Run** `node --test tests/*.test.js`. Expected: all pass.
- [ ] **Step 5: Commit** `git add js/travel.js js/storage.js index.html tests/load.js tests/travel.test.js && git commit -m "Add travel round logic"`

---

### Task 3: Travel tab UI and playback

**Files:**
- Create: `js/travel-ui.js` (DOM only; add to `index.html` before `js/app.js`; not in `tests/load.js`)
- Modify: `index.html` (tab button `<button data-tab="travel">Travel</button>` after Reading)
- Modify: `js/app.js` (`render()` routes `'travel'` to `renderTravel()`; `setTab` calls `stopTravelAudio()` when leaving `'travel'`, next to the existing `stopReadingAudio()` call)
- Modify: `css/styles.css` (chips, play controls, the unverified tag)

**Interfaces:**
- Consumes: Task 2; `withRetry` (`js/session.js`); `escapeHtml`, `saveProgress`, `main`; `markQuickSave(areaEl, sourceId)` from the flashcards plan, called only if `typeof markQuickSave === 'function'`.
- Produces: `renderTravel()`, `stopTravelAudio()`; state `travelRound: null | {seq: string[], idx: number, answers: {[id]: boolean}, order: number[]}`.

Behaviour:
- **Setup view:**
  - Situation chips (multi-select, labels from `TRAVEL_SITUATIONS`) and level chips N5–N1 (multi-select).
  - Selections save to `PROGRESS.travelPrefs` and call `saveProgress()`.
  - Shows "N questions match". **Start** is disabled when nothing matches or a chip group is empty, with the message "No questions match. Pick more situations or levels."
- **Question view:**
  - Meta line: "<situation label> · N<level> · listening|speaking · Question k of n". Add an "unverified" tag when `item.unverified`.
  - `meaning`/`reply`: "The staff member says:", a **▶ Play** button (`new Audio(item.audio)` at `playbackRate = 0.7`) and a **Normal speed** button (1.0). On an audio `error`, or `play()` rejecting, show "Audio unavailable" and reveal `item.jp`.
  - `say`: show `item.prompt`.
  - Four choice buttons (reuse `.choice`) in `travelChoiceOrder` order.
- **On answer:**
  - Lock the choices, marking correct and incorrect the same way as `lockChoices`. Call `recordTravelResult` once per item per round (only the first answer counts, matching the quiz's Try again rule), then `saveProgress()`.
  - Feedback in `#travelFeedback`: `item.jp` for listening items, `item.en`, the correct choice and `item.note`. Then `markQuickSave(feedbackEl, travelQid(id))`.
  - **Next** advances. **Try again** uses `travelRound.seq = withRetry(seq, idx, id)` and advances.
- **End view:** score, the missed items (jp or prompt, the correct choice, en), and **New round** and **Change situations** buttons.

- [ ] **Step 1: Implement** `js/travel-ui.js` and the wiring above.
- [ ] **Step 2: Run** `node --test tests/*.test.js`. Expected: all pass.
- [ ] **Step 3: Check in the browser** (preview `site`):
  - chips save and survive a reload;
  - Start is disabled when nothing matches;
  - a round of 10 runs: listening items hide the Japanese until you answer;
  - because no audio exists yet, Play shows "Audio unavailable" and reveals the Japanese;
  - Try again requeues an item;
  - the end screen lists misses;
  - leaving the tab stops audio;
  - highlighting in the feedback saves a card (if the flashcards plan has landed);
  - the layout holds at 375px;
  - the console shows no errors.
- [ ] **Step 4: Commit** `git add js/travel-ui.js js/app.js index.html css/styles.css && git commit -m "Add the Travel tab"`

---

### Task 4: Content: shops and getting around

**Files:** Modify `js/travel-data.js` (append about 25 `shop` and 25 `move` items).

- [ ] **Step 1:** Append the items, following the content rules in Task 1.
- [ ] **Step 2: Run** `node --test tests/*.test.js`. Expected: all pass.
- [ ] **Step 3: Commit** `git add js/travel-data.js && git commit -m "Add shop and getting-around travel phrases"`

### Task 5: Content: hotels, sightseeing and problems

**Files:** Modify `js/travel-data.js` (append about 25 each of `hotel`, `sight` and `trouble`).

- [ ] **Step 1:** Append the items, following the content rules in Task 1.
- [ ] **Step 2: Run** `node --test tests/*.test.js`. Expected: all pass.
- [ ] **Step 3: Commit** `git add js/travel-data.js && git commit -m "Add hotel, sightseeing and problem travel phrases"`

### Task 6: Content: small talk, plus coverage check

**Files:** Modify `js/travel-data.js` (append about 25 `talk` items); Test: `tests/travel-data.test.js`.

- [ ] **Step 1: Write the coverage test** (append)

```js
test('coverage across situations, levels and types', ()=>{
  assert.ok(items.length>=150 && items.length<=210, 'total '+items.length);
  for(const s of sits){
    const own=items.filter(i=>i.sit===s);
    assert.ok(own.length>=20, s+' has '+own.length);
    for(const t of ['meaning','reply','say']) assert.ok(own.some(i=>i.type===t), s+' lacks '+t);
  }
  const lowShare=items.filter(i=>i.level>=3).length/items.length;
  assert.ok(lowShare>=0.6, 'N5–N3 share '+lowShare);
  assert.ok(items.some(i=>i.level===1), 'has N1 items');
  assert.ok(items.filter(i=>i.unverified).length <= items.length*0.15, 'too many unverified');
});
```

- [ ] **Step 2: Run** `node --test tests/travel-data.test.js`. Expected: FAIL (the `talk` situation has no items).
- [ ] **Step 3:** Append the `talk` items, following the content rules in Task 1.
- [ ] **Step 4: Run** `node --test tests/*.test.js`. Expected: all pass.
- [ ] **Step 5: Commit** `git add js/travel-data.js tests/travel-data.test.js && git commit -m "Add small-talk travel phrases and a coverage check"`

---

### Task 7: Record the audio

> **Status (2026-11-22): deferred.** Tasks 1–6 are shipped. No clips are recorded yet (`node tools/list-travel-audio.js` reports 123 missing). Until they are, listening items fall back to "Audio unavailable" and show the Japanese when Play is pressed, so every question is still answerable. Do not add the Step 4 existence test until the clips exist, or the suite goes red.

**Files:**
- Create: `tools/list-travel-audio.js` (node script: loads the app with `tests/load.js` and prints `id<TAB>jp` for every `meaning`/`reply` item whose `audio` file is missing, plus a final count)
- Create: `audio/travel/*.mp3`
- Test: `tests/travel-data.test.js`

- [ ] **Step 1: Run** `node tools/list-travel-audio.js`. Expected: one line per listening item and a count (about 115).
- [ ] **Step 2: Ask the learner before recording.** Say how many clips will be made and that recording uses ElevenLabs credits. Stop until they say yes.
- [ ] **Step 3: Record** each missing clip through the connected ElevenLabs tools.
  - Load the speech tool's schema with ToolSearch first.
  - Use voice `Xb7hH8MSUJpSbSDYk0k2`, model `eleven_v3` and normal speed.
  - The text is `item.jp` with the readings removed (use `stripReadings` from `js/conj-reference.js`), so the voice doesn't read the brackets.
  - Save each clip to `audio/travel/<id>.mp3`.
- [ ] **Step 4: Add the existence test**

```js
const fs=require('fs'), path=require('path');
test('every listening item has its recorded audio file', ()=>{
  for(const it of items.filter(i=>i.audio))
    assert.ok(fs.existsSync(path.join(__dirname,'..',it.audio)), 'missing '+it.audio);
});
```

- [ ] **Step 5: Run** `node --test tests/*.test.js` and `node tools/list-travel-audio.js`. Expected: all tests pass, and the script reports 0 missing.
- [ ] **Step 6: Check in the browser** that several clips play slowly by default and at normal speed with the button.
- [ ] **Step 7: Commit** `git add tools/list-travel-audio.js audio/travel tests/travel-data.test.js && git commit -m "Record travel phrase audio"`

---

## Self-review notes

- **Spec coverage, part 3:**
  - situations, levels and the three types: Tasks 1, 2 and 4–6;
  - Japanese hidden until answered, feedback content, Next and Try again, the end summary: Task 3;
  - chips with remembered selection: Tasks 2 and 3;
  - unverified tag: Tasks 1 and 3, plus the cap in Task 6;
  - audio voice and model, slow default with a normal-speed button, the ask-first rule, the unavailable fallback: Tasks 3 and 7;
  - about 150–200 items, weighted to N5–N3: Task 6;
  - highlight-to-save in the feedback: Task 3.
- **History:** travel answers are left out of History, settled in Global Constraints.
