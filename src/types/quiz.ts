import type { ClozeSentence, Word } from './word';
import type { Reply } from '../data/replies';
import type { GrammarTag, OrderSentence } from '../data/word-order';
import type { ToneSentence } from '../lib/tone-sentences';

export type QuestionType = 'multiple-choice' | 'typed' | 'flashcard' | 'connector' | 'order' | 'tone' | 'speak' | 'rule' | 'letter-class' | 'listening' | 'context' | 'match' | 'reply' | 'classifier'
  /** Made for the Pop quiz: a word's right spelling, and a sentence written for a grammar point. */
  | 'spelling' | 'usage'
  /** Not a question: the card that introduces a word before its first one. */
  | 'new-word';
/** Which side is shown: Thai → English or English → Thai. */
export type Direction = 'th-en' | 'en-th';

/** One displayed choice, carrying its source word so it can be graded
 * independently of whether it's the correct answer to the current prompt. */
export interface MultipleChoiceOption {
  text: string;
  word: Word;
}

export interface QuizQuestion {
  id: string;
  word: Word;
  type: QuestionType;
  direction: Direction;
  options?: MultipleChoiceOption[];
  /** For 'connector' and 'context' questions: the sentence whose blank `word` fills. For 'usage' ones, the answer does. */
  sentence?: ClozeSentence;
  /** For 'order' questions: the sentence to rebuild from its word blocks. */
  orderSentence?: OrderSentence;
  /** For 'order' questions: indexes into `orderSentence.chunks`, in the shuffled order they're offered. */
  blockOrder?: number[];
  /** For 'tone' questions: the sentence, and the syllables of it to name. `word` stands in for it, with its own progress. */
  toneSentence?: ToneSentence;
  /** For 'reply' questions: what's said, and what to say back. `word` stands in for it, with its own progress. */
  reply?: Reply;
  /**
   * For 'classifier' questions: the noun, how many there are, and whether to type the classifier. `word` stands in for
   * the classifier, with its own progress.
   */
  counted?: { noun: Word; number: string; typed: boolean };
  /** For 'spelling' questions: spellings of the word to choose from, or of its end when `start` is given. */
  spelling?: { start?: string; answer: string; choices: string[] };
  /** For 'usage' questions: the grammar point, which has the progress, and what may go in the sentence's blank. */
  usage?: { point: GrammarTag; answer: string; choices: string[] };
  /** Missed in today's Pop quiz and asked again in today's set, so its answer isn't a first try. */
  again?: boolean;
  /** For 'match' questions: the words to pair with their meanings, `word` included. */
  pairs?: Word[];
}

/** SM-2 style recall grade: 0-2 fail/hard, 3-5 pass, higher is better recall. */
export type Grade = 0 | 1 | 2 | 3 | 4 | 5;
