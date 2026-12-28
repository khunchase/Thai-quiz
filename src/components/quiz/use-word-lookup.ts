import type { Word } from '../../types/word';
import { CLASSIFIERS } from '../../data/classifiers';
import { itemFor } from '../../lib/classifier-quiz';
import { oncePer, useAllWords } from '../../stores/deck-store';
import { buildWordLookup, type WordLookup } from '../../lib/word-lookup';

const lookupFor = oncePer(buildWordLookup);

/** The deck word with this Thai, or a stand-in when it isn't in the deck. */
export function useWordLookup(): WordLookup {
  return lookupFor(useAllWords());
}

/** A classifier's own card, which has an example; one that's also an everyday word (ลูก, child) only says what it counts. */
export function useClassifierCard(): (thai: string) => Word | undefined {
  const words = useAllWords();
  return (thai) => words.find((w) => w.id.startsWith('clf-') && w.thai === thai) ?? (CLASSIFIERS[thai] && itemFor(thai));
}
