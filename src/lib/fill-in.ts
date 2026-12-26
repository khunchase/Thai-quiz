import type { QuizQuestion } from '../types/quiz';
import type { Word, WordLevel } from '../types/word';
import { generateQuiz, type GenerateQuizOptions } from './quiz-generator';
import { mixReplies } from './replies';
import { shuffle } from './shuffle';

/** How many of a batch of 5 blank out an everyday word; the rest are connecting words and replies. */
const EVERYDAY_SHARE = 2 / 5;
/** How much of that rest is "What would you say back?". */
const REPLY_SHARE = 1 / 3;

interface FillInOptions extends GenerateQuizOptions {
  /** Every word: connecting words are asked at any level. */
  allWords: Word[];
  level: WordLevel;
  /** What the last batch asked, so its replies don't come straight back. */
  askedIds: string[];
}

/** The Fill in quiz: everyday words, connecting words and replies. Connecting words never run out, so they fill any gap. */
export function generateFillIn({ allWords, level, askedIds, ...options }: FillInOptions): QuizQuestion[] {
  const { sessionLength, reviewStates } = options;
  // Picked from a whole batch: a shorter one has room for only one word that's due.
  const everyday = shuffle(generateQuiz({ ...options, forceType: 'context' })).slice(0, Math.round(sessionLength * EVERYDAY_SHARE));
  const connecting = generateQuiz({
    ...options,
    words: allWords,
    sessionLength: sessionLength - everyday.length,
    forceType: 'connector',
  });
  return shuffle([...everyday, ...mixReplies(connecting, REPLY_SHARE, askedIds, { reviewStates, level })]);
}
