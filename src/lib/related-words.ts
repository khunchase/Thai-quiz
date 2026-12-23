import type { RelatedWord } from '../data/related-words';
import type { Word } from '../types/word';
import { withoutTones } from './tone';

const meaning = (english: string) => english.trim().toLowerCase();

/** The word in `words` with this Thai and this meaning (some spellings have several), or a stand-in built from the row. */
export function relatedCard([thai, pronunciation, english]: RelatedWord, words: Word[]): Word {
  return (
    words.find((w) => w.thai === thai && meaning(w.english) === meaning(english)) ?? {
      id: `part:${thai}`,
      thai,
      romanization: withoutTones(pronunciation),
      pronunciation,
      english,
      categoryId: '',
    }
  );
}
