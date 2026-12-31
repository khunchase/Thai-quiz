# Thai Word Quiz

A mobile-first Thai vocabulary quiz webapp. Mixes multiple-choice, typed-answer,
and flashcard questions in both directions (Thai → English and English → Thai),
schedules review with a spaced-repetition (SM-2) algorithm, and tracks XP,
levels, and streaks. All progress is stored locally in the browser — no
account or backend required.

## Features

- **Mixed question types** — multiple choice, typed answer, and flip
  flashcards, randomly rotated each session.
- **Words quiz** — pick a word's meaning, or the word for a meaning.
- **What would you say back?** — someone says something in Thai and you pick the
  reply, from four (350 everyday situations: hotel, taxi, clinic, small talk…).
  Mixed into the Fill in quiz and about every other Continue round, from
  level 2. Each has its own score.
- **Listening quiz** — hear a word with nothing written and pick its meaning
  from four choices; replay it at normal or half speed. The spelling shows
  after you answer. Words that sound the same are never offered together, and
  listening progress is tracked apart from the Words quiz. Needs a Thai
  text-to-speech voice on the device.
  **Can't listen now** skips it and leaves listening questions out of
  Continue for 30 minutes.
- **Fill in quiz** — pick the word that's missing from a sentence, from four.
  About two in five blank an everyday word out of one of its example sentences
  (up to two of the words in each Continue round are asked this way too). The rest
  ask 37 conjunctions and connectors (เมื่อ, ก่อนที่, หลังจากที่, ตราบใดที่,
  เท่าที่, แม้ว่า, ก็เลย…), with some *What would you say back?* questions. The
  English highlights the relationship ("[When] I was young…"), and wrong options
  always express a different one. Once you know a connector, about one in three
  of its questions is a *Which one fits?* comparison with only the ones it's
  easily confused with (348 in all), and the answer says why. A connector's card
  shows how to use it.
- **Typing quiz** — see the English, type the Thai. It only asks words you've
  met before. Each Continue round also has one or two typed questions, for words you
  already know on sight. Typing has its own score, so a typed answer never
  changes the word's own percentage.
  **Say it**, beside the typing, answers with the mic of the phone's Thai
  keyboard instead. A word that sounds the same counts as right, the first miss
  is free in case it misheard, and speaking has a score of its own. Typed
  questions are picked by whichever of the two was used last.
  **Can't type now** skips it and leaves typed questions out of Continue and
  new daily sets for 30 minutes. They're also left out when the question
  direction is Thai → English.
- **Order quiz** — rebuild a Thai sentence from its shuffled word blocks to
  match the English ("What do you like to eat?" → คุณ ชอบ กิน อะไร). Tap a
  block to add it, or drag it to exactly where it goes (and back out); used
  blocks leave a dotted gap so the word bank never shifts. Equally natural
  orders (time words first or last) count as right. 759 sentences, each for one
  of 14 grammar points (counting, ให้, ที่, ว่า…). An answer counts toward the
  point's own score, not the word's: weak and due points come back first, then
  ones not tried yet.
- **Tone Rules quiz** — learn the tone rules themselves. Each question is a
  rule written as a sum ("Low class + dead, short vowel + no tone mark = ?")
  and you pick the tone; the answer explains why and lists real syllables from
  the deck that follow it (รัก, นก, คิด…). All 15 rules (class × live/dead ×
  vowel length, and each tone mark) are tracked as their own review items, and
  like the letters they never run out.
- **Letter Classes quiz** — see a consonant (ข) and pick its class: mid, high
  or low. The answer shows the letter's name (ข ไข่, egg), every letter in
  that class, and the classic memory sentence (ไก่จิกเด็กตายบนปากโอ่ง for mid,
  ผีฝากถุงข้าวสารให้ฉัน for high). Each of the 42 consonants is its own
  review item. It never runs out: letters you're due for, new to or still
  learning come first, then the ones you answered longest ago.
- **Classifiers quiz** — see a noun and a number (ร่ม สอง …) and give the word
  that counts it. The Korean comes first (셔츠 다섯 벌), as Korean counts the same
  way, and the answer says where the two differ. New classifiers are picked from four, the wrong ones being
  those easily mixed up; once one has been right, it's typed about half the
  time. The score is the classifier's, so its nouns take turns, a missed one
  first. Twelve everyday ones come before the rest. Where people say more than
  one (ไข่ ฟอง or ใบ), each counts as right, and a typed อัน or ชิ้น for a small
  thing gets a free second try. Once four are known, some questions are whole
  phrases to put in order.
- **Already solved** — under every question until it's answered. It keeps that
  kind of question about that word away for 7 days, on all your devices, and
  puts another in its place. Other kinds still ask the word, and nothing is
  counted. For Order, connecting words, tones, replies and stories only that
  sentence or question is hidden. **Undo** shows for a few seconds.
