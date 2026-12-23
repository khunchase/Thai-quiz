import { describe, expect, it } from 'vitest';
import type { Word } from '../types/word';
import type { QuizQuestion } from '../types/quiz';
import { CONNECTOR_INFO } from '../data/conjunctions';
import { STARTER_WORDS } from '../data/starter-words';
import { isThaiAnswerCorrect } from './answer';
import { generateDailyQuiz, type DailyQuizOptions } from './daily-quiz';
import { isExamWord, newWordRank } from './learner-level';
import { createInitialReviewState } from './srs';

const OPEN = STARTER_WORDS.filter((w) => !isExamWord(w));

/** The questions of 8 new learners' sets, since the picks are random. */
function questions(options?: DailyQuizOptions, words: Word[] = OPEN): QuizQuestion[] {
  return Array.from({ length: 8 }, () => generateDailyQuiz(words, {}, options)).flat();
}
const directionsOf = (list: QuizQuestion[]) =>
  new Set(list.filter((q) => q.type === 'multiple-choice').map((q) => q.direction));
/** The levels of the new words asked; connectors have none. */
const levelsOf = (list: QuizQuestion[]) =>
  new Set(list.flatMap((q) => q.pairs ?? [q.word]).filter((w) => !CONNECTOR_INFO[w.id]).map((w) => w.level));

describe('generateDailyQuiz', () => {
  it('asks for typed answers in Thai, and leaves them out when questions go Thai to English', () => {
    // Only words seen before are typed, so every word here is still being learned.
    const states = Object.fromEntries(OPEN.map((w) => [w.id, { ...createInitialReviewState(w.id), intervalDays: 1 }]));
    const typed = (direction?: DailyQuizOptions['direction']) => {
      const sets = Array.from({ length: 8 }, () => generateDailyQuiz(OPEN, states, { direction }));
      expect(sets.map((s) => s.length)).toEqual(Array(8).fill(20));
      return sets.flat().filter((q) => q.type === 'typed');
    };
    for (const direction of [undefined, 'en-th'] as const) {
      const questions = typed(direction);
      expect(questions.map((q) => q.direction)).toEqual(Array(24).fill('en-th'));
      for (const q of questions) expect(isThaiAnswerCorrect(q.word.thai, q.word.thai)).toBe(true);
    }
    expect(typed('th-en')).toEqual([]);
  });

  it('starts with the everyday words of the easiest level', () => {
    // The other types can run out: few of these words have a sentence here.
    const fresh = questions().filter((q) => q.type === 'multiple-choice');
    expect(fresh.length).toBeGreaterThan(0);
    for (const q of fresh) expect(newWordRank(q.word)).toBe(1);
  });

  it('asks multiple choice both ways unless a direction is set', () => {
    expect(directionsOf(questions())).toEqual(new Set(['th-en', 'en-th']));
    expect(directionsOf(questions({ direction: 'th-en' }))).toEqual(new Set(['th-en']));
    expect(directionsOf(questions({ direction: 'en-th' }))).toEqual(new Set(['en-th']));
  });

  it('offers the answers in the set direction', () => {
    for (const q of questions({ direction: 'th-en' }).filter((q) => q.type === 'multiple-choice')) {
      expect(q.options!.map((o) => o.text)).toContain(q.word.english);
    }
  });

  it('takes new words from the pinned level, and the easiest ones without a pin', () => {
    // Order questions need a word with a sentence, which only some levels have.
    const noOrder = (list: QuizQuestion[]) => list.filter((q) => q.type !== 'order');
    expect(levelsOf(noOrder(questions()))).toEqual(new Set([1]));
    expect(levelsOf(noOrder(questions({ pinnedLevel: null })))).toEqual(new Set([1]));
    expect(levelsOf(noOrder(questions({ pinnedLevel: 3 })))).toEqual(new Set([3]));
  });

  it('falls back to the easiest words when the pinned level runs out', () => {
    const at = (level: number, count: number) => OPEN.filter((w) => w.level === level).slice(0, count);
    const words = [...at(4, 60), ...at(1, 60), ...at(3, 2)];
    for (let i = 0; i < 20; i++) {
      const set = generateDailyQuiz(words, {}, { pinnedLevel: 3 });
      expect(set).toHaveLength(20);
      expect(levelsOf(set)).toEqual(new Set([3, 1]));
    }
  });
});
