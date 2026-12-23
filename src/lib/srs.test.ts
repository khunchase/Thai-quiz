import { expect, it } from 'vitest';
import type { ReviewState } from '../types/progress';
import { createInitialReviewState, learnedPercent, scheduleNextReview } from './srs';

const HOUR = 60 * 60 * 1000;
const now = Date.now();

it.each([2, 3, 6, 15])('extra practice on a known word with a %i-day gap leaves its % alone', (intervalDays) => {
  let state: ReviewState = { ...createInitialReviewState('w', now), intervalDays, lastReviewedAt: now, dueAt: now + intervalDays * 24 * HOUR };
  const before = learnedPercent(state, now);
  for (let hour = 1; hour <= 6; hour++) state = scheduleNextReview(state, 4, now + hour * HOUR);
  expect(before).toBeGreaterThanOrEqual(50);
  expect(learnedPercent(state, now + 6 * HOUR)).toBe(before);
});
