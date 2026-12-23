import { useMemo } from 'react';
import type { Word } from '../../types/word';
import { useAllWords } from '../../stores/deck-store';
import { buildWordLookup } from '../../lib/word-lookup';

/** The deck word with this Thai, or a stand-in when it isn't in the deck. */
export function useWordLookup(): (thai: string) => Word {
  const words = useAllWords();
  return useMemo(() => buildWordLookup(words), [words]);
}
