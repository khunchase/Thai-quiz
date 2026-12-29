import { CONNECTOR_INFO } from '../data/conjunctions';
import { CONNECTOR_COMPARISONS } from '../data/connector-usage';
import type { OrderSentence } from '../data/word-order';
import type { ReviewState } from '../types/progress';
import type { QuizQuestion } from '../types/quiz';
import type { ClozeSentence, Word } from '../types/word';
import { shuffle } from './shuffle';
import { isSolved, solvedKey } from './solved';
import { isKnown } from './srs';

type Sentence = ClozeSentence | OrderSentence;

/** Short name a sentence is saved under. Made from its Thai, since its place in the list moves when others are added. */
export function sentenceKey(sentence: Sentence): string {
  const thai = 'chunks' in sentence ? sentence.chunks.join('') : sentence.thai;
  let hash = 0;
  for (let i = 0; i < thai.length; i++) hash = (Math.imul(hash, 31) + thai.charCodeAt(i)) | 0;
  return (hash >>> 0).toString(36);
}

/** What to save as seen when this question is answered: connector and order sentences take turns, and so do a classifier's nouns. */
export function askedSentenceKey({ type, sentence, orderSentence, counted }: QuizQuestion): string | undefined {
  if (counted) return counted.noun.id;
  const asked = type === 'connector' || type === 'usage' ? sentence : orderSentence;
  return asked && sentenceKey(asked);
}

/** What "Skip" keeps away: the sentence if the question is one, the noun, or else the word (each one, in a match). */
export function solvedKeys({ type, word, sentence, orderSentence, counted, pairs }: QuizQuestion): string[] {
  if (orderSentence) return [solvedKey(type, sentenceKey(orderSentence))];
  if ((type === 'connector' || type === 'usage') && sentence) return [solvedKey(type, sentenceKey(sentence))];
  if (counted) return [solvedKey(type, counted.noun.id)];
  return (pairs ?? [word]).map((w) => solvedKey(type, w.id));
}

const isOpen = (states: Record<string, ReviewState>, now?: number) => (s: ClozeSentence) =>
  !isSolved('connector', sentenceKey(s), states, now);

/** Whether a connector has a sentence left to ask it with. */
export function hasOpenSentence(word: Word, reviewStates: Record<string, ReviewState>, now?: number): boolean {
  return !!CONNECTOR_INFO[word.id]?.sentences.some(isOpen(reviewStates, now));
}

/** When this sentence was last answered, by the progress it may be saved with; 0 if it hasn't been. */
export function seenAt(sentence: Sentence, ...states: (ReviewState | undefined)[]): number {
  const key = sentenceKey(sentence);
  return Math.max(...states.map((state) => state?.seenSentences?.[key] ?? 0));
}

/** A sentence not seen yet, or else the one seen longest ago. */
export function nextSentence<T extends Sentence>(sentences: T[], state: ReviewState | undefined): T {
  return shuffle(sentences).sort((a, b) => seenAt(a, state) - seenAt(b, state))[0];
}

/** How often a connector's sentence is a comparison, once its meaning is known. */
const COMPARISON_SHARE = 1 / 3;

/** A sentence to ask a connector with. Telling it from the ones like it comes once its own meaning is known. */
export function nextConnectorSentence(word: Word, reviewStates: Record<string, ReviewState>): ClozeSentence {
  const state = reviewStates[word.id];
  const compare = isKnown(state) && Math.random() < COMPARISON_SHARE;
  const comparisons = compare ? CONNECTOR_COMPARISONS[word.id].filter(isOpen(reviewStates)) : [];
  const open = CONNECTOR_INFO[word.id].sentences.filter(isOpen(reviewStates));
  return nextSentence(comparisons.length ? comparisons : open.length ? open : CONNECTOR_INFO[word.id].sentences, state);
}

/**
 * Connectors that aren't due: the ones with a sentence not seen yet, longest-unpractised first, then the ones whose
 * next sentence was seen longest ago.
 */
export function rankKnownConnectors(words: Word[], reviewStates: Record<string, ReviewState>): Word[] {
  return words
    .map((word) => {
      const state = reviewStates[word.id];
      const next = Math.min(...CONNECTOR_INFO[word.id].sentences.map((s) => seenAt(s, state)));
      return { word, next, practised: state?.lastReviewedAt ?? 0 };
    })
    .sort((a, b) => a.next - b.next || a.practised - b.practised)
    .map(({ word }) => word);
}
