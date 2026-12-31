import { EXAMPLE_MEANINGS_1 } from './examples-1';
import { EXAMPLE_MEANINGS_2 } from './examples-2';
import { EXAMPLE_MEANINGS_3 } from './examples-3';
import { QUIZ_MEANINGS } from './quiz';
import type { SentenceMeaning } from './types';

const ALL: SentenceMeaning[][] = [QUIZ_MEANINGS, EXAMPLE_MEANINGS_1, EXAMPLE_MEANINGS_2, EXAMPLE_MEANINGS_3];

/** By the sentence's Thai. */
export const SENTENCE_MEANINGS: ReadonlyMap<string, { fixes: string; literally?: string }> = new Map(
  ALL.flat().map(([thai, fixes, literally]) => [thai.normalize('NFC'), { fixes, literally }])
);
