import type { ReviewState } from '../types/progress';
import type { Reading } from '../types/reading';

/** What the answer to a story's question is saved under. */
export const readingScoreId = (reading: Reading, question: number) => `read:${reading.id}:${question + 1}`;

/** The first story with questions not answered yet; once all are read, the one read longest ago. */
export function nextReading(readings: Reading[], reviewStates: Record<string, ReviewState>): Reading {
  const readAt = (r: Reading) => Math.min(...r.questions.map((_, i) => reviewStates[readingScoreId(r, i)]?.lastReviewedAt ?? 0));
  return readings.reduce((best, r) => (readAt(r) < readAt(best) ? r : best));
}
