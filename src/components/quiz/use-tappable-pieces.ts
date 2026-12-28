import { useMemo } from 'react';
import { examplePieces, tappablePieces } from '../../lib/word-lookup';
import type { Word } from '../../types/word';
import { useSentenceTones } from './use-sentence-tones';
import { useWordLookup } from './use-word-lookup';

/** A sentence cut into its words, each with the card it opens. `headword` is the word it's an example of, if any. */
export function useTappablePieces(text: string, english: string, headword?: Word) {
  const split = useSentenceTones();
  const lookup = useWordLookup();
  return useMemo(
    () => (headword ? examplePieces({ thai: text, english }, headword, split, lookup) : tappablePieces(split(text), lookup, english)),
    [split, lookup, text, english, headword]
  );
}