- **Practice** — one Continue button that decides what to ask. The day opens
  with the Pop quiz: ten questions made from your own mistakes, such as how you
  misspelled a word or the part of a sentence you put in the wrong order. Each is
  asked once; the ones you miss come back a little way into today's set, and up to
  four of them in the next Pop quiz. Then comes today's set: 20 questions mixing multiple choice,
  word in context (fill the blank in an example sentence), typed answers,
  matching pairs, connector sentences and word order. Words come from your own
  progress: due for review, still learning, and some new ones. The ones you
  missed most lately come first, the question type you score lowest on gets three more
  questions, and one word-order question is on your weakest grammar point. A new word is
  shown on a card first, with its sound, meaning and an example, and its question
  comes a few later; "I know this" skips it. Missed questions
  come back at the end until you get them right, and you can leave midway and
  pick the set up again the same day on the same device. After that, Continue
  plays rounds of 10 built from your latest answers, two of them made from your
  mistakes, with missed questions coming back in the same way. Of the words due for
  review, the least learned come first, and even with a long backlog each round
  brings a new word. Sentence questions show sentences you haven't
  seen first, then the ones you saw longest ago. Any single quiz is one tap
  away under "Practise one thing", and minutes practised count toward a daily
  goal.
- **Both directions** — Thai script → English and English → Thai. Multiple choice
  is mixed or fixed to one direction via Settings; typed answers are always typed
  in Thai.
- **Spaced repetition** — an SM-2 scheduler tracks per-word ease/interval so
  words you struggle with resurface sooner.
- **2,600 word starter deck**, levels 1–5 on every word except the connectors, covering everyday topics (greetings, numbers, family,
  food, colors, time, verbs, places, animals, adjectives, pronouns, body
  parts, health, clothing, weather & nature, transportation, technology,
  shopping, work, school, emotions, household items, directions/question
  words, conjunctions & connectors, and classifiers). The Words tab lists them by level, searches all of them, and
  lets you add, edit, and delete your own words.
- **Textbook romanization** — pronunciations follow the Thai Language
  Station convention (khɔ̀ɔp khun, chɯ̂ɯ, rooŋ riian).
- **Word breakdowns** — compound words list the smaller words they're made
  of under the word's details (น้ำตก → น้ำ water, ตก fall), for about 750
  words. Tap a part to open its own card.
- **Similar words and opposites** — about 1,300 words list others close to
  them, with how each differs, and their opposites. Tap one to open its card.
  A question's hint leaves them out until you answer.
- **Tappable sentences** — tap any word of an example sentence to open its
  card. In Fill in questions this works once you've answered.
- **Word by word** — after an answer, a list says what each word means in that
  sentence, not just what its card says: ให้ is "to give" on its card but often
  "to have (someone do)" in a sentence. Words that belong together share a line
  (การบันทึก, a record) with their parts under it, and a "Literally" line is
  there for the few sentences where the words still don't add up.
- **Classifiers** — the back of a noun's flashcard (and its details sheet)
  shows the classifier used to count it, with an example: หมา → ตัว
  (หมา สอง ตัว, two dogs). About 370 nouns are mapped to 38 classifiers
  (ตัว, คน, อัน, ใบ, ลูก, คัน, เล่ม, หลัง, เครื่อง, แห่ง, คู่…), and the
  classifiers themselves are in the word list too.
- **Audio pronunciation** via the browser's built-in speech synthesis
  (`th-TH` voice when available).
- **Tone colors and pitch lines** — each Thai syllable is colored by its tone,
  and a small line under its romanization shows how the pitch moves. Example
  sentences are colored too, with tone marks in their romanization. Settings
  can turn both off; only the places that teach tones keep the line, without
  color. A question never shows the tone it asks for before you answer.
- **Two Thai fonts** — the font button switches between Sarabun (the loops of
  official papers) and Kanit (modern, no loops, with ข, ง, ท and ก drawn as on many signs), everywhere at once.
- **Spaces between words** — Thai is written without them; a button beside the
  font button puts one between the words of every sentence. Off by default.
- **Dark and light looks** — a warm dark look and a bright light one. Pick
  either in Settings, or let the app match your phone.
- **Thai script first** — a question shows only the Thai script; the
  pronunciation appears once you answer.
- **Progress dashboard** — level/XP bar, day streak, 7-day activity chart,
  and words known by level. "Work on these" at the top lists the words missed
  most in the last 30 days, with a button to practise them, the words often
  mixed up with each other, the weakest grammar points (tap one to practise it),
  and the quiz with the lowest score.

## Stack

Vite + React 19 + TypeScript, Tailwind CSS v4, Zustand (persisted to
`localStorage`), Recharts, Framer Motion.

## Development

```bash
npm install
npm run dev      # start dev server
npm test          # unit tests (Vitest)
npm run lint      # oxlint
npm run build     # typecheck + production build
```
