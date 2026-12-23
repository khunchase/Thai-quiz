import { oncePer, useAllWords } from '../../stores/deck-store';
import { buildWordLookup, type WordLookup } from '../../lib/word-lookup';

const lookupFor = oncePer(buildWordLookup);

/** The deck word with this Thai, or a stand-in when it isn't in the deck. */
export function useWordLookup(): WordLookup {
  return lookupFor(useAllWords());
}
