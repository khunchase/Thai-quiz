import { QUIZ_MEANINGS } from './quiz';
import type { SentenceMeaning } from './types';

const ALL: SentenceMeaning[][] = [QUIZ_MEANINGS];

/** By the sentence's Thai. */
export const SENTENCE_MEANINGS: ReadonlyMap<string, { fixes: string; literally?: string }> = new Map(
  ALL.flat().map(([thai, fixes, literally]) => [thai.normalize('NFC'), { fixes, literally }])
);
