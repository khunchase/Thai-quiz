# Practice revamp, part 1: one Continue button, fewer menus

Status: approved 2026-12-22, then amended while planning (see Amendments at the end)

## Intent and why

The app is the owner's daily Thai practice: 30–60 minutes a day, often while
travelling. They use it for three things: learning and keeping new words,
understanding grammar, and using connecting words (เพราะ, ทั้งที่, ในกรณีที่ …).

Their main complaint is **too many menus and filters**. Today the Quiz tab opens on
a choice of nine modes, plus level and category pickers and a direction toggle,
before a single question appears. They don't use the categories (Food, Body,
Transport …) at all, and they want reading (the Stories tab) gone for now.

This is the first of four planned designs (agreed order):

1. **This one:** remove Stories and categories, and replace the Quiz tab with a
   Practice screen built around one Continue button.
2. UI/UX polish across the rest of the app.
3. A new progress report.
4. A bigger word list and more quiz questions.

## Goals

- One tap from opening the app to the first question: **Continue**.
- Continue builds the session itself: words that are due, a few new words at the
  learner's level, and sentence and connector practice.
- Each single quiz type stays one tap away, for drilling a weak spot.
- The bottom bar drops to three tabs: **Practice · Words · Progress**. Settings
  moves behind a ⚙ button.
- No category or level pickers anywhere in daily use.

## Non-goals (handled by later designs)

- Redesigning the progress report. Here it only loses its category section (see
  below).
- Adding words or new kinds of quiz questions.
- Restyling the individual quiz screens.

## Anti-goals (a failure even if it works)

- Losing any saved progress, settings or custom words, or failing to load them.
  Everything lives in localStorage, and optionally syncs through Supabase.
- Adding a new picker, filter or extra step before practice.
- Losing work when a session is cut short (closing the app on a train).
  Every answer must already be saved when it's given, as today.

## Constraints

- Keep the existing stack: React, TypeScript, Vite, Tailwind v4, zustand,
  framer-motion.
- Persisted stores keep their keys and shapes. New fields are added with
  defaults, as `settings-store` already does on merge.
- `categoryId` stays on every word and in custom words. This change is UI only,
  so it can be undone.
- The `VITE_NO_MIC` artifact build must keep hiding Speak.
- CU-TEP exam words stay locked until every level 1–4 word is known
  (`foundationProgress` and the `examWordsUnlocked` setting).

## Approaches considered

- **A. Continue button plus the single quiz types (picked).** One mixed session
  for daily use, with the targeted drills still one tap away. The trade-off is
  two ways in, but only the drills involve any choice.
- B. Continue button only. The simplest option, but the owner couldn't drill a
  weak spot such as tones on purpose.
- C. Keep today's mode picker and only remove the filters. The least work, but
  nine choices every time is the problem the owner described.

The owner picked A.

## Design

### Navigation

- The bottom tabs become **Practice · Words · Progress**.
- Stories is removed from the tab bar. Its code and data stay in the repo,
  unreachable, so reading can come back later. *(My call: removing it is
  reversible this way.)*
- Settings opens from a ⚙ button at the top right of the Practice screen. It
  stays a full page, with a Back button.

### Practice screen (replaces the Quiz start screen)

```
 Practice                       ⚙
 ┌─────────────────────────────┐
 │  ▶  Continue                 │
 │     14 due · 5 new · Lv 2    │
 └─────────────────────────────┘
 Today  22 / 30 min  ▓▓▓▓▓░░  🔥 6

 Practise one thing
 [Words] [Listening] [Sentences] [Order]
 [Tones] [Speak] [Tone rules] [Letters]
```

