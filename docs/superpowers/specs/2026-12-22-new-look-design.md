# App look, part 2: Evening, with Daylight as the light version

## Why

The owner uses the app 30–60 minutes a day on a phone, often outdoors or while
travelling. They find it cluttered and want one calm look on every screen. They
picked "Evening" as the main look and "Daylight" as a light version to switch to.

## Goals

- Every screen uses one look: warm dark ground, line icons, gold only on the one
  main action.
- A light version readable in sunlight, switchable in Settings.
- Main controls sit at the bottom, in thumb reach.
- Tone is readable without colour: a small pitch line under each syllable.

## Not in this part

- What questions are asked, how progress is counted, or any saved study data.
- The new progress report (part 3) and new words (part 4). Progress gets the new
  look only.
- "Bold" and its syllable blocks.

## Approaches

1. **Change the shared colours, type and components first, then each screen**
   (chosen). Both versions come from one set of named colours, so screens are
   written once.
2. Restyle screen by screen. Shows results sooner, but the app looks half old and
   half new for a while, and the light version would need a second pass.
3. A separate light app style. Twice the work for every later change.

## Look

Mockups: `evening` and `daylight`, four screens each.

| Role | Evening | Daylight |
|---|---|---|
| Ground | `#191511` | `#E9F2F6` |
| Panel | `#25201A` | `#FFFFFF` |
| Text | `#F6F0E4` | `#10242E` |
| Secondary text | `#BDB2A0` | `#465A65` |
| Main action | `#ECB842` | `#FFD60A` |
| Tone mid | `#DBE1EA` | `#46515A` |
| Tone low | `#68B0FF` | `#0A5FC8` |
| Tone falling | `#FF7A6B` | `#C0241A` |
| Tone high | `#55D98A` | `#08753A` |
| Tone rising | `#C998FF` | `#7A32C6` |

- **Type:** Onest for the interface and romanization, IBM Plex Sans Thai for Thai,
  looped or loopless as the learner already chose. Same fonts in both versions,
  shipped with the app so they work offline.
- **Icons:** one line-icon set. No emoji as icons. A celebration on finishing may
  keep one.
- **Tone colours are only for tones.** Right and wrong stop using green and red:
  a right answer is a filled light row with ✓, a wrong one a dimmed row with ✕.
  "Know it" and "learn it" use icons and words.
- **Main action:** at most one gold button per screen.

## Screens

- **Practice:** Today and streak at the top, "Practise one thing" as a two-column
  grid, Continue directly above the tabs.
- **Questions, all types:** the word card, then the answers, with no large gap.
  Hint sits beside Play; Back stays at the top. The footer keeps item progress and
  Next. Tone pitch lines show wherever the romanization is shown, and never where
  they would give away a tone question.
- **Words:** search at the top, List / Flashcards beside Add word in the footer,
  tighter rows. In Daylight, words on question cards sit on practice-book lines.
- **Progress, Settings, word cards, flashcards, round and set results:** same
  colours, type, icons and spacing; no new features.
- **Settings:** a new "Look" row: Dark, Light, Match phone. Dark by default, so
  nothing changes brightness by surprise.

## Fixed at the same time

Found while building part 1:

- Deleting your own word asks first.
- Word and deck cards open from a keyboard, and pinch zoom works.
- Small grey text meets 4.5:1 contrast; every button is at least 44 px.
- Practice and Progress show the same streak.

## Constraints

- Saved study data keeps its shape. The only new saved value is the look setting.
- Text contrast at least 4.5:1 (3:1 for large text) in both versions, measured.
- Works at 360, 390 and 430 px wide, with room for the notch and home bar.
- The chosen look applies before the first paint: no flash of the other version.
- No sideways scrolling; long Thai phrases shrink or wrap without clipping marks.
- The part 1 progress check runs again before this goes live.

## Left to the builder

Exact spacing, icon drawings, how the pitch line is drawn, and motion, which stays
short and respects the phone's reduced-motion setting.
