# Practice Revamp (Part 1) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the Quiz tab's menus with a Practice screen built around one Continue button, and take Stories and categories out of the UI.

**Architecture:** The decisions (level, word groups, round mix, time counting) are pure functions in `src/lib`, tested with Vitest. The UI is a thin `PracticePage` (start screen) and `PracticeSession` (runs questions) that reuse the existing question components unchanged. Saved data only gains optional fields.

**Tech Stack:** React 19, TypeScript 6, Vite 8, Tailwind v4, zustand 5, framer-motion; Vitest 5 is new (dev only).

**Spec:** `docs/superpowers/specs/2026-12-22-practice-revamp-design.md`. Read its "Amendments" section too: it overrides the text above it.

## Global Constraints

- localStorage keys `thai-quiz-progress`, `thai-quiz-settings`, `thai-quiz-deck` and existing field shapes don't change. New fields are optional or defaulted. No Supabase schema change.
- `categoryId` stays on every word. `src/data/categories.ts`, `src/pages/StoriesPage.tsx`, `src/components/stories/` and `src/data/stories/` stay in the repo.
- Every answer is saved the moment it's given (`recordAnswer`), never at the end of a round.
- The Daily Quiz (#55: `DailyQuiz`, `DailyQuizCard`, `daily-store`, `lib/daily-quiz`) is no longer a separate button: it's what Continue plays first each day. Its questions, same-day resume, retries of missed questions, saved score and `thai-quiz-daily` data stay as they are on `main`.
- No new picker, filter or step before practice.
- Speak is hidden when `import.meta.env.VITE_NO_MIC` is set.
- CU-TEP (`LOCKED_CATEGORY_IDS`) stays out of Continue and the drills until `examWordsUnlocked` or every level 1–4 word is known.
- No new runtime dependencies.
- Before each commit: `npm test`, `npm run build` and `npx oxlint src` all pass (run them in parallel).
- The screens keep the app's current look: dark ground, gold accent, existing `Card` and button components. A new look is part 2 of the revamp.
- No model names in code or commit subjects. End commit messages with the session's attribution lines.

## Review Focus

1. Time already counted today, then another answer given: the minutes survive. `recordAnswer` rebuilds the day's entry and would wipe them. (Task 3)
2. Coming back after weeks away, when many words have faded: the round still has 10 questions and includes sentences. (Task 5)
3. A saved custom word with no level, or in a custom category: still listed, quizzed and editable. (Tasks 1–3)
4. Tapping Listening with audio off or unsupported: a message with a way to fix it, not a silent quiz. (Task 6)
5. Phone locked or app switched mid-question: that time isn't counted, and time already practised isn't lost. (Task 4)

## File Structure

| File | Responsibility |
|---|---|
| `src/lib/learner-level.ts` (new) | A word's level, whether exam words are open, the current level, the practice pool |
| `src/lib/use-learner.ts` (new) | Hook joining the stores to `learner-level` |
| `src/lib/word-groups.ts` (new) | Level / Connecting words / Exam words groups |
| `src/lib/word-books.ts` | Flashcard decks, now built from groups |
| `src/lib/practice-round.ts` (new) | Which 10 questions make a Continue round |
| `src/lib/quiz-generator.ts` | Question building pulled out of `generateQuiz` for reuse |
| `src/lib/practice-clock.ts`, `src/lib/use-practice-clock.ts` (new) | Counting practice time |
| `src/lib/practice-modes.ts` (new) | The single quiz types and their labels |
| `src/pages/PracticePage.tsx` (new) | Start screen; replaces `QuizPage.tsx` |
| `src/components/practice/PracticeSession.tsx`, `RoundCard.tsx` (new) | Running a session; the card between rounds |

---

### Task 1: Test runner and learner level

**Files:**
- Create: `vitest.config.ts`, `src/lib/learner-level.ts`, `src/lib/learner-level.test.ts`
- Modify: `package.json`

**Interfaces:**
- Consumes: `isKnown` (`lib/srs`), `foundationProgress` (`lib/unlocks`), `LOCKED_CATEGORY_IDS` (`data/categories`), `ALL_LEVELS` (`lib/levels`)
- Produces:
```ts
type States = Record<string, ReviewState>;
export const LEVEL_DONE_SHARE = 0.8;
export function levelOf(word: Word): WordLevel | undefined; // word.level; 1 for a custom word without one; undefined for built-in connectors
export function isExamWord(word: Word): boolean;            // categoryId in LOCKED_CATEGORY_IDS
export function isExamUnlocked(words: Word[], states: States, setting: boolean): boolean;
export function currentLevel(words: Word[], states: States): WordLevel;
export function practicePool(words: Word[], states: States, level: WordLevel, examUnlocked: boolean, prefix?: string): Word[];
  // a word counts as seen if states[id] or states[prefix + id] exists; prefix defaults to ''
export function newWords(words: Word[], states: States, level: WordLevel, examUnlocked: boolean): Word[];
```

- [ ] **Step 1: Add Vitest.** `npm i -D vitest@^5.1.2`, script `"test": "vitest run"`, and `vitest.config.ts` with `test: { environment: 'node', include: ['src/**/*.test.ts'] }`. Keep it separate from `vite.config.ts` so the PWA plugin doesn't load in tests.

- [ ] **Step 2: Write the failing tests** using small made-up words. `known(id)` is a review state with `intervalDays: 7`, `lastReviewedAt: now` and `dueAt: now + 7 days`.

```ts
it('gives an unrated custom word level 1 and a connector none', () => {
  expect(levelOf(word({ custom: true, level: undefined }))).toBe(1);
  expect(levelOf(word({ custom: undefined, level: undefined }))).toBeUndefined();
});
it('moves up at exactly 80% known', () => {
  // ten level-1 words, one level-2 word
  expect(currentLevel(words, knownStates(7))).toBe(1);
  expect(currentLevel(words, knownStates(8))).toBe(2);
});
it('skips levels that have no words', () => {
  // only level-3 words exist
  expect(currentLevel(level3Only, {})).toBe(3);
});
it('with every level at 80%, picks the lowest level with an unseen word, else 5', () => {
  expect(currentLevel(words, allLevels80UnseenIn2)).toBe(2);
  expect(currentLevel(words, everythingKnown)).toBe(5);
});
it('ignores exam words when working out the level', () => {
  // level 4 fully known except unseen cutep words marked level 4; level 5 unseen
  expect(currentLevel(words, states)).toBe(5);
});
it('pool: levels up to the current one, seen words from any level, no locked exam words', () => {
  expect(ids(practicePool(words, { l5seen: known('l5seen') }, 2, false))).toEqual(['l1', 'l2', 'l5seen']);
  // connector and exam word absent above; a seen exam word is still absent while locked
  expect(ids(practicePool(words, {}, 2, true))).toContain('exam');
});
it('new words: unseen at the current level, plus unlocked exam words', () => {
  expect(ids(newWords(words, {}, 2, false))).toEqual(['l2']);
  expect(ids(newWords(words, {}, 2, true))).toEqual(['l2', 'exam']);
});
it('new words include the learner\'s own words from lower levels', () => {
  // unseen custom word without a level, alongside unseen built-in l1 and l2
  expect(ids(newWords([...words, mine], {}, 2, false))).toEqual(['l2', 'mine']);
});
it('pool: a word practised only by tone counts as seen for that prefix', () => {
  expect(ids(practicePool(words, { 'tone:l5': known('tone:l5') }, 2, false, 'tone:'))).toContain('l5');
  expect(ids(practicePool(words, { 'tone:l5': known('tone:l5') }, 2, false))).not.toContain('l5');
});
it('exam words unlock by setting, or once every level 1-4 word is known', () => {
  expect(isExamUnlocked(words, {}, true)).toBe(true);
  expect(isExamUnlocked(words, {}, false)).toBe(false);
  expect(isExamUnlocked(words, allFoundationKnown, false)).toBe(true);
  expect(isExamUnlocked([], {}, false)).toBe(false);
});
```

- [ ] **Step 3:** `npx vitest run src/lib/learner-level.test.ts` → FAIL, module not found.
- [ ] **Step 4: Implement `learner-level.ts`.** A seen connector joins `practicePool`; an unseen one doesn't. `newWords` is every unseen word at `level`, plus unseen custom words at or below it, plus exam words once unlocked, in deck order.
- [ ] **Step 5:** Run the tests → PASS. Then the three pre-commit checks.
- [ ] **Step 6: Commit** `Add Vitest and the learner's current level`.

---

### Task 2: Word groups and flashcard decks

**Files:**
- Create: `src/lib/word-groups.ts`, `src/lib/word-groups.test.ts`
- Modify: `src/lib/word-books.ts`, `src/pages/WordsPage.tsx` (only the `buildWordBooks` call)

**Interfaces:**
- Consumes: `levelOf`, `isExamWord` (Task 1), `WORD_LEVELS`
- Produces:
```ts
export interface WordGroup { id: string; name: string; icon: string; level?: WordLevel; words: Word[] }
export function groupWords(words: Word[]): WordGroup[];
// in word-books.ts, replacing the (words, categories) version:
export function buildWordBooks(groups: WordGroup[]): WordBook[];
```

Groups in order, empty ones left out: `level-1` … `level-5` named `Level 1 · Beginner` (from `WORD_LEVELS`) with icons 1️⃣–5️⃣; `connectors` named `Connecting words`, 🔗; `cutep` named `Exam words (CU-TEP)`, 📘.

- [ ] **Step 1: Write the failing tests** against the real `STARTER_WORDS`.

```ts
it('puts every word in exactly one group', () => {
  const grouped = groupWords(STARTER_WORDS).flatMap((g) => g.words.map((w) => w.id));
  expect(grouped).toHaveLength(STARTER_WORDS.length);
  expect(new Set(grouped).size).toBe(STARTER_WORDS.length);
});
it('orders levels, then connectors, then exam words', () => {
  expect(groupWords(STARTER_WORDS).map((g) => g.id)).toEqual(
    ['level-1', 'level-2', 'level-3', 'level-4', 'level-5', 'connectors', 'cutep']);
});
it('files an unrated custom word under level 1', () => { /* custom word id is in level-1 */ });
it('splits a big group into books of 50 and leaves a small one whole', () => {
  // group 'Level 1 · Beginner' with 120 words, group 'Connecting words' with 37
  expect(buildWordBooks(groups).map((b) => [b.name, b.words.length])).toEqual([
    ['Level 1 · Beginner — Book 1', 50], ['Level 1 · Beginner — Book 2', 50],
    ['Level 1 · Beginner — Book 3', 20], ['Connecting words', 37]]);
});
```

- [ ] **Step 2:** Run → FAIL. **Step 3:** Implement both, and call `buildWordBooks(groupWords(words))` in `WordsPage`. **Step 4:** Run → PASS, then the pre-commit checks.
- [ ] **Step 5: Commit** `Group words by level instead of category`.

---

### Task 3: Saved data: practice time, settings, My words

**Files:**
- Modify: `src/types/progress.ts`, `src/stores/progress-store.ts`, `src/stores/settings-store.ts`, `src/stores/deck-store.ts`
- Test: `src/stores/stores.test.ts` (new)

**Interfaces:**
- Produces:
```ts
interface DailyLogEntry { /* existing, including dailyQuiz */ seconds?: number }  // read as `?? 0`
useProgressStore: addPracticeSeconds(seconds: number): void            // adds to today's entry; ignores <= 0
QuizSettings: quizDirection: Direction | 'both'   // default 'both'
              dailyGoalMinutes: number            // default 30
              pinnedLevel: WordLevel | null       // default null = automatic
export const MY_WORDS_CATEGORY: Category          // { id: 'my-words', name: 'My words', icon: '⭐', custom: true }
useDeckStore.addWord: categoryId becomes optional in its input
```

- [ ] **Step 1: Write the failing tests.** Reset both stores in `beforeEach`.

```ts
it('keeps practice time when another answer is recorded', () => {
  progress().addPracticeSeconds(120);
  progress().recordAnswer('w', 4, true);
  expect(today()).toMatchObject({ reviewed: 1, correct: 1, seconds: 120 });
});
it('adds time to a day that has no answers yet without touching the streak', () => {
  progress().addPracticeSeconds(30);
  progress().addPracticeSeconds(15);
  expect(today()).toMatchObject({ reviewed: 0, correct: 0, seconds: 45 });
  expect(progress().currentStreak).toBe(0);
});
it('keeps the Daily Quiz score and the practice time side by side', () => {
  progress().addPracticeSeconds(60);
  progress().recordDailyQuiz(todayKey(), 18, 20);
  progress().addPracticeSeconds(5);
  progress().recordAnswer('w', 4, true);
  expect(today()).toMatchObject({ reviewed: 1, seconds: 65, dailyQuiz: { correct: 18, total: 20 } });
});
it('accepts an old entry with no seconds', () => {
  useProgressStore.setState({ dailyLog: { [todayKey()]: { date: todayKey(), reviewed: 3, correct: 2 } } });
  progress().addPracticeSeconds(10);
  expect(today()).toEqual({ date: todayKey(), reviewed: 3, correct: 2, seconds: 10 });
});
it('files a new word under My words, creating that category once', () => {
  const a = deck().addWord({ thai: 'ก', romanization: 'k', english: 'a', level: 1 });
  deck().addWord({ thai: 'ข', romanization: 'kh', english: 'b', level: 1 });
  expect(a.categoryId).toBe('my-words');
  expect(deck().customCategories.filter((c) => c.id === 'my-words')).toHaveLength(1);
});
it('still accepts an explicit category', () => { /* addWord({..., categoryId: 'food'}).categoryId === 'food', no category added */ });
it('has the new setting defaults', () => {
  expect(settings()).toMatchObject({ quizDirection: 'both', dailyGoalMinutes: 30, pinnedLevel: null });
});
```

- [ ] **Step 2:** Run → FAIL. **Step 3:** Implement. In `recordAnswer`, spread `prevEntry` into `nextEntry`. The settings store's `merge` already fills in defaults, so leave its `version` alone. **Step 4:** Run → PASS, then the pre-commit checks.
- [ ] **Step 5: Commit** `Store practice time, goal, level pin and direction`.

---

### Task 4: Practice clock

**Files:**
- Create: `src/lib/practice-clock.ts`, `src/lib/practice-clock.test.ts`, `src/lib/use-practice-clock.ts`
- Modify: `src/components/flashcards/FlashcardDeck.tsx`

**Interfaces:**
- Consumes: `addPracticeSeconds` (Task 3)
- Produces:
```ts
export const MAX_GAP_SECONDS = 90;
export class PracticeClock {                    // times are ms timestamps; methods return seconds newly counted
  constructor(now: number);
  answer(now: number): number;                  // counts the open stretch, then starts a new gap
  pause(now: number): number;                   // page hidden or session closed: counts the open stretch, stops
  resume(now: number): void;                    // page visible: same gap continues
}
export function usePracticeClock(running: boolean): () => void; // returns markAnswer
```

The 90 s cap applies to one gap in total, across any pauses inside it.

- [ ] **Step 1: Write the failing tests.**

```ts
it('counts the time between answers', () => {
  const c = new PracticeClock(0);
  expect(c.answer(20_000)).toBe(20);
  expect(c.answer(35_000)).toBe(15);
});
it('caps one gap at 90 seconds', () => { expect(new PracticeClock(0).answer(600_000)).toBe(90); });
it('does not count time while hidden, and keeps what came before', () => {
  const c = new PracticeClock(0);
  expect(c.pause(30_000)).toBe(30);
  c.resume(500_000);
  expect(c.answer(510_000)).toBe(10);
});
it('shares one 90 second cap across pauses in the same gap', () => {
  const c = new PracticeClock(0);
  expect(c.pause(80_000)).toBe(80);
  c.resume(100_000);
  expect(c.answer(200_000)).toBe(10);
});
it('ignores a second pause, an answer while paused, and a clock set back', () => {
  const c = new PracticeClock(10_000);
  expect(c.pause(5_000)).toBe(0);
  expect(c.pause(50_000)).toBe(0);
  expect(c.answer(60_000)).toBe(0);
});
```

- [ ] **Step 2:** Run → FAIL. **Step 3:** Implement the class.
- [ ] **Step 4: Implement the hook.** While `running`, it starts a clock, pauses and resumes on `document` `visibilitychange`, and pauses on `window` `pagehide` and in the effect's cleanup. Every returned number goes to `addPracticeSeconds`. It must also be correct if the page is already hidden when the effect starts.
- [ ] **Step 5: Use it in `FlashcardDeck`:** `usePracticeClock(!finished)`, calling `markAnswer()` inside `mark`.
- [ ] **Step 6:** Run → PASS, then the pre-commit checks. **Commit** `Count practice time`.

---

### Task 5: Building a Continue round

**Files:**
- Create: `src/lib/practice-round.ts`, `src/lib/practice-round.test.ts`
- Modify: `src/lib/quiz-generator.ts`

**Interfaces:**
- Consumes: `practicePool`, `newWords`, `levelOf` (Task 1), `classifyWords`, `listeningQuizWords`
- Produces:
```ts
// quiz-generator.ts: the per-type question building now inside generateQuiz, unchanged in behaviour.
// generateQuiz picks words, then calls this. Export LISTEN_ITEM_PREFIX and shuffle too.
export function buildQuestions(type: QuestionType, sessionWords: Word[], ctx: {
  allWords: Word[]; reviewStates: Record<string, ReviewState>; direction: Direction | 'both' }): QuizQuestion[];

// practice-round.ts
export const ROUND_SIZE = 10;
export interface RoundOptions {
  words: Word[]; reviewStates: Record<string, ReviewState>; level: WordLevel; examUnlocked: boolean;
  direction: Direction | 'both'; listening: boolean;
  previousWordIds?: string[];  // question.word.id of the last round, in order asked
  now?: number;
}
export function buildRound(options: RoundOptions): QuizQuestion[]; // [] only when there's nothing to ask
export function baseId(id: string): string;                        // strips 'listen:'
export function practiceCounts(options: RoundOptions): { due: number; fresh: number }; // the numbers on the Continue card
```

**The selection algorithm.** The tests don't fully determine it, so follow this:

1. `pool = practicePool(...)`, split with `classifyWords` into due (`reviews`) and `learning`. `fresh = newWords(...)`.
2. Shuffle every list, then move words whose `baseId` is in `previousWordIds` to its end. In `fresh`, the learner's own (`custom`) words go first. A `baseId` is used at most once per round.
3. **Sentences, 2 slots:** one connector question, one order question. Candidates are all words with `CONNECTOR_INFO` / `ORDER_SENTENCES`, whatever their level, minus fully learned ones. Rank them due or learning, then unseen, then known but not due, oldest `lastReviewedAt` first instead of shuffled; words from the previous round go after all three. If one type runs out, the other takes its slot.
4. **Listening, at most 2 slots** (`Math.round(8 / 5)`), only if `listening`. Candidates are words from any level with a plain or a `listen:` state (`practicePool` with the `listen:` prefix, minus words with neither state), re-keyed with `listeningQuizWords`. Rank them due, then learning, then not yet heard. A due one uses up a review slot; any other uses up a learning slot.
5. **Words:** learning up to 4, then due up to 3, then fresh up to 3, stopping at 10 questions. Skip fresh when 15 or more pool words that have a `levelOf` are in `learning`, or when 30 or more pool words are due.
6. **Backfill to 10**, ignoring the caps and both pauses: learning, due, fresh, then more sentences (alternating types).
7. **Order:** shuffle the word and listening questions, then put the first two sentence questions at positions 5 and 10, or as near as the length allows. If the first question has the same `baseId` as the last of `previousWordIds`, swap it with another. Any sentence added by the backfill is shuffled in with the words.

`practiceCounts`: `due` is every pool word that has a state, isn't fully learned and has `dueAt <= now`, including words that faded below 50%, which `classifyWords` files under `learning`. `fresh` is how many never-seen words `buildRound` would put in the next round, leaving out sentence questions.

- [ ] **Step 1: Write the failing tests** with the real deck (`STARTER_WORDS`). Run each randomised case 30 times. Use one fixed `now` and `listening: false` unless a line says otherwise. Helpers: `learning(id)` has `intervalDays: 1`; `due(id)` has `intervalDays: 6` and `dueAt` just past; `faded(id)` has `intervalDays: 6` and was due 60 days ago.

```ts
it('first ever round: 10 questions, one connector, one order, the rest new level-1 words', ...)
  // states {}, level 1, listening true → no 'listening' type; every multiple-choice word has levelOf 1
it('mixes learning, due and new within their caps', ...)
  // 6 learning, 6 due, listening false → 2 sentences, 4 learning, 3 due, 1 new
it('pauses new words at 15 being learned', ...)
  // 14 learning + 6 due → 1 new word; 15 learning + 6 due → 0 new words, still 10 questions
it('does not count connectors toward the 15', ...)
  // 20 connectors learning, 0 words learning → new words still appear
it('pauses new words while 30 are due', ...)
  // 40 due, 0 learning → 0 new words, 10 questions; 29 due → new words appear
it('introduces the learner\'s own lower-level words first', ...)
  // level 2, one unseen custom word without a level → it's in the first round
it('asks a due listening word that was never answered on sight', ...)
  // listening true, only 'listen:<level-4 word>' due, level 1 → it's in the round
it('comes back from a long break with full rounds', ...)
  // 200 faded words → 10 questions, 2 of them sentences
it('never asks the same word twice in a round, by ear or by sight', ...)
  // new Set(round.map(q => baseId(q.word.id))).size === round.length
it('keeps locked exam words out as answers to every question', ...)
it('uses at most 2 listening questions before backfill, all for words already seen', ...)
it('asks no listening question when listening is off', ...)
it('rotates connectors', ...)
  // 12 rounds, all answered right through scheduleNextReview → at least 5 different connector words across both sentence types
it('spreads known connectors evenly', ...)
  // 29 connectors fully learned, 8 known but not due, 4 rounds answered right → 4 different connector-question words
it('does not open a round with the word that closed the last one', ...)
it('returns [] when every word and sentence is fully learned', ...)
  // same states with listening true and nothing heard yet → exactly 2 questions, both 'listening'
it('counts faded words as due on the card, and only the next round\'s new words', ...)
  // 200 faded → { due: 200, fresh: 0 }; 6 learning (not due) + 6 due → { due: 6, fresh: 1 }; no states → fresh 8
```

- [ ] **Step 2:** Run → FAIL. **Step 3:** Pull out `buildQuestions`, then implement `buildRound`. **Step 4:** Run → PASS, then the pre-commit checks.
- [ ] **Step 5: Commit** `Build Continue rounds`.

---

### Task 6: Practice screen, session and navigation

**Files:**
- Create: `src/lib/practice-modes.ts`, `src/lib/use-learner.ts`, `src/lib/use-daily-set.ts`, `src/pages/PracticePage.tsx`, `src/components/practice/PracticeSession.tsx`, `src/components/practice/RoundCard.tsx`
- Modify: `src/App.tsx`, `src/stores/navigation-store.ts`, `src/components/BottomTabBar.tsx`, `src/pages/SettingsPage.tsx`, `src/components/quiz/DailyQuiz.tsx`, `src/lib/use-practice-clock.ts`, `vite.config.ts`, `README.md`
- Delete: `src/pages/QuizPage.tsx`, `src/components/quiz/DailyQuizCard.tsx`

**Interfaces:**
- Consumes: everything above; the `frontend-design` and `ux-copy` skills if available; `QuestionRenderer`, `generateQuiz`, `displayedStreak`
- Produces:
```ts
export type DrillMode = 'multiple-choice' | 'listening' | 'connector' | 'order' | 'tone' | 'speak' | 'rule' | 'letter-class';
export const DRILLS: { id: DrillMode; label: string }[];
  // 🃏 Words, 👂 Listening, 🔗 Sentences, 🧩 Order, 🎵 Tones, 🎤 Speak (not with VITE_NO_MIC), 📐 Tone rules, 🔤 Letters
export function useLearner(): { level: WordLevel; automaticLevel: WordLevel; examUnlocked: boolean; due: number; fresh: number };
  // level = pinnedLevel ?? automaticLevel
export function PracticeSession(props: { mode: 'continue' | DrillMode; onExit: () => void }): JSX.Element;
export function RoundCard(props: { correct: number; total: number; minutesToday: number; onContinue: () => void; onDone: () => void }): JSX.Element;
type Tab = 'practice' | 'words' | 'progress' | 'settings';   // default 'practice'
```

- [ ] **Step 1: Navigation.** Tabs become 📝 Practice, 📚 Words, 📊 Progress. Take the Stories page and `isStoryActive` out of `App.tsx`, but keep `isStoryActive` in the store because `StoriesPage` sets it. The PWA `description` becomes `Learn Thai vocabulary, tones and sentences — works offline.`
- [ ] **Step 2: Settings as a page.** Add a Back button (`aria-label="Back"`) beside the title that calls `setTab('practice')`. The tab bar stays visible with nothing highlighted. "words, flashcards, and stories work without wifi" becomes "words, flashcards and quizzes work without wifi".
- [ ] **Step 3: Practice start screen**, laid out like the spec's sketch.
  - ⚙ button with `aria-label="Settings"`.
  - The Continue card reads `▶ Continue` and `{due} due · {fresh} new · Lv {level}`. Both numbers come from `practiceCounts`, memoised, with the same options Continue uses.
  - The Today card shows `{floor(seconds / 60)} / {goal} min`, a `ProgressBar` capped at 100, and `🔥 {streak}`.
  - **One button for both.** Until today's 20-question set is finished, Continue plays it; after that, Continue plays rounds of 10. The card's second line is, in order of the day:
    - not started: `Today's set · 20 questions`
    - part-way: `Today's set · {answered} of {total}`, with a `ProgressBar`, or `Today's set · {n} missed to retry` once only retries are left
    - finished: `{due} due · {fresh} new · Lv {level}`
  - Once finished, the Today card also shows `Today's set ✓ {correct}/{total}`. Tapping it opens the results if this device has them.
  - `dailyLog[today].dailyQuiz` decides "finished", so finishing on another synced device counts. Move the start-or-resume logic and `useToday` out of `DailyQuizCard` into `src/lib/use-daily-set.ts`, then delete `DailyQuizCard.tsx`. `DAILY_QUIZ_LENGTH` supplies the 20.
  - Under the heading "Practise one thing" sit the `DRILLS` chips, and a tap starts that drill.
  - Move the effect that sets `examWordsUnlocked` for good here from `QuizPage`.
- [ ] **Step 4: Listening without sound.** With no speech support, tapping Listening shows `This browser can't read Thai aloud.` under the chips and starts nothing. With audio off, it shows `Audio pronunciation is off.` and a `Turn it on` button that switches the setting on and starts the drill. When `hasThaiVoice() === false`, today's warning text shows under the chips and the drill still starts.
- [ ] **Step 5: `PracticeSession`.** It sets `isQuizActive` while a question is showing, and uses `usePracticeClock` while a question is showing.
  - `continue`: play a `buildRound`, then `RoundCard`, then the next round on **Keep going**, built from `useProgressStore.getState()` at that moment. Listening is on when `audioEnabled && isSpeechSupported() && hasThaiVoice() === true`. The title is "Practice" and the subtitle is `{n} / {round length}`.
  - Drills: move `nextBatch` and `handleAnswered` over from `QuizPage` (batches of 5, a recent gap of 3, endless until Back). Pass `practicePool(...)` as `words`, with the prefix `listen:`, `tone:` or `speak:` for those three drills; `connector` and `order` get all words. Keep `key={question.id}` on `QuestionRenderer`. Only category and level filters go away.
  - Distractors come from `allWords`. In the drills today, `generateQuiz` takes them from `words`, so add an optional `distractorWords?: Word[]` to `GenerateQuizOptions`, defaulting to `words`, and pass every word.
  - `onMarkWord` keeps `{ countActivity: false, markedKnown: correct }`.
  - Direction comes from `quizDirection`.
  - In `continue` mode, `PracticeSession` plays `DailyQuiz` first when today's set isn't finished. `DailyQuiz` calls `usePracticeClock` while a question is showing, and its title becomes `Today's set`.
  - Its end screen reads `Today's set done`, drops "A new quiz is ready tomorrow.", and offers **Keep going** (`AccentButton`, starts the first round of 10) and **Done** (`GhostButton`). Opened later from the Today card, it offers only **Done**.
  - Nothing to ask: the 🎉 "All caught up" screen, with `Everything here is learned — come back when reviews are due.`
- [ ] **Step 5b: Clock.** `usePracticeClock` also resumes on `window` `pageshow`, for browsers that restore a page without a `visibilitychange`. The README's Daily Quiz paragraph becomes part of a short Continue description.
- [ ] **Step 6: `RoundCard`** shows `{correct}/{total} correct · {minutesToday} min today`, **Keep going** (`AccentButton`) and **Done** (`GhostButton`).
- [ ] **Step 7: Check in a browser** with a Playwright script in the scratchpad, on `npm run build` output, 390×844, asserting:
  - three tabs, with no text matching "Stories", "Categor" or "Direction" on the start screen;
  - one tap on Continue shows a question;
  - answering one and reloading leaves `reviewed: 1` in `thai-quiz-progress`;
  - with today's set already finished, ten answers show the round card, and Keep going shows a question;
  - each chip opens its own quiz, and Back returns to Practice;
  - with no saved data, Continue opens today's set; a reload halfway and Continue resumes at the same question; its answers add practice time;
  - finishing the set shows the score, Keep going starts a round of 10, and the start screen then shows due and new counts and the set's score;
  - no text matching "Daily Quiz" anywhere, and only one Continue-style button on the start screen;
  - Listening with `audioEnabled: false` shows the message, and Turn it on starts the drill;
  - ⚙ then Back returns to Practice;
  - a build with `VITE_NO_MIC=1` has no Speak chip.
- [ ] **Step 8:** Screenshot the start screen, a question and the round card, review them with `design-critique`, and fix what it rates critical or moderate, within the current look. Continue must be the first thing the eye lands on. Then the pre-commit checks.
- [ ] **Step 9: Commit** `Replace the Quiz tab with Practice`.

---

### Task 7: New settings

**Files:**
- Modify: `src/pages/SettingsPage.tsx`

**Interfaces:**
- Consumes: `useLearner` (Task 6), `quizDirection`, `dailyGoalMinutes`, `pinnedLevel` (Task 3)

- [ ] **Step 1: Add one "Practice" card** below the account card, with three button rows in the style of the Thai font row:
  - **Your level:** `Auto`, `1` … `5`. The caption is `Lv 2 (automatic)`, or `Lv 3 (pinned) · new words come from this level`.
  - **Daily goal:** `15`, `30`, `45`, `60` min.
  - **Question direction:** `Both`, `TH → EN`, `EN → TH`.
- [ ] **Step 2: Check in a browser:** pin level 3 → the Continue card says `Lv 3`, and after a reload it still does; Auto restores it; goal 60 → `/ 60 min`; `TH → EN` → five Words questions in a row show a Thai prompt.
- [ ] **Step 3:** Pre-commit checks. **Commit** `Add level, goal and direction settings`.

---

### Task 8: Categories out of Words, word cards and Progress

**Files:**
- Modify: `src/pages/WordsPage.tsx`, `src/pages/ProgressPage.tsx`, `src/components/quiz/ItemSheet.tsx`, `src/components/quiz/WordBreakdown.tsx`, `src/stores/deck-store.ts`, `README.md`
- Delete: `src/components/FilterButton.tsx`, `src/components/PickerSheet.tsx`

**Interfaces:**
- Consumes: `groupWords` (Task 2), `useLearner` (Task 6), optional `categoryId` (Task 3)

- [ ] **Step 1: Words list.** Remove both filters, `+ Category`, the category form and "Delete this category". When not searching, show a heading button per group (`{name}`, `{known}/{total}`, `aria-expanded`) that opens and closes its words; only the learner's current level starts open. Searching shows one flat list, as today. A row's small print is `Lv {level}`, or the group name when it has no level; the category goes.
- [ ] **Step 2: Add and edit form.** Remove the category select and the "No level" option; the level defaults to 1. Saving a new word passes no `categoryId`. Saving an edit leaves the word's `categoryId` as it was.
- [ ] **Step 3: Word cards.** Remove the "This is" section from `WordDetails` and the category chip from `WordPeek`.
- [ ] **Step 4: Progress.** "Mastery by category" becomes "Known by level", with one bar per `groupWords` group.
- [ ] **Step 5: Clean up.** Delete `FilterButton`, `PickerSheet` and `useAllCategories`, now unused, along with the `BUILTIN_CATEGORIES` import that `useAllCategories` leaves behind in `deck-store.ts`. Leave the store's category actions and data alone. Update the README's feature list.
- [ ] **Step 6: Check in a browser,** starting from a saved deck holding one custom word with no level in a custom category "Trip":
  - the word shows under Level 1, and editing its English keeps its old `categoryId`;
  - a new word is saved with `categoryId: "my-words"`;
  - searching "water" finds words from several levels;
  - `grep -rn "useAllCategories" src` finds nothing;
  - no category name shows on Words, an opened word card, or Progress.
- [ ] **Step 7:** Screenshot Words and Progress and review them with `design-critique` as in Task 6. Pre-commit checks. **Commit** `Take categories out of the app`.

---

### Task 9: Whole-app check

- [ ] **Step 1: Upgrade check.** Build `origin/main`, use it to save progress (ten answers), a custom word and a changed font style and a half-finished Daily Quiz, and copy its localStorage into the new build. Progress, streak, word, font and the half-finished Daily Quiz are all still there, and there are no console errors.
- [ ] **Step 2: Interrupted session.** Answer 3 questions, close the page without Back, reopen: 3 answers and the time are saved.
- [ ] **Step 3:** Run every check from Tasks 6–8 again on the final build, including the `VITE_NO_MIC=1` one.
- [ ] **Step 4: Accessibility.** Run `accessibility-review` on Practice, the round card, Words, Progress and Settings. Required: text contrast of at least 4.5:1 (3:1 for large text), tap targets of at least 44×44 px on new controls, a visible keyboard focus, and names on icon-only buttons.
- [ ] **Step 5: 60 simulated days** at 85% correct, each with the 20-question set (`generateDailyQuiz`) and then 4 rounds, as a scratchpad script using the real deck: known words that are due stay under 60 at every 10-day mark, and new words appear on at least 50 of the days.
- [ ] **Step 6:** Commit any fixes. Don't open a pull request, merge, or update the artifact until the user asks.
