import { expect, it } from 'vitest';
import { STARTER_WORDS } from '../data/starter-words';
import { withExampleSentence } from '../data/example-sentences';
import { generateFillIn } from './fill-in';
import { weakestQuiz } from './work-on';
import { todayKey } from './date-utils';

const allWords = STARTER_WORDS.map(withExampleSentence);
const base = { allWords, distractorWords: allWords, reviewStates: {}, level: 2 as const, sessionLength: 5, direction: 'both' as const, askedIds: [] };

it('mixes everyday words, connecting words and replies', () => {
  const batches = Array.from({ length: 30 }, () => generateFillIn({ ...base, words: allWords.filter((w) => w.level === 1) }));
  for (const batch of batches) {
    expect(batch).toHaveLength(5);
    expect(batch.filter((q) => q.type === 'context')).toHaveLength(2);
  }
  expect(new Set(batches.flat().map((q) => q.type))).toEqual(new Set(['context', 'connector', 'reply']));
});

it('keeps its everyday words when all of them are known and due', () => {
  const due = { easeFactor: 2.5, intervalDays: 8, repetitions: 3, dueAt: Date.now() - 1000, lastReviewedAt: Date.now() - 8 * 864e5, lapses: 0 };
  const reviewStates = Object.fromEntries(allWords.map((w) => [w.id, { wordId: w.id, ...due }]));
  const batch = generateFillIn({ ...base, words: allWords, reviewStates });
  expect(batch.filter((q) => q.type === 'context')).toHaveLength(2);
});

it('goes on with connecting words when every everyday word is learned', () => {
  const types = generateFillIn({ ...base, words: [] }).map((q) => q.type);
  expect(types).toHaveLength(5);
  expect(types).not.toContain('context');
});

it('scores all three as Fill in', () => {
  const date = todayKey();
  const firstTries = { context: [10, 5], connector: [6, 1], reply: [4, 2], typed: [20, 20] };
  const log = { [date]: { date, reviewed: 0, correct: 0, firstTries } } as unknown as Parameters<typeof weakestQuiz>[0];
  expect(weakestQuiz(log)).toEqual({ id: 'context', label: 'Fill in', asked: 20, right: 8 });
});
