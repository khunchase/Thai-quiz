import { CONNECTOR_INFO } from '../data/conjunctions';
import { ORDER_SENTENCES, type OrderSentence } from '../data/word-order';
import type { ReviewState } from '../types/progress';
import type { QuizQuestion } from '../types/quiz';
import type { ClozeSentence, Word } from '../types/word';
import { shuffle } from './shuffle';

type Sentence = ClozeSentence | OrderSentence;
export type SentenceType = 'connector' | 'order';

/** The sentences a word can be asked in; undefined if it has none of this type. */
export function sentencesOf(type: SentenceType, wordId: string): Sentence[] | undefined {
  return type === 'connector' ? CONNECTOR_INFO[wordId]?.sentences : ORDER_SENTENCES[wordId];
}

/** Short name a sentence is saved under. Made from its Thai, since its place in the list moves when others are added. */
export function sentenceKey(sentence: Sentence): string {
  const thai = 'chunks' in sentence ? sentence.chunks.join('') : sentence.thai;
  let hash = 0;
  for (let i = 0; i < thai.length; i++) hash = (Math.imul(hash, 31) + thai.charCodeAt(i)) | 0;
  return (hash >>> 0).toString(36);
}

/** What to save as seen when this question is answered: only connector and order questions take turns. */
export function askedSentenceKey({ type, sentence, orderSentence }: QuizQuestion): string | undefined {
  const asked = type === 'connector' ? sentence : orderSentence;
  return asked && sentenceKey(asked);
}

/** When this sentence was last answered; 0 if it hasn't been. */
function seenAt(sentence: Sentence, state: ReviewState | undefined): number {
  return state?.seenSentences?.[sentenceKey(sentence)] ?? 0;
}

/** A sentence not seen yet, or else the one seen longest ago. */
export function nextSentence<T extends Sentence>(sentences: T[], state: ReviewState | undefined): T {
  return shuffle(sentences).sort((a, b) => seenAt(a, state) - seenAt(b, state))[0];
}

/**
 * Words that aren't due: the ones with a sentence not seen yet, longest-unpractised first, then the ones whose
 * next sentence was seen longest ago. Every word must have sentences of this type.
 */
export function rankKnownSentenceWords(type: SentenceType, words: Word[], reviewStates: Record<string, ReviewState>): Word[] {
  return words
    .map((word) => {
      const state = reviewStates[word.id];
      const next = Math.min(...sentencesOf(type, word.id)!.map((s) => seenAt(s, state)));
      return { word, next, practised: state?.lastReviewedAt ?? 0 };
    })
    .sort((a, b) => a.next - b.next || a.practised - b.practised)
    .map(({ word }) => word);
}