- **Continue** starts a mixed session at once.
- **Practise one thing:** tapping a chip starts that quiz type straight away,
  with no start screen and no filters. It uses the same word pool as Continue
  (the learner's levels, and CU-TEP only once unlocked). Speak is hidden when
  `VITE_NO_MIC` is set, as today.
- **Today:** minutes practised today against a daily goal. The goal defaults to
  30 minutes and can be changed in Settings. The streak sits next to it.
- The direction choice (Thai→English, English→Thai, both) moves to Settings,
  defaulting to both. *(My call: it's a set-once preference, not a per-session
  choice.)*

### A Continue session

- Questions come in rounds of 10, built just before each round, so they reflect
  the latest answers. The existing batch-of-5 loop shows the pattern.
- **What fills a round, in priority order** *(my call: it extends today's
  `classifyWords` and `MAX_REVIEW_SHARE` rules)*:
  1. **Sentence practice:** 2 slots, alternating connector (Sentences) and
     Order.
     - Picked from sentences whose word the learner has already seen; any
       sentence otherwise.
     - Always available, so a round is never empty while sentences remain.
  2. **Words being learned** (`learning`: seen but under 50%): up to 4 slots.
  3. **Due reviews:** up to 3 slots. A long backlog after travel drains over
     several rounds instead of pushing out new words.
  4. **New words:** up to 3 slots, from the current level, only while fewer
     than 15 words are still in `learning`. That keeps the pile of half-known
     words from growing without limit.
  5. **Any slots still empty** are filled from learning, then reviews, then
     new words, then more sentences, in that order. A round only comes up
     short when every source is empty.
- **"Caught up"** shows only when all four sources are empty.
- **Question types for word slots** *(my call)*:
  - Multiple choice, in the direction setting (default: mixed).
  - About one word slot in five is Listening when audio is on and a Thai voice
    is available.
  - Listening keeps its separate `listen:` review state, exactly as today. A
    listening item that's due fills a review slot, and a listening answer
    doesn't change the word's own state.
  - Typed questions aren't used in Continue.
- After each round, a short card shows *8/10 correct · 12 min today*, with
  **Keep going** (the main button) and **Done**.

### Level, instead of level and category filters

- **Exam words (CU-TEP) are a separate group, not "Level 5".** The lock stays
  keyed on the `cutep` category, exactly as today: unlocked once every level
  1–4 word is known, or by the existing setting. *(My call: it keeps today's
  behaviour, and no word that can be reached now gets locked.)*
- The **current level** is the lowest of levels 1–5 where fewer than 80% of the
  reachable words are known (`isKnown`).
  - Reachable means CU-TEP words count only once unlocked.
  - New words come only from the current level. Reviews and learning words
    come from every level.
  - If every reachable level is at 80% or more, new words come from the lowest
    level that still has unseen words.
  - *(My call: the 80% threshold.)*
- Once CU-TEP unlocks, its words join the current-level pool for new words,
  alongside whatever level is current.
- Storybook words (`categoryId: 'stories'`) stay in the pool under their own
  level, and still count toward the unlock, as today.
- Settings shows "Your level: Lv 2 (automatic)" with an option to pin a level.
  Pinning sets the level new words come from.

### Categories leave the UI

- The quiz category picker is gone, along with all the quiz pickers.
- **Words tab:**
  - Search stays.
  - The list is grouped under level headings.
  - The category filter and the add-category and delete-category controls are
    removed.
- **Flashcards:** decks come from levels instead of categories: "Level 1 …
  Level 5", plus "Exam words (CU-TEP)" as its own deck once unlocked. CU-TEP
  words aren't in the Level 5 deck.
- **Word cards:** the "This is ⟨category⟩" chip is removed (`WordDetails` in
  ItemSheet, and `WordPeek`).
- **Adding a word:** the category field goes away. New custom words get the
  `categoryId` of a hidden "My words" category, created if missing, and level 1
  unless the learner sets one.
- **Words list:** level groups follow the same rule, with CU-TEP as its own
  group after Level 5.
- **Progress:** "Mastery by category" becomes **"Known by level"**, with the same
  bars per level plus an Exam words bar. That holds until the progress design
  (#3) replaces the page.

### Time tracking (new data)

- `dailyLog` entries get a `seconds` field, default 0.
- Time counts on any practice screen: Continue, the single drills, and
  flashcards. Browsing the Words list doesn't count. *(My call: the daily goal
  is about practising.)*
- Time only counts while the page is visible, and each gap between answers or
  swipes counts at most 90 s, so time left idle isn't counted.
- This feeds "Today 22 / 30 min" and will feed the progress report.

## Left to the builder

- Visual details within the existing look: spacing, the chip style, the round
  card.
- Component and file structure.
- Exactly how the per-round mix is assembled from `generateQuiz` and
  `classifyWords`, as long as it meets the rules above.

## Amendments made while planning

Checking the design against the code turned up these conflicts. Where an
amendment disagrees with the text above, the amendment wins.

1. **Connecting words get their own group.** The 37 built-in connectors have no
   level, so grouping by level alone would drop them. They appear as "Connecting
   words" in the Words list, flashcards and Progress. In Continue, new ones are
   introduced only by the sentence questions, and they don't count toward the
   limit of 15 words being learned.
2. **Sentence practice rotates.** "Only sentences whose word has been seen" would
   repeat the first connector forever. The order is now: due or still being
   learned, then not seen yet, then known, longest-unpractised first. Words from the previous round go last.
   Fully learned (100%) sentence words sit out, like everywhere else in the app.
3. **The level never drops when exam words unlock.** CU-TEP words are spread over
   levels 2–5, so counting them would push the learner back to an earlier level
   at the moment of unlocking. They're left out of the level calculation and
   join the new-word pool once unlocked.
4. **CU-TEP flashcards stay open.** They aren't locked today, and the design
   promises that nothing reachable now gets locked. The lock covers Continue and
   the single quizzes, as today.
5. **Flashcard decks keep the 50-card split** ("Level 2 — Book 3"). One deck for
   level 2 would be 500 cards.
6. **Level headings in the Words list open and close**, and only the current
   level starts open. Otherwise reaching level 5 means scrolling past about
   1,400 words.
7. **New words also pause while 30 or more words are due.** In a 60-day
   simulation of the approved mix, reviews piled up faster than they cleared:
   about 200 were waiting by day 60. With this pause the pile levels off at about
   20–30, and new words average about 6 a day instead of 7.5 at six rounds a day.
8. **The learner's own words come up at any level.** A word they add defaults to
   level 1, so "new words come only from the current level" would mean Continue
   never teaches it to someone at level 2 or above. Own words at or below the
   current level now come first among new words.
9. **The numbers on the Continue card.** "Due" includes words that have faded
   below 50%. "New" is how many the next round will bring, not every unseen word
   at the level.
10. **The Daily Quiz becomes part of Continue** (the owner's decision). It was
    merged to `main` (#55) while this was being planned. There is one button:
    the first Continue of the day plays that day's 20 mixed questions, with the
    missed ones asked again and a score at the end. After that, Continue plays
    rounds of 10. Nothing from the Daily Quiz is lost, and a half-finished set
    resumes the same day.

Known limit, left for the word-list design (#4): only 43 words have sentence
questions. In the simulation most reach 100% in week three and sit out, so for
about a week the sentence questions come from as few as 2–6 words a day. More
sentences fix this, not a different mix.
