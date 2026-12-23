import type { Word } from '../types/word';
import { SENTENCE_WORDS } from '../data/sentence-words';
import { TONE_SET_EXTRAS } from '../data/tone-sets';
import { BLOCK_GLOSSARY } from '../data/word-order';
import type { SentencePiece } from './sentence-tones';

const keyOf = (thai: string) => thai.replace(/\s+/g, '').normalize('NFC');

/** Words outside the deck, in the order the tone dictionary takes them, so a card says a word as the sentence colors it. */
const GLOSSES = new Map<string, { pronunciation: string; english: string }>();
for (const [thai, pronunciation, english] of [
  ...Object.entries(BLOCK_GLOSSARY).map(([thai, g]) => [thai, g.pronunciation, g.english]),
  ...TONE_SET_EXTRAS.map((w) => [w.thai, w.pronunciation, w.english]),
  ...SENTENCE_WORDS,
]) {
  if (!GLOSSES.has(keyOf(thai))) GLOSSES.set(keyOf(thai), { pronunciation, english });
}

/** Finds the deck word with a spelling (the first, if several), or a stand-in: without a meaning when nothing knows it. */
export function buildWordLookup(words: Word[]): (thai: string) => Word {
  const byThai = new Map<string, Word>();
  for (const w of words) if (!byThai.has(keyOf(w.thai))) byThai.set(keyOf(w.thai), w);

  const lookup = (thai: string): Word => {
    const found = byThai.get(keyOf(thai));
    if (found) return found;
    const gloss = GLOSSES.get(keyOf(thai));
    // เด็กๆ: the word, said twice. A set phrase like อยู่ดีๆ has its own entry.
    if (!gloss && /.ๆ$/.test(thai)) {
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

export interface TappablePiece extends SentencePiece {
  /** The word whose card a tap opens; none for spaces, punctuation and words the app doesn't know. */
  word?: Word;
  /** A ๆ follows: shown, and tapped, as part of the word. */
  repeated?: boolean;
}

/** Gives each piece of a sentence the word it opens. */
export function tappablePieces(pieces: SentencePiece[], lookup: (thai: string) => Word): TappablePiece[] {
  const out: TappablePiece[] = [];
  for (const piece of pieces) {
    const last = out.at(-1);
    if (piece.thai === 'ๆ' && last?.word) {
      last.repeated = true;
      continue;
    }
    const word = lookup(piece.thai);
    out.push(word.english ? { ...piece, word } : piece);
  }
  return out;
}
