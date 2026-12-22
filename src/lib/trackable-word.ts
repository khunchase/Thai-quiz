import type { Word } from '../types/word';

/** Words made up on the spot for a sentence block or a part (not in any deck) have no progress to track. */
export function isTrackable(word: Word): boolean {
  return !/^(part|block):/.test(word.id);
}
