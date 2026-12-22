import { useCallback, useMemo } from 'react';
import { useAllWords } from '../../stores/deck-store';
import { buildToneDictionary, sentencePieces, type SentencePiece } from '../../lib/sentence-tones';

/**
 * Splits a Thai sentence (written without spaces) into the words it knows, each with its tone-marked pronunciation,
 * so they can be tone colored; the rest stays plain. Needs the browser's Thai word breaker, which only very old
 * browsers lack: guessing where words end colors them wrong, so there the sentence stays plain.
 */
export function useSentenceTones(): (text: string) => SentencePiece[] {
  const words = useAllWords();
  const dict = useMemo(() => buildToneDictionary(words), [words]);
  const segmenter = useMemo(() => {
    try {
      return new Intl.Segmenter('th', { granularity: 'word' });
    } catch {
      return null;
    }
  }, []);

  return useCallback(
    (text: string) => {
      const clean = text.normalize('NFC');
      return segmenter ? sentencePieces([...segmenter.segment(clean)].map((s) => s.segment), dict) : [{ thai: clean }];
    },
    [dict, segmenter]
  );
}
