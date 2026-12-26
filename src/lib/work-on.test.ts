import { describe, expect, it } from 'vitest';
import type { DailyLogEntry, FirstTryCounts, Mistake, ReviewState } from '../types/progress';
import { CONNECTOR_INFO } from '../data/conjunctions';
import { STARTER_WORDS } from '../data/starter-words';
import { dateKey } from './date-utils';
import { baseId, type RoundOptions } from './practice-round';
import { buildWorkOnRound, mixedUpPairs, weakestQuiz, wordsToWorkOn } from './work-on';

const DAY = 24 * 60 * 60 * 1000;
const now = Date.now();
const [A, B, C, D, E] = STARTER_WORDS.filter((w) => w.level === 1 && !CONNECTOR_INFO[w.id]).map((w) => w.id);
const CONNECTOR = Object.keys(CONNECTOR_INFO)[0];

function state(wordId: string, intervalDays: number, lapses = 0): ReviewState {
  return { wordId, easeFactor: 2.5, intervalDays, repetitions: 1, dueAt: now + DAY, lastReviewedAt: now - DAY, lapses };
}
const statesOf = (...list: ReviewState[]) => Object.fromEntries(list.map((s) => [s.wordId, s]));

function day(daysAgo: number, mistakes: Omit<Mistake, 'at'>[], firstTries?: FirstTryCounts): DailyLogEntry {
  const date = new Date(now);
  date.setDate(date.getDate() - daysAgo);
  const at = date.getTime();
  return { date: dateKey(date), reviewed: 0, correct: 0, mistakes: mistakes.map((m) => ({ ...m, at })), firstTries };
}
const logOf = (...days: DailyLogEntry[]) => Object.fromEntries(days.map((d) => [d.date, d]));
const miss = (w: string, a?: string): Omit<Mistake, 'at'> => ({ w, t: 'multiple-choice', a });
const ids = (words: { id: string }[]) => words.map((w) => w.id);

describe('wordsToWorkOn', () => {
  it('puts the words missed most lately first, then lapses, without words at 100%', () => {
    const log = logOf(
      day(40, [miss(E), miss(E), miss(E), miss(E)]),
      day(3, [miss(A), miss(`listen:${B}`), miss(D), miss(D), miss(D)]),
      day(0, [miss(`type:${B}`), miss(`tone:${E}`), miss('deleted-word')])
    );
    const states = statesOf(state(A, 1, 1), state(B, 1, 2), state(C, 1, 5), state(D, 7, 9), state(E, 1));
    expect(ids(wordsToWorkOn(STARTER_WORDS, states, log, now))).toEqual([B, A, C]);
  });

  it('works from lapses alone on a log saved before mistakes were, a round at most', () => {
    const log = { '2026-01-01': { date: '2026-01-01', reviewed: 5, correct: 3 } };
    const many = STARTER_WORDS.slice(0, 12).map((w, i) => state(w.id, 1, i + 1));
    expect(ids(wordsToWorkOn(STARTER_WORDS, statesOf(...many), log, now))).toEqual(ids(STARTER_WORDS.slice(2, 12)).reverse());
    expect(wordsToWorkOn(STARTER_WORDS, {}, {}, now)).toEqual([]);
  });
});

describe('mixedUpPairs', () => {
  it('counts both directions together and needs two', () => {
    const log = logOf(day(2, [miss(A, B), miss(C, D), miss(E, 'ไทย'), miss(E, 'ไทย'), miss(E)]), day(1, [miss(`listen:${B}`, `listen:${A}`)]));
    expect(mixedUpPairs(STARTER_WORDS, log, now).map(ids)).toEqual([[A, B].sort()]);
  });

  it('shows the three mixed up most', () => {
    const times = (n: number, w: string, a: string) => Array.from({ length: n }, () => miss(w, a));
    const log = logOf(day(1, [...times(2, A, B), ...times(5, A, C), ...times(3, A, D), ...times(4, A, E)]));
    expect(mixedUpPairs(STARTER_WORDS, log, now).map(ids)).toEqual([C, E, D].map((id) => [A, id].sort()));
  });
});

describe('weakestQuiz', () => {
  it('waits for two types with 20 answers and adds up the last 30 days only', () => {
    const old = day(30, [], { typed: [50, 0], order: [50, 0] });
    const recent = day(29, [], { typed: [15, 6], 'multiple-choice': [30, 25], order: [19, 0], match: [40, 1] });
    expect(weakestQuiz(logOf(old, recent), now)).toBeNull();
    expect(weakestQuiz(logOf(old, recent, day(0, [], { typed: [5, 4] })), now)).toEqual({ id: 'typed', label: 'Typing', asked: 20, right: 10 });
  });
});

describe('buildWorkOnRound', () => {
  const base = { words: STARTER_WORDS, level: 1, examUnlocked: false, direction: 'both', listening: true, typing: true, now } as const;

  it('asks each word once, in types that suit it', () => {
    const states = statesOf(...[A, B, C, D, E, CONNECTOR].map((id) => state(id, 3, 1)));
    const options: RoundOptions = { ...base, reviewStates: states };
    for (let i = 0; i < 30; i++) {
      const round = buildWorkOnRound(options, {});
      expect(round.map((q) => baseId(q.word.id)).sort()).toEqual([A, B, C, D, E, CONNECTOR].sort());
      expect(new Set(round.map((q) => q.type)).size).toBeGreaterThanOrEqual(3);
      expect(['connector', 'order']).toContain(round.find((q) => q.word.id === CONNECTOR)!.type);
      expect(buildWorkOnRound({ ...options, listening: false, typing: false }, {}).some((q) => q.type === 'listening' || q.type === 'typed')).toBe(false);
    }
  });

  it('does not open a round with the word that closed the last one, unless it is the only one', () => {
    const round = (ids: string[], last: string) =>
      buildWorkOnRound({ ...base, reviewStates: statesOf(...ids.map((id) => state(id, 3, 1))), previousWordIds: [B, last] }, {});
    for (let i = 0; i < 30; i++) {
      for (const last of [A, `type:${A}`]) expect(round([A, B], last).map((q) => baseId(q.word.id))).toEqual([B, A]);
    }
    expect(round([A], A)).toHaveLength(1);
  });
});
