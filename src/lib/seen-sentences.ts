import type { OrderSentence } from '../data/word-order';
import type { ReviewState } from '../types/progress';
import type { QuizQuestion } from '../types/quiz';
import type { ClozeSentence } from '../types/word';
import { shuffle } from './shuffle';

type Sentence = ClozeSentence | OrderSentence;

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

/** A sentence not seen yet, or else the one seen longest ago. */
export function nextSentence<T extends Sentence>(sentences: T[], state: ReviewState | undefined): T {
  const seenAt = (s: T) => state?.seenSentences?.[sentenceKey(s)] ?? 0;
  return shuffle(sentences).sort((a, b) => seenAt(a) - seenAt(b))[0];
}
