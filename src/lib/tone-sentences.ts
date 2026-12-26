import { examplesOf } from '../data/example-sentences';
import { TONE_SENTENCES } from '../data/tone-sentences';
import type { ExampleSentence, Word } from '../types/word';
import { sentenceKey } from './seen-sentences';
import { explainTones, TONE_ITEM_PREFIX, type SyllableTone } from './tone';

/** A word of the sentence; one that's asked comes in syllables. */
export interface ToneSentencePiece {
  thai: string;
  syllables?: { thai: string; /** Its place among the syllables to name, from 0. */ asked?: number }[];
}

export interface ToneSentence {
  example: ExampleSentence;
  pieces: ToneSentencePiece[];
  /** The syllables to name, in order. */
  asked: SyllableTone[];
}

const thaiOf = (words: string) => words.replace(/:[^|]*/g, '').replaceAll('|', '');

/** Each sentence has its own progress, under an id made from its Thai. */
const BY_ID = new Map(
  TONE_SENTENCES.map(([wordId, words]) => [`${TONE_ITEM_PREFIX}s-${sentenceKey({ thai: thaiOf(words), english: '' })}`, { wordId, words }])
);

/** The sentences of these words: the word each is an example of, under the sentence's id. */
export function toneQuizSentences(words: Word[]): Word[] {
  const byId = new Map(words.map((w) => [w.id, w]));
  return [...BY_ID].flatMap(([id, { wordId }]) => {
    const word = byId.get(wordId);
    return word ? [{ ...word, id }] : [];
  });
}

/** The sentence with this word's id; null if it's no longer one of the word's examples. */
export function toneSentenceOf(word: Word): ToneSentence | null {
  const entry = BY_ID.get(word.id);
  const example = entry && examplesOf(word).find((e) => e.thai === thaiOf(entry.words));
  if (!example) return null;
  const asked: SyllableTone[] = [];
  const pieces = entry.words.split('|').map((piece): ToneSentencePiece => {
    const [thai, marked] = piece.split(':');
    if (!marked) return { thai };
    const isAsked = marked.split(' ').map((s) => s.startsWith('*'));
    const syllables = explainTones(thai, marked.replaceAll('*', '')) ?? [];
    return { thai, syllables: syllables.map((s, i) => ({ thai: s.thai, asked: isAsked[i] ? asked.push(s) - 1 : undefined })) };
  });
  return { example, pieces, asked };
}
