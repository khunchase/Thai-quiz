import type { Word } from '../types/word';
import { OTHER_WORDS } from '../data/added-word-facts';
import { MEANINGS_BY_LINE } from '../data/readings';
import { OTHER_MEANINGS, SENTENCE_WORDS } from '../data/sentence-words';
import { TONE_SET_EXTRAS } from '../data/tone-sets';
import { BLOCK_GLOSSARY } from '../data/word-order';
import { relatedCard } from './related-words';
import type { SentencePiece } from './sentence-tones';
import { isTrackable } from './trackable-word';
import { isOtherWord, shareMeaning } from './word-senses';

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

/** `sentence` is the English of the sentence the word is in, if any: it can tell which of the spelling's meanings it has. */
export type WordLookup = (thai: string, sentence?: string) => Word;

/** Finds the deck word with a spelling (the first, if several), or a stand-in: without a meaning when nothing knows it. */
export function buildWordLookup(words: Word[]): WordLookup {
  const byThai = new Map<string, Word>();
  // A learner's own word with a spelling's other meaning doesn't take over the spelling.
  for (const w of words) if (!byThai.has(keyOf(w.thai)) && !(w.custom && isOtherWord(w.thai, w.english))) byThai.set(keyOf(w.thai), w);

  const lookup = (thai: string, sentence?: string): Word => {
    const inStory = sentence && MEANINGS_BY_LINE.get(sentence)?.find(([word, when]) => word === thai && when.test(sentence));
    if (inStory) {
      const [, , pronunciation, english] = inStory;
      // The deck's own word, said another way here (door, gate / door), keeps its card and progress.
      const own = byThai.get(keyOf(thai));
      return own && shareMeaning(own.english, english) ? { ...own, english } : relatedCard([thai, pronunciation, english], words);
    }
    const [when, pronunciation, english] = OTHER_MEANINGS[thai] ?? [];
    if (sentence && when?.test(sentence)) return relatedCard([thai, pronunciation!, english!], words);
    const found = byThai.get(keyOf(thai));
    const gloss = GLOSSES.get(keyOf(thai));
    if (found && !OTHER_WORDS.has(`${thai}|${gloss?.english}`)) return found;
    // เด็กๆ: the word, said twice. A set phrase like อยู่ดีๆ has its own entry.
    if (!gloss && /.ๆ$/.test(thai)) {
      const word = lookup(thai.slice(0, -1));
      const twice = (text?: string) => text && `${text} ${text}`;
      return {
        ...word,
        // A swipe on เด็กๆ counts for เด็ก, if that's in the deck.
        id: isTrackable(word) ? word.id : `part:${thai}`,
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

/** Gives each piece of a sentence, whose English is `english`, the word it opens. */
export function tappablePieces(pieces: SentencePiece[], lookup: WordLookup, english?: string): TappablePiece[] {
  const out: TappablePiece[] = [];
  for (const piece of pieces) {
    const last = out.at(-1);
    if (piece.thai === 'ๆ' && last?.word) {
      last.repeated = true;
      continue;
    }
    const word = lookup(piece.thai, english);
    out.push(word.english ? { ...piece, word } : piece);
  }
  return out;
}

/** Cards of two words where a ๆ repeats only the second: ตอนเด็กๆ is tɔɔn dèk dèk. */
const LAST_WORD_TWICE: Record<string, { thai: string; pronunciation: string }> = {
  ตอนเด็ก: { thai: 'เด็ก', pronunciation: 'dèk' },
  คนเยอะ: { thai: 'เยอะ', pronunciation: 'yə́' },
  เส้นเล็ก: { thai: 'เล็ก', pronunciation: 'lék' },
  เด็กเล็ก: { thai: 'เล็ก', pronunciation: 'lék' },
};

/** How a sentence is said, word by word with tone marks; null when it has a word whose sound nobody knows. */
export function sentenceSounds(pieces: TappablePiece[]): { thai: string; pronunciation: string }[] | null {
  const sounds: { thai: string; pronunciation: string }[] = [];
  for (const { thai, word, repeated, ...piece } of pieces) {
    if (!/[\p{L}\p{N}]/u.test(thai)) continue;
    const pronunciation = word?.pronunciation ?? piece.pronunciation;
    if (!pronunciation) return null;
    sounds.push({ thai, pronunciation });
    if (repeated) sounds.push(LAST_WORD_TWICE[thai] ?? { thai, pronunciation });
  }
  return sounds;
}

/** Gives each piece of an example sentence of `headword` the word it opens, the headword itself included. `split` cuts a text into pieces. */
export function examplePieces(
  { thai, english }: { thai: string; english: string },
  headword: Word,
  split: (text: string) => SentencePiece[],
  lookup: WordLookup
): TappablePiece[] {
  const own = headword.thai.normalize('NFC');
  const text = thai.normalize('NFC');
  const pieces = split(text);
  // Usually a word of its own: ตา, but not the ตา in น้ำตาล. Otherwise part of a longer one: ใบ in ใบไม้.
  const cut = pieces.some((p) => p.thai === own)
    ? pieces
    : text.split(own).flatMap((rest, i) => [...(i > 0 ? [{ thai: own }] : []), ...(rest ? split(rest) : [])]);
  return tappablePieces(cut, (piece, sentence) => (piece === own ? headword : lookup(piece, sentence)), english);
}
