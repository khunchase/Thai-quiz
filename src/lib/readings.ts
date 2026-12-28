import type { ReviewState } from '../types/progress';
import type { Reading } from '../types/reading';
import { solvedAt } from './solved';

/** What the answer to a story's question is saved under. */
export const readingScoreId = (reading: Reading, question: number) => `read:${reading.id}:${question + 1}`;

/** How many of a story's questions were right the last time, or null until all have been answered. */
export function readingScore(reading: Reading, reviewStates: Record<string, ReviewState>): number | null {
  const states = reading.questions.map((_, i) => reviewStates[readingScoreId(reading, i)]);
  // A wrong answer puts the repetitions back to 0.
  return states.every((s) => s?.lastReviewedAt) ? states.filter((s) => s.repetitions > 0).length : null;
}

/** The first story with questions not answered yet; once all are read, the one read longest ago. */
export function nextReading(readings: Reading[], reviewStates: Record<string, ReviewState>): Reading {
  const doneAt = (id: string) => Math.max(reviewStates[id]?.lastReviewedAt ?? 0, solvedAt('reading', id, reviewStates));
  const readAt = (r: Reading) => Math.min(...r.questions.map((_, i) => doneAt(readingScoreId(r, i))));
  return readings.reduce((best, r) => (readAt(r) < readAt(best) ? r : best));
}
