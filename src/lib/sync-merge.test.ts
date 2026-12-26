import { describe, expect, it } from 'vitest';
import type { ReviewState } from '../types/progress';
import type { Word } from '../types/word';
import { BLANK_PROGRESS, mergeDeck, mergeProgress, type ProgressData } from './sync-merge';

const review = (wordId: string, lastReviewedAt: number | null, intervalDays = 1): ReviewState => ({
  wordId, easeFactor: 2.5, intervalDays, repetitions: 1, dueAt: 0, lastReviewedAt, lapses: 0,
});
const progress = (data: Partial<ProgressData>): ProgressData => ({ ...BLANK_PROGRESS, ...data });
const day = (date: string, reviewed: number, correct: number, more = {}) => ({ [date]: { date, reviewed, correct, ...more } });
const word = (id: string, english = id): Word => ({ id, english, thai: id, romanization: id, categoryId: 'c', custom: true });
const cat = (id: string, name = id) => ({ id, name, icon: 'x', custom: true });

describe('mergeProgress', () => {
  it('keeps the newest review of each word, and words only one side has', () => {
    const row = progress({ reviewStates: { a: review('a', 10, 1), b: review('b', 30, 3), r: review('r', 5), n: review('n', 1) } });
    const local = progress({ reviewStates: { a: review('a', 20, 2), b: review('b', 20, 2), l: review('l', 5), n: review('n', null) } });
    const { reviewStates } = mergeProgress(row, local);
    expect(reviewStates).toEqual({ a: local.reviewStates.a, b: row.reviewStates.b, r: row.reviewStates.r, l: local.reviewStates.l, n: row.reviewStates.n });
  });

  it('joins the sentences seen on both sides, latest time first, whichever review is newer', () => {
    const seen = (lastReviewedAt: number, seenSentences?: Record<string, number>) => ({ ...review('a', lastReviewedAt), seenSentences });
    const of = (state: ReviewState) => progress({ reviewStates: { a: state } });
    const joined = seen(20, { x: 20, y: 15, z: 5 });
    const older = of(seen(15, { x: 10, y: 15 }));
    const newer = of(seen(20, { x: 20, z: 5 }));
    expect(mergeProgress(older, newer).reviewStates.a).toEqual(joined);
    expect(mergeProgress(newer, older).reviewStates.a).toEqual(joined);
    // One side comes from a version that didn't save them.
    expect(mergeProgress(older, of(seen(20))).reviewStates.a).toEqual(seen(20, { x: 10, y: 15 }));
  });

  it('takes the larger reviewed/correct pair from one side, never a mix or a sum', () => {
    const row = progress({ dailyLog: { ...day('2026-12-20', 10, 3), ...day('2026-12-21', 5, 5), ...day('2026-12-22', 4, 2) } });
    const local = progress({ dailyLog: { ...day('2026-12-20', 8, 8), ...day('2026-12-21', 7, 1), ...day('2026-12-22', 4, 3), ...day('2026-12-23', 1, 1) } });
    expect(mergeProgress(row, local).dailyLog).toEqual({
      ...day('2026-12-20', 10, 3), ...day('2026-12-21', 7, 1), ...day('2026-12-22', 4, 3), ...day('2026-12-23', 1, 1),
    });
  });

  it('takes the larger seconds and any finished set, whichever side they are on', () => {
    const dailyQuiz = { correct: 18, total: 20 };
    const more = progress({ dailyLog: day('2026-12-22', 9, 9, { seconds: 10 }) });
    const less = progress({ dailyLog: day('2026-12-22', 2, 1, { seconds: 60, dailyQuiz }) });
    const both = day('2026-12-22', 9, 9, { seconds: 60, dailyQuiz });
    expect(mergeProgress(more, less).dailyLog).toEqual(both);
    expect(mergeProgress(less, more).dailyLog).toEqual(both);
  });

  it('takes the later last answer, whichever side it is on', () => {
    const more = progress({ dailyLog: day('2026-12-22', 9, 9, { lastAnswer: { at: 10, offset: -420 } }) });
    const less = progress({ dailyLog: day('2026-12-22', 2, 1, { lastAnswer: { at: 20, offset: 480 } }) });
    const old = progress({ dailyLog: day('2026-12-22', 12, 9) });
    const both = day('2026-12-22', 9, 9, { lastAnswer: { at: 20, offset: 480 } });
    expect(mergeProgress(more, less).dailyLog).toEqual(both);
    expect(mergeProgress(less, more).dailyLog).toEqual(both);
    expect(mergeProgress(less, old).dailyLog).toEqual(day('2026-12-22', 12, 9, { lastAnswer: { at: 20, offset: 480 } }));
  });

  it('adds no seconds or set to days saved before those existed', () => {
    const old = progress({ dailyLog: day('2026-01-01', 3, 2) });
    expect(mergeProgress(old, old).dailyLog['2026-01-01']).toStrictEqual({ date: '2026-01-01', reviewed: 3, correct: 2 });
  });

  it("joins both sides' mistakes once each, and takes the larger counts of each question type", () => {
    const [shared, pair, mine, theirs] = [
      { w: 'a', t: 'typed' as const, a: 'ก', at: 1 },
      { w: 'b', t: 'match' as const, a: 'c', at: 1 },
      { w: 'a', t: 'typed' as const, at: 3 },
      { w: 'd', t: 'tone' as const, a: 'mid low', at: 2 },
    ];
    const row = progress({ dailyLog: day('2026-12-22', 9, 5, { mistakes: [shared, pair, theirs], firstTries: { typed: [2, 1], match: [5, 4], tone: [2, 1] } }) });
    const local = progress({ dailyLog: day('2026-12-22', 8, 5, { mistakes: [shared, pair, mine], firstTries: { typed: [3, 1], match: [5, 4] } }) });
    const both = progress({
      dailyLog: day('2026-12-22', 9, 5, { mistakes: [shared, pair, theirs, mine], firstTries: { typed: [3, 1], match: [5, 4], tone: [2, 1] } }),
    });
    expect(mergeProgress(row, local)).toEqual(both);
    expect(mergeProgress(local, row)).toEqual(both);
    expect(mergeProgress(both, local)).toEqual(both);
  });

  it('keeps the latest 500 mistakes of both sides, and the same ones when merged again', () => {
    // All at one time, as after a matching question: which ones go must not depend on the order they come in.
    const list = (prefix: string) => Array.from({ length: 300 }, (_, i) => ({ w: prefix + i, t: 'match' as const, at: 1 }));
    const row = progress({ dailyLog: day('2026-12-21', 300, 0, { mistakes: list('r') }) });
    const local = progress({ dailyLog: day('2026-12-22', 300, 0, { mistakes: list('l') }) });
    const once = mergeProgress(row, local);
    expect(Object.values(once.dailyLog).flatMap((d) => d.mistakes)).toHaveLength(500);
    expect(mergeProgress(once, local)).toEqual(once);
    expect(mergeProgress(row, once)).toEqual(once);
  });

  it('takes the larger xp and longest streak, and the streak of the later day', () => {
    const row = progress({ xp: 50, currentStreak: 9, longestStreak: 9, lastActiveDate: '2026-12-20' });
    const local = progress({ xp: 80, currentStreak: 2, longestStreak: 4, lastActiveDate: '2026-12-23' });
    const merged = { xp: 80, currentStreak: 2, longestStreak: 9, lastActiveDate: '2026-12-23' };
    expect(mergeProgress(row, local)).toMatchObject(merged);
    expect(mergeProgress(local, row)).toMatchObject(merged);
  });

  it('counts streaks that touch as one, however often it runs', () => {
    const row = progress({ currentStreak: 101, longestStreak: 101, lastActiveDate: '2026-12-21' });
    const local = progress({ currentStreak: 2, longestStreak: 2, lastActiveDate: '2026-12-22' });
    const merged = mergeProgress(row, local);
    expect(merged).toMatchObject({ currentStreak: 102, longestStreak: 102, lastActiveDate: '2026-12-22' });
    expect(mergeProgress(merged, local)).toEqual(merged);
  });

  it('keeps the better known side of a join in later merges', () => {
    const known = { ...review('w', 1000), intervalDays: 95 };
    const first = { ...review('w', 2000), intervalDays: 1 };
    const joined = mergeProgress(progress({ reviewStates: { w: first } }), progress({ reviewStates: { w: known } }), undefined, true);
    for (const again of [mergeProgress(joined, progress({ reviewStates: { w: first } })), mergeProgress(progress({ reviewStates: { w: first } }), joined)]) {
      expect(again.reviewStates.w.intervalDays).toBe(95);
    }
  });

  it('takes the longer streak when both sides end on the same day', () => {
    const a = progress({ currentStreak: 3, longestStreak: 3, lastActiveDate: '2026-12-22' });
    const b = progress({ currentStreak: 1, longestStreak: 1, lastActiveDate: '2026-12-22' });
    expect(mergeProgress(a, b)).toMatchObject({ currentStreak: 3, longestStreak: 3 });
    expect(mergeProgress(b, a)).toMatchObject({ currentStreak: 3, longestStreak: 3 });
    expect(mergeProgress(BLANK_PROGRESS, b)).toEqual(b);
  });

  it('changes nothing when merged again, and leaves its inputs alone', () => {
    const row = progress({ reviewStates: { a: review('a', 1) }, dailyLog: day('2026-12-21', 3, 3), xp: 5, currentStreak: 1, longestStreak: 1, lastActiveDate: '2026-12-21' });
    const local = progress({ reviewStates: { b: review('b', 2) }, dailyLog: day('2026-12-22', 1, 0, { seconds: 4 }), xp: 7, currentStreak: 2, longestStreak: 2, lastActiveDate: '2026-12-22' });
    const copies = structuredClone([row, local]);
    const once = mergeProgress(row, local);
    expect(mergeProgress(once, local)).toEqual(once);
    expect(mergeProgress(row, once)).toEqual(once);
    expect([row, local]).toEqual(copies);
  });

  describe('after a reset here', () => {
    const resetAt = new Date(2026, 11, 20, 12).getTime();
    const before = { reviewStates: { a: review('a', resetAt - 1) }, dailyLog: { ...day('2026-12-19', 9, 9), ...day('2026-12-20', 5, 5) }, xp: 900, currentStreak: 40, longestStreak: 60, lastActiveDate: '2026-12-20' };

    it('stays reset', () => {
      expect(mergeProgress(before, BLANK_PROGRESS, resetAt)).toEqual(BLANK_PROGRESS);
    });

    it('keeps answers given here since, and what another device did after the reset', () => {
      const local = progress({ reviewStates: { b: review('b', resetAt + 5) }, dailyLog: day('2026-12-20', 1, 1), xp: 10, currentStreak: 1, longestStreak: 1, lastActiveDate: '2026-12-20' });
      expect(mergeProgress(before, local, resetAt)).toEqual(local);
      const row = progress({ ...before, reviewStates: { ...before.reviewStates, c: review('c', resetAt + 9) }, dailyLog: { ...before.dailyLog, ...day('2026-12-22', 4, 4) }, currentStreak: 42, lastActiveDate: '2026-12-22' });
      expect(mergeProgress(row, local, resetAt)).toEqual({
        reviewStates: { b: local.reviewStates.b, c: row.reviewStates.c },
        dailyLog: { ...day('2026-12-20', 1, 1), ...day('2026-12-22', 4, 4) },
        xp: 10, currentStreak: 3, longestStreak: 3, lastActiveDate: '2026-12-22',
      });
    });
  });
});

describe('mergeDeck', () => {
  it('joins words and categories by id; this device wins', () => {
    const row = { customWords: [word('a', 'old'), word('b')], customCategories: [cat('x', 'old'), cat('y')] };
    const local = { customWords: [word('a', 'new'), word('c')], customCategories: [cat('x', 'new'), cat('z')] };
    expect(mergeDeck(row, local)).toEqual({
      customWords: [word('a', 'new'), word('b'), word('c')],
      customCategories: [cat('x', 'new'), cat('y'), cat('z')],
    });
  });

  it('does not bring back what was deleted here', () => {
    const row = { customWords: [word('a'), word('b')], customCategories: [cat('x'), cat('y')] };
    const local = { customWords: [word('b')], customCategories: [cat('y')] };
    expect(mergeDeck(row, local, ['a', 'x'])).toEqual(local);
  });

  it('keeps something deleted here and then added again', () => {
    const deck = { customWords: [], customCategories: [cat('my-words')] };
    expect(mergeDeck(deck, deck, ['my-words'])).toEqual(deck);
  });
});
