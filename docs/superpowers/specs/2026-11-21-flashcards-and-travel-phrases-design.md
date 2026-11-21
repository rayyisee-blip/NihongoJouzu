# Flashcards, quick-save from questions, and a travel phrases section

Date: 2026-11-21
Status: design, awaiting approval

Decided after the builder check: no native-speaker reviewer, so uncertain travel
lines ship with an "unverified" tag; audio is recorded through the connected
ElevenLabs account.

## Why

Three things get in the way of studying with NihongoJouzu today:

1. **Saving a word means losing your place.** While answering, the learner reads
   the model answer, spots words worth keeping, and wants to save them. Opening
   the Notes tab leaves the question and loses progress through the round, so
   the word doesn't get saved.
2. **Notes don't test you.** The Notes tab is a list of free-text cards. Reading
   them back doesn't help words stick. The learner wants to test themselves on
   the words they save.
3. **No practice for real situations in Japan.** The learner wants to cope as a
   visitor: ordering food, asking directions, talking to shopkeepers, and above
   all understanding what staff say ("eating in or taking away?", "do you need a
   bag?") and replying. Staff speak in polite, formal Japanese well above N5,
   even in simple situations.

## The three features, in build order

1. **Flashcards replace Notes.** Needed first: features 2 and 3 save into it.
2. **Highlight to save.** Saves a flashcard from any revealed answer without
   leaving the question.
3. **Travel phrases section.** Independent of 1 and 2 except that its answers
   can also be highlighted and saved. It can ship separately.

Each can be its own plan and commit series.

---

## 1. Flashcards (replaces Notes)

### What the learner said

- A card has **English on the front and Japanese on the back**. Testing means
  producing the Japanese from the English.
- Cards are mostly single words, sometimes short phrases.
- To study: **see the English, type the Japanese, flip, compare.**
- **The learner marks themselves** right or wrong. The app does not grade the
  typed answer, because a correct answer may be worded differently from the
  saved one.
- **Missed cards come back sooner**, and known cards show up less often.
- The Notes tab becomes the Flashcards tab (confirmed).
- Existing notes are kept and turned into cards (confirmed).
- No automatic furigana. The back shows exactly what was saved, e.g.
  `手紙（てがみ）` if the reading was included (confirmed).

### Behaviour

**Managing cards (the tab's main view)**

- Rename the tab from "Notes" to "Flashcards". The Today screen's "Open my notes"
  button becomes "Open my flashcards".
- Add a card by hand: two fields, Front (English) and Back (Japanese), and Save.
- A list of cards showing both sides, with Edit and Delete on each. Delete asks
  for confirmation (the current Notes delete is one click; cards carry study
  history, so a mistaken delete costs more).
- Keep the existing search box. It matches either side.
- A **Study** button starts a round. It shows how many cards are due, or the
  total if the builder doesn't track due dates.

**Studying (one round)**

1. A card shows its front (English) and a text box: "Type the Japanese…".
2. **Flip** reveals the back. Under it, "You typed: …" shows what was entered.
   Flipping with nothing typed is allowed, the same as "Skip & Show Model Answer"
   in the sentence capstones (my call).
3. Two buttons: **✓ I knew it** and **✗ Missed it**.
4. A missed card comes back later in the same round and is weighted to come up
   sooner in later rounds. A known card moves up and appears less often.
5. At the end, a short summary: how many known and missed, with the missed cards
   listed.

Round size: up to 10 cards, or all cards if there are fewer (my call; the
builder may adjust). The order is weighted toward cards that need practice,
using the same Leitner box idea the quiz uses (`boxWeight` and `recordResult` in
`js/conjugation.js`).

### Data

- A new array, `PROGRESS.cards`:
  `{id, front, back, createdAt, updatedAt?, source?}`. `source` optionally
  records where a card was saved from (a question id), and is never shown.
- Scheduling state lives either with each card (`box`, `count`, `correct`) or in
  `PROGRESS.seen` under a `card-<id>` key. **Builder's choice**, with one
  constraint: card reviews must not count as quiz questions anywhere (Today's
  "remaining" counts, lesson unlocks, History). Keeping it on the card is the
  simpler way to guarantee that.
- Saving goes through `saveProgress()` so cards sync and back up like
  everything else.

### Migrating existing notes

- On load, if `PROGRESS.notes` has entries and they haven't been migrated, turn
  each into a card with **the note's text on the back and an empty front**. Then
  record that migration ran, so it happens once.
- Keep `PROGRESS.notes` in the save after migration. Don't delete it (it's a
  fallback if anything goes wrong). The UI stops reading it.
- **A card with an empty side** shows in the list marked "Needs a front" (or
  "Needs a back"), sorted to the top, and is **left out of study rounds** until
  both sides are filled. (My call. Old notes were free text, possibly long or
  mixed, so the learner decides how to split each one.)
- Migration must never lose text. Tests cover the string-notes case that
  `loadProgress` already migrates into the array format.

---

## 2. Highlight to save (from inside a question)

### What the learner said

- The moment comes **after the answer is revealed**: reading the model answer or
  feedback and spotting words to keep.
- Chosen approach (option B in the mockup): **select words in the revealed
  answer**, and a small form appears with the **Japanese side already filled in**
  from the selection. The learner types the English and saves.
- Saving must **never leave the question or lose progress** in the round.

### Behaviour

- Works in every place the app shows a revealed answer:
  - multiple-choice feedback (`#feedbackArea`: lesson questions, generated
    questions, typed-sentence-turned-multiple-choice, conjugation drill);
  - sentence capstone model answers (`#capAnswerArea`);
  - travel phrase feedback (feature 3).
- Selecting text inside one of those areas shows a small **"＋ Flashcard"**
  button next to the selection. Tapping it opens an inline form under the
  answer:
  - Back (Japanese), pre-filled with the selected text exactly as shown,
    including any `（かな）` reading the learner included in the selection;
  - Front (English), empty and focused;
  - **Save card** and **Cancel**.
- Save adds the card, closes the form, and shows a brief "Saved" confirmation.
  The question, its answer, the Next / Try again buttons and the round's state
  are untouched.
- The pre-filled back can be edited before saving, e.g. to trim particles that
  got caught in the selection.
- **Fallback for touch screens** (my call): text selection on phones is fiddly,
  so each answer area also shows a small "＋ Flashcard" link that opens the same
  form with the Japanese side empty.
- If a card with the same back already exists, the form says so ("You already
  have a card for 手紙") but still allows saving (my call).
- Only selections inside the answer areas trigger the button, not elsewhere on
  the page.

---

## 3. Travel phrases section

### What the learner said

- A new section of phrases a visitor to Japan really needs.
- Practise **both** sides: **understanding what staff say** and **replying or
  asking yourself**.
- **Don't focus only on the eat-in/takeaway and bag examples.** Cover the full
  range of situations below (all confirmed):
  - **Eating out:** restaurants, ramen ticket machines, izakaya, cafés
  - **Convenience stores and shops:** bags, heating food, paying, sizes,
    tax-free
  - **Getting around:** trains and stations, IC cards, buses, taxis, asking
    directions
  - **Hotels:** check-in and check-out, luggage storage, requests at the front
    desk
  - **Sightseeing:** tickets, temples and shrines, photos, opening hours
  - **Problems:** lost items, feeling ill at a pharmacy, emergencies, "I don't
    understand"
  - **Small talk:** where you're from, thanking people, polite refusals
- Quiz style, levels **N5 to N1**.
- **Audio for the staff lines.**

### What the levels mean

Levels describe how hard the Japanese is, not how unusual the situation is. The
same convenience-store visit can appear at several levels:

- **N5–N4:** what you'd say yourself in plain polite Japanese (すみません、駅は
  どこですか), and short, simple staff questions (袋、要りますか).
- **N3–N2:** typical shop and restaurant service speech with set keigo phrases
  (店内でお召し上がりですか, 温めますか, ポイントカードはお持ちですか).
- **N1:** the most formal service language, and longer announcements: train
  platform and in-car announcements, hotel explanations of rules.

Spread: weighted toward N5–N3, with fewer N1 items, since that's what a visitor
meets most (my call). JLPT levels for phrases are approximate; nobody publishes
an official list. Assign them consistently by the grammar and vocabulary each
line uses.

### Question types

All multiple choice and graded by the app, like the rest of the quiz:

1. **What did they say?** Play a staff line and pick its meaning in English from
   four.
2. **How do you reply?** Play a staff line and pick the right reply in Japanese
   from four.
3. **What do you say?** Read a situation in English ("You want to ask where the
   station is") and pick the right Japanese from four.

For types 1 and 2, the staff line's Japanese is **hidden until the learner
answers**, because it's a listening test. After answering, the feedback shows
the Japanese line with readings, its English meaning, and a short note on the key
word or set phrase (e.g. 温める = to heat up; heard when you buy a bento). The
correct reply is also shown.

Wrong options must be plausible: real phrases from the same situation, or
replies that answer a different question. Not filler a learner can rule out
without understanding.

### Rounds

- A new tab, **"Travel"** (name is my call).
- At the top: situation chips (pick one or more) and level chips N5–N1 (pick one
  or more). The selection is remembered between visits.
- **Start** gives a round of 10 questions from the matching items, weighted
  toward ones not yet seen or recently missed (same Leitner weighting as the
  quiz). Missed questions come back sooner. Next and Try again behave as they do
  in the quiz.
- End-of-round summary: score and the missed items, each with its Japanese and
  meaning.
- Answers can be highlighted and saved as flashcards (feature 2).
- Whether travel answers appear in the History tab is **builder's choice**. If
  they do, use their own mode name so they don't mix with lesson counts.

### Review of uncertain lines

There is no native-speaker reviewer (learner's decision). The author marks any
item they are not confident is natural and correct with an `unverified` flag.
Unverified items **are included in rounds** and show a small "unverified" tag
next to the question and in the feedback, so the learner knows to treat that line
with caution. Audio is recorded for them like any other item. A test checks the
flag is a boolean when present. The aim is still to keep the number of flagged
items small; the flag is not a reason to include lines the author doubts badly.

### Audio

- Every staff line (types 1 and 2) has a pre-recorded MP3, stored as
  `audio/travel/<item id>.mp3`. Type 3 items have no audio.
- Generated the same way as the Reading passages, with the confirmed voice
  settings: ElevenLabs voice "Alice" (`voice_id` `Xb7hH8MSUJpSbSDYk0k2`), model
  `eleven_v3`, recorded at normal speed.
- Playback: **slow (0.7×) by default**, the speed confirmed for Reading, plus a
  **"Normal speed"** control at 1.0×, since staff won't slow down in real life
  (my call). Replay is allowed any number of times.
- Audio is generated **through the ElevenLabs account connected to Claude**
  (learner's decision), not through a script with an API key. Generate only
  clips whose file doesn't exist yet, so adding items later records only the new
  lines. A small helper in `tools/` may list which travel items are missing
  audio, to drive that step.
- Record from the final text of each line. If a line's Japanese changes later,
  its clip must be re-recorded.
- **Generating the audio uses ElevenLabs credits. The builder must ask the
  learner before running it**, giving the number of clips.
- A failed or missing clip shows "Audio unavailable" and the question stays
  answerable (the Japanese is revealed instead of played).

### Content

- About **150–200 items** to start, spread across all seven situations and both
  directions (understanding staff, and speaking yourself).
- Data lives in a new plain-script file, e.g. `js/travel-data.js`, following the
  existing data-file style: a global constant, furigana written inline as
  `漢字（かな）`, and append-only stable ids, because saved progress is keyed by
  id.
- Each item carries at least: id, situation, level (5…1), type
  (meaning / reply / say), the staff line or situation prompt, four choices with
  the answer marked, the English meaning, the note, and an audio path where
  needed.
- Accuracy matters more than volume. Phrases must be what staff and visitors
  really say today, not textbook-stiff lines nobody uses. Mark any line the
  author is unsure about as uncertain (see "Review of uncertain lines" below).

---

## Goals

- Saving a word from a question takes one selection and a few keystrokes, and
  never interrupts the round.
- The learner can test themselves on their own words with spaced repetition.
- The learner can practise understanding real service Japanese by ear and
  replying, across the common situations a visitor meets.

## Non-goals

- The app grading typed flashcard answers.
- Speech recognition or recording the learner's voice.
- Generating furigana or translations automatically.
- Importing or exporting cards, decks, tags or folders.
- Audio for flashcards, or for type 3 (say it yourself) answers.

## Anti-goals (failure even if it technically works)

- Saving a card moves the learner off the question, resets the round, or
  changes its score.
- Migration loses or garbles any existing note.
- A study round shows the Japanese before the learner has had a chance to
  produce it.
- Travel phrases that are unnatural, outdated or wrongly levelled. Wrong
  Japanese taught confidently is worse than less content.
- Card reviews or travel answers inflating lesson progress, streaks or Today's
  counts.

## Constraints

- Plain browser scripts with globals, no build step and no modules. New files
  are added to `index.html` and to the file list in `tests/load.js`.
- All saved state goes in `PROGRESS` through `saveProgress()` (Firebase, cloud,
  or localStorage, plus the local safety-net copy).
- Keep progress keys stable. Never reorder or delete items that progress is keyed
  on.
- Tests run with `node --test tests/*.test.js`. Add tests for: notes-to-cards
  migration (array and legacy string), card scheduling (miss → comes back
  sooner), incomplete cards excluded from study, and the travel data shape
  (unique ids, the answer among the choices, levels 1–5, situations from the
  list, an audio path for every type 1 and 2 item, and that each audio path
  points to a file that exists once audio has been recorded).
- Works at phone width.

## Left to the builder

- Exact markup, styling and component structure, following the existing look.
- Where card scheduling state lives (see the constraint above).
- Exact round sizes and weighting numbers.
- How the selection button is positioned, and selection-event handling across
  browsers.
- Whether travel answers appear in History.
- Item ids, file names and the travel data schema details.

## Calls I made (for the learner to check)

- Migrated notes put their text on the **back**, leave the front empty, and stay
  out of study until completed.
- Flipping a card with nothing typed is allowed.
- Deleting a card asks for confirmation.
- A "＋ Flashcard" link in each answer area as a touch-screen fallback.
- Duplicate cards trigger a warning, not a block.
- The new tab is called "Travel". Level spread weighted toward N5–N3.
- Travel audio is slow by default, with a normal-speed button.
