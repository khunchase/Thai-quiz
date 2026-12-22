import type { Word } from '../types/word';
import type { ReviewState } from '../types/progress';
import { LOCKED_CATEGORY_IDS } from '../data/categories';
import { isKnown } from './srs';

/** The words to finish before exam vocabulary unlocks: every built-in level 1–4 word outside the locked categories. */
export function foundationWords(words: Word[]): Word[] {
  return words.filter(
    (w) => !w.custom && w.level !== undefined && w.level <= 4 && !LOCKED_CATEGORY_IDS.includes(w.categoryId)
  );
}

/** How many of those are known (≥ 50%, the app's "known"). */
export function foundationProgress(words: Word[], reviewStates: Record<string, ReviewState>): { known: number; total: number } {
  const list = foundationWords(words);
  return { known: list.filter((w) => isKnown(reviewStates[w.id])).length, total: list.length };
}
