import { describe, expect, it } from 'vitest';
import type { Word } from '../types/word';
import type { FirstTryCounts } from '../types/progress';
import type { QuizQuestion } from '../types/quiz';
import { CONNECTOR_INFO } from '../data/conjunctions';
import { STARTER_WORDS } from '../data/starter-words';
import { isThaiAnswerCorrect } from './answer';
import { generateDailyQuiz as generateWithCards, type DailyQuizOptions } from './daily-quiz';
import { todayKey } from './date-utils';
import { isExamWord, newWordRank } from './learner-level';
import { isCard } from './new-word-cards';
import { baseId } from './practice-round';
import { createInitialReviewState } from './srs';
import { typeableIds } from './word-questions';

const OPEN = STARTER_WORDS.filter((w) => !isExamWord(w));
const NOW = Date.now();
/** Known, and not due yet. */
const known = (id: string) => ({ ...createInitialReviewState(id), intervalDays: 6, dueAt: NOW + 3 * 24 * 60 * 60 * 1000 });

/** The set's questions; new-word-cards.test.ts is about the cards. */
const generateDailyQuiz = (...args: Parameters<typeof generateWithCards>) => generateWithCards(...args).filter((q) => !isCard(q));

/** The questions of 8 new learners' sets, since the picks are random. */
function questions(options?: DailyQuizOptions, words: Word[] = OPEN): QuizQuestion[] {
  return Array.from({ length: 8 }, () => generateDailyQuiz(words, {}, options)).flat();
}
const directionsOf = (list: QuizQuestion[]) =>
  new Set(list.filter((q) => q.type === 'multiple-choice').map((q) => q.direction));
/** The levels of the new words asked; connectors have none. */
const levelsOf = (list: QuizQuestion[]) =>
  new Set(list.flatMap((q) => q.pairs ?? [q.word]).filter((w) => !CONNECTOR_INFO[w.id]).map((w) => w.level));

describe("the Pop quiz's missed questions", () => {
  const states = Object.fromEntries(OPEN.map((w) => [w.id, known(w.id)]));
  const missedOf = (n: number): QuizQuestion[] =>
    OPEN.filter((w) => !CONNECTOR_INFO[w.id]).slice(0, n).map((word, i) => ({
      id: `pop-${i}`, word, type: 'spelling', direction: 'en-th', spelling: { answer: word.thai, choices: [word.thai, 'x', 'y'] }, again: true,
    }));

  it('take places in the set of 20, all of them, after its first five questions', () => {
    for (const n of [0, 1, 4, 10]) {
      const again = missedOf(n);
      for (let i = 0; i < 8; i++) {
        const set = generateDailyQuiz(OPEN, states, { again });
        expect(set).toHaveLength(20);
        expect(set.filter((q) => q.again).map((q) => q.id).sort()).toEqual(again.map((q) => q.id).sort());
        expect(set.slice(0, 5).some((q) => q.again)).toBe(false);
        // The rest of the set is about other words, of every type.
        const others = set.filter((q) => !q.again);
        const asked = new Set(others.flatMap((q) => q.pairs ?? [q.word]).map((w) => baseId(w.id)));
        for (const q of again) expect(asked.has(q.word.id)).toBe(false);
        expect([...new Set(others.map((q) => q.type))].sort()).toEqual(['connector', 'context', 'match', 'multiple-choice', 'order', 'typed']);
      }
    }
  });

  it("aren't also typed in the set, though misspelled lately", () => {
    const again = missedOf(6);
    const date = todayKey(new Date(NOW));
    const mistakes = again.map((q, i) => ({ w: `type:${q.word.id}`, t: 'typed' as const, a: 'x', at: NOW - i }));
    const missedStates = Object.fromEntries(again.map((q) => [`type:${q.word.id}`, createInitialReviewState(`type:${q.word.id}`)]));
    for (let i = 0; i < 8; i++) {
      const set = generateDailyQuiz(OPEN, { ...states, ...missedStates }, { again, dailyLog: { [date]: { date, reviewed: 6, correct: 0, mistakes } } });
      expect(set).toHaveLength(20);
      for (const q of again) expect(set.filter((other) => baseId(other.word.id) === q.word.id)).toHaveLength(1);
    }
  });

  it("don't move a new word's card away from before its question", () => {
    for (let i = 0; i < 8; i++) {
      const set = generateWithCards(OPEN, {}, { again: missedOf(6) });
      for (const card of set.filter(isCard)) {
        expect(set.findIndex((q) => !isCard(q) && q.word.id === card.word.id)).toBeGreaterThan(set.indexOf(card));
      }
    }
  });
});

