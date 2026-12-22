import { useMemo } from 'react';
import type { Word } from '../../types/word';
import { useAllWords } from '../../stores/deck-store';
import { BLOCK_GLOSSARY } from '../../data/word-order';

/** The deck word with this Thai, or a bare stand-in (no meaning) when it isn't in the deck. */
export function useWordLookup(): (thai: string) => Word {
  const words = useAllWords();
  const byThai = useMemo(() => {
    const map = new Map<string, Word>();
    for (const w of words) {
      const key = w.thai.replace(/\s+/g, '').normalize('NFC');
      if (!map.has(key)) map.set(key, w);
    }
    return map;
  }, [words]);
  const lookup = (thai: string): Word => {
    // เด็กๆ: the word, said twice. A set phrase like อยู่ดีๆ has its own entry.
    if (/.ๆ$/.test(thai) && !BLOCK_GLOSSARY[thai]) {
      const word = lookup(thai.slice(0, -1));
      const twice = (text?: string) => text && `${text} ${text}`;
      return {
        ...word,
        id: `block:${thai}`,
        thai,
        romanization: twice(word.romanization) ?? '',
        pronunciation: twice(word.pronunciation),
        exampleSentence: undefined,
        moreExamples: undefined,
      };
    }
    const found = byThai.get(thai.replace(/\s+/g, '').normalize('NFC'));
    if (found) return found;
    const gloss = BLOCK_GLOSSARY[thai];
    return {
      id: `block:${thai}`,
      thai,
      romanization: gloss?.pronunciation ?? '',
      pronunciation: gloss?.pronunciation,
      english: gloss?.english ?? '',
      categoryId: '',
    };
  };
  return lookup;
}
