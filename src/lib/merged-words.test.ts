import { describe, expect, it } from 'vitest';
import type { ReviewState } from '../types/progress';
import { foldMergedWords } from './merged-words';

const state = (wordId: string, intervalDays: number, reviewed: string): ReviewState => ({
  wordId, easeFactor: 2.5, intervalDays, repetitions: 3, lapses: 0, dueAt: 0, lastReviewedAt: Date.parse(reviewed),
});
const fold = (...states: ReviewState[]) => foldMergedWords(Object.fromEntries(states.map((s) => [s.wordId, s])));

describe('foldMergedWords', () => {
  it('keeps the better score, whichever word had it, with the later date', () => {
    const [weak, strong] = [state('adj-big', 1, '2026-12-20'), state('maimuan-yai', 30, '2026-12-01')];
    const folded = fold(weak, strong);
    expect(folded).toEqual({ 'adj-big': { ...strong, wordId: 'adj-big', lastReviewedAt: weak.lastReviewedAt } });
    expect(fold(state('adj-big', 30, '2026-12-01'), state('maimuan-yai', 1, '2026-12-20'))['adj-big'].intervalDays).toBe(30);
    expect(foldMergedWords(folded)).toEqual(folded);
  });

  it('does it for each skill apart, and moves a score the other word had none of', () => {
    const folded = fold(state('listen:maimuan-klai', 9, '2026-12-01'), state('dir-near', 2, '2026-12-01'));
    expect(folded['listen:dir-near']).toMatchObject({ wordId: 'listen:dir-near', intervalDays: 9 });
    expect(folded['dir-near'].intervalDays).toBe(2);
    expect(Object.keys(folded)).toHaveLength(2);
  });

  it('never replaces a review from after the merge with an old copy', () => {
    const folded = fold(state('dir-who', 0, '2026-12-28'), state('maimuan-khrai', 30, '2026-12-01'));
    expect(folded['dir-who'].intervalDays).toBe(0);
  });

  it('leaves every other word alone', () => {
    const others = { 'maimuan-khrai-wish': state('maimuan-khrai-wish', 4, '2026-12-01'), 'food-rice': state('food-rice', 4, '2026-12-01') };
    expect(foldMergedWords(others)).toEqual(others);
  });
});
