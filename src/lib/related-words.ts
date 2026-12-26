import type { RelatedWord } from '../data/related-words';
import type { Word } from '../types/word';
import { withoutTones } from './tone';
import { isOtherWord, shareMeaning } from './word-senses';

const meaning = (english: string) => english.trim().toLowerCase();

/** The word in `words` with this Thai, by meaning if the spelling has several, or a stand-in built from the row. */
export function relatedCard([thai, pronunciation, english]: RelatedWord, words: Word[]): Word {
  const spelled = words.filter((w) => w.thai === thai);
  return (
    spelled.find((w) => meaning(w.english) === meaning(english)) ??
    // "To slice" on the row can be "to slice / chop" in the deck.
    (isOtherWord(thai, english) ? undefined : (spelled.find((w) => shareMeaning(w.english, english)) ?? spelled.find((w) => !w.custom))) ?? {
      id: `block:${thai}`,
      thai,
      romanization: withoutTones(pronunciation),
      pronunciation,
      english,
      categoryId: '',
    }
  );
}