describe('generateDailyQuiz', () => {
  it('asks for typed answers in Thai, and leaves them out when questions go Thai to English', () => {
    // Only known words are typed.
    const states = Object.fromEntries(OPEN.map((w) => [w.id, known(w.id)]));
    const typed = (direction?: DailyQuizOptions['direction'], typing?: boolean) => {
      const sets = Array.from({ length: 8 }, () => generateDailyQuiz(OPEN, states, { direction, typing }));
      expect(sets.map((s) => s.length)).toEqual(Array(8).fill(20));
      return sets.flat().filter((q) => q.type === 'typed');
    };
    for (const direction of [undefined, 'en-th'] as const) {
      const questions = typed(direction);
      expect(questions.map((q) => q.direction)).toEqual(Array(24).fill('en-th'));
      for (const q of questions) expect(isThaiAnswerCorrect(q.word.thai, q.word.thai)).toBe(true);
    }
    expect(typed('th-en')).toEqual([]);
    expect(typed('both', false)).toEqual([]);
  });

  it('types known words under their own score, ones due for typing first, never ones due for review or still being learned', () => {
    const typeable = [...typeableIds(OPEN)];
    const [toType, ...others] = typeable.slice(0, 40);
    const resting = [toType, ...others.slice(0, 5)];
    const states = Object.fromEntries([
      ...resting.map((id) => [id, known(id)]),
      ...others.slice(5, 20).map((id) => [id, { ...known(id), dueAt: NOW - 1 }]),
      ...others.slice(20).map((id) => [id, { ...known(id), intervalDays: 1 }]),
      [`type:${toType}`, { ...known(`type:${toType}`), dueAt: NOW - 1 }],
    ]);
    for (let i = 0; i < 20; i++) {
      const set = generateDailyQuiz(OPEN, states, { now: NOW });
      const typed = set.filter((q) => q.type === 'typed').map((q) => q.word.id);
      expect(typed).toHaveLength(3);
      expect(typed).toContain(`type:${toType}`);
      expect(resting.map((id) => `type:${id}`)).toEqual(expect.arrayContaining(typed));
      const asked = set.flatMap((q) => q.pairs ?? [q.word]).map((w) => baseId(w.id));
      expect(new Set(asked).size).toBe(asked.length);
    }
  });

  it('asks more of the weakest quiz, the words misspelled lately, and the weakest grammar point', () => {
    const ids = [...typeableIds(OPEN)].slice(0, 40);
    // Misspelled lately and due on sight as well; the last one was typed right twice since.
    const misspelled = ids.slice(0, 5);
    const fixed = ids[5];
    const comparing = { ...createInitialReviewState('grammar:comparison'), seenSentences: { a: 1, b: 2, c: 3 } };
    const states = {
      ...Object.fromEntries(OPEN.map((w) => [w.id, known(w.id)])),
      ...Object.fromEntries(misspelled.flatMap((id) => [[id, { ...known(id), dueAt: NOW - 1 }], [`type:${id}`, { ...createInitialReviewState(`type:${id}`), repetitions: 1 }]])),
      [fixed]: { ...known(fixed), dueAt: NOW - 1 },
      [`type:${fixed}`]: { ...createInitialReviewState(`type:${fixed}`), repetitions: 2 },
      'grammar:comparison': comparing,
    };
    const date = todayKey(new Date(NOW));
    const mistakes = [...misspelled, fixed].map((id) => ({ w: `type:${id}`, t: 'typed' as const, a: 'ก', at: NOW - 1000 }));
    // The set has no Tones questions, so Typing is its weakest.
    const firstTries = { tone: [40, 8], typed: [40, 16], context: [40, 36] } satisfies FirstTryCounts;
    const dailyLog = { [date]: { date, reviewed: 80, correct: 52, mistakes, firstTries } };
    // One word said right since counts as fixed too.
    const said = { [`say:${misspelled[0]}`]: { ...known(`say:${misspelled[0]}`), repetitions: 2, lastReviewedAt: NOW } };
    const afterSaying = generateDailyQuiz(OPEN, { ...states, ...said }, { now: NOW, dailyLog });
    expect(afterSaying.map((q) => q.word.id)).not.toContain(`type:${misspelled[0]}`);
    for (let i = 0; i < 10; i++) {
      const set = generateDailyQuiz(OPEN, states, { now: NOW, dailyLog });
      expect(set).toHaveLength(20);
      const typed = set.filter((q) => q.type === 'typed').map((q) => q.word.id);
      expect(typed).toHaveLength(6);
      expect(typed).toEqual(expect.arrayContaining(misspelled.map((id) => `type:${id}`)));
      expect(typed).not.toContain(`type:${fixed}`);
      expect(set.map((q) => q.orderSentence?.grammar?.tag)).toContain('comparison');
      const asked = set.flatMap((q) => q.pairs ?? [q.word]).map((w) => baseId(w.id));
      expect(new Set(asked).size).toBe(asked.length);
    }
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
      expect(levelsOf(set)).toEqual(new Set([3, 1]));
    }
  });
});
