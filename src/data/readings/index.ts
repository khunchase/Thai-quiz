import type { Reading } from '../../types/reading';
import * as one from './batch-1';
import * as two from './batch-2';
import * as three from './batch-3';
import * as four from './batch-4';
import * as five from './batch-5';
import * as six from './batch-6';
import * as seven from './batch-7';
import * as eight from './batch-8';
import * as nine from './batch-9';

type StoryMeaning = [thai: string, when: RegExp, pronunciation: string, english: string];

const BATCHES: { READINGS: Reading[]; NEW_WORDS: [string, string, string][]; NEW_MEANINGS: StoryMeaning[] }[] = [one, two, three, four, five, six, seven, eight, nine];

/** What the learner is reading on paper too. */
const FIRST = ['s001', 's021', 's022', 's023', 's024', 's025', 's026', 's027', 's028', 's029', 's030'];

/** In the order they're offered: those, then the easier ones sooner. */
export const READINGS: Reading[] = BATCHES.flatMap((b) => b.READINGS).sort(
  (a, b) => Number(FIRST.includes(b.id)) - Number(FIRST.includes(a.id)) || (FIRST.includes(a.id) ? 0 : a.level - b.level)
);

/** Words of the stories that nothing else in the app knows. */
export const READING_WORDS = BATCHES.flatMap((b) => b.NEW_WORDS);

/** The words of `MEANINGS_BY_LINE`, as `thai|english`. */
export const STORY_MEANINGS: ReadonlySet<string> = new Set(BATCHES.flatMap((b) => b.NEW_MEANINGS.map(([thai, , , english]) => `${thai}|${english}`)));

/** What words mean in a story when that's not their card's meaning, by the English of each line, so no other sentence is touched. */
export const MEANINGS_BY_LINE = new Map(
  BATCHES.flatMap((b) =>
    b.READINGS.flatMap((r) => [r.title, ...r.paragraphs.flat(), ...r.questions.flatMap((q) => [q, q.answer, ...q.wrong])])
      .map((line) => [line.english, b.NEW_MEANINGS] as const)
  )
);
