import type { ReviewState } from '../types/progress';

/** Words the deck had twice: the id that's gone → the one that stays. */
const MERGED: Record<string, string> = {
  'maimuan-yai': 'adj-big',
  'maimuan-klai': 'dir-near',
  'maimuan-khrai': 'dir-who',
  'maimuan-mai': 'adjectives-new',
  'maimuan-chai-yes': 'greet-yes',
};

/** When the two became one. A word reviewed after this has a score of its own, which an old copy can't replace. */
const MERGED_AT = Date.UTC(2026, 11, 23, 9);

const isBetter = (a: ReviewState, b: ReviewState) => (a.intervalDays - b.intervalDays || a.repetitions - b.repetitions) > 0;

/** Gives each word that stays the better of the two scores, for every skill (`listen:` and so on), and drops the other. */
export function foldMergedWords(states: Record<string, ReviewState>): Record<string, ReviewState> {
  const out = { ...states };
  for (const [key, gone] of Object.entries(states)) {
    const id = key.slice(key.indexOf(':') + 1);
    if (!Object.hasOwn(MERGED, id)) continue;
    const stays = key.slice(0, -id.length) + MERGED[id];
    const kept = out[stays];
    const wins = !kept || ((kept.lastReviewedAt ?? 0) < MERGED_AT && isBetter(gone, kept));
    out[stays] = {
      ...(wins ? gone : kept),
      wordId: stays,
      // The later of the two, so syncing with an older copy doesn't bring back the worse score.
      lastReviewedAt: Math.max(gone.lastReviewedAt ?? 0, kept?.lastReviewedAt ?? 0) || null,
      ...((gone.seenSentences || kept?.seenSentences) && { seenSentences: { ...gone.seenSentences, ...kept?.seenSentences } }),
    };
    delete out[key];
  }
  return out;
}
