import type { Word } from '../types/word';
import type { ReviewState } from '../types/progress';
import { ADDED_WORD_IDS } from '../data/added-words';
import { LOCKED_CATEGORY_IDS } from '../data/categories';
import { isKnown } from './srs';

/**
 * The words to finish before exam vocabulary unlocks: every built-in level 1–4 word outside the locked categories.
 * Not those added later, or whoever had finished, or was close, would be sent back. That goes for a new phone too, where
 * the saved progress is all there is to tell by.
 */
export function foundationWords(words: Word[]): Word[] {
  return words.filter(
    (w) =>
      !w.custom &&
      w.level !== undefined &&
      w.level <= 4 &&
      !LOCKED_CATEGORY_IDS.includes(w.categoryId) &&
      !ADDED_WORD_IDS.has(w.id)
  );
}

/** How many of those are known (≥ 50%, the app's "known"). */
export function foundationProgress(words: Word[], reviewStates: Record<string, ReviewState>): { known: number; total: number } {
  const list = foundationWords(words);
  return { known: list.filter((w) => isKnown(reviewStates[w.id])).length, total: list.length };
}
